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

export default function GrammarIndex() {
  const { ready, data } = useStore();
  if (!ready) return <Loading />;

  const doneCount = TOPICS.filter((t) => isDone(t, data.grammar[t.slug])).length;
  const next = TOPICS.find((t) => !isDone(t, data.grammar[t.slug]));
  const nextStarted = next && data.grammar[next.slug];

  return (
    <div>
      <PageHeader
        title="Gramática"
        subtitle="Aulas curtas com a regra, a fórmula e os erros mais comuns. Depois, exercícios que misturam a regra com as palavras do seu baralho."
      />

      {next && (
        <Link href={`/gramatica/${next.slug}`} className="surface group mb-10 flex items-center justify-between gap-4 p-5 transition hover:-translate-y-0.5 sm:p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{nextStarted ? "Continuar" : "Comece por aqui"}</p>
            <p className="mt-1 text-lg font-bold">{next.title}</p>
            <p className="mt-0.5 text-sm text-muted">{next.short}</p>
          </div>
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-white transition group-hover:translate-x-0.5">
            <ArrowRight size={18} />
          </span>
        </Link>
      )}

      <p className="mb-6 text-sm text-muted">
        {doneCount} de {TOPICS.length} tópicos concluídos
      </p>

      <div className="space-y-10">
        {LEVELS.map((level) => (
          <section key={level}>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">{level}</h2>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {TOPICS.filter((t) => t.level === level).map((t) => {
                const p = data.grammar[t.slug];
                const done = isDone(t, p);
                const seen = Math.min(p?.lessons ?? 0, t.lessons.length);
                return (
                  <li key={t.slug} className="min-w-0">
                    <Link href={`/gramatica/${t.slug}`} className="surface flex h-full flex-col p-5 transition hover:-translate-y-0.5">
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-semibold">{t.title}</span>
                        {done && (
                          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600" title="Concluído">
                            <Check size={14} />
                          </span>
                        )}
                      </div>
                      <span className="mt-1 text-sm text-muted">{t.short}</span>
                      <div className="mt-auto pt-4">
                        <div className="flex gap-1">
                          {t.lessons.map((_, k) => (
                            <span key={k} className={cn("h-1 flex-1 rounded-full", k < seen ? "bg-ink" : "bg-line")} />
                          ))}
                        </div>
                        <p className="mt-2 text-[11px] font-medium text-muted">
                          {seen}/{t.lessons.length} aulas
                          {p && p.rounds > 0 && ` · melhor prática ${Math.round(p.best * 100)}%`}
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
