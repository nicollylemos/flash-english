import type { Card } from "./types";
import type { Exercise, Topic } from "./grammar";
import { conjugate } from "./conjugate";
import { escapeRegExp, shuffle } from "./utils";

/** Grupos de opções parecidas, para as alternativas fazerem sentido entre si. */
const GROUPS: Record<string, string[][]> = {
  "verb-to-be": [["am", "is", "are", "was", "were"]],
  "present-simple": [["do", "does", "did"], ["don't", "doesn't", "didn't"]],
  "present-continuous": [["am", "is", "are"]],
  "past-simple": [["did", "do", "does"], ["was", "were"]],
  "present-perfect": [["since", "for"], ["already", "yet", "ever", "never"], ["have", "has", "had"]],
  futuro: [["will", "would", "won't"]],
  artigos: [["a", "an", "the"]],
  preposicoes: [
    ["in", "on", "at"],
    ["for", "with", "about", "from"],
    ["since", "for", "during"],
  ],
  contaveis: [["much", "many"], ["some", "any"], ["few", "little"]],
  conditionals: [["will", "would"], ["if", "unless", "when"]],
  modals: [["can", "could", "should", "must", "might", "would"]],
  comparativos: [["more", "most", "less"], ["than", "as", "that"], ["better", "best", "worse", "worst"]],
  "passive-voice": [["was", "were", "is", "are"]],
};

const PARTICLES = ["up", "out", "off", "on", "in", "down", "away", "back", "over", "around", "through", "into", "after", "forward"];

function hasTag(card: Card, re: RegExp) {
  return card.tags.some((t) => re.test(t));
}

function isVerbCard(card: Card) {
  // phrasal verbs terminados em preposição ("look forward to") pedem objeto e não cabem nos modelos
  return hasTag(card, /verb|verbo|phrasal/i) && !/\s(to|for|with|about|at|of)$/i.test(card.en.trim());
}

function isAdjCard(card: Card) {
  return hasTag(card, /adjetiv|adjective/i) && !card.en.trim().includes(" ");
}

function words(sentence: string) {
  return sentence.trim().split(/\s+/).filter(Boolean);
}

/** Lacuna em uma das palavras-alvo dentro das frases de exemplo do usuário. */
function targetChoices(topic: Topic, cards: Card[]): Exercise[] {
  const groups = GROUPS[topic.slug];
  if (!groups) return [];
  const out: Exercise[] = [];
  for (const card of cards) {
    for (const ex of card.examples) {
      for (const group of groups) {
        const re = new RegExp(`\\b(${group.map(escapeRegExp).join("|")})\\b(?!['’-])`, "i");
        const m = ex.en.match(re);
        if (!m || m.index === undefined) continue;
        const answer = m[1].toLowerCase();
        const prompt = ex.en.slice(0, m.index) + "___" + ex.en.slice(m.index + m[1].length);
        const distractors = shuffle(group.filter((g) => g !== answer)).slice(0, 3);
        out.push({
          kind: "choice",
          prompt,
          options: shuffle([answer, ...distractors]),
          answer,
          pt: ex.pt,
          personal: true,
          explain: `Frase do seu card "${card.en}": ${ex.en}`,
        });
        break;
      }
    }
  }
  return out;
}

/** Alternativas de grafia do -ing (a certa + erros típicos). */
function ingOptions(base: string, right: string): string[] {
  const [head, ...rest] = base.split(" ");
  const tail = rest.length ? " " + rest.join(" ") : "";
  const wrong = [`${head}ing${tail}`, `${head}${head.slice(-1)}ing${tail}`, `${head.replace(/e$/, "")}ing${tail}`];
  return shuffle(Array.from(new Set([right, ...wrong])).slice(0, 3));
}

type Gen = (f: NonNullable<ReturnType<typeof conjugate>>, card: Card) => Exercise[];

/** Modelos de exercício por tópico, preenchidos com os verbos do baralho. */
const VERB_TEMPLATES: Record<string, Gen> = {
  "present-simple": (f) => [
    { kind: "gap", prompt: `Every week, she ___ (${f.base}).`, answers: [f.third], explain: `3ª pessoa: ${f.third}.`, personal: true },
    {
      kind: "spot",
      words: ["My", "brother", ...f.base.split(" "), "every", "day."],
      wrong: 2,
      fix: f.third.split(" ")[0],
      explain: `He/she/it → ${f.third}.`,
      personal: true,
    },
    { kind: "choice", prompt: `Does he ___ on weekends?`, options: shuffle([f.base, f.third, f.ing]), answer: f.base, explain: `Depois de does: forma base (${f.base}).`, personal: true },
  ],
  "present-continuous": (f) => [
    { kind: "gap", prompt: `Look! They ___ (${f.base}) right now.`, answers: [`are ${f.ing}`, `'re ${f.ing}`], explain: `are + ${f.ing}.`, personal: true },
    { kind: "choice", prompt: `${f.base} + ing =`, options: ingOptions(f.base, f.ing), answer: f.ing, explain: `Grafia correta: ${f.ing}.`, personal: true },
  ],
  "past-simple": (f) => [
    { kind: "gap", prompt: `Yesterday, we ___ (${f.base}) together.`, answers: [f.past], explain: `Passado: ${f.past}.`, personal: true },
    { kind: "choice", prompt: `Did you ___ last weekend?`, options: shuffle([f.base, f.past, f.ing]), answer: f.base, explain: `Depois de did: forma base (${f.base}).`, personal: true },
  ],
  "present-perfect": (f) => [
    { kind: "gap", prompt: `I have never ___ (${f.base}) like that before.`, answers: [f.participle], explain: `have + particípio (${f.participle}).`, personal: true },
  ],
  futuro: (f) => [
    { kind: "gap", prompt: `Next month, she ___ (going to / ${f.base}).`, answers: [`is going to ${f.base}`, `'s going to ${f.base}`], explain: `is going to + ${f.base}.`, personal: true },
    { kind: "choice", prompt: `I think I ___ tomorrow.`, options: shuffle([`will ${f.base}`, `will to ${f.base}`, `will ${f.third}`]), answer: `will ${f.base}`, explain: "will + verbo base.", personal: true },
  ],
  "passive-voice": (f) => [
    { kind: "gap", prompt: `It was ___ (${f.base}) by the team last week.`, answers: [f.participle], explain: `was + particípio (${f.participle}).`, personal: true },
  ],
  "gerund-infinitive": (f) => [
    { kind: "gap", prompt: `I really enjoy ___ (${f.base}).`, answers: [f.ing], explain: `enjoy + -ing: ${f.ing}.`, personal: true },
    { kind: "gap", prompt: `We decided ___ (${f.base}) this year.`, answers: [`to ${f.base}`], explain: `decide + to: to ${f.base}.`, personal: true },
  ],
  conditionals: (f) => [
    { kind: "gap", prompt: `If she ___ (${f.base}) every day, she will see results.`, answers: [f.third], explain: `First: if + presente (${f.third}).`, personal: true },
    { kind: "gap", prompt: `If I ___ (${f.base}) more often, things would be different.`, answers: [f.past], explain: `Second: if + passado (${f.past}).`, personal: true },
  ],
};

function verbExercises(slug: string, cards: Card[]): Exercise[] {
  const gen = VERB_TEMPLATES[slug];
  if (!gen) return [];
  const out: Exercise[] = [];
  for (const card of cards.filter(isVerbCard)) {
    const f = conjugate(card.en);
    if (f) out.push(...shuffle(gen(f, card)).slice(0, 2));
  }
  return out;
}

function phrasalChoices(cards: Card[]): Exercise[] {
  const out: Exercise[] = [];
  for (const card of cards) {
    const parts = card.en.trim().toLowerCase().split(/\s+/);
    const particle = parts.find((p, i) => i > 0 && PARTICLES.includes(p));
    if (!particle) continue;
    const f = conjugate(parts[0]);
    const heads = f ? [f.base, f.third, f.ing, f.past].map(escapeRegExp).join("|") : escapeRegExp(parts[0]);
    const re = new RegExp(`\\b(${heads})\\s+(?:\\w+\\s+)?(${escapeRegExp(particle)})\\b`, "i");
    for (const ex of card.examples) {
      const m = re.exec(ex.en);
      if (!m) continue;
      const idx = m.index + m[0].length - m[2].length;
      out.push({
        kind: "choice",
        prompt: ex.en.slice(0, idx) + "___" + ex.en.slice(idx + m[2].length),
        options: shuffle([particle, ...shuffle(PARTICLES.filter((p) => p !== particle)).slice(0, 3)]),
        answer: particle,
        pt: ex.pt,
        personal: true,
        explain: `"${card.en}" = ${card.pt}.`,
      });
      break;
    }
  }
  return out;
}

function modalChoices(cards: Card[]): Exercise[] {
  const out: Exercise[] = [];
  const modals = ["can", "should", "must", "might"];
  for (const card of cards.filter(isVerbCard)) {
    const f = conjugate(card.en);
    if (!f) continue;
    const m = modals[Math.floor(Math.random() * modals.length)];
    const right = `She ${m} ${f.base}.`;
    out.push({
      kind: "choice",
      prompt: `Qual frase está correta com "${card.en}"?`,
      options: shuffle([right, `She ${m} ${f.third}.`, `She ${m} to ${f.base}.`]),
      answer: right,
      explain: "Modal + verbo na forma base: sem -s e sem to.",
      personal: true,
    });
  }
  return out;
}

function syllables(w: string) {
  return (w.toLowerCase().replace(/e$/, "").match(/[aeiouy]+/g) ?? []).length || 1;
}

function comparative(adj: string): string[] {
  const a = adj.toLowerCase();
  const irregular: Record<string, string> = { good: "better", bad: "worse", far: "farther" };
  if (irregular[a]) return [irregular[a]];
  const s = syllables(a);
  if (s >= 3 || (s === 2 && !/y$/.test(a))) return [`more ${a}`];
  if (/[^aeiou]y$/.test(a)) return [a.slice(0, -1) + "ier"];
  if (/e$/.test(a)) return [a + "r"];
  if (/^[^aeiou]*[aeiou][^aeiouwxy]$/.test(a)) return [a + a.slice(-1) + "er"];
  return [a + "er"];
}

function comparativeGaps(cards: Card[]): Exercise[] {
  return cards.filter(isAdjCard).map((card) => ({
    kind: "gap" as const,
    prompt: `This option is ___ (${card.en}) than the other one.`,
    answers: comparative(card.en),
    explain: `Comparativo de "${card.en}": ${comparative(card.en)[0]} than.`,
    personal: true,
  }));
}

/** Ordenar palavras de uma das SUAS frases de exemplo. */
function orderFromSentences(topic: Topic, cards: Card[]): Exercise[] {
  const targets = topic.targets ?? [];
  const pool = cards.flatMap((c) => c.examples.map((ex) => ({ c, ex })));
  const fitting = pool.filter(({ ex }) => {
    const n = words(ex.en).length;
    return n >= 4 && n <= 11;
  });
  const relevant = targets.length
    ? fitting.filter(({ ex }) => new RegExp(`\\b(${targets.map(escapeRegExp).join("|")})\\b`, "i").test(ex.en))
    : fitting;
  return shuffle(relevant.length ? relevant : fitting)
    .slice(0, 3)
    .map(({ c, ex }) => ({
      kind: "order" as const,
      words: words(ex.en),
      pt: ex.pt,
      personal: true,
      explain: `Frase do seu card "${c.en}".`,
    }));
}

export function personalExercises(topic: Topic, cards: Card[]): Exercise[] {
  const list: Exercise[] = [...orderFromSentences(topic, cards), ...verbExercises(topic.slug, cards), ...targetChoices(topic, cards)];
  if (topic.slug === "phrasal-verbs") list.push(...phrasalChoices(cards));
  if (topic.slug === "modals") list.push(...modalChoices(cards));
  if (topic.slug === "comparativos") list.push(...comparativeGaps(cards));
  return list;
}

/** Monta uma rodada: até 5 exercícios com seu vocabulário + exercícios base. */
export function buildRound(topic: Topic, cards: Card[], size = 10): Exercise[] {
  const personal = shuffle(personalExercises(topic, cards)).slice(0, 5);
  const core = shuffle(topic.core).slice(0, Math.max(3, size - personal.length));
  return shuffle([...personal, ...core]).slice(0, size);
}

export function checkGap(input: string, answers: string[]): boolean {
  const n = (s: string) => s.toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, " ").trim();
  return answers.some((a) => n(a) === n(input));
}
