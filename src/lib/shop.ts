import type { Profile, Slot } from "./types";

export interface ShopItem {
  id: string;
  slot: Slot;
  name: string;
  price: number;
}

export const SLOT_LABEL: Record<Slot, string> = {
  hat: "Cabeça",
  glasses: "Óculos",
  neck: "Pescoço",
  body: "Roupa",
  bg: "Fundo",
};

export const ITEMS: ShopItem[] = [
  { id: "laco", slot: "hat", name: "Laço", price: 60 },
  { id: "bone", slot: "hat", name: "Boné", price: 80 },
  { id: "gorro", slot: "hat", name: "Gorro de lã", price: 100 },
  { id: "formatura", slot: "hat", name: "Capelo de formatura", price: 180 },
  { id: "coroa", slot: "hat", name: "Coroa", price: 300 },

  { id: "redondos", slot: "glasses", name: "Óculos redondos", price: 80 },
  { id: "escuros", slot: "glasses", name: "Óculos escuros", price: 120 },
  { id: "coracao", slot: "glasses", name: "Óculos de coração", price: 150 },

  { id: "gravata", slot: "neck", name: "Gravata borboleta", price: 60 },
  { id: "cachecol", slot: "neck", name: "Cachecol", price: 90 },
  { id: "colar", slot: "neck", name: "Colar de estrela", price: 120 },

  { id: "listrada", slot: "body", name: "Camiseta listrada", price: 100 },
  { id: "moletom", slot: "body", name: "Moletom", price: 150 },
  { id: "sueter-en", slot: "body", name: "Suéter EN", price: 220 },

  { id: "bg-padrao", slot: "bg", name: "Simples", price: 0 },
  { id: "bg-ceu", slot: "bg", name: "Céu", price: 80 },
  { id: "bg-por-do-sol", slot: "bg", name: "Pôr do sol", price: 120 },
  { id: "bg-noite", slot: "bg", name: "Noite estrelada", price: 160 },
  { id: "bg-biblioteca", slot: "bg", name: "Biblioteca", price: 220 },
  { id: "bg-cidade", slot: "bg", name: "Cidade inglesa", price: 320 },
];

type Vars = { page: string; white: string; ink: string; muted: string; line: string };

export interface Palette {
  id: string;
  name: string;
  price: number;
  /** destaque: aparece como tema especial na loja */
  special?: boolean;
  light: Vars;
  dark: Vars;
}

export const PALETTES: Palette[] = [
  {
    id: "padrao",
    name: "Padrão",
    price: 0,
    light: { page: "248 250 252", white: "255 255 255", ink: "15 23 42", muted: "100 116 139", line: "226 232 240" },
    dark: { page: "14 16 20", white: "24 27 33", ink: "236 238 242", muted: "148 155 168", line: "42 47 56" },
  },
  {
    id: "areia",
    name: "Areia",
    price: 0,
    light: { page: "250 247 242", white: "255 253 249", ink: "41 37 32", muted: "120 110 98", line: "232 225 214" },
    dark: { page: "20 18 16", white: "30 27 24", ink: "240 234 226", muted: "160 150 138", line: "52 47 41" },
  },
  {
    id: "oceano",
    name: "Oceano",
    price: 150,
    light: { page: "244 248 251", white: "255 255 255", ink: "12 42 64", muted: "92 116 138", line: "218 230 239" },
    dark: { page: "10 19 28", white: "16 29 41", ink: "226 238 247", muted: "138 160 180", line: "34 52 68" },
  },
  {
    id: "lavanda",
    name: "Lavanda",
    price: 150,
    light: { page: "248 246 252", white: "255 255 255", ink: "40 30 66", muted: "115 105 140", line: "230 225 242" },
    dark: { page: "18 15 26", white: "28 24 40", ink: "237 233 247", muted: "160 150 185", line: "50 44 66" },
  },
  {
    id: "floresta",
    name: "Floresta",
    price: 200,
    light: { page: "245 249 246", white: "255 255 255", ink: "20 48 36", muted: "98 122 108", line: "220 233 224" },
    dark: { page: "12 20 16", white: "20 31 25", ink: "228 241 233", muted: "140 165 150", line: "38 56 46" },
  },
  {
    id: "rosa",
    name: "Rosa seco",
    price: 200,
    light: { page: "252 246 248", white: "255 255 255", ink: "70 24 44", muted: "140 104 118", line: "242 224 231" },
    dark: { page: "26 14 19", white: "38 22 29", ink: "248 232 238", muted: "185 150 163", line: "64 40 50" },
  },
  {
    id: "meia-noite",
    name: "Meia-noite",
    price: 500,
    special: true,
    light: { page: "239 242 255", white: "255 255 255", ink: "30 27 75", muted: "100 100 150", line: "220 224 248" },
    dark: { page: "8 8 22", white: "18 18 40", ink: "230 230 255", muted: "150 150 200", line: "40 40 75" },
  },
];

const varsCss = (v: Vars) =>
  `--page:${v.page};--white:${v.white};--ink:${v.ink};--muted:${v.muted};--line:${v.line};`;

/** CSS das paletas: claro e escuro de cada tema, aplicado via data-palette no <html>. */
export const PALETTE_CSS = PALETTES.filter((p) => p.id !== "padrao")
  .map(
    (p) =>
      `html:not(.dark)[data-palette="${p.id}"]{${varsCss(p.light)}}html.dark[data-palette="${p.id}"]{${varsCss(p.dark)}}`,
  )
  .join("");

export const PALETTE_KEY = "flash-english:palette";

export function isOwned(profile: Profile, id: string): boolean {
  const price = ITEMS.find((i) => i.id === id)?.price ?? PALETTES.find((p) => p.id === id)?.price;
  return price === 0 || profile.owned.includes(id);
}

export function priceOf(id: string): number | undefined {
  return ITEMS.find((i) => i.id === id)?.price ?? PALETTES.find((p) => p.id === id)?.price;
}

/** Nível a cada 100 pontos ganhos no total. */
export function levelInfo(earned: number) {
  return { level: Math.floor(earned / 100) + 1, progress: earned % 100, next: 100 };
}
