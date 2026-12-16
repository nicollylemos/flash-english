"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ListPlus, Pencil, Plus, RotateCcw, Search, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { cardStatus, formatDays, STATUS_LABEL, type CardStatus } from "@/lib/srs";
import { CardForm } from "@/components/CardForm";
import { BulkImport } from "@/components/BulkImport";
import { EmptyState, Loading, PageHeader, SpeakButtons } from "@/components/ui";
import { cn, normalize } from "@/lib/utils";
import type { Card } from "@/lib/types";

const STATUS_STYLE: Record<CardStatus, string> = {
  new: "bg-slate-100 text-slate-600",
  learning: "bg-amber-50 text-amber-700",
  review: "bg-sky-50 text-sky-700",
  mastered: "bg-emerald-50 text-emerald-700",
};

function nextReview(card: Card): string {
  if (card.srs.reviews === 0) return "ainda não estudado";
  const days = Math.ceil((card.srs.due - Date.now()) / 86_400_000);
  return days <= 0 ? "revisar hoje" : `revisão em ${formatDays(days)}`;
}

function CardsInner() {
  const { ready, cards, addCard, addCards, updateCard, deleteCard, resetProgress, restoreSample } = useStore();
  const params = useSearchParams();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const [editing, setEditing] = useState<Card | "new" | null>(null);
  const [bulk, setBulk] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (params.get("novo") === "1") {
      setEditing("new");
      router.replace("/cards");
    } else if (params.get("lista") === "1") {
      setBulk(true);
      router.replace("/cards");
    }
  }, [params, router]);

  const allTags = useMemo(() => Array.from(new Set(cards.flatMap((c) => c.tags))).sort(), [cards]);

  const filtered = useMemo(() => {
    const q = normalize(query);
    return cards.filter(
      (c) => (!tag || c.tags.includes(tag)) && (!q || normalize(`${c.en} ${c.pt} ${c.tags.join(" ")}`).includes(q)),
    );
  }, [cards, query, tag]);

  if (!ready) return <Loading />;

  return (
    <div>
      <PageHeader
        title="Meus cards"
        subtitle={`${cards.length} palavra(s) e expressão(ões) cadastradas. Sem limite.`}
        action={
          <div className="flex gap-2">
            <button className="btn-ghost" onClick={() => setBulk(true)}>
              <ListPlus size={16} /> Em lista
            </button>
            <button className="btn-primary" onClick={() => setEditing("new")}>
              <Plus size={16} /> Novo card
            </button>
          </div>
        }
      />

      {notice && (
        <div className="mb-6 flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {notice}
          <button onClick={() => setNotice(null)} aria-label="Fechar aviso" className="text-emerald-700">✕</button>
        </div>
      )}

      {cards.length > 0 && (
        <div className="mb-6 space-y-3">
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-3 text-slate-400" />
            <input className="input pl-10" placeholder="Buscar palavra, tradução ou categoria" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          {allTags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <TagPill active={!tag} onClick={() => setTag(null)}>Todas</TagPill>
              {allTags.map((t) => (
                <TagPill key={t} active={tag === t} onClick={() => setTag(tag === t ? null : t)}>
                  {t}
                </TagPill>
              ))}
            </div>
          )}
        </div>
      )}

      {cards.length === 0 ? (
        <EmptyState
          title="Nenhum card ainda"
          text="Cadastre sua primeira palavra ou carregue o baralho de exemplo para testar o app."
          action={
            <div className="flex gap-2">
              <button className="btn-primary" onClick={() => setEditing("new")}>
                <Plus size={16} /> Criar card
              </button>
              <button className="btn-ghost" onClick={restoreSample}>
                Baralho de exemplo
              </button>
            </div>
          }
        />
      ) : filtered.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted">Nada encontrado com esse filtro.</p>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {filtered.map((c) => {
            const st = cardStatus(c);
            return (
              <li key={c.id} className="surface flex min-w-0 gap-4 p-4">
                {c.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.image} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-bold">{c.en}</p>
                      <p className="truncate text-sm text-muted">{c.pt}</p>
                    </div>
                    <SpeakButtons text={c.en} size="sm" className="shrink-0" />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold", STATUS_STYLE[st])}>{STATUS_LABEL[st]}</span>
                    {c.tags.map((t) => (
                      <span key={t} className="chip py-0.5 text-[11px]">{t}</span>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs text-muted">
                      {nextReview(c)}
                      {c.sentences.length > 0 && ` · ${c.sentences.length} frase(s)`}
                    </span>
                    <div className="flex gap-0.5">
                      <IconBtn label="Editar" onClick={() => setEditing(c)}><Pencil size={15} /></IconBtn>
                      {c.srs.reviews > 0 && (
                        <IconBtn label="Zerar progresso" onClick={() => confirm(`Zerar o progresso de "${c.en}"?`) && resetProgress(c.id)}>
                          <RotateCcw size={15} />
                        </IconBtn>
                      )}
                      <IconBtn label="Excluir" danger onClick={() => confirm(`Excluir "${c.en}"?`) && deleteCard(c.id)}>
                        <Trash2 size={15} />
                      </IconBtn>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {bulk && (
        <BulkImport
          existing={cards.map((c) => c.en)}
          onClose={() => setBulk(false)}
          onImport={(inputs) => {
            const n = addCards(inputs);
            setBulk(false);
            setNotice(`${n} card(s) adicionado(s).`);
          }}
        />
      )}

      {editing && (
        <CardForm
          initial={editing === "new" ? undefined : editing}
          allTags={allTags}
          onClose={() => setEditing(null)}
          onSave={(input) => {
            if (editing === "new") addCard(input);
            else updateCard(editing.id, input);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

function TagPill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1 text-xs font-semibold transition",
        active ? "border-ink bg-ink text-white" : "border-line bg-white text-muted hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}

function IconBtn({ label, onClick, danger, children }: { label: string; onClick: () => void; danger?: boolean; children: React.ReactNode }) {
  return (
    <button
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn("rounded-lg p-2 text-slate-400 transition hover:bg-slate-100", danger ? "hover:text-red-500" : "hover:text-ink")}
    >
      {children}
    </button>
  );
}

export default function CardsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <CardsInner />
    </Suspense>
  );
}
