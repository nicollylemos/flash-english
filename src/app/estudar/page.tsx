"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeftRight, Check, RotateCcw, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { buildQueue, previewLabel, RELEARN_GAP } from "@/lib/srs";
import { shuffle } from "@/lib/utils";
import { Flashcard } from "@/components/Flashcard";
import { EmptyState, Loading, PageHeader, Segmented } from "@/components/ui";
import type { Direction, Rating } from "@/lib/types";

type Session = { queue: string[]; total: number; done: number; tally: Record<Rating, number> };

const EMPTY_TALLY: Record<Rating, number> = { again: 0, hard: 0, good: 0 };

export default function StudyPage() {
  const { ready, cards, settings, rateCard, updateSettings } = useStore();
  const [session, setSession] = useState<Session | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [direction, setDirection] = useState<Direction>(settings.direction);

  useEffect(() => setDirection(settings.direction), [settings.direction]);

  const start = useCallback(
    (mode: "due" | "all") => {
      const queue = mode === "due" ? buildQueue(cards, settings.newPerSession) : shuffle(cards.map((c) => c.id)).slice(0, 30);
      setSession({ queue, total: queue.length, done: 0, tally: { ...EMPTY_TALLY } });
      setFlipped(false);
    },
    [cards, settings.newPerSession],
  );

  // inicia automaticamente com os cards do dia
  useEffect(() => {
    if (ready && !session) start("due");
  }, [ready, session, start]);

  const current = useMemo(() => {
    const id = session?.queue[0];
    return id ? cards.find((c) => c.id === id) : undefined;
  }, [session, cards]);

  const rate = useCallback(
    (rating: Rating) => {
      if (!current || !session) return;
      rateCard(current.id, rating);
      const rest = session.queue.slice(1);
      if (rating === "again") rest.splice(Math.min(RELEARN_GAP, rest.length), 0, current.id);
      setSession({
        queue: rest,
        total: rating === "again" ? session.total + 1 : session.total,
        done: session.done + 1,
        tally: { ...session.tally, [rating]: session.tally[rating] + 1 },
      });
      setFlipped(false);
    },
    [current, session, rateCard],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!current || (e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped && e.key === "1") rate("again");
      else if (flipped && e.key === "2") rate("hard");
      else if (flipped && e.key === "3") rate("good");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, flipped, rate]);

  if (!ready || !session) return <Loading />;

  const directionToggle = (
    <Segmented<Direction>
      value={direction}
      onChange={(d) => {
        setDirection(d);
        updateSettings({ direction: d });
      }}
      options={[
        { value: "en-pt", label: "EN ➔ PT" },
        { value: "pt-en", label: "PT ➔ EN" },
      ]}
    />
  );

  if (cards.length === 0) {
    return (
      <EmptyState
        title="Sem cards para estudar"
        text="Cadastre algumas palavras primeiro."
        action={<Link href="/cards?novo=1" className="btn-primary">Criar card</Link>}
      />
    );
  }

  if (!current) {
    const studied = session.done > 0;
    return (
      <div>
        <PageHeader title="Estudar" action={directionToggle} />
        <EmptyState
          title={studied ? "Sessão concluída" : "Nada para revisar agora"}
          text={
            studied
              ? `Você respondeu ${session.done} vez(es): ${session.tally.good} lembro, ${session.tally.hard} revisar, ${session.tally.again} não lembro.`
              : "Todas as revisões estão em dia. Você pode treinar mesmo assim (isso adianta as revisões)."
          }
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <button className="btn-ghost" onClick={() => start("all")}>
                <RotateCcw size={16} /> Treinar cards aleatórios
              </button>
              <Link href="/escrever" className="btn-primary">Treinar frases</Link>
            </div>
          }
        />
      </div>
    );
  }

  const progress = session.total ? Math.min(100, (session.done / session.total) * 100) : 0;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-muted">
          <ArrowLeftRight size={16} />
          {session.queue.length} restante(s)
        </div>
        {directionToggle}
      </div>

      <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-ink transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>

      <Flashcard key={current.id + session.done} card={current} direction={direction} flipped={flipped} onFlip={() => setFlipped((f) => !f)} />

      <div className="mt-6">
        {flipped ? (
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <RateBtn label="Não lembro" hint={previewLabel(current.srs, "again")} kbd="1" onClick={() => rate("again")} tone="red" icon={<X size={16} />} />
            <RateBtn label="Revisar" hint={previewLabel(current.srs, "hard")} kbd="2" onClick={() => rate("hard")} tone="amber" icon={<RotateCcw size={16} />} />
            <RateBtn label="Lembro" hint={previewLabel(current.srs, "good")} kbd="3" onClick={() => rate("good")} tone="green" icon={<Check size={16} />} />
          </div>
        ) : (
          <button className="btn-primary w-full py-3.5" onClick={() => setFlipped(true)}>
            Mostrar resposta
          </button>
        )}
      </div>
    </div>
  );
}

const TONES = {
  red: "hover:border-red-200 hover:bg-red-50 text-red-600",
  amber: "hover:border-amber-200 hover:bg-amber-50 text-amber-700",
  green: "hover:border-emerald-200 hover:bg-emerald-50 text-emerald-700",
};

function RateBtn({
  label,
  hint,
  kbd,
  onClick,
  tone,
  icon,
}: {
  label: string;
  hint: string;
  kbd: string;
  onClick: () => void;
  tone: keyof typeof TONES;
  icon: React.ReactNode;
}) {
  return (
    <button onClick={onClick} className={`surface flex flex-col items-center gap-1 px-2 py-3.5 transition active:scale-[0.98] ${TONES[tone]}`}>
      <span className="flex items-center gap-1.5 text-sm font-bold">
        {icon} {label}
      </span>
      <span className="text-[11px] font-medium text-muted">
        {hint} <span className="hidden text-slate-300 sm:inline">· {kbd}</span>
      </span>
    </button>
  );
}
