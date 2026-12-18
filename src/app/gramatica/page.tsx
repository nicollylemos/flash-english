"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { LEVELS, TOPICS, type Topic } from "@/lib/grammar";
import { useStore } from "@/lib/store";
import type { GrammarProgress } from "@/lib/types";
import { Loading, PageHeader } from "@/components/ui";
import { cn } from "@/lib/utils";

/** Concluído = viu todas as aulas e acertou 80%+ numa rodada. */
function isDone(t: Topic, p?: GrammarProgress) {
  return !!p && p.lessons >= t.lessons.length && p.best >= 0.8;
}

/** As três etapas de cada parada da trilha. */
function steps(t: Topic, p?: GrammarProgress) {
  return [
    { label: "Aprender", done: !!p && p.lessons >= t.lessons.length },
    { label: "Praticar", done: !!p && p.rounds > 0 },
    { label: "80% de acerto", done: !!p && p.best >= 0.8 },
  ];
}

export default function GrammarIndex() {
  const { ready, data } = useStore();
  if (!ready) return <Loading />;

  const doneCount = TOPICS.filter((t) => isDone(t, data.grammar[t.slug])).length;
  const currentIdx = TOPICS.findIndex((t) => !isDone(t, data.grammar[t.slug]));

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Trilha de gramática"
        subtitle="Siga na ordem: em cada parada você aprende a regra, constrói frases no modelo e faz uma rodada de exercícios (com ou sem tempo)."
      />

      <div className="mb-8">
        <div className="mb-2 flex justify-between text-xs font-semibold text-muted">
          <span>Seu progresso</span>
          <span>
            {doneCount} de {TOPICS.length}
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-ink transition-all" style={{ width: `${(doneCount / TOPICS.length) * 100}%` }} />
        </div>
      </div>

      {LEVELS.map((level) => (
        <section key={level} className="mb-4">
          <h2 className="mb-2 ml-14 text-xs font-semibold uppercase tracking-wide text-muted">{level}</h2>
          <ol>
            {TOPICS.map((t, idx) => ({ t, idx }))
              .filter(({ t }) => t.level === level)
              .map(({ t, idx }) => {
                const p = data.grammar[t.slug];
                const done = isDone(t, p);
                const current = idx === currentIdx;
                const ahead = currentIdx >= 0 && idx > currentIdx;
                const isLast = idx === TOPICS.length - 1;
                return (
                  <li key={t.slug} className="relative flex gap-4 pb-3">
                    {!isLast && (
                      <span className={cn("absolute left-[19px] top-10 w-0.5", done ? "bg-ink" : "bg-line")} style={{ bottom: "-4px" }} />
                    )}
                    <span
                      className={cn(
                        "relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 text-sm font-bold",
                        done && "border-ink bg-ink text-white",
                        current && "border-ink bg-white text-ink ring-4 ring-slate-100",
                        !done && !current && "border-line bg-white text-muted",
                      )}
                    >
                      {done ? <Check size={16} /> : idx + 1}
                    </span>
                    <Link
                      href={`/gramatica/${t.slug}`}
                      className={cn(
                        "surface group flex min-w-0 flex-1 items-center justify-between gap-3 p-4 transition hover:-translate-y-0.5",
                        current && "border-slate-400",
                        ahead && "opacity-70 hover:opacity-100",
                      )}
                    >
                      <span className="min-w-0">
                        {current && (
                          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-muted">{p ? "Continue daqui" : "Próxima parada"}</span>
                        )}
                        <span className="block font-semibold">{t.title}</span>
                        <span className="mt-0.5 block text-sm text-muted">{t.short}</span>
                        <span className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                          {steps(t, p).map((s) => (
                            <span key={s.label} className={cn("inline-flex items-center gap-1 text-[11px] font-medium", s.done ? "text-emerald-700" : "text-muted")}>
                              {s.done ? <Check size={11} /> : <span className="h-1.5 w-1.5 rounded-full bg-line" />}
                              {s.label}
                            </span>
                          ))}
                          {p && p.rounds > 0 && <span className="text-[11px] text-muted">melhor {Math.round(p.best * 100)}%</span>}
                        </span>
                      </span>
                      <ArrowRight size={16} className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-ink" />
                    </Link>
                  </li>
                );
              })}
          </ol>
        </section>
      ))}
    </div>
  );
}
