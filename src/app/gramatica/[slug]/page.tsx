import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getTopic, TOPICS } from "@/lib/grammar";
import { ExercisePanel } from "@/components/ExercisePanel";
import { SpeakButtons } from "@/components/ui";

export function generateStaticParams() {
  return TOPICS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const topic = getTopic(slug);
  return { title: topic ? `${topic.title} — Flash English` : "Gramática" };
}

export default async function TopicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const topic = getTopic(slug);
  if (!topic) notFound();

  return (
    <div>
      <Link href="/gramatica" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft size={16} /> Gramática
      </Link>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{topic.title}</h1>
      <p className="mt-1.5 max-w-xl text-sm text-muted">{topic.short}</p>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="min-w-0 space-y-4">
          {topic.sections.map((s) => (
            <section key={s.title} className="surface p-6">
              <h2 className="text-lg font-bold">{s.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.body}</p>

              {s.table && (
                <div className="mt-4 overflow-x-auto rounded-xl border border-line">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-muted">
                      <tr>
                        {s.table[0].map((h, i) => (
                          <th key={i} className="whitespace-nowrap px-4 py-2.5 font-semibold">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {s.table.slice(1).map((row, i) => (
                        <tr key={i} className="border-t border-line">
                          {row.map((cell, j) => (
                            <td key={j} className={j === 0 ? "px-4 py-2.5 font-semibold" : "px-4 py-2.5 text-slate-600"}>{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {s.examples && (
                <ul className="mt-4 space-y-2.5">
                  {s.examples.map((ex) => (
                    <li key={ex.en} className="flex items-start justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3">
                      <div>
                        <p className="text-sm font-semibold">{ex.en}</p>
                        <p className="text-xs text-muted">{ex.pt}</p>
                      </div>
                      <SpeakButtons text={ex.en} size="sm" className="shrink-0" />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className="lg:sticky lg:top-24 lg:h-fit">
          <ExercisePanel slug={topic.slug} />
        </div>
      </div>
    </div>
  );
}
