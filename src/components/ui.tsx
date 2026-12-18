"use client";

import { Volume2, Snail } from "lucide-react";
import { speak } from "@/lib/tts";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-display font-extrabold uppercase tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-xl text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Loading() {
  return (
    <div className="grid place-items-center py-24">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-line border-t-ink" />
    </div>
  );
}

/** Botões de áudio: normal + lento. */
export function SpeakButtons({ text, size = "md", className }: { text: string; size?: "sm" | "md"; className?: string }) {
  const { settings } = useStore();
  const s = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  const icon = size === "sm" ? 15 : 18;
  const stop = (e: React.MouseEvent) => e.stopPropagation();
  return (
    <div className={cn("inline-flex items-center gap-1.5", className)} onClick={stop}>
      <button
        type="button"
        aria-label="Ouvir pronúncia"
        title="Ouvir"
        onClick={() => speak(text, { accent: settings.accent })}
        className={cn(s, "grid place-items-center rounded-full border border-line bg-white text-ink transition hover:bg-slate-50")}
      >
        <Volume2 size={icon} />
      </button>
      <button
        type="button"
        aria-label="Ouvir devagar"
        title="Ouvir devagar"
        onClick={() => speak(text, { accent: settings.accent, slow: true })}
        className={cn(s, "grid place-items-center rounded-full border border-line bg-white text-muted transition hover:bg-slate-50 hover:text-ink")}
      >
        <Snail size={icon} />
      </button>
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div className="inline-flex rounded-xl border border-line bg-white p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-lg px-3 py-1.5 text-xs font-semibold transition",
            value === o.value ? "bg-ink text-white" : "text-muted hover:text-ink",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="surface flex flex-col items-center px-6 py-14 text-center">
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mt-2 max-w-sm text-sm text-muted">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/** Destaca a palavra-alvo dentro de uma frase. */
export function Highlight({ text, word }: { text: string; word: string }) {
  const w = word.trim();
  if (!w) return <>{text}</>;
  const parts = text.split(new RegExp(`(${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\w*)`, "i"));
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rounded bg-amber-100 px-0.5 text-ink">
            {p}
          </mark>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}
