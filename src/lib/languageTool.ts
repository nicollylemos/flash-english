import type { Feedback } from "./sentenceCheck";

interface LTMatch {
  message: string;
  offset: number;
  length: number;
  replacements: { value: string }[];
  rule: { id: string; category: { id: string } };
}

export interface TextIssue {
  offset: number;
  length: number;
  message: string;
  fix?: string;
}

/** Igual ao corretor abaixo, mas devolve a posição de cada erro no texto (para sublinhar). */
export async function languageToolIssues(text: string): Promise<TextIssue[] | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 9000);
  try {
    const res = await fetch("https://api.languagetool.org/v2/check", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ text, language: "en-US", motherTongue: "pt-BR" }),
      signal: ctrl.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { matches: LTMatch[] };
    return data.matches.map((m) => ({ offset: m.offset, length: m.length, message: m.message, fix: m.replacements[0]?.value }));
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Corretor gramatical do LanguageTool (API pública e gratuita, sem chave).
 * Retorna null se não conseguir consultar (sem internet, limite de uso etc.).
 */
export async function languageToolCheck(text: string): Promise<Feedback[] | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 7000);
  try {
    const res = await fetch("https://api.languagetool.org/v2/check", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ text, language: "en-US", motherTongue: "pt-BR" }),
      signal: ctrl.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { matches: LTMatch[] };
    return data.matches.map((m) => {
      const wrong = text.slice(m.offset, m.offset + m.length);
      const fix = m.replacements[0]?.value;
      const hint = fix ? ` Sugestão: "${wrong}" → "${fix}".` : "";
      return { ok: false, text: `${m.message}${hint}` };
    });
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
