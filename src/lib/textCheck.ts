import type { Card } from "./types";
import { COMMON_MISTAKES, hasCardWord } from "./sentenceCheck";
import { languageToolIssues, type TextIssue } from "./languageTool";
import { structureCheck } from "./structureCheck";

export type TextFormat = "frase" | "paragrafo" | "historia";

export const FORMATS: { value: TextFormat; label: string; min: number; hint: string }[] = [
  { value: "frase", label: "Frase", min: 1, hint: "Uma frase (ou duas) que use todas as palavras." },
  { value: "paragrafo", label: "Parágrafo", min: 3, hint: "Pelo menos 3 frases ligadas sobre o mesmo assunto." },
  { value: "historia", label: "História", min: 5, hint: "Pelo menos 5 frases contando algo com começo, meio e fim." },
];

export type Issue = TextIssue & { source: "corretor" | "app" };

export interface TextResult {
  issues: Issue[];
  /** avisos gerais que não têm posição no texto */
  notes: { level: "error" | "unsure" | "task"; text: string }[];
  used: Record<string, boolean>;
  sentences: { start: number; end: number; text: string }[];
  ltOk: boolean;
}

/** Quebra em frases guardando a posição de cada uma. */
export function splitSentences(text: string) {
  const out: { start: number; end: number; text: string }[] = [];
  const re = /[^.!?]+[.!?]*["')]?/g;
  for (const m of text.matchAll(re)) {
    const raw = m[0];
    const lead = raw.length - raw.trimStart().length;
    const t = raw.trim();
    if (!t) continue;
    const start = (m.index ?? 0) + lead;
    out.push({ start, end: start + t.length, text: t });
  }
  return out;
}

/** Erros clássicos e regras do app, com a posição para sublinhar. */
function localIssues(text: string): Issue[] {
  const out: Issue[] = [];
  for (const m of COMMON_MISTAKES) {
    const re = new RegExp(m.re.source, m.re.flags.includes("g") ? m.re.flags : m.re.flags + "g");
    for (const hit of text.matchAll(re)) {
      out.push({ offset: hit.index ?? 0, length: hit[0].length, message: m.tip, source: "app" });
    }
  }
  for (const hit of text.matchAll(/\bi\b/g)) {
    out.push({ offset: hit.index ?? 0, length: 1, message: 'O pronome "I" é sempre maiúsculo.', fix: "I", source: "app" });
  }
  return out;
}

/** Remove avisos repetidos sobre o mesmo trecho. */
function dedupe(issues: Issue[]): Issue[] {
  const sorted = [...issues].sort((a, b) => a.offset - b.offset || (a.source === "corretor" ? -1 : 1));
  const out: Issue[] = [];
  for (const i of sorted) {
    const clash = out.find((o) => i.offset < o.offset + o.length && o.offset < i.offset + i.length);
    if (!clash) out.push(i);
  }
  return out;
}

/** Checagem rápida enquanto digita: só regras locais + palavras usadas. */
export function quickCheck(text: string, words: Card[]) {
  const used: Record<string, boolean> = {};
  for (const c of words) used[c.id] = hasCardWord(text, c.en);
  return { used, issues: dedupe(localIssues(text)) };
}

/** Verificação completa: corretor online, regras do app, estrutura de cada frase e tarefa. */
export async function checkText(text: string, words: Card[], format: TextFormat, online = true): Promise<TextResult> {
  const sentences = splitSentences(text);
  const notes: TextResult["notes"] = [];
  const used: Record<string, boolean> = {};
  for (const c of words) {
    used[c.id] = hasCardWord(text, c.en);
    if (!used[c.id]) notes.push({ level: "task", text: `Não encontrei "${c.en}" (ou uma variação dela) no texto.` });
  }

  const min = FORMATS.find((f) => f.value === format)!.min;
  if (sentences.length < min) {
    notes.push({ level: "task", text: `Para ${format === "historia" ? "uma história" : "um parágrafo"} escreva pelo menos ${min} frases (você escreveu ${sentences.length}).` });
  }

  for (const s of sentences) {
    if (!/^[A-Z"'(]/.test(s.text)) notes.push({ level: "error", text: `Comece com maiúscula: "${s.text.slice(0, 30)}${s.text.length > 30 ? "…" : ""}"` });
    const words = s.text.split(/\s+/).length;
    if (words >= 3) {
      const st = await structureCheck(s.text).catch(() => []);
      for (const f of st) if (!f.ok) notes.push({ level: f.level === "error" ? "error" : "unsure", text: `${f.text} (em "${s.text.slice(0, 40)}${s.text.length > 40 ? "…" : ""}")` });
    }
  }
  if (sentences.length && !/[.!?"')]$/.test(text.trim())) notes.push({ level: "error", text: "Termine o texto com pontuação (. ! ?)." });

  const lt = online ? await languageToolIssues(text) : null;
  const issues = dedupe([...(lt ?? []).map((i) => ({ ...i, source: "corretor" as const })), ...localIssues(text)]);
  if (online && lt === null) notes.push({ level: "unsure", text: "O corretor online não respondeu agora, então só parte da verificação foi feita." });

  return { issues, notes, used, sentences, ltOk: lt !== null };
}

/** Nota de cada palavra para o relatório: 1 usada sem erro na frase, 0.5 usada com erro, 0 não usada. */
export function scoreWords(text: string, words: Card[], result: TextResult): Record<string, number> {
  const out: Record<string, number> = {};
  for (const c of words) {
    if (!result.used[c.id]) {
      out[c.id] = 0;
      continue;
    }
    const sentence = result.sentences.find((s) => hasCardWord(s.text, c.en));
    const bad = sentence && result.issues.some((i) => i.offset >= sentence.start && i.offset < sentence.end);
    out[c.id] = bad ? 0.5 : 1;
  }
  return out;
}
