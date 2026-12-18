"use client";

import { useState } from "react";
import { Check, Coins, Flame, Lock, Pencil, Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import { isOwned, ITEMS, levelInfo, PALETTES, SLOT_LABEL, type Palette, type ShopItem } from "@/lib/shop";
import { Mascot } from "@/components/Mascot";
import { Loading, PageHeader, Segmented } from "@/components/ui";
import { cn, streak } from "@/lib/utils";
import type { Slot } from "@/lib/types";

type Tab = "roupas" | "fundos" | "temas";
const CLOTHES: Slot[] = ["hat", "glasses", "neck", "body"];

export default function ProfilePage() {
  const { ready, profile, data, buyItem, equip, setPalette, setPetName } = useStore();
  const [tab, setTab] = useState<Tab>("roupas");
  const [editingName, setEditingName] = useState(false);
  const [preview, setPreview] = useState<{ slot: Slot; id: string } | null>(null);

  if (!ready) return <Loading />;

  const { level, progress, next } = levelInfo(profile.earned);
  const days = streak(data.studyDays);
  const shown = preview ? { ...profile.equipped, [preview.slot]: preview.id } : profile.equipped;

  function onItem(item: ShopItem) {
    if (isOwned(profile, item.id)) {
      const on = profile.equipped[item.slot] === item.id;
      equip(item.slot, on && item.slot !== "bg" ? undefined : item.id);
    } else if (profile.points >= item.price && confirm(`Comprar "${item.name}" por ${item.price} pontos?`)) {
      if (buyItem(item.id)) equip(item.slot, item.id);
    }
    setPreview(null);
  }

  function onPalette(p: Palette) {
    if (isOwned(profile, p.id)) setPalette(p.id);
    else if (profile.points >= p.price && confirm(`Comprar o tema "${p.name}" por ${p.price} pontos?`)) {
      if (buyItem(p.id)) setPalette(p.id);
    }
  }

  return (
    <div>
      <PageHeader title="Perfil" subtitle="Estude, ganhe pontos e troque por roupinhas, fundos e temas." />

      <section className="mb-8 grid gap-4 md:grid-cols-[300px_1fr]">
        <div className="surface overflow-hidden">
          <Mascot equipped={shown} className="block aspect-square w-full" />
          <div className="p-4">
            {editingName ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setEditingName(false);
                }}
              >
                <input
                  className="input"
                  autoFocus
                  value={profile.name}
                  maxLength={24}
                  onChange={(e) => setPetName(e.target.value)}
                  onBlur={() => setEditingName(false)}
                />
              </form>
            ) : (
              <button onClick={() => setEditingName(true)} className="group flex items-center gap-2 text-left">
                <span className="font-display text-xl font-extrabold uppercase tracking-tight">{profile.name || "Sem nome"}</span>
                <Pencil size={14} className="text-muted group-hover:text-ink" />
              </button>
            )}
            <div className="mt-3">
              <div className="mb-1.5 flex justify-between text-xs font-semibold text-muted">
                <span>Nível {level}</span>
                <span className="tabular-nums">
                  {progress}/{next}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full bg-ink transition-all" style={{ width: `${(progress / next) * 100}%` }} />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-3 gap-3">
            <Stat icon={<Coins size={16} />} label="Pontos" value={profile.points} />
            <Stat icon={<Sparkles size={16} />} label="Ganhos" value={profile.earned} />
            <Stat icon={<Flame size={16} />} label="Dias" value={days} />
          </div>

          <div className="surface p-5">
            <h2 className="mb-3 text-base font-bold">Como ganhar pontos</h2>
            <ul className="space-y-1.5 text-sm text-muted">
              <li><b className="text-ink">Prática</b> (gramática, significados, texto, histórias): 3 por acerto, 2 com dificuldade, 1 por tentar.</li>
              <li><b className="text-ink">Frases</b> escritas com seus cards: 3 cada.</li>
              <li><b className="text-ink">Bônus do dia</b> no primeiro estudo: 10, mais 2 por dia seguido (até +30).</li>
            </ul>
          </div>

          {profile.history.length > 0 && (
            <div className="surface p-5">
              <h2 className="mb-3 text-base font-bold">Últimos pontos</h2>
              <ul className="divide-y divide-line text-sm">
                {[...profile.history].reverse().slice(0, 6).map((h) => (
                  <li key={h.at} className="flex items-center justify-between py-2">
                    <span className="truncate">{h.reason}</span>
                    <span className="shrink-0 font-semibold tabular-nums text-emerald-700">+{h.amount}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-extrabold uppercase tracking-tight">Loja</h2>
        <Segmented<Tab>
          value={tab}
          onChange={(t) => {
            setTab(t);
            setPreview(null);
          }}
          options={[
            { value: "roupas", label: "Roupas" },
            { value: "fundos", label: "Fundos" },
            { value: "temas", label: "Temas" },
          ]}
        />
      </div>

      {tab === "roupas" &&
        CLOTHES.map((slot) => (
          <div key={slot} className="mb-6">
            <h3 className="label">{SLOT_LABEL[slot]}</h3>
            {itemGrid(ITEMS.filter((i) => i.slot === slot))}
          </div>
        ))}

      {tab === "fundos" && itemGrid(ITEMS.filter((i) => i.slot === "bg"), true)}

      {tab === "temas" && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {PALETTES.map((p) => {
            const owned = isOwned(profile, p.id);
            const active = profile.palette === p.id;
            const afford = profile.points >= p.price;
            return (
              <button
                key={p.id}
                onClick={() => onPalette(p)}
                disabled={!owned && !afford}
                className={cn("surface p-3 text-left transition disabled:opacity-60", active && "ring-2 ring-ink")}
              >
                <div className="flex gap-1.5">
                  <Swatches p={p} mode="light" />
                  <Swatches p={p} mode="dark" />
                </div>
                <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold">
                  {p.name}
                  {p.special && <Sparkles size={13} className="text-amber-600" />}
                </p>
                <PriceTag owned={owned} active={active} price={p.price} afford={afford} activeLabel="Em uso" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  // função (e não componente) pra não remontar a grade a cada prévia
  function itemGrid(items: ShopItem[], withBg?: boolean) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((item) => {
          const owned = isOwned(profile, item.id);
          const active = profile.equipped[item.slot] === item.id;
          const afford = profile.points >= item.price;
          return (
            <button
              key={item.id}
              onClick={() => onItem(item)}
              onMouseEnter={() => setPreview({ slot: item.slot, id: item.id })}
              onMouseLeave={() => setPreview(null)}
              className={cn("surface overflow-hidden text-left transition hover:-translate-y-0.5", active && "ring-2 ring-ink")}
            >
              <div className="relative">
                <Mascot
                  equipped={withBg ? { bg: item.id } : { bg: "bg-padrao", [item.slot]: item.id }}
                  className="block aspect-square w-full"
                />
                {!owned && !afford && (
                  <span className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-white/90 text-muted">
                    <Lock size={13} />
                  </span>
                )}
              </div>
              <div className="p-3">
                <p className="truncate text-sm font-semibold">{item.name}</p>
                <PriceTag owned={owned} active={active} price={item.price} afford={afford} activeLabel={item.slot === "bg" ? "Em uso" : "Vestindo"} />
              </div>
            </button>
          );
        })}
      </div>
    );
  }
}

function PriceTag({ owned, active, price, afford, activeLabel }: { owned: boolean; active: boolean; price: number; afford: boolean; activeLabel: string }) {
  if (active)
    return (
      <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
        <Check size={13} /> {activeLabel}
      </span>
    );
  if (owned) return <span className="mt-1 block text-xs font-medium text-muted">{price === 0 ? "Grátis · usar" : "Comprado · usar"}</span>;
  return (
    <span className={cn("mt-1 inline-flex items-center gap-1 text-xs font-semibold tabular-nums", afford ? "text-ink" : "text-muted")}>
      <Coins size={13} /> {price}
    </span>
  );
}

function Swatches({ p, mode }: { p: Palette; mode: "light" | "dark" }) {
  const v = p[mode];
  return (
    <div className="flex-1 overflow-hidden rounded-lg border border-line" style={{ background: `rgb(${v.page})` }}>
      <div className="m-1.5 rounded-md p-1.5" style={{ background: `rgb(${v.white})`, border: `1px solid rgb(${v.line})` }}>
        <div className="h-1.5 w-3/4 rounded-full" style={{ background: `rgb(${v.ink})` }} />
        <div className="mt-1 h-1.5 w-1/2 rounded-full" style={{ background: `rgb(${v.muted})` }} />
      </div>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: number | string }) {
  return (
    <div className="surface p-4">
      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
        {icon}
        <span className="truncate">{label}</span>
      </p>
      <p className="mt-2 text-2xl font-bold tabular-nums">{value}</p>
    </div>
  );
}
