export type Rating = "again" | "hard" | "good";

export type Direction = "en-pt" | "pt-en";

export type Accent = "en-US" | "en-GB";

export interface Example {
  en: string;
  pt: string;
}

export interface UserSentence {
  id: string;
  text: string;
  createdAt: number;
  /** resultado da verificação ao salvar: ok, unsure (revisar) ou error */
  status?: "ok" | "unsure" | "error";
}

export interface SrsState {
  /** posição na escada de intervalos (0 = novo/reiniciado) */
  step: number;
  /** timestamp (ms) da próxima revisão */
  due: number;
  /** intervalo atual em dias */
  interval: number;
  reviews: number;
  lapses: number;
  lastReview?: number;
}

export interface Card {
  id: string;
  en: string;
  pt: string;
  examples: Example[];
  image?: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
  srs: SrsState;
  sentences: UserSentence[];
}

export interface Settings {
  direction: Direction;
  accent: Accent;
  newPerSession: number;
}

export interface GrammarProgress {
  /** quantas aulas da aba Aprender já foram vistas */
  lessons: number;
  /** melhor acerto (0–1) numa rodada de prática */
  best: number;
  rounds: number;
  at: number;
}

export interface AppData {
  version: 1;
  cards: Card[];
  settings: Settings;
  /** dias (YYYY-MM-DD) com pelo menos uma revisão */
  studyDays: string[];
  grammar: Record<string, GrammarProgress>;
}

export type CardInput = Pick<Card, "en" | "pt" | "examples" | "image" | "tags">;
