import type { Card } from "./types";
import type { Exercise, Topic } from "./grammar";
import { conjugate } from "./conjugate";
import { escapeRegExp, shuffle } from "./utils";

/** Grupos de opções parecidas, para as alternativas fazerem sentido entre si. */
const GROUPS: Record<string, string[][]> = {
  "tempos-verbais": [
    ["is", "are", "am", "was", "were"],
    ["have", "has", "had"],
    ["do", "does", "did"],
    ["will", "would", "was", "is"],
  ],
  preposicoes: [
    ["in", "on", "at"],
    ["for", "with", "about", "from"],
    ["since", "for", "during", "by"],
  ],
  conditionals: [["will", "would", "would have"], ["if", "unless", "when"]],
  modals: [["can", "could", "should", "must", "might", "would"]],
  comparativos: [["more", "most", "less"], ["than", "as", "that"], ["better", "best", "worse", "worst"]],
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
        const re = new RegExp(`\\b(${group.map(escapeRegExp).join("|")})\\b`, "i");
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

/** Exercícios de conjugação usando os verbos do baralho. */
function tenseGaps(cards: Card[]): Exercise[] {
  const out: Exercise[] = [];
  for (const card of cards.filter(isVerbCard)) {
    const f = conjugate(card.en);
    if (!f) continue;
    const templates: Exercise[] = [
      { kind: "gap", prompt: `Every week, she ___ (${f.base}).`, answers: [f.third], explain: `Present simple, 3ª pessoa: ${f.third}.`, personal: true },
      { kind: "gap", prompt: `Yesterday, we ___ (${f.base}) together.`, answers: [f.past], explain: `Past simple: ${f.past}.`, personal: true },
      {
        kind: "gap",
        prompt: `Look! They ___ (${f.base}) right now.`,
        answers: [`are ${f.ing}`, `'re ${f.ing}`],
        explain: `Present continuous: are + ${f.ing}.`,
        personal: true,
      },
      {
        kind: "gap",
        prompt: `I have never ___ (${f.base}) like that before.`,
        answers: [f.participle],
        explain: `Present perfect: have + particípio (${f.participle}).`,
        personal: true,
      },
      {
        kind: "choice",
        prompt: `Did you ___ last weekend?`,
        options: shuffle([f.base, f.past, f.ing]),
        answer: f.base,
        explain: `Depois de "did" o verbo volta para a forma base: ${f.base}.`,
        personal: true,
      },
    ];
    out.push(...shuffle(templates).slice(0, 2));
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

function conditionalGaps(cards: Card[]): Exercise[] {
  const out: Exercise[] = [];
  for (const card of cards.filter(isVerbCard)) {
    const f = conjugate(card.en);
    if (!f) continue;
    out.push(
      shuffle<Exercise>([
        {
          kind: "gap",
          prompt: `If she ___ (${f.base}) every day, she will get great results.`,
          answers: [f.third],
          explain: `First conditional: if + present simple (${f.third}).`,
          personal: true,
        },
        {
          kind: "gap",
          prompt: `If I ___ (${f.base}) more often, things would be different.`,
          answers: [f.past],
          explain: `Second conditional: if + past simple (${f.past}).`,
          personal: true,
        },
        {
          kind: "choice",
          prompt: `If we had more time, we ___ ${f.base}.`,
          options: shuffle(["would", "will", "would have"]),
          answer: "would",
          explain: "Second conditional: would + verbo base.",
          personal: true,
        },
      ])[0],
    );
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
  const list: Exercise[] = [...orderFromSentences(topic, cards)];
  switch (topic.slug) {
    case "tempos-verbais":
      list.push(...tenseGaps(cards), ...targetChoices(topic, cards));
      break;
    case "phrasal-verbs":
      list.push(...phrasalChoices(cards));
      break;
    case "conditionals":
      list.push(...conditionalGaps(cards), ...targetChoices(topic, cards));
      break;
    case "modals":
      list.push(...modalChoices(cards), ...targetChoices(topic, cards));
      break;
    case "comparativos":
      list.push(...comparativeGaps(cards), ...targetChoices(topic, cards));
      break;
    default:
      list.push(...targetChoices(topic, cards));
  }
  return list;
}

/** Monta uma rodada: até 5 exercícios com seu vocabulário + exercícios base. */
export function buildRound(topic: Topic, cards: Card[], size = 8): Exercise[] {
  const personal = shuffle(personalExercises(topic, cards)).slice(0, 5);
  const core = shuffle(topic.core).slice(0, Math.max(3, size - personal.length));
  return shuffle([...personal, ...core]).slice(0, size);
}

export function checkGap(input: string, answers: string[]): boolean {
  const n = (s: string) => s.toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, " ").trim();
  return answers.some((a) => n(a) === n(input));
}
