"use client";

import type { Card, Direction } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Highlight, SpeakButtons } from "./ui";

export function Flashcard({
  card,
  direction,
  flipped,
  onFlip,
}: {
  card: Card;
  direction: Direction;
  flipped: boolean;
  onFlip: () => void;
}) {
  const enFirst = direction === "en-pt";
  return (
    <div className="flip-scene">
      <div
        role="button"
        tabIndex={0}
        aria-label={flipped ? "Resposta" : "Clique para ver a resposta"}
        onClick={onFlip}
        onKeyDown={(e) => {
          if (e.key === "Enter") onFlip();
        }}
        className={cn("flip-inner grid cursor-pointer select-none outline-none", flipped && "is-flipped")}
      >
        {/* Frente */}
        <div className="flip-face surface flex min-h-[360px] flex-col items-center justify-center p-8 text-center [grid-area:1/1] sm:min-h-[420px]">
          <span className="chip mb-6">{enFirst ? "Inglês" : "Português"}</span>
          <p className="text-3xl font-bold tracking-tight sm:text-4xl">{enFirst ? card.en : card.pt}</p>
          {enFirst && <SpeakButtons text={card.en} className="mt-6" />}
          {card.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap justify-center gap-1.5">
              {card.tags.map((t) => (
                <span key={t} className="text-xs text-slate-400">#{t}</span>
              ))}
            </div>
          )}
          <p className="mt-auto pt-8 text-xs text-slate-400">toque para virar · espaço</p>
        </div>

        {/* Verso */}
        <div className="flip-face flip-back surface flex min-h-[360px] flex-col p-6 [grid-area:1/1] sm:min-h-[420px] sm:p-8">
          <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-start sm:text-left">
            {card.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={card.image} alt={card.en} className="h-32 w-32 shrink-0 rounded-2xl object-cover sm:h-36 sm:w-36" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-2xl font-bold tracking-tight sm:text-3xl">{card.en}</p>
              <p className="mt-1.5 text-lg text-muted">{card.pt}</p>
              <SpeakButtons text={card.en} className="mt-4" />
            </div>
          </div>

          {card.examples.length > 0 && (
            <ul className="mt-6 space-y-3 border-t border-line pt-5">
              {card.examples.map((ex, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-medium leading-snug">
                      <Highlight text={ex.en} word={card.en} />
                    </p>
                    {ex.pt && <p className="mt-0.5 text-sm text-muted">{ex.pt}</p>}
                  </div>
                  <SpeakButtons text={ex.en} size="sm" className="shrink-0" />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
