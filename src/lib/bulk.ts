import type { CardInput, Example } from "./types";

export interface ParsedRow {
  line: number;
  input: CardInput;
  warnings: string[];
  error?: string;
  duplicate?: boolean;
}

export const BULK_TEMPLATE = `inglês | português | exemplo 1 | tradução 1 | exemplo 2 | tradução 2 | categorias | url da imagem
figure out | descobrir, entender | I can't figure out this bug. | Não consigo entender esse bug. | We need to figure out a plan. | Precisamos descobrir um plano. | Phrasal Verbs | https://exemplo.com/imagem.jpg
deadline | prazo final | The deadline is Friday. | O prazo é sexta. | We missed the deadline. | Perdemos o prazo. | Negócios`;

const HEADER = /^(ingl[eê]s|english|palavra|word|en)$/i;
const URL = /^(https?:\/\/|data:image\/)/i;

/** Separa a linha em colunas: aceita "|", TAB (colado do Excel/Sheets) ou ";" como separador. */
function splitLine(line: string): string[] {
  const sep = line.includes("|") ? "|" : line.includes("\t") ? "\t" : line.includes(";") ? ";" : null;
  if (!sep) return [line.trim()];
  return line.split(sep).map((c) => c.trim());
}

/**
 * Formato flexível, uma palavra por linha:
 *   inglês | português | exemplo | tradução | exemplo | tradução | ... | categorias | url
 * - A URL pode estar em qualquer coluna (é reconhecida por começar com http).
 * - Depois de inglês e português, as colunas vêm em pares (exemplo + tradução).
 *   Se sobrar uma coluna no final, ela vira as categorias (separadas por vírgula).
 */
export function parseBulk(text: string, existing: string[] = []): ParsedRow[] {
  const known = new Set(existing.map((e) => e.trim().toLowerCase()));
  const seen = new Set<string>();
  const rows: ParsedRow[] = [];

  text.split(/\r?\n/).forEach((raw, i) => {
    if (!raw.trim()) return;
    const cells = splitLine(raw);
    if (i === 0 && HEADER.test(cells[0] ?? "")) return;

    const urlIdx = cells.findIndex((c) => URL.test(c));
    const image = urlIdx >= 0 ? cells[urlIdx] : undefined;
    const rest = cells.filter((_, k) => k !== urlIdx);
    while (rest.length && !rest[rest.length - 1]) rest.pop();

    const [en = "", pt = "", ...more] = rest;
    let tags: string[] = [];
    if (more.length % 2 === 1) {
      tags = more
        .pop()!
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
    }
    const examples: Example[] = [];
    for (let k = 0; k < more.length; k += 2) {
      if (more[k]) examples.push({ en: more[k], pt: more[k + 1] ?? "" });
    }

    const row: ParsedRow = { line: i + 1, input: { en, pt, examples, image, tags }, warnings: [] };
    const key = en.toLowerCase();
    if (!en || !pt) row.error = "falta inglês ou português";
    else if (known.has(key) || seen.has(key)) row.duplicate = true;
    if (examples.length < 2) row.warnings.push(`${examples.length} exemplo(s)`);
    if (examples.some((e) => !e.pt)) row.warnings.push("exemplo sem tradução");
    seen.add(key);
    rows.push(row);
  });
  return rows;
}
