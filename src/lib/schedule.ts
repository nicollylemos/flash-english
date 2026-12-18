import type { PlanItem, Schedule } from "./types";

export const WEEKDAYS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];

/** Atividades prontas do app; qualquer outro texto vira uma atividade livre. */
export const ACTIVITIES: { id: string; label: string; href: string }[] = [
  { id: "cards", label: "Revisar cards", href: "/estudar" },
  { id: "novos", label: "Cadastrar palavras novas", href: "/cards?novo=1" },
  { id: "escrever", label: "Escrever frases", href: "/escrever" },
  { id: "gramatica", label: "Gramática", href: "/gramatica" },
  { id: "texto", label: "Texto com palavras sorteadas", href: "/praticar/texto" },
  { id: "significados", label: "Significados", href: "/significados" },
  { id: "historias", label: "Histórias", href: "/historias" },
];

export function activityInfo(activity: string): { label: string; href?: string } {
  return ACTIVITIES.find((a) => a.id === activity) ?? { label: activity };
}

/** Índice do dia na semana começando na segunda (0) até domingo (6). */
export function weekdayIndex(d = new Date()): number {
  return (d.getDay() + 6) % 7;
}

export function emptySchedule(): Schedule {
  return { week: Array.from({ length: 7 }, () => []), done: {} };
}

/** Mantém só os últimos 60 dias de "feito". */
export function trimDone(done: Record<string, string[]>): Record<string, string[]> {
  const keys = Object.keys(done).sort().slice(-60);
  return Object.fromEntries(keys.map((k) => [k, done[k]]));
}

export function sanitizeSchedule(raw: unknown): Schedule {
  const s = raw as Partial<Schedule> | null | undefined;
  const base = emptySchedule();
  if (!s || typeof s !== "object") return base;
  const week = Array.isArray(s.week)
    ? base.week.map((_, i) =>
        (Array.isArray(s.week![i]) ? s.week![i] : []).filter(
          (it: PlanItem) => it && typeof it.id === "string" && typeof it.activity === "string",
        ),
      )
    : base.week;
  const done = s.done && typeof s.done === "object" ? trimDone(s.done) : {};
  return { week, done };
}
