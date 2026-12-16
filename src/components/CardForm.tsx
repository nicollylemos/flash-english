"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Link2, Plus, Trash2, X } from "lucide-react";
import type { Card, CardInput, Example } from "@/lib/types";
import { fileToDataUrl } from "@/lib/storage";
import { SUGGESTED_TAGS } from "@/lib/seed";
import { cn } from "@/lib/utils";
import { SpeakButtons } from "./ui";

const EMPTY_EX: Example = { en: "", pt: "" };

export function CardForm({
  initial,
  allTags,
  onSave,
  onClose,
}: {
  initial?: Card;
  allTags: string[];
  onSave: (input: CardInput) => void;
  onClose: () => void;
}) {
  const [en, setEn] = useState(initial?.en ?? "");
  const [pt, setPt] = useState(initial?.pt ?? "");
  const [examples, setExamples] = useState<Example[]>(() => {
    const ex = initial?.examples?.length ? [...initial.examples] : [];
    while (ex.length < 2) ex.push({ ...EMPTY_EX });
    return ex;
  });
  const [image, setImage] = useState(initial?.image ?? "");
  const [imageMode, setImageMode] = useState<"upload" | "url">(
    initial?.image && !initial.image.startsWith("data:") ? "url" : "upload",
  );
  const [tags, setTags] = useState<string[]>(initial?.tags ?? []);
  const [newTag, setNewTag] = useState("");
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const tagOptions = Array.from(new Set([...SUGGESTED_TAGS, ...allTags, ...tags]));

  function toggleTag(t: string) {
    setTags((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]));
  }

  function addCustomTag() {
    const t = newTag.trim();
    if (t && !tags.includes(t)) setTags([...tags, t]);
    setNewTag("");
  }

  async function onFile(f: File) {
    try {
      setImage(await fileToDataUrl(f));
    } catch {
      setError("Não consegui carregar essa imagem.");
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!en.trim() || !pt.trim()) return setError("Preencha a palavra em inglês e a tradução.");
    const filled = examples.filter((x) => x.en.trim());
    if (filled.length < 2) return setError("Adicione pelo menos 2 frases de exemplo em inglês.");
    onSave({ en, pt, examples: filled, image, tags });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/30 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-2xl flex-col rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="text-lg font-bold">{initial ? "Editar card" : "Novo card"}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-slate-100" aria-label="Fechar">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="en">Inglês</label>
              <div className="flex gap-2">
                <input id="en" className="input" placeholder="ex: figure out" value={en} onChange={(e) => setEn(e.target.value)} autoFocus />
                {en.trim() && <SpeakButtons text={en} size="sm" className="shrink-0" />}
              </div>
            </div>
            <div>
              <label className="label" htmlFor="pt">Português</label>
              <input id="pt" className="input" placeholder="ex: descobrir, entender" value={pt} onChange={(e) => setPt(e.target.value)} />
            </div>
          </div>

          <div>
            <span className="label">Frases de exemplo (mín. 2)</span>
            <div className="space-y-3">
              {examples.map((ex, i) => (
                <div key={i} className="rounded-xl border border-line p-3">
                  <div className="flex gap-2">
                    <input
                      className="input"
                      placeholder={`Exemplo ${i + 1} em inglês`}
                      value={ex.en}
                      onChange={(e) => setExamples(examples.map((x, j) => (j === i ? { ...x, en: e.target.value } : x)))}
                    />
                    {examples.length > 2 && (
                      <button
                        type="button"
                        aria-label="Remover exemplo"
                        className="shrink-0 rounded-lg px-2 text-slate-400 hover:text-red-500"
                        onClick={() => setExamples(examples.filter((_, j) => j !== i))}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                  <input
                    className="input mt-2 border-transparent bg-slate-50"
                    placeholder="Tradução"
                    value={ex.pt}
                    onChange={(e) => setExamples(examples.map((x, j) => (j === i ? { ...x, pt: e.target.value } : x)))}
                  />
                </div>
              ))}
            </div>
            <button type="button" className="mt-3 text-sm font-semibold text-muted hover:text-ink" onClick={() => setExamples([...examples, { ...EMPTY_EX }])}>
              + adicionar exemplo
            </button>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="label mb-0">Imagem (opcional)</span>
              <div className="flex gap-1 text-xs">
                <button type="button" onClick={() => setImageMode("upload")} className={cn("rounded-md px-2 py-1 font-semibold", imageMode === "upload" ? "bg-slate-100 text-ink" : "text-muted")}>
                  Upload
                </button>
                <button type="button" onClick={() => setImageMode("url")} className={cn("rounded-md px-2 py-1 font-semibold", imageMode === "url" ? "bg-slate-100 text-ink" : "text-muted")}>
                  URL
                </button>
              </div>
            </div>
            <div className="flex items-start gap-3">
              {imageMode === "upload" ? (
                <button type="button" onClick={() => fileRef.current?.click()} className="btn-ghost flex-1 border-dashed py-4">
                  <ImagePlus size={18} /> Escolher imagem
                </button>
              ) : (
                <div className="relative flex-1">
                  <Link2 size={16} className="pointer-events-none absolute left-3 top-3 text-slate-400" />
                  <input
                    className="input pl-9"
                    placeholder="https://..."
                    value={image.startsWith("data:") ? "" : image}
                    onChange={(e) => setImage(e.target.value)}
                  />
                </div>
              )}
              {image && (
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-line">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={image} alt="" className="h-full w-full object-cover" />
                  <button type="button" onClick={() => setImage("")} className="absolute right-0.5 top-0.5 rounded-full bg-white/90 p-0.5" aria-label="Remover imagem">
                    <X size={12} />
                  </button>
                </div>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onFile(f);
                e.target.value = "";
              }}
            />
          </div>

          <div>
            <span className="label">Categorias</span>
            <div className="flex flex-wrap gap-2">
              {tagOptions.map((t) => (
                <button
                  type="button"
                  key={t}
                  onClick={() => toggleTag(t)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-semibold transition",
                    tags.includes(t) ? "border-ink bg-ink text-white" : "border-line bg-white text-muted hover:text-ink",
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="mt-3 flex max-w-xs gap-2">
              <input
                className="input py-2"
                placeholder="Nova categoria"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomTag();
                  }
                }}
              />
              <button type="button" className="btn-ghost px-3 py-2" onClick={addCustomTag} aria-label="Adicionar categoria">
                <Plus size={16} />
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line px-6 py-4">
          <p className="text-sm text-red-600">{error}</p>
          <div className="flex gap-2">
            <button type="button" className="btn-ghost" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Salvar
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
