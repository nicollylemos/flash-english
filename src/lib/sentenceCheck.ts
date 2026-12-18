import type { Card } from "./types";
import { escapeRegExp } from "./utils";
import { conjugate } from "./conjugate";

export function hasCardWord(sentence: string, word: string): boolean {
  if (wordForms(word).test(sentence)) return true;
  const f = conjugate(word);
  if (!f) return false;
  const s = sentence.toLowerCase();
  return [f.past, f.participle, f.third, f.ing].some((form) => new RegExp(`\\b${escapeRegExp(form)}\\b`, "i").test(s));
}

export type Feedback = {
  ok: boolean;
  text: string;
  /** error = erro identificado; unsure = parece estranho, vale revisar; task = sobre o exercício, não sobre a gramática */
  level?: "error" | "unsure" | "task";
};

export type SentenceStatus = "ok" | "unsure" | "error";

/** Resume os avisos em um status: erro > incerto > ok. */
export function statusOf(feedback: Feedback[]): SentenceStatus {
  if (feedback.some((f) => !f.ok && !f.level)) return "error";
  if (feedback.some((f) => !f.ok && f.level === "error")) return "error";
  if (feedback.some((f) => !f.ok && f.level === "unsure")) return "unsure";
  return "ok";
}

/** Formas comuns de uma palavra/expressão (plural, -ed, -ing, 3ª pessoa). */
function wordForms(word: string): RegExp {
  const parts = word.trim().toLowerCase().split(/\s+/);
  const [head, ...rest] = parts;
  const stem = head.replace(/e$/, "");
  const headPattern = `(?:${escapeRegExp(head)}|${escapeRegExp(stem)}(?:s|es|ed|d|ing|ies|ied)|${escapeRegExp(head.replace(/y$/, ""))}(?:ies|ied))`;
  const restPattern = rest.map((r) => `\\s+(?:\\w+\\s+)?${escapeRegExp(r)}`).join("");
  return new RegExp(`\\b${headPattern}${restPattern}\\b`, "i");
}

/** Erros clássicos de brasileiros em inglês. */
export const COMMON_MISTAKES: { re: RegExp; tip: string }[] = [
  { re: /\b(i|you|we|they)\s+(am|are|is)\s+agree\b/i, tip: '"agree" já é verbo: diga "I agree", não "I am agree".' },
  { re: /\bpeople\s+is\b/i, tip: '"people" é plural: use "people are".' },
  { re: /\bmore\s+(better|worse|bigger|easier)\b/i, tip: 'Comparativo duplo: use só "better/worse/bigger/easier".' },
  { re: /(?<!\b(?:does|did|do|can|could|will|would|should|must|might|to|let|make|help)\s)\b(he|she|it)\s+(have|do|go|want|need|like|work)\b/i, tip: "Na 3ª pessoa do presente (he/she/it) o verbo leva -s: has, does, goes, wants…" },
  { re: /\b(he|she|it)\s+don't\b/i, tip: 'Com he/she/it use "doesn\'t".' },
  { re: /\bdid(?:n't| not)?\s+(?:(?:i|you|he|she|it|we|they)\s+)?(?!(?:need|feed|bleed|breed|speed|proceed|succeed|exceed)\b)\w{2,}ed\b/i, tip: 'Depois de "did/didn\'t" o verbo fica na forma base: "did you work", não "did you worked".' },
  { re: /\b(can|could|should|must|might|will|would)\s+to\s+\w+/i, tip: 'Modais não usam "to" depois: "can go", não "can to go".' },
  { re: /\bi\s+have\s+\d+\s+years\b/i, tip: 'Idade usa "to be": "I am 20 years old".' },
  { re: /\bexplain\s+me\b/i, tip: '"explain" pede "to": "explain it to me".' },
  { re: /\bdepend\s+of\b/i, tip: 'O certo é "depend on".' },
  { re: /\bmarried\s+with\b/i, tip: 'O certo é "married to".' },
  { re: /\b(?:in|at)\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i, tip: 'Dias da semana usam "on": "on Monday".' },
  { re: /\bon\s+(january|february|march|april|may|june|july|august|september|october|november|december)\b(?!\s+\d)/i, tip: 'Meses sem dia usam "in": "in July".' },
  { re: /\b(need|needs|needed|want|wants|wanted)\s+(quickly|fast|slowly|very|really|now|today|tomorrow|at|in|on|here|there|home)\b/i, tip: '"need" e "want" pedem complemento: "need to + verbo" (I need to go home) ou "need + algo/alguém" (I need you).' },
  { re: /\b(go|goes|went|gone|going|come|comes|came|coming|get|gets|got|getting)\s+(to|at)\s+home\b/i, tip: 'Com verbo de movimento use só "home", sem to/at: "go home", "get home". "At home" é para quando você já está em casa.' },
  { re: /\ba\s+(?!one\b|once\b|eu)[aeio]\w+/i, tip: 'Antes de som de vogal normalmente se usa "an" (an apple, an idea).' },
];

/** Pega a palavra usada com a classe gramatical errada (ex.: "very figure out", "is improve"). */
function wordClassTip(sentence: string, card: Card): string | null {
  const tags = card.tags.join(" ").toLowerCase();
  const phrase = card.en.trim().toLowerCase().split(/\s+/).map(escapeRegExp).join("\\s+");
  if (/verb|verbo|phrasal/.test(tags)) {
    const re = new RegExp(`\\b(very|so|too|quite|really|am|is|are|was|were|be|been|being|a|an|the)\\s+${phrase}\\b(?!-)`, "i");
    const m = sentence.match(re);
    if (m) {
      const f = conjugate(card.en);
      const ex = f ? ` Ex.: "He ${f.past} ..." ou "He can ${f.base} ...".` : "";
      return `"${card.en}" é verbo (uma ação), então não combina com "${m[1]}" logo antes.${ex}`;
    }
  }
  if (/substantiv|noun/.test(tags)) {
    const m = sentence.match(new RegExp(`\\b(very|so|too|quite)\\s+${phrase}\\b`, "i"));
    if (m) return `"${card.en}" é substantivo; "${m[1]}" acompanha adjetivo, não substantivo.`;
  }
  return null;
}

export function checkSentence(sentence: string, card: Card): Feedback[] {
  const s = sentence.trim();
  const out: Feedback[] = [];
  if (!s) return out;

  const words = s.split(/\s+/).filter(Boolean);
  const hasWord = hasCardWord(s, card.en);
  out.push(
    hasWord
      ? { ok: true, text: `Você usou "${card.en}".` }
      : { ok: false, level: "task", text: `Não encontrei "${card.en}" (ou uma variação dela) na frase.` },
  );

  out.push(
    words.length >= 4
      ? { ok: true, text: `Frase com ${words.length} palavras.` }
      : { ok: false, level: "task", text: "Tente uma frase com pelo menos 4 palavras para dar contexto." },
  );

  if (!/^[A-Z"'(]/.test(s)) out.push({ ok: false, text: "Comece a frase com letra maiúscula." });
  if (!/[.!?"')]$/.test(s)) out.push({ ok: false, text: "Termine com pontuação (. ! ?)." });
  if (/\bi\b/.test(s)) out.push({ ok: false, text: 'O pronome "I" é sempre maiúsculo.' });

  const classTip = wordClassTip(s, card);
  if (classTip) out.push({ ok: false, text: classTip });

  for (const m of COMMON_MISTAKES) {
    if (m.re.test(s)) out.push({ ok: false, text: m.tip });
  }

  return out;
}

/** Dicas de estrutura de frase de acordo com a categoria do card. */
export function structureHints(card: Card): string[] {
  const tags = card.tags.map((t) => t.toLowerCase()).join(" ");
  const w = card.en;
  const f = conjugate(w);
  if (/phrasal/.test(tags) && f) {
    return [
      `Sujeito + ${w} + complemento → "I need to ${w} ..."`,
      `Passado: "Yesterday I ${f.past} ..."`,
      `Pergunta: "Did you ${w} ...?"`,
      `Agora: "I'm ${f.ing} ..."`,
    ];
  }
  if (/verbo|verb/.test(tags) && f) {
    return [
      `Presente simples: "I usually ${w} ..." / "She ${f.third} ..."`,
      `Passado: "Last week I ${f.past} ..."`,
      `Com modal: "You should ${w} ..."`,
      `Presente perfeito: "I have ${f.participle} ... since ..."`,
    ];
  }
  if (/adjetivo|adjective/.test(tags)) {
    return [
      `Sujeito + be + ${w}: "This plan is ${w}."`,
      `Antes do substantivo: "a ${w} person / a ${w} tool"`,
      `Comparando: "more ${w} than ..." / "the most ${w} ..."`,
    ];
  }
  if (/conectivo/.test(tags)) {
    return [
      `${w[0].toUpperCase() + w.slice(1)} + oração, + oração principal.`,
      `Oração principal + ${w} + oração.`,
    ];
  }
  return [
    `Sujeito + verbo + ${w}: "I have a ${w} ..."`,
    `Com adjetivo: "It was a long ${w}."`,
    `Pergunta: "Where is the ${w}?" / "Do you have a ${w}?"`,
    `Com preposição: "about / for / during the ${w}"`,
  ];
}
