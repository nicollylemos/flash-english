import type { Card, Rating, SrsState } from "./types";

const DAY = 24 * 60 * 60 * 1000;

/** Escada do "Lembro": 7 ➔ 15 ➔ 30 ➔ 60 ➔ 90 ➔ 120 ➔ 180 dias (depois cresce 1.5x). */
export const LADDER = [7, 15, 30, 60, 90, 120, 180];

/** Quantos cards o "Não lembro" espera para voltar na mesma sessão. */
export const RELEARN_GAP = 3;

export function newSrs(now = Date.now()): SrsState {
  return { step: 0, due: now, interval: 0, reviews: 0, lapses: 0 };
}

function goodInterval(step: number, current: number): number {
  if (step < LADDER.length) return LADDER[step];
  return Math.round(Math.max(current, LADDER[LADDER.length - 1]) * 1.5);
}

function hardInterval(step: number): number {
  return step <= 1 ? 1 : 3;
}

/** Retorna o novo estado do card após a avaliação. */
export function schedule(srs: SrsState, rating: Rating, now = Date.now()): SrsState {
  const base = { ...srs, reviews: srs.reviews + 1, lastReview: now };
  if (rating === "again") {
    return { ...base, step: 0, interval: 0, due: now, lapses: srs.lapses + 1 };
  }
  if (rating === "hard") {
    const interval = hardInterval(srs.step);
    return { ...base, step: Math.max(0, srs.step - 1), interval, due: now + interval * DAY };
  }
  const interval = goodInterval(srs.step, srs.interval);
  return { ...base, step: srs.step + 1, interval, due: now + interval * DAY };
}

/** Texto curto mostrando o que cada botão vai fazer. */
export function previewLabel(srs: SrsState, rating: Rating): string {
  if (rating === "again") return "nesta sessão";
  const days = rating === "hard" ? hardInterval(srs.step) : goodInterval(srs.step, srs.interval);
  return formatDays(days);
}

export function formatDays(days: number): string {
  if (days < 1) return "hoje";
  if (days === 1) return "1 dia";
  if (days < 30) return `${days} dias`;
  const months = Math.round((days / 30) * 10) / 10;
  return months === 1 ? "1 mês" : `${String(months).replace(".", ",")} meses`;
}

export type CardStatus = "new" | "learning" | "review" | "mastered";

export function cardStatus(card: Card): CardStatus {
  const { srs } = card;
  if (srs.reviews === 0) return "new";
  if (srs.interval >= 60) return "mastered";
  if (srs.step >= 2) return "review";
  return "learning";
}

export const STATUS_LABEL: Record<CardStatus, string> = {
  new: "Novo",
  learning: "Aprendendo",
  review: "Revisão",
  mastered: "Dominado",
};

export function isDue(card: Card, now = Date.now()): boolean {
  return card.srs.reviews > 0 && card.srs.due <= now;
}

/** Monta a fila da sessão: vencidos primeiro (mais atrasados antes), depois novos. */
export function buildQueue(cards: Card[], newLimit: number, now = Date.now()): string[] {
  const due = cards.filter((c) => isDue(c, now)).sort((a, b) => a.srs.due - b.srs.due);
  const fresh = cards
    .filter((c) => c.srs.reviews === 0)
    .sort((a, b) => a.createdAt - b.createdAt)
    .slice(0, Math.max(0, newLimit));
  return [...due, ...fresh].map((c) => c.id);
}

/** Prioridade para o treino de escrita: quem está aprendendo e tem menos frases. */
export function writingPriority(card: Card): number {
  const status = cardStatus(card);
  const statusWeight = { learning: 0, new: 1, review: 2, mastered: 3 }[status];
  return statusWeight * 10 + Math.min(card.sentences.length, 9) - card.srs.lapses * 2;
}
