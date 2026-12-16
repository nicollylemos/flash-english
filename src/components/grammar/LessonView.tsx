"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import type { Lesson } from "@/lib/grammar";
import { cn } from "@/lib/utils";
import { SpeakButtons } from "../ui";

/** Fórmula em blocos: "[x]" é destaque, "+", "/", "," são conectores. */
export function Formula({ parts }: { parts: string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {parts.map((p, i) => {
        if (/^[+/,]$/.test(p)) return <span key={i} className="px-0.5 text-sm font-semibold text-slate-400">{p}</span>;
        const strong = p.startsWith("[") && p.endsWith("]");
        return (
          <span
            key={i}
            className={cn(
              "rounded-lg px-2.5 py-1 text-sm font-semibold",
              strong ? "bg-ink text-white" : "border border-line bg-white text-ink",
            )}
          >
            {strong ? p.slice(1, -1) : p}
          </span>
        );
      })}
    </div>
  );
}

export function GrammarTable({ rows }: { rows: string[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-muted">
          <tr>
            {rows[0].map((h, i) => (
              <th key={i} className="whitespace-nowrap px-4 py-2.5 font-semibold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.slice(1).map((row, i) => (
            <tr key={i} className="border-t border-line">
              {row.map((cell, j) => (
                <td key={j} className={j === 0 ? "px-4 py-2.5 font-semibold" : "px-4 py-2.5 text-slate-600"}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
      {children}
    </div>
  );
}

function QuickCheck({ check }: { check: NonNullable<Lesson["check"]> }) {
  const [picked, setPicked] = useState<string | null>(null);
  const right = picked === check.answer;
  return (
    <div className="rounded-2xl border border-line bg-slate-50 p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">Teste rápido</p>
      <p className="mt-2 font-semibold">{check.prompt.replace("___", "_____")}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {check.options.map((o) => (
          <button
            key={o}
            disabled={!!picked}
            onClick={() => setPicked(o)}
            className={cn(
              "rounded-xl border px-3.5 py-2 text-sm font-medium transition",
              !picked && "border-line bg-white hover:border-slate-400",
              picked && o === check.answer && "border-emerald-400 bg-emerald-50 text-emerald-800",
              picked === o && o !== check.answer && "border-red-300 bg-red-50 text-red-700",
              picked && picked !== o && o !== check.answer && "border-line bg-white opacity-50",
            )}
          >
            {o}
          </button>
        ))}
      </div>
      {picked && (
        <p className={cn("mt-3 flex items-start gap-1.5 text-sm", right ? "text-emerald-700" : "text-red-700")}>
          {right ? <Check size={16} className="mt-0.5 shrink-0" /> : <X size={16} className="mt-0.5 shrink-0" />}
          <span>
            <strong>{right ? "Isso!" : "Quase."}</strong> {check.explain}
          </span>
        </p>
      )}
      {picked && !right && (
        <button className="mt-2 text-xs font-semibold text-muted hover:text-ink" onClick={() => setPicked(null)}>
          tentar de novo
        </button>
      )}
    </div>
  );
}

export function LessonView({ lesson }: { lesson: Lesson }) {
  return (
    <div className="space-y-7">
      <p className="text-[17px] leading-relaxed text-slate-700">{lesson.rule}</p>

      {lesson.formula && (
        <Block label="Fórmula">
          <Formula parts={lesson.formula} />
        </Block>
      )}

      {lesson.signals && (
        <Block label="Palavras que indicam">
          <div className="flex flex-wrap gap-1.5">
            {lesson.signals.map((s) => (
              <span key={s} className="chip">{s}</span>
            ))}
          </div>
        </Block>
      )}

      {lesson.table && <GrammarTable rows={lesson.table} />}

      {lesson.examples && (
        <Block label="Exemplos">
          <ul className="space-y-2">
            {lesson.examples.map((ex) => (
              <li key={ex.en} className="flex items-start justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold">{ex.en}</p>
                  <p className="text-xs text-muted">{ex.pt}</p>
                </div>
                <SpeakButtons text={ex.en} size="sm" className="shrink-0" />
              </li>
            ))}
          </ul>
        </Block>
      )}

      {lesson.mistakes && (
        <Block label="Erros comuns">
          <ul className="space-y-2">
            {lesson.mistakes.map((m) => (
              <li key={m.wrong} className="rounded-xl border border-line px-4 py-3 text-sm">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="flex items-center gap-1 text-red-600">
                    <X size={14} /> <span className="line-through decoration-red-300">{m.wrong}</span>
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-emerald-700">
                    <Check size={14} /> {m.right}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted">{m.why}</p>
              </li>
            ))}
          </ul>
        </Block>
      )}

      {lesson.check && <QuickCheck key={lesson.title} check={lesson.check} />}
    </div>
  );
}
