"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, ChevronRight, Lightbulb, Save } from "lucide-react";
import { useStore } from "@/lib/store";
import { cardStatus, STATUS_LABEL, writingPriority } from "@/lib/srs";
import { structureHints } from "@/lib/sentenceCheck";
import { verifySentence, type VerifyResult } from "@/lib/verify";
import { EmptyState, Highlight, Loading, PageHeader, Segmented, SpeakButtons } from "@/components/ui";
import { SavedSentence, SentenceFeedback } from "@/components/SentenceFeedback";
import { StructureTraining } from "@/components/StructureTraining";

type Mode = "livre" | "estrutura";

function WriteInner() {
  const { ready, cards } = useStore();
  const params = useSearchParams();
  const router = useRouter();
  const initialStructure = params.get("estrutura");
  const mode: Mode = params.get("modo") === "estrutura" || initialStructure ? "estrutura" : "livre";

  if (!ready) return <Loading />;
  if (cards.length === 0) {
    return (
      <EmptyState
        title="Sem palavras para treinar"
        text="Cadastre algumas palavras e volte aqui para criar frases com elas."
        action={<Link href="/cards?novo=1" className="btn-primary">Criar card</Link>}
      />
    );
  }

  return (
    <div>
      <PageHeader
        title="Treino de frases"
        subtitle={
          mode === "livre"
            ? "Escreva suas próprias frases com a palavra. Priorizamos as que você está aprendendo."
            : "Pratique uma estrutura gramatical escrevendo frases com as palavras dos seus cards."
        }
        action={
          <Segmented<Mode>
            value={mode}
            onChange={(m) => router.replace(m === "livre" ? "/escrever" : "/escrever?modo=estrutura")}
            options={[
              { value: "livre", label: "Livre" },
              { value: "estrutura", label: "Por estrutura" },
            ]}
          />
        }
      />
      {mode === "livre" ? <FreeWriting /> : <StructureTraining initial={initialStructure} />}
    </div>
  );
}

function FreeWriting() {
  const { cards, addSentence, setSentenceStatus, deleteSentence } = useStore();
  const [skipped, setSkipped] = useState<string[]>([]);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [checkedText, setCheckedText] = useState<string | null>(null);
  const [showHints, setShowHints] = useState(false);
  const [showPt, setShowPt] = useState(false);

  const ordered = useMemo(() => [...cards].sort((a, b) => writingPriority(a) - writingPriority(b)), [cards]);

  const card = useMemo(() => {
    if (pickedId) return cards.find((c) => c.id === pickedId);
    return ordered.find((c) => !skipped.includes(c.id)) ?? ordered[0];
  }, [pickedId, cards, ordered, skipped]);

  if (!card) return null;

  function next() {
    if (!card) return;
    const nextSkipped = [...skipped, card.id];
    setSkipped(nextSkipped.length >= cards.length ? [] : nextSkipped);
    setPickedId(null);
    reset();
  }

  function reset() {
    setText("");
    setResult(null);
    setCheckedText(null);
    setShowHints(false);
    setShowPt(false);
  }

  async function verify(): Promise<VerifyResult | null> {
    if (!card || !text.trim() || checking) return null;
    const sentence = text;
    setChecking(true);
    const r = await verifySentence(sentence, card);
    setChecking(false);
    setResult(r);
    setCheckedText(sentence);
    return r;
  }

  async function save() {
    if (!card || !text.trim() || checking) return;
    // salva já com o resultado da verificação (verifica antes, se ainda não verificou)
    const r = checkedText === text && result ? result : await verify();
    addSentence(card.id, text, r?.status);
    setText("");
    setResult(null);
    setCheckedText(null);
  }

  const status = cardStatus(card);
  const toReview = card.sentences.filter((s) => s.status === "unsure" || s.status === "error").length;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-6">
        <section className="surface p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="chip mb-3">{STATUS_LABEL[status]}</span>
              <h2 className="text-3xl font-bold tracking-tight">{card.en}</h2>
              <button className="mt-1 text-sm text-muted underline-offset-4 hover:underline" onClick={() => setShowPt((v) => !v)}>
                {showPt ? card.pt : "mostrar tradução"}
              </button>
            </div>
            <div className="flex items-center gap-2">
              <SpeakButtons text={card.en} />
              <select
                className="input w-auto max-w-[160px] py-2 text-xs"
                value={card.id}
                onChange={(e) => {
                  setPickedId(e.target.value);
                  reset();
                }}
                aria-label="Escolher palavra"
              >
                {ordered.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.en}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label htmlFor="sentence" className="label mt-8">
            Sua frase
          </label>
          <textarea
            id="sentence"
            rows={3}
            className="input resize-none text-base leading-relaxed"
            placeholder={`Escreva uma frase usando "${card.en}"...`}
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
            <button className="btn-ghost" onClick={() => setShowHints((v) => !v)}>
              <Lightbulb size={16} /> Dica de estrutura
            </button>
            {text.trim() && <SpeakButtons text={text} size="sm" className="ml-1" />}
            <div className="flex-1" />
            <button className="btn-primary" disabled={!text.trim() || checking} onClick={save}>
              <Save size={16} /> Salvar frase
            </button>
          </div>

          {(result || checking) && (
            <SentenceFeedback
              feedback={result?.feedback ?? []}
              verdict={result && !checking ? result.status : null}
              checking={checking}
              ltOk={result?.ltOk ?? true}
            />
          )}

          {showHints && (
            <div className="mt-5 rounded-xl border border-line p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Estruturas possíveis</p>
              <ul className="space-y-1.5 text-sm">
                {structureHints(card).map((h) => (
                  <li key={h}>• {h}</li>
                ))}
              </ul>
              {card.examples.length > 0 && (
                <>
                  <p className="mb-2 mt-4 text-xs font-semibold uppercase tracking-wide text-muted">Exemplos do card</p>
                  <ul className="space-y-1.5 text-sm">
                    {card.examples.map((ex, i) => (
                      <li key={i}>
                        <Highlight text={ex.en} word={card.en} />
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </section>

        <button className="btn-ghost w-full" onClick={next}>
          Próxima palavra <ChevronRight size={16} />
        </button>
      </div>

      <aside className="surface h-fit p-5">
        <h3 className="text-sm font-bold">Minhas frases com &ldquo;{card.en}&rdquo;</h3>
        {toReview > 0 && <p className="mt-1 text-xs font-medium text-amber-700">{toReview} para revisar</p>}
        {card.sentences.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Nenhuma frase salva ainda.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {card.sentences.map((s) => (
              <SavedSentence
                key={s.id}
                sentence={s}
                onStatus={(st) => setSentenceStatus(card.id, s.id, st)}
                onDelete={() => deleteSentence(card.id, s.id)}
              />
            ))}
          </ul>
        )}
      </aside>
    </div>
  );
}

export default function WritePage() {
  return (
    <Suspense fallback={<Loading />}>
      <WriteInner />
    </Suspense>
  );
}
