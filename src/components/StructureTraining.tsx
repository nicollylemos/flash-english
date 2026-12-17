"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, RefreshCw, Shuffle } from "lucide-react";
import { useStore } from "@/lib/store";
import { STRUCTURES, cardsFor, getStructure, type Structure } from "@/lib/structures";
import { verifySentence, type VerifyResult } from "@/lib/verify";
import type { SentenceStatus } from "@/lib/sentenceCheck";
import { cn, shuffle } from "@/lib/utils";
import { Formula } from "./grammar/LessonView";
import { SavedSentence, SentenceFeedback } from "./SentenceFeedback";
import { SpeakButtons } from "./ui";

const GOALS = [3, 5, 10];

type Done = { cardId: string; sentenceId?: string; word: string; text: string; status: SentenceStatus };

export function StructureTraining({ initial }: { initial?: string | null }) {
  const { cards } = useStore();
  const [structureId, setStructureId] = useState<string | null>(getStructure(initial) ? initial! : null);
  const [goal, setGoal] = useState(5);
  const [started, setStarted] = useState(false);

  const structure = getStructure(structureId);

  if (!structure || !started) {
    return (
      <Picker
        selected={structureId}
        goal={goal}
        onSelect={setStructureId}
        onGoal={setGoal}
        onStart={() => structure && setStarted(true)}
        cardCount={cards.length}
      />
    );
  }

  return <Session key={structure.id + goal} structure={structure} goal={goal} onExit={() => setStarted(false)} />;
}

function Picker({
  selected,
  goal,
  onSelect,
  onGoal,
  onStart,
  cardCount,
}: {
  selected: string | null;
  goal: number;
  onSelect: (id: string) => void;
  onGoal: (n: number) => void;
  onStart: () => void;
  cardCount: number;
}) {
  const structure = getStructure(selected);
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted">
        Escolha uma estrutura. O app te dá palavras dos seus cards e você escreve frases usando a estrutura com cada uma.
      </p>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {STRUCTURES.map((s) => (
          <li key={s.id} className="min-w-0">
            <button
              onClick={() => onSelect(s.id)}
              className={cn(
                "surface flex h-full w-full flex-col items-start p-4 text-left transition",
                selected === s.id ? "ring-2 ring-ink" : "hover:-translate-y-0.5",
              )}
            >
              <span className="font-semibold">{s.title}</span>
              <span className="mt-0.5 text-sm text-muted">{s.short}</span>
            </button>
          </li>
        ))}
      </ul>

      {structure && (
        <section className="surface space-y-5 p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{structure.title}</p>
            <div className="mt-3">
              <Formula parts={structure.formula} />
            </div>
            <p className="mt-3 text-sm text-slate-600">{structure.tip}</p>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line pt-5">
            <div>
              <span className="label">Quantas frases</span>
              <div className="inline-flex rounded-xl border border-line bg-white p-1">
                {GOALS.map((n) => (
                  <button
                    key={n}
                    onClick={() => onGoal(n)}
                    className={cn("rounded-lg px-3.5 py-1.5 text-xs font-semibold transition", goal === n ? "bg-ink text-white" : "text-muted hover:text-ink")}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <button className="btn-primary" onClick={onStart} disabled={cardCount === 0}>
              Começar treino <ArrowRight size={16} />
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

function Session({ structure, goal, onExit }: { structure: Structure; goal: number; onExit: () => void }) {
  const { cards, addSentence, setSentenceStatus } = useStore();
  const order = useMemo(() => shuffle(cardsFor(structure, cards)).map((c) => c.id), [structure]); // eslint-disable-line react-hooks/exhaustive-deps
  const [pos, setPos] = useState(0);
  const [text, setText] = useState("");
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [checkedText, setCheckedText] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [showPt, setShowPt] = useState(false);
  const [done, setDone] = useState<Done[]>([]);

  const card = cards.find((c) => c.id === order[pos % Math.max(order.length, 1)]);
  const finished = done.length >= goal;

  async function verify(): Promise<VerifyResult | null> {
    if (!card || !text.trim() || checking) return null;
    const sentence = text;
    setChecking(true);
    const r = await verifySentence(sentence, card, structure);
    setChecking(false);
    setResult(r);
    setCheckedText(sentence);
    return r;
  }

  async function saveAndNext() {
    if (!card || !text.trim() || checking) return;
    const r = checkedText === text && result ? result : await verify();
    if (!r) return;
    addSentence(card.id, text, r.status, structure.id);
    setDone((d) => [...d, { cardId: card.id, word: card.en, text: text.trim(), status: r.status }]);
    nextWord();
  }

  function nextWord() {
    setPos((p) => p + 1);
    setText("");
    setResult(null);
    setCheckedText(null);
    setShowPt(false);
  }

  if (finished) {
    const toReview = done.filter((d) => d.status !== "ok").length;
    return (
      <section className="surface p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">{structure.title}</p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight">Treino concluído</h2>
        <p className="mt-1 text-sm text-muted">
          {done.length} frase(s) escrita(s){toReview > 0 ? `, ${toReview} para revisar` : ", nenhuma para revisar"}. Elas ficaram salvas nos cards.
        </p>
        <div className="mt-6 space-y-3">
          {done.map((d, i) => {
            const c = cards.find((x) => x.id === d.cardId);
            const saved = c?.sentences.find((s) => s.text === d.text && s.structure === structure.id);
            return saved ? (
              <div key={i}>
                <p className="mb-1 text-xs font-semibold text-muted">{d.word}</p>
                <ul>
                  <SavedSentence sentence={saved} onStatus={(st) => c && setSentenceStatus(c.id, saved.id, st)} />
                </ul>
              </div>
            ) : null;
          })}
        </div>
        <div className="mt-8 flex flex-wrap gap-2">
          <button className="btn-ghost" onClick={onExit}>
            <ArrowLeft size={16} /> Outra estrutura
          </button>
          <button className="btn-primary" onClick={() => { setDone([]); nextWord(); }}>
            <RefreshCw size={16} /> Mais {goal} frases
          </button>
        </div>
      </section>
    );
  }

  if (!card) return null;

  const structureLine = result
    ? result.structureMatch
      ? { found: true, text: `${structure.title} encontrada: "${result.structureMatch}".` }
      : { found: false, text: `Não encontrei ${structure.title.toLowerCase()} nessa frase. Fórmula: ${structure.formula.map((p) => p.replace(/^\[|\]$/g, "")).join(" ")}.` }
    : undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button onClick={onExit} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
          <ArrowLeft size={16} /> Estruturas
        </button>
        <span className="text-xs font-semibold text-muted">
          Frase {done.length + 1} de {goal}
        </span>
      </div>
      <div className="flex gap-1">
        {Array.from({ length: goal }).map((_, k) => (
          <span key={k} className={cn("h-1 flex-1 rounded-full", k < done.length ? "bg-ink" : k === done.length ? "bg-slate-400" : "bg-line")} />
        ))}
      </div>

      <section className="surface p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">{structure.title}</p>
        <div className="mt-3">
          <Formula parts={structure.formula} />
        </div>
        <div className="mt-4 flex items-start justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3">
          <div>
            <p className="text-sm font-semibold">{structure.example.en}</p>
            <p className="text-xs text-muted">{structure.example.pt}</p>
          </div>
          <SpeakButtons text={structure.example.en} size="sm" className="shrink-0" />
        </div>

        <div className="mt-6 flex flex-wrap items-start justify-between gap-4 border-t border-line pt-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Use a palavra</p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight">{card.en}</h2>
            <button className="mt-1 text-sm text-muted underline-offset-4 hover:underline" onClick={() => setShowPt((v) => !v)}>
              {showPt ? card.pt : "mostrar tradução"}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <SpeakButtons text={card.en} />
            <button className="btn-ghost px-3" onClick={nextWord} title="Trocar palavra" aria-label="Trocar palavra">
              <Shuffle size={16} />
            </button>
          </div>
        </div>

        <label htmlFor="structure-sentence" className="label mt-6">
          Sua frase
        </label>
        <textarea
          id="structure-sentence"
          rows={3}
          className="input resize-none text-base leading-relaxed"
          placeholder={`Frase com "${card.en}" usando ${structure.title.toLowerCase()}...`}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setResult(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) verify();
          }}
        />
        <div className="mt-4 flex flex-wrap gap-2">
          <button className="btn-ghost" disabled={!text.trim() || checking} onClick={verify}>
            <CheckCircle2 size={16} /> {checking ? "Verificando..." : "Verificar"}
          </button>
          {text.trim() && <SpeakButtons text={text} size="sm" className="ml-1" />}
          <div className="flex-1" />
          <button className="btn-primary" disabled={!text.trim() || checking} onClick={saveAndNext}>
            Salvar e próxima <ArrowRight size={16} />
          </button>
        </div>

        {(result || checking) && (
          <SentenceFeedback
            feedback={result?.feedback ?? []}
            verdict={result && !checking ? result.status : null}
            checking={checking}
            ltOk={result?.ltOk ?? true}
            structureLine={structureLine}
          />
        )}
      </section>
    </div>
  );
}
