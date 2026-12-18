"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Headphones } from "lucide-react";
import { STORIES } from "@/lib/stories";
import { useStore } from "@/lib/store";
import { Loading, PageHeader } from "@/components/ui";

export default function StoriesPage() {
  const { ready, data } = useStore();
  if (!ready) return <Loading />;
  const doneBy = (id: string) => new Set(data.log.filter((e) => e.src === "story" && e.ref?.startsWith(id + "#")).map((e) => e.ref)).size;

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/praticar" className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft size={16} /> Praticar
      </Link>
      <PageHeader
        title="Histórias"
        subtitle="Ouça histórias curtas, tente traduzir cada frase e veja, bloco por bloco, como ela foi montada. Toque em qualquer palavra para ouvir a pronúncia."
      />
      <ul className="space-y-3">
        {STORIES.map((s) => {
          const done = doneBy(s.id);
          return (
            <li key={s.id}>
              <Link href={`/historias/${s.id}`} className="surface group flex items-center gap-4 p-5 transition hover:-translate-y-0.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-100 text-ink">
                  <Headphones size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-semibold">{s.title}</span>
                    <span className="text-sm text-muted">{s.pt}</span>
                  </span>
                  <span className="mt-0.5 block text-sm text-muted">{s.summary}</span>
                  <span className="mt-2 flex flex-wrap gap-2">
                    <span className="chip">{s.level}</span>
                    <span className="chip">{s.focus}</span>
                    <span className="chip">
                      {done}/{s.sentences.length} frases traduzidas
                    </span>
                  </span>
                </span>
                <ArrowRight size={16} className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-ink" />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
