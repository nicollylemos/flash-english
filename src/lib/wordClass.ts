import type { Card } from "./types";

/** Classes gramaticais usadas no relatório. */
export const WORD_CLASSES = [
  "Substantivo",
  "Verbo",
  "Phrasal verb",
  "Adjetivo",
  "Advérbio",
  "Conectivo",
  "Preposição",
  "Expressão",
] as const;
export type WordClass = (typeof WORD_CLASSES)[number];

const PARTICLES = /\s(up|out|off|on|in|down|away|back|over|around|through|into|after|forward|along|about|by)\b/i;

/** Pela categoria que você deu ao card (quando ela já diz a classe). */
function fromTags(card: Card): WordClass | null {
  const t = card.tags.join(" ").toLowerCase();
  if (/phrasal/.test(t)) return "Phrasal verb";
  if (/conectiv|connector|linking|conjun/.test(t)) return "Conectivo";
  if (/substantiv|noun/.test(t)) return "Substantivo";
  if (/adjetiv|adjective/.test(t)) return "Adjetivo";
  if (/adv[ée]rbio|adverb/.test(t)) return "Advérbio";
  if (/preposi/.test(t)) return "Preposição";
  if (/express|idiom|g[ií]ria|slang/.test(t)) return "Expressão";
  if (/verb/.test(t)) return "Verbo";
  return null;
}

/**
 * Descobre a classe de cada card: primeiro pela categoria, depois pela
 * biblioteca compromise (classifica a palavra sozinha). Carregada só quando precisa.
 */
export async function classifyCards(cards: Card[]): Promise<Record<string, WordClass>> {
  const out: Record<string, WordClass> = {};
  const pending: Card[] = [];
  for (const c of cards) {
    const k = fromTags(c);
    if (k) out[c.id] = k;
    else pending.push(c);
  }
  if (!pending.length) return out;
  const { default: nlp } = await import("compromise");
  for (const c of pending) {
    const w = c.en.trim().toLowerCase();
    const words = w.split(/\s+/);
    if (words.length > 1) {
      out[c.id] = PARTICLES.test(" " + words.slice(1).join(" ")) && words.length <= 3 ? "Phrasal verb" : "Expressão";
      continue;
    }
    const doc = nlp(w);
    if (doc.has("#Conjunction")) out[c.id] = "Conectivo";
    else if (doc.has("#Preposition")) out[c.id] = "Preposição";
    else if (doc.has("#Adverb")) out[c.id] = "Advérbio";
    else if (doc.has("#Adjective")) out[c.id] = "Adjetivo";
    else if (doc.has("#Verb")) out[c.id] = "Verbo";
    else out[c.id] = "Substantivo";
  }
  return out;
}
