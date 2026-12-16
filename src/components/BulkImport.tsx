"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, ClipboardCopy, X } from "lucide-react";
import { BULK_TEMPLATE, parseBulk } from "@/lib/bulk";
import type { CardInput } from "@/lib/types";
import { cn } from "@/lib/utils";

export function BulkImport({
  existing,
  onImport,
  onClose,
}: {
  existing: string[];
  onImport: (inputs: CardInput[]) => void;
  onClose: () => void;
}) {
  const [text, setText] = useState("");
  const [skipDupes, setSkipDupes] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const rows = useMemo(() => parseBulk(text, existing), [text, existing]);
  const valid = rows.filter((r) => !r.error && !(skipDupes && r.duplicate));
  const dupes = rows.filter((r) => r.duplicate).length;
  const errors = rows.filter((r) => r.error).length;

  async function copyTemplate() {
    try {
      await navigator.clipboard.writeText(BULK_TEMPLATE);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setText(BULK_TEMPLATE);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/30 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="flex max-h-[92vh] w-full max-w-3xl flex-col rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="text-lg font-bold">Adicionar em lista</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-slate-100" aria-label="Fechar">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
          <div className="rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">
            <p>
              Uma palavra por linha, colunas separadas por <code className="rounded bg-white px-1 font-semibold text-ink">|</code>. Também dá pra colar direto de uma planilha.
            </p>
            <p className="mt-2 font-mono text-xs text-ink">inglês | português | exemplo | tradução | exemplo | tradução | categorias | url</p>
            <p className="mt-2 text-xs">
              Pode ter quantos exemplos quiser. Categorias e URL da imagem são opcionais; várias categorias vão separadas por vírgula.
            </p>
            <button onClick={copyTemplate} className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-ink hover:underline">
              {copied ? <Check size={14} /> : <ClipboardCopy size={14} />}
              {copied ? "Modelo copiado" : "Copiar modelo"}
            </button>
          </div>

          <textarea
            rows={8}
            autoFocus
            className="input resize-y font-mono text-xs leading-relaxed"
            placeholder={"improve | melhorar | I want to improve my English. | Quero melhorar meu inglês. | She improved a lot. | Ela melhorou muito. | Verbos | https://..."}
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
          />

          {rows.length > 0 && (
            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-muted">
                  {rows.length} linha(s) · {valid.length} pronta(s)
                  {errors > 0 && ` · ${errors} com erro`}
                  {dupes > 0 && ` · ${dupes} repetida(s)`}
                </span>
                {dupes > 0 && (
                  <label className="flex items-center gap-1.5 font-medium text-muted">
                    <input type="checkbox" checked={skipDupes} onChange={(e) => setSkipDupes(e.target.checked)} />
                    pular repetidas
                  </label>
                )}
              </div>
              <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line">
                {rows.map((r) => {
                  const skipped = r.error || (skipDupes && r.duplicate);
                  return (
                    <li key={r.line} className={cn("flex items-center gap-3 px-3 py-2.5 text-sm", skipped && "bg-slate-50 opacity-60")}>
                      {r.input.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={r.input.image} alt="" className="h-9 w-9 shrink-0 rounded-lg object-cover" />
                      ) : (
                        <span className="h-9 w-9 shrink-0 rounded-lg bg-slate-100" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">
                          {r.input.en || "—"} <span className="font-normal text-muted">· {r.input.pt || "—"}</span>
                        </p>
                        <p className="truncate text-xs text-muted">
                          {r.input.examples.length} exemplo(s)
                          {r.input.tags.length > 0 && ` · ${r.input.tags.join(", ")}`}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                          r.error ? "bg-red-50 text-red-600" : r.duplicate ? "bg-slate-100 text-slate-500" : r.warnings.length ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700",
                        )}
                      >
                        {r.error ?? (r.duplicate ? "já existe" : r.warnings.length ? r.warnings.join(", ") : "ok")}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-line px-6 py-4">
          <button className="btn-ghost" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn-primary" disabled={valid.length === 0} onClick={() => onImport(valid.map((r) => r.input))}>
            Adicionar {valid.length > 0 ? valid.length : ""} card(s)
          </button>
        </div>
      </div>
    </div>
  );
}
