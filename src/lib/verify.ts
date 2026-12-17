import type { Card } from "./types";
import { checkSentence, statusOf, type Feedback, type SentenceStatus } from "./sentenceCheck";
import { structureCheck, tagSentence, type Term } from "./structureCheck";
import { languageToolCheck } from "./languageTool";
import type { Structure } from "./structures";

export interface VerifyResult {
  feedback: Feedback[];
  /** o corretor online respondeu? */
  ltOk: boolean;
  /** só no treino por estrutura: trecho onde a estrutura foi encontrada (null = não encontrada) */
  structureMatch?: string | null;
  status: SentenceStatus;
}

const firstQuoted = (t: string) => t.match(/"([^"]+)"/)?.[1]?.toLowerCase();

/**
 * Verificação completa de uma frase: regras do app + análise de estrutura +
 * corretor LanguageTool. Com `target`, também confere se a frase usa a estrutura pedida.
 */
export async function verifySentence(sentence: string, card: Card, target?: Structure): Promise<VerifyResult> {
  const local = checkSentence(sentence, card);
  const terms: Term[] = await tagSentence(sentence).catch(() => []);
  const [lt, structure] = await Promise.all([
    languageToolCheck(sentence),
    structureCheck(sentence, terms).catch(() => [] as Feedback[]),
  ]);

  // evita repetir um aviso (mesmo texto, ou o mesmo problema com a mesma palavra entre aspas)
  const all = [...local];
  for (const f of [...structure, ...(lt ?? [])]) {
    const q = firstQuoted(f.text);
    const dup = all.some((l) => !l.ok && (l.text.toLowerCase() === f.text.toLowerCase() || (q && firstQuoted(l.text) === q && l.level !== "task")));
    if (!dup) all.push(f);
  }

  // sem o corretor online a análise fica incompleta: não dá para afirmar que está certa
  if (lt === null && statusOf(all) === "ok") {
    all.push({ ok: false, level: "unsure", text: "O corretor online não respondeu agora, então só parte da verificação foi feita." });
  }

  let status = statusOf(all);
  let structureMatch: string | null | undefined;
  if (target) {
    structureMatch = target.detect(sentence, terms);
    // no treino, faltar a estrutura pedida ou a palavra do card deixa a frase para revisar
    const missedWord = local.some((f) => !f.ok && f.level === "task" && f.text.startsWith("Não encontrei"));
    if ((!structureMatch || missedWord) && status === "ok") status = "unsure";
  }

  return { feedback: all, ltOk: lt !== null, structureMatch, status };
}
