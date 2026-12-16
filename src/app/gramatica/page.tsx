import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TOPICS } from "@/lib/grammar";
import { PageHeader } from "@/components/ui";

export const metadata = { title: "Gramática — Flash English" };

export default function GrammarIndex() {
  return (
    <div>
      <PageHeader
        title="Gramática"
        subtitle="Regras explicadas de forma direta e exercícios que usam as palavras e frases do seu baralho."
      />
      <ul className="grid gap-3 sm:grid-cols-2">
        {TOPICS.map((t, i) => (
          <li key={t.slug}>
            <Link href={`/gramatica/${t.slug}`} className="surface group flex h-full items-start gap-4 p-5 transition hover:-translate-y-0.5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-sm font-bold tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="flex-1">
                <span className="flex items-center justify-between font-semibold">
                  {t.title}
                  <ArrowRight size={16} className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-ink" />
                </span>
                <span className="mt-1 block text-sm text-muted">{t.short}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
