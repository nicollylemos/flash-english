"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeftRight, Bookmark, Check, ChevronDown, RotateCcw, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { buildQueue, isDue, previewLabel, RELEARN_GAP } from "@/lib/srs";
import { cn, shuffle } from "@/lib/utils";
import { Flashcard } from "@/components/Flashcard";
import { EmptyState, Loading, PageHeader, Segmented } from "@/components/ui";
import type { Card, Direction, Rating } from "@/lib/types";

type Session = { queue: string[]; total: number; done: number; tally: Record<Rating, number>; flagged?: boolean };

const EMPTY_TALLY: Record<Rating, number> = { again: 0, hard: 0, good: 0 };

export default function StudyPage() {
  const { ready, cards, settings, rateCard, updateSettings, toggleFlag } = useStore();
  const [session, setSession] = useState<Session | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [direction, setDirection] = useState<Direction>(settings.direction);

  useEffect(() => setDirection(settings.direction), [settings.direction]);

  // categorias escolhidas (vazio = todas)
  const studyTags = settings.studyTags ?? [];
  const tagKey = studyTags.join("|");
  const pool = useMemo(
    () => (studyTags.length ? cards.filter((c) => c.tags.some((t) => studyTags.includes(t))) : cards),
    [cards, tagKey], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const flaggedCount = useMemo(() => cards.filter((c) => c.flagged).length, [cards]);

  const start = useCallback(
    (mode: "due" | "all" | "flagged") => {
      const queue =
        mode === "due"
          ? buildQueue(pool, settings.newPerSession)
          : mode === "flagged"
            ? shuffle(cards.filter((c) => c.flagged).map((c) => c.id))
            : shuffle(pool.map((c) => c.id)).slice(0, 30);
      setSession({ queue, total: queue.length, done: 0, tally: { ...EMPTY_TALLY }, flagged: mode === "flagged" });
      setFlipped(false);
    },
    [pool, cards, settings.newPerSession],
  );

  // trocou as categorias: recomeça a sessão com o novo filtro
  useEffect(() => {
    setSession(null);
  }, [tagKey]);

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
      } else if (e.key === "m" || e.key === "M") toggleFlag(current.id);
      else if (flipped && e.key === "1") rate("again");
      else if (flipped && e.key === "2") rate("hard");
      else if (flipped && e.key === "3") rate("good");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, flipped, rate, toggleFlag]);

  if (!ready || !session) return <Loading />;

  const categoryFilter = (
    <CategoryFilter cards={cards} selected={studyTags} onChange={(tags) => updateSettings({ studyTags: tags })} />
  );

  const flaggedButton =
    flaggedCount > 0 && !session.flagged ? (
      <button
        onClick={() => start("flagged")}
        className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink"
      >
        <Bookmark size={14} /> Marcadas <span className="opacity-60">{flaggedCount}</span>
      </button>
    ) : null;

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
        <PageHeader
          title="Estudar"
          action={
            <div className="flex flex-wrap items-center gap-2">
              {categoryFilter}
              {directionToggle}
            </div>
          }
        />
        <EmptyState
          title={studied && session.flagged ? "Revisão das marcadas concluída" : studied ? "Sessão concluída" : studyTags.length ? "Nada para revisar nessas categorias" : "Nada para revisar agora"}
          text={
            studied
              ? `Você respondeu ${session.done} vez(es): ${session.tally.good} lembro, ${session.tally.hard} revisar, ${session.tally.again} não lembro.`
              : "Todas as revisões estão em dia. Você pode treinar mesmo assim (isso adianta as revisões)."
          }
          action={
            <div className="flex flex-wrap justify-center gap-2">
              {flaggedCount > 0 && (
                <button className="btn-ghost" onClick={() => start("flagged")}>
                  <Bookmark size={16} /> Revisar marcadas ({flaggedCount})
                </button>
              )}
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
          {session.flagged && (
            <button onClick={() => start("due")} className="chip ml-1 gap-1 hover:text-ink" title="Sair das marcadas">
              <Bookmark size={12} /> só marcadas <X size={12} />
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {flaggedButton}
          {!session.flagged && categoryFilter}
          {directionToggle}
        </div>
      </div>

      <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-ink transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>

      <Flashcard key={current.id + session.done} card={current} direction={direction} flipped={flipped} onFlip={() => setFlipped((f) => !f)} />

      <div className="mt-3 flex justify-center">
        <button
          onClick={() => toggleFlag(current.id)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition",
            current.flagged ? "text-ink" : "text-muted hover:text-ink",
          )}
          title="Marcar pra revisar depois (tecla M)"
        >
          <Bookmark size={14} className={cn(current.flagged && "fill-current")} />
          {current.flagged ? "Marcada pra revisar" : "Marcar pra revisar"}
        </button>
      </div>

      <div className="mt-4">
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

/** Escolha de categorias para a sessão (uma, várias ou todas), com quantos cards há para hoje em cada. */
function CategoryFilter({ cards, selected, onChange }: { cards: Card[]; selected: string[]; onChange: (tags: string[]) => void }) {
  const [open, setOpen] = useState(false);
  const tags = useMemo(() => {
    const now = Date.now();
    const map = new Map<string, number>();
    for (const c of cards) {
      const pending = isDue(c, now) || c.srs.reviews === 0 ? 1 : 0;
      for (const t of c.tags) map.set(t, (map.get(t) ?? 0) + pending);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0], "pt-BR"));
  }, [cards]);

  const label = selected.length === 0 ? "Todas as categorias" : selected.length === 1 ? selected[0] : `${selected[0]} +${selected.length - 1}`;
  const toggle = (t: string) => onChange(selected.includes(t) ? selected.filter((x) => x !== t) : [...selected, t]);

  if (tags.length === 0) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="inline-flex max-w-[220px] items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink"
        aria-expanded={open}
      >
        <span className="truncate">{label}</span>
        <ChevronDown size={14} className={cn("shrink-0 transition", open && "rotate-180")} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-30 bg-black/30 sm:bg-transparent" onClick={() => setOpen(false)} />
          <div className="fixed inset-x-0 bottom-0 z-40 max-h-[75vh] overflow-y-auto rounded-t-3xl border border-line bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-card sm:absolute sm:inset-x-auto sm:bottom-auto sm:right-0 sm:mt-2 sm:max-h-[60vh] sm:w-[320px] sm:rounded-2xl sm:p-3">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line sm:hidden" />
            <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-muted">Estudar</p>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => onChange([])}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-semibold transition",
                  selected.length === 0 ? "border-ink bg-ink text-white" : "border-line bg-white text-muted hover:text-ink",
                )}
              >
                Todas
              </button>
              {tags.map(([t, n]) => (
                <button
                  key={t}
                  onClick={() => toggle(t)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-semibold transition",
                    selected.includes(t) ? "border-ink bg-ink text-white" : "border-line bg-white text-muted hover:text-ink",
                  )}
                >
                  {t}
                  {n > 0 && <span className="ml-1 opacity-60">{n}</span>}
                </button>
              ))}
            </div>
            <p className="mt-3 px-1 text-[11px] text-muted">Pode escolher várias. O número é quantos cards dessa categoria estão para hoje.</p>
            <button className="btn-primary mt-4 w-full sm:hidden" onClick={() => setOpen(false)}>Pronto</button>
          </div>
        </>
      )}
    </div>
  );
}
