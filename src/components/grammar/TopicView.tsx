"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Hammer, ListChecks, PenLine, ScrollText } from "lucide-react";
import { getTopic, TOPICS } from "@/lib/grammar";
import { getStructure } from "@/lib/structures";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Formula, GrammarTable, LessonView } from "./LessonView";
import { ExercisePanel } from "../ExercisePanel";
import { BuildPanel } from "./BuildPanel";

type Tab = "learn" | "build" | "practice" | "summary";

const TABS: { id: Tab; label: string; icon: typeof BookOpen }[] = [
  { id: "learn", label: "Aprender", icon: BookOpen },
  { id: "build", label: "Construir", icon: Hammer },
  { id: "practice", label: "Praticar", icon: ListChecks },
  { id: "summary", label: "Resumo", icon: ScrollText },
];

export function TopicView({ slug }: { slug: string }) {
  const topic = getTopic(slug)!;
  const { ready, data, saveGrammar } = useStore();
  const progress = data.grammar[slug];
  const [tab, setTab] = useState<Tab>("learn");
  const [step, setStep] = useState(0);
  const [started, setStarted] = useState(false);

  // quem já viu todas as aulas cai direto na prática
  useEffect(() => {
    if (!ready || started) return;
    setStarted(true);
    if (progress && progress.lessons >= topic.lessons.length) setTab("practice");
  }, [ready, started, progress, topic.lessons.length]);

  useEffect(() => {
    if (ready && tab === "learn") saveGrammar(slug, { lessons: step + 1 });
  }, [ready, tab, step, slug, saveGrammar]);

  const idx = TOPICS.findIndex((t) => t.slug === slug);
  const nextTopic = TOPICS[idx + 1];
  const lesson = topic.lessons[step];
  const last = step === topic.lessons.length - 1;

  function go(n: number) {
    setStep(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/gramatica" className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft size={16} /> Gramática
      </Link>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{topic.level}</p>
      <h1 className="mt-1 text-2xl font-display font-extrabold uppercase tracking-tight sm:text-3xl">{topic.title}</h1>
      <p className="mt-1.5 text-sm text-muted">{topic.short}</p>

      <div className="mt-6 grid grid-cols-4 gap-1 rounded-xl border border-line bg-white p-1">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition sm:text-sm",
              tab === id ? "bg-ink text-white" : "text-muted hover:text-ink",
            )}
          >
            <Icon size={15} className="hidden sm:block" /> {label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "learn" && (
          <section className="surface p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-semibold text-muted">
                Aula {step + 1} de {topic.lessons.length}
              </span>
              <div className="flex gap-1.5">
                {topic.lessons.map((l, k) => (
                  <button
                    key={l.title}
                    aria-label={`Aula ${k + 1}: ${l.title}`}
                    onClick={() => go(k)}
                    className={cn("h-1.5 w-6 rounded-full transition", k === step ? "bg-ink" : k < step ? "bg-slate-400" : "bg-line")}
                  />
                ))}
              </div>
            </div>
            <h2 className="mt-3 text-xl font-bold tracking-tight">{lesson.title}</h2>
            <div className="mt-4">
              <LessonView key={step} lesson={lesson} />
            </div>

            <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-5">
              <button className="btn-ghost" disabled={step === 0} onClick={() => go(step - 1)}>
                <ArrowLeft size={16} /> Anterior
              </button>
              {last ? (
                <button className="btn-primary" onClick={() => setTab("build")}>
                  Construir frases <ArrowRight size={16} />
                </button>
              ) : (
                <button className="btn-primary" onClick={() => go(step + 1)}>
                  Próxima <ArrowRight size={16} />
                </button>
              )}
            </div>
          </section>
        )}

        {tab === "build" && (
          <>
            <BuildPanel topic={topic} />
            <button className="btn-primary mt-6 w-full" onClick={() => setTab("practice")}>
              Ir para os exercícios <ArrowRight size={16} />
            </button>
          </>
        )}

        {tab === "practice" && <ExercisePanel slug={slug} />}

        {tab === "summary" && (
          <section className="surface divide-y divide-line">
            {topic.lessons.map((l, k) => (
              <div key={l.title} className="space-y-3 p-6">
                <h2 className="font-bold">
                  <span className="mr-2 text-muted">{k + 1}.</span>
                  {l.title}
                </h2>
                <p className="text-sm leading-relaxed text-slate-600">{l.rule}</p>
                {l.formula && <Formula parts={l.formula} />}
                {l.table && <GrammarTable rows={l.table} />}
                {l.mistakes && (
                  <ul className="space-y-1 text-sm">
                    {l.mistakes.map((m) => (
                      <li key={m.wrong}>
                        <span className="text-red-600 line-through decoration-red-300">{m.wrong}</span>
                        <span className="mx-2 text-slate-300">→</span>
                        <span className="font-semibold text-emerald-700">{m.right}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </section>
        )}
      </div>

      {getStructure(slug) && (
        <Link
          href={`/escrever?estrutura=${slug}`}
          className="surface mt-6 flex items-center justify-between gap-4 px-5 py-4 text-sm transition hover:-translate-y-0.5"
        >
          <span className="flex items-center gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-ink">
              <PenLine size={16} />
            </span>
            <span>
              <span className="block font-semibold">Escrever frases com {topic.title}</span>
              <span className="block text-muted">Use a estrutura com as palavras dos seus cards.</span>
            </span>
          </span>
          <ArrowRight size={16} className="shrink-0 text-muted" />
        </Link>
      )}

      {nextTopic && (
        <Link href={`/gramatica/${nextTopic.slug}`} className="mt-6 flex items-center justify-between rounded-2xl border border-dashed border-line px-5 py-4 text-sm transition hover:border-slate-400">
          <span>
            <span className="text-muted">Próximo tópico: </span>
            <span className="font-semibold">{nextTopic.title}</span>
          </span>
          <ArrowRight size={16} className="text-muted" />
        </Link>
      )}
    </div>
  );
}
