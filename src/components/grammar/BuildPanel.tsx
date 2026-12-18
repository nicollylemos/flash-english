"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Loader2, Shuffle, Sparkles } from "lucide-react";
import type { Topic } from "@/lib/grammar";
import { cardsFor, getStructure } from "@/lib/structures";
import { verifySentence, type VerifyResult } from "@/lib/verify";
import { useStore } from "@/lib/store";
import type { Card } from "@/lib/types";
import { shuffle } from "@/lib/utils";
import { Formula } from "./LessonView";
import { SentenceFeedback } from "../SentenceFeedback";
import { SpeakButtons } from "../ui";

/**
 * Aba "Construir": mostra os modelos (fórmula + exemplos) de cada aula e pede
 * para a pessoa montar uma frase com a mesma estrutura usando uma palavra dos cards.
 */
export function BuildPanel({ topic }: { topic: Topic }) {
  const { cards, addSentence, logActivity } = useStore();
  const structure = getStructure(topic.slug);
  const models = topic.lessons.filter((l) => l.formula || l.examples?.length);
  const [model, setModel] = useState(0);
  const pool = useMemo(() => (structure ? cardsFor(structure, cards) : cards), [structure, cards]);
  const [card, setCard] = useState<Card | null>(null);
  const [text, setText] = useState("");
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!card && pool.length) setCard(shuffle(pool)[0]);
  }, [card, pool]);

  function another() {
    const next = shuffle(pool.filter((c) => c.id !== card?.id))[0] ?? card;
    setCard(next);
    setText("");
    setResult(null);
    setSaved(false);
  }

  async function check() {
    if (!card || !text.trim()) return;
    setChecking(true);
    const r = await verifySentence(text, card, structure);
    setResult(r);
    setChecking(false);
    logActivity([{ src: "grammar", score: r.status === "ok" ? 1 : r.status === "unsure" ? 0.5 : 0, tags: [topic.title], ref: topic.slug }]);
  }

  const lesson = models[model];

  return (
    <div className="space-y-6">
      {lesson && (
        <section className="surface p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Modelo</p>
            {models.length > 1 && (
              <div className="flex flex-wrap gap-1.5">
                {models.map((l, k) => (
                  <button
                    key={l.title}
                    onClick={() => setModel(k)}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${k === model ? "border-ink bg-ink text-white" : "border-line bg-white text-muted hover:text-ink"}`}
                  >
                    {k + 1}
                  </button>
                ))}
              </div>
            )}
          </div>
          <h2 className="mt-2 text-lg font-bold">{lesson.title}</h2>
          <p className="mt-1 text-sm text-muted">{lesson.rule}</p>
          {lesson.formula && (
            <div className="mt-4">
              <Formula parts={lesson.formula} />
            </div>
          )}
          {lesson.examples && (
            <ul className="mt-5 space-y-3">
              {lesson.examples.map((e) => (
                <li key={e.en} className="flex items-start justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3">
                  <span className="text-sm">
                    <span className="font-semibold">{e.en}</span>
                    <span className="mt-0.5 block text-xs text-muted">{e.pt}</span>
                  </span>
                  <SpeakButtons text={e.en} size="sm" className="shrink-0" />
                </li>
              ))}
            </ul>
          )}
          {structure && (
            <p className="mt-4 text-xs text-muted">
              <strong className="text-ink">Dica:</strong> {structure.tip}
            </p>
          )}
        </section>
      )}

      <section className="surface p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Sua vez</p>
            <p className="mt-1 text-sm">
              Monte uma frase {lesson ? `no modelo "${lesson.title}"` : `com ${topic.title}`}
              {card ? " usando:" : "."}
            </p>
          </div>
          {pool.length > 1 && (
            <button className="btn-ghost py-2" onClick={another}>
              <Shuffle size={15} /> Outra palavra
            </button>
          )}
        </div>
        {card && (
          <div className="mt-3 flex items-center gap-2">
            <span className="text-lg font-bold">{card.en}</span>
            <span className="text-sm text-muted">{card.pt}</span>
            <SpeakButtons text={card.en} size="sm" />
          </div>
        )}
        <form
          className="mt-4"
          onSubmit={(e) => {
            e.preventDefault();
            check();
          }}
        >
          <textarea
            className="input min-h-[90px] text-base"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setResult(null);
              setSaved(false);
            }}
            placeholder={lesson?.examples?.[0]?.en ?? "Write your sentence..."}
            spellCheck={false}
          />
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            {result && card && !saved && (
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  addSentence(card.id, text, result.status, structure?.id);
                  setSaved(true);
                }}
              >
                Salvar no card
              </button>
            )}
            {saved && (
              <span className="inline-flex items-center gap-1 self-center text-xs font-semibold text-emerald-700">
                <Check size={14} /> Salva no card
              </span>
            )}
            <button className="btn-primary" disabled={checking || !text.trim()}>
              {checking ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />} Verificar
            </button>
          </div>
        </form>
        {result && (
          <SentenceFeedback
            feedback={result.feedback}
            verdict={result.status}
            checking={checking}
            ltOk={result.ltOk}
            structureLine={
              structure
                ? result.structureMatch
                  ? { found: true, text: `${structure.title} encontrada: "${result.structureMatch}".` }
                  : { found: false, text: `Não encontrei ${structure.title.toLowerCase()} nessa frase. Fórmula: ${structure.formula.map((p) => p.replace(/^\[|\]$/g, "")).join(" ")}.` }
                : undefined
            }
          />
        )}
      </section>
    </div>
  );
}
