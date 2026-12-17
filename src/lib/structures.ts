import type { Card } from "./types";
import type { Term } from "./structureCheck";
import { isParticiple, IRREGULAR_PASTS } from "./conjugate";

/**
 * Estruturas gramaticais para o treino de escrita. Cada uma sabe reconhecer
 * se a frase usa a estrutura (detect devolve o trecho encontrado, ou null).
 * Os ids são os mesmos slugs dos tópicos de gramática.
 */

export type Prefer = "verb" | "adj" | "phrasal" | "any";

export interface Structure {
  id: string;
  title: string;
  short: string;
  formula: string[];
  example: { en: string; pt: string };
  tip: string;
  prefer: Prefer;
  detect: (sentence: string, terms: Term[]) => string | null;
}

const ADV = "(?:not|never|already|just|also|always|often|really|still|ever|recently|finally|usually|probably|definitely|[a-z]+ly)";
const BE = "(?:am|is|are|was|were|be|been|being|'m|'re|'s|isn't|aren't|wasn't|weren't)";
const ING_NOUNS = new Set(["thing", "something", "anything", "nothing", "everything", "morning", "evening", "king", "ring", "spring", "string", "ceiling", "wedding", "meeting", "building", "feeling", "painting", "during"]);
const BE_WORDS = new Set(["am", "is", "are", "was", "were", "be", "been", "being", "'m", "'re", "'s"]);
const HAVE_WORDS = new Set(["have", "has", "had", "'ve", "'d"]);
const MODAL_WORDS = new Set(["will", "'ll", "would", "can", "could", "should", "must", "might", "may", "shall", "to", "did", "didn't", "do", "does", "don't", "doesn't"]);

function norm(s: string) {
  return s.toLowerCase().replace(/[’‘]/g, "'");
}

/** Procura o padrão e devolve o primeiro trecho cujo último grupo passa no teste. */
function findWith(sentence: string, re: RegExp, test: (word: string) => boolean): string | null {
  for (const m of norm(sentence).matchAll(re)) {
    const last = m[m.length - 1];
    if (last && test(last)) return m[0];
  }
  return null;
}

function firstMatch(sentence: string, ...res: RegExp[]): string | null {
  const s = norm(sentence);
  for (const re of res) {
    const m = s.match(re);
    if (m) return m[0];
  }
  return null;
}

const has = (t: Term | undefined, tag: string) => !!t && t.tags.has(tag);
const DETERMINERS = new Set(["the", "a", "an", "my", "your", "his", "her", "our", "their", "this", "that", "these", "those", "work", "school", "bed", "church"]);

export const STRUCTURES: Structure[] = [
  {
    id: "present-simple",
    title: "Present Simple",
    short: "Rotinas, hábitos e fatos.",
    formula: ["sujeito", "verbo", "[+ s na 3ª pessoa]"],
    example: { en: "She works from home on Fridays.", pt: "Ela trabalha de casa às sextas." },
    tip: "Fale de rotina ou de algo que é sempre verdade. Com he/she/it o verbo ganha -s; na negativa use don't/doesn't.",
    prefer: "verb",
    detect: (s, terms) => {
      const aux = firstMatch(s, /\b(do|does|don't|doesn't)\s+(?:not\s+)?[a-z]+\b/);
      if (aux) return aux;
      for (let i = 0; i < terms.length; i++) {
        const t = terms[i];
        const prev = terms[i - 1];
        const next = terms[i + 1];
        if (!has(t, "Verb") || !has(t, "PresentTense") || has(t, "Gerund")) continue;
        if (prev && (MODAL_WORDS.has(prev.w) || BE_WORDS.has(prev.w) || HAVE_WORDS.has(prev.w))) continue;
        if (BE_WORDS.has(t.w) && next && (/ing$/.test(next.w) || isParticiple(next.w) || next.w === "going")) continue;
        if (HAVE_WORDS.has(t.w) && next && isParticiple(next.w)) continue;
        return [prev?.x, t.x].filter(Boolean).join(" ");
      }
      return null;
    },
  },
  {
    id: "present-continuous",
    title: "Present Continuous",
    short: "O que está acontecendo agora.",
    formula: ["sujeito", "[am/is/are]", "verbo", "[+ ing]"],
    example: { en: "I'm studying English right now.", pt: "Estou estudando inglês agora." },
    tip: "Ação acontecendo agora ou plano combinado. Lembre do verb to be antes do -ing.",
    prefer: "verb",
    detect: (s) => findWith(s, /\b(?:am|is|are|'m|'re|'s|isn't|aren't)\s+(?:not\s+|still\s+|always\s+|just\s+|really\s+)?([a-z]+ing)\b/g, (w) => !ING_NOUNS.has(w)),
  },
  {
    id: "past-simple",
    title: "Past Simple",
    short: "Ação terminada no passado.",
    formula: ["sujeito", "[verbo no passado]", "(quando)"],
    example: { en: "I finished the report yesterday.", pt: "Terminei o relatório ontem." },
    tip: "Diga quando aconteceu: yesterday, last week, in 2020. Na negativa e na pergunta use did + verbo base.",
    prefer: "verb",
    detect: (s, terms) => {
      const did = firstMatch(s, /\b(did|didn't)\s+(?:not\s+)?[a-z]+\b/);
      if (did) return did;
      for (let i = 0; i < terms.length; i++) {
        const t = terms[i];
        const prev = terms[i - 1];
        const isPast = (has(t, "Verb") && has(t, "PastTense")) || IRREGULAR_PASTS.has(t.w);
        if (!isPast || has(t, "Gerund")) continue;
        if (prev && (BE_WORDS.has(prev.w) || HAVE_WORDS.has(prev.w) || MODAL_WORDS.has(prev.w))) continue;
        return [prev?.x, t.x].filter(Boolean).join(" ");
      }
      return null;
    },
  },
  {
    id: "futuro",
    title: "Futuro (will / going to)",
    short: "Planos, promessas e previsões.",
    formula: ["sujeito", "[will / am going to]", "verbo base"],
    example: { en: "I'm going to start a course in March.", pt: "Vou começar um curso em março." },
    tip: "Will para decisão na hora e promessa; going to para plano já decidido.",
    prefer: "verb",
    detect: (s) =>
      firstMatch(
        s,
        /\b(?:will|'ll|won't|shall)\s+(?:not\s+|never\s+|probably\s+|definitely\s+|also\s+|really\s+)?(?!be\s+[a-z]+ed\b)[a-z]+\b/,
      ) ??
      findWith(s, /\b(?:am|is|are|was|were|'m|'re|'s|isn't|aren't)\s+(?:not\s+)?going\s+to\s+([a-z]+)\b/g, (w) => !DETERMINERS.has(w)),
  },
  {
    id: "present-perfect",
    title: "Present Perfect",
    short: "Experiências e algo que vai até agora.",
    formula: ["sujeito", "[have/has]", "[particípio]"],
    example: { en: "I have already finished the report.", pt: "Eu já terminei o relatório." },
    tip: "Combina com ever, never, already, yet, since e for. Não diga o momento exato (isso é past simple).",
    prefer: "verb",
    detect: (s) => findWith(s, new RegExp(`\\b(?:have|has|'ve|haven't|hasn't)\\s+(?:${ADV}\\s+){0,2}([a-z]+)\\b`, "g"), isParticiple),
  },
  {
    id: "passive-voice",
    title: "Voz passiva",
    short: "Quando a ação importa mais que quem fez.",
    formula: ["sujeito", "[be]", "[particípio]", "(by ...)"],
    example: { en: "The report was sent yesterday.", pt: "O relatório foi enviado ontem." },
    tip: "Use is/are (presente), was/were (passado), will be (futuro) ou has been + particípio. Quem fez vem com by, se importar.",
    prefer: "verb",
    detect: (s) => findWith(s, new RegExp(`\\b${BE}\\s+(?:${ADV}\\s+){0,2}([a-z]+)\\b`, "g"), isParticiple),
  },
  {
    id: "modals",
    title: "Modal verbs",
    short: "Can, should, must, might, would.",
    formula: ["sujeito", "[can/should/must/might]", "verbo base"],
    example: { en: "You should drink more water.", pt: "Você deveria beber mais água." },
    tip: "Depois do modal o verbo fica na forma base: sem to e sem -s.",
    prefer: "verb",
    detect: (s) =>
      findWith(
        s,
        /\b(?:can|can't|cannot|could|couldn't|should|shouldn't|must|mustn't|might|may|would|wouldn't|(?:have|has|don't have|doesn't have)\s+to)\s+(?:not\s+|also\s+|really\s+|definitely\s+|probably\s+)?([a-z]+)\b/g,
        (w) => w !== "to",
      ),
  },
  {
    id: "conditionals",
    title: "Conditionals",
    short: "Frases com if.",
    formula: ["If", "[condição]", ",", "[resultado]"],
    example: { en: "If it rains, I will stay home.", pt: "Se chover, vou ficar em casa." },
    tip: "1º: if + presente, will. 2º: if + passado, would. 3º: if + had + particípio, would have.",
    prefer: "any",
    detect: (s) => {
      const t = norm(s);
      const m = t.match(/\b(if|unless)\b/);
      if (!m || t.split(/\s+/).length < 5) return null;
      if (/\bwould\s+have\b/.test(t)) return `${m[1]} ... would have (3º conditional)`;
      if (/\b(would|could|might)\b|'d\b/.test(t)) return `${m[1]} ... would (2º conditional)`;
      if (/\b(will|'ll|won't|going to)\b/.test(t)) return `${m[1]} ... will (1º conditional)`;
      return `${m[1]} ... (zero conditional)`;
    },
  },
  {
    id: "comparativos",
    title: "Comparativos e superlativos",
    short: "Comparar coisas: bigger, more, the best.",
    formula: ["adjetivo", "[+ er / more]", "than"],
    example: { en: "This app is easier than the old one.", pt: "Este app é mais fácil que o antigo." },
    tip: "Adjetivo curto: -er / the -est. Longo: more / the most. Irregulares: better, worse, the best.",
    prefer: "adj",
    detect: (s) =>
      firstMatch(
        s,
        /\b(?:more|less)\s+[a-z]+\s+than\b/,
        /\b(?:better|worse|further|farther)\s+than\b/,
        /\b[a-z]+(?:er|ier)\s+than\b/,
        /\bthe\s+(?:most|least)\s+[a-z]+/,
        /\bthe\s+(?:best|worst)\b/,
        /\bthe\s+[a-z]+est\b/,
        /\bas\s+[a-z]+\s+as\b/,
      ),
  },
  {
    id: "gerund-infinitive",
    title: "Gerúndio × Infinitivo",
    short: "Enjoy doing ou want to do.",
    formula: ["enjoy / finish", "[+ ing]", "/", "want / need", "[+ to + verbo]"],
    example: { en: "I enjoy reading, but I need to sleep.", pt: "Gosto de ler, mas preciso dormir." },
    tip: "Enjoy, finish, avoid, mind, keep + -ing. Want, need, decide, plan, hope + to. Depois de preposição: -ing.",
    prefer: "verb",
    detect: (s) =>
      firstMatch(
        s,
        /\b(?:enjoy|enjoys|enjoyed|finish|finishes|finished|avoid|avoids|avoided|mind|minds|keep|keeps|kept|suggest|suggests|suggested|stop|stops|stopped|consider|considers|considered|love|loves|like|likes|hate|hates)\s+[a-z]+ing\b/,
        /\b(?:want|wants|wanted|need|needs|needed|decide|decides|decided|plan|plans|planned|hope|hopes|hoped|learn|learns|learned|promise|promised|try|tries|tried|agree|agreed|forget|forgot|would like|'d like)\s+(?:not\s+)?to\s+[a-z]+\b/,
        /\b(?:in|on|at|for|about|of|without|before|after|by|forward to)\s+[a-z]+ing\b/,
      ),
  },
  {
    id: "phrasal-verbs",
    title: "Phrasal verbs",
    short: "Verbo + partícula: give up, find out.",
    formula: ["verbo", "[partícula]", "(complemento)"],
    example: { en: "I gave up smoking last year.", pt: "Parei de fumar ano passado." },
    tip: "Se o objeto for pronome, ele vai no meio: turn it off, pick them up.",
    prefer: "phrasal",
    detect: (s, terms) => {
      const split = firstMatch(s, /\b[a-z]+\s+(?:it|them|him|her|you|me|us)\s+(?:up|out|off|on|in|down|back|away|over)\b/);
      if (split) return split;
      for (let i = 0; i < terms.length - 1; i++) {
        if (has(terms[i], "PhrasalVerb") && has(terms[i], "Verb")) {
          const parts = [terms[i].x];
          for (let j = i + 1; j < terms.length && j <= i + 2; j++) {
            parts.push(terms[j].x);
            if (has(terms[j], "Particle")) return parts.join(" ");
          }
        }
      }
      return null;
    },
  },
];

export function getStructure(id: string | null | undefined): Structure | undefined {
  return STRUCTURES.find((s) => s.id === id);
}

/** Cards mais adequados para a estrutura (verbos para tempos verbais, adjetivos para comparativos...). */
export function cardsFor(structure: Structure, cards: Card[]): Card[] {
  const tagged = (re: RegExp) => cards.filter((c) => c.tags.some((t) => re.test(t)));
  const pool =
    structure.prefer === "phrasal"
      ? tagged(/phrasal/i)
      : structure.prefer === "adj"
        ? tagged(/adjetiv|adjective/i)
        : structure.prefer === "verb"
          ? tagged(/verb|verbo|phrasal|substantiv/i)
          : cards;
  return pool.length >= 3 ? pool : cards;
}
