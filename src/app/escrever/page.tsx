"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CheckCircle2, ChevronRight, CircleAlert, Lightbulb, Save, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { cardStatus, STATUS_LABEL, writingPriority } from "@/lib/srs";
import { checkSentence, structureHints, type Feedback } from "@/lib/sentenceCheck";
import { EmptyState, Highlight, Loading, PageHeader, SpeakButtons } from "@/components/ui";

export default function WritePage() {
  const { ready, cards, addSentence, deleteSentence } = useStore();
  const [skipped, setSkipped] = useState<string[]>([]);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [feedback, setFeedback] = useState<Feedback[] | null>(null);
  const [showHints, setShowHints] = useState(false);
  const [showPt, setShowPt] = useState(false);

  const ordered = useMemo(
    () => [...cards].sort((a, b) => writingPriority(a) - writingPriority(b)),
    [cards],
  );

  const card = useMemo(() => {
    if (pickedId) return cards.find((c) => c.id === pickedId);
    return ordered.find((c) => !skipped.includes(c.id)) ?? ordered[0];
  }, [pickedId, cards, ordered, skipped]);

  if (!ready) return <Loading />;
  if (!card) {
    return (
      <EmptyState
        title="Sem palavras para treinar"
        text="Cadastre algumas palavras e volte aqui para criar frases com elas."
        action={<Link href="/cards?novo=1" className="btn-primary">Criar card</Link>}
      />
    );
  }

  function next() {
    if (!card) return;
    const nextSkipped = [...skipped, card.id];
    setSkipped(nextSkipped.length >= cards.length ? [] : nextSkipped);
    setPickedId(null);
    reset();
  }

  function reset() {
    setText("");
    setFeedback(null);
    setShowHints(false);
    setShowPt(false);
  }

  function save() {
    if (!card || !text.trim()) return;
    addSentence(card.id, text);
    setText("");
    setFeedback(null);
  }

  const status = cardStatus(card);

  return (
    <div>
      <PageHeader
        title="Treino de frases"
        subtitle="Escreva suas próprias frases com a palavra. Priorizamos as que você está aprendendo."
        action={
          <select
            className="input w-auto max-w-[220px]"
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
        }
      />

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
              <SpeakButtons text={card.en} />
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
                setFeedback(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) setFeedback(checkSentence(text, card));
              }}
            />

            <div className="mt-4 flex flex-wrap gap-2">
              <button className="btn-ghost" disabled={!text.trim()} onClick={() => setFeedback(checkSentence(text, card))}>
                <CheckCircle2 size={16} /> Verificar
              </button>
              <button className="btn-ghost" onClick={() => setShowHints((v) => !v)}>
                <Lightbulb size={16} /> Dica de estrutura
              </button>
              {text.trim() && <SpeakButtons text={text} size="sm" className="ml-1" />}
              <div className="flex-1" />
              <button className="btn-primary" disabled={!text.trim()} onClick={save}>
                <Save size={16} /> Salvar frase
              </button>
            </div>

            {feedback && (
              <ul className="mt-5 space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
                {feedback.map((f, i) => (
                  <li key={i} className="flex items-start gap-2">
                    {f.ok ? (
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                    ) : (
                      <CircleAlert size={16} className="mt-0.5 shrink-0 text-amber-600" />
                    )}
                    <span>{f.text}</span>
                  </li>
                ))}
                <li className="pt-1 text-xs text-muted">Verificação automática simples: confere a palavra, a pontuação e erros comuns.</li>
              </ul>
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
          {card.sentences.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Nenhuma frase salva ainda.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {card.sentences.map((s) => (
                <li key={s.id} className="group rounded-xl border border-line p-3">
                  <p className="text-sm leading-relaxed">{s.text}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">{new Date(s.createdAt).toLocaleDateString("pt-BR")}</span>
                    <div className="flex items-center gap-1">
                      <SpeakButtons text={s.text} size="sm" />
                      <button
                        aria-label="Apagar frase"
                        className="rounded-lg p-2 text-slate-300 hover:text-red-500"
                        onClick={() => deleteSentence(card.id, s.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
