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
  /** estrutura treinada (id de STRUCTURES), quando a frase veio do treino por estrutura */
  structure?: string;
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
  /** marcada pra revisar à parte (palavra com dificuldade) */
  flagged?: boolean;
}

export interface Settings {
  direction: Direction;
  accent: Accent;
  newPerSession: number;
  /** categorias escolhidas para estudar; vazio = todas */
  studyTags: string[];
}

export interface GrammarProgress {
  /** quantas aulas da aba Aprender já foram vistas */
  lessons: number;
  /** melhor acerto (0–1) numa rodada de prática */
  best: number;
  rounds: number;
  at: number;
}

/** De onde veio a resposta registrada nos relatórios. */
export type ActivitySource = "card" | "grammar" | "meanings" | "text" | "story";

export interface ActivityEvent {
  at: number;
  src: ActivitySource;
  /** 1 = acertou, 0.5 = com dificuldade, 0 = errou */
  score: number;
  /** categorias (tags do card, tópico, "Significados"...) */
  tags: string[];
  /** id do card, slug do tópico, palavra ou id da história */
  ref?: string;
}

/** Uma atividade planejada num dia da semana. */
export interface PlanItem {
  id: string;
  /** id de ACTIVITIES (lib/schedule) ou um texto livre */
  activity: string;
  minutes?: number;
}

export interface Schedule {
  /** 7 listas, de segunda (0) a domingo (6) */
  week: PlanItem[][];
  /** dia (YYYY-MM-DD) -> ids dos itens marcados como feitos */
  done: Record<string, string[]>;
}

export type Slot = "hat" | "glasses" | "neck" | "body" | "bg";

export interface PointsEntry {
  at: number;
  amount: number;
  reason: string;
}

/** Perfil com pontos, personagem e tema. */
export interface Profile {
  name: string;
  /** saldo disponível pra gastar */
  points: number;
  /** total já ganho (define o nível) */
  earned: number;
  owned: string[];
  equipped: Partial<Record<Slot, string>>;
  palette: string;
  /** dia (YYYY-MM-DD) do último bônus diário */
  lastBonus?: string;
  history: PointsEntry[];
}

export interface AppData {
  version: 1;
  cards: Card[];
  settings: Settings;
  /** dias (YYYY-MM-DD) com pelo menos uma revisão */
  studyDays: string[];
  grammar: Record<string, GrammarProgress>;
  /** histórico de respostas usado nos relatórios (mais recentes no fim) */
  log: ActivityEvent[];
  schedule: Schedule;
  profile: Profile;
}

export type CardInput = Pick<Card, "en" | "pt" | "examples" | "image" | "tags">;
