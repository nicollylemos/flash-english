"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, Plus, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { ACTIVITIES, activityInfo, trimDone, weekdayIndex, WEEKDAYS } from "@/lib/schedule";
import { Loading, PageHeader } from "@/components/ui";
import { cn, todayKey, uid } from "@/lib/utils";
import type { PlanItem } from "@/lib/types";

export default function SchedulePage() {
  const { ready, data, updateSchedule } = useStore();
  if (!ready) return <Loading />;

  const { week, done } = data.schedule;
  const today = weekdayIndex();
  const key = todayKey();
  const doneToday = new Set(done[key] ?? []);
  const todayItems = week[today];
  const finished = todayItems.filter((it) => doneToday.has(it.id)).length;

  function toggle(id: string) {
    updateSchedule((s) => {
      const cur = new Set(s.done[key] ?? []);
      if (cur.has(id)) cur.delete(id);
      else cur.add(id);
      return { ...s, done: trimDone({ ...s.done, [key]: Array.from(cur) }) };
    });
  }

  function addItem(day: number, item: Omit<PlanItem, "id">) {
    updateSchedule((s) => ({ ...s, week: s.week.map((list, i) => (i === day ? [...list, { ...item, id: uid() }] : list)) }));
  }

  function removeItem(day: number, id: string) {
    updateSchedule((s) => ({ ...s, week: s.week.map((list, i) => (i === day ? list.filter((it) => it.id !== id) : list)) }));
  }

  return (
    <div>
      <PageHeader title="Cronograma" subtitle="Monte sua semana de estudo e marque o que já fez hoje." />

      <section className="surface mb-8 p-5 sm:p-6">
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h2 className="text-base font-bold">Hoje · {WEEKDAYS[today]}</h2>
          {todayItems.length > 0 && (
            <span className="text-xs font-semibold tabular-nums text-muted">
              {finished} de {todayItems.length} feito(s)
            </span>
          )}
        </div>
        {todayItems.length === 0 ? (
          <p className="text-sm text-muted">Nada planejado pra hoje. Adicione atividades no dia abaixo.</p>
        ) : (
          <ul className="space-y-2">
            {todayItems.map((it) => {
              const info = activityInfo(it.activity);
              const ok = doneToday.has(it.id);
              return (
                <li key={it.id} className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5">
                  <button
                    type="button"
                    onClick={() => toggle(it.id)}
                    aria-label={ok ? "Desmarcar" : "Marcar como feito"}
                    className={cn(
                      "grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 transition",
                      ok ? "border-ink bg-ink text-white" : "border-line text-transparent hover:border-slate-400",
                    )}
                  >
                    <Check size={14} strokeWidth={3} />
                  </button>
                  <span className={cn("min-w-0 flex-1 truncate text-sm font-semibold", ok && "text-muted line-through")}>
                    {info.label}
                    {it.minutes ? <span className="ml-2 font-medium text-muted">{it.minutes} min</span> : null}
                  </span>
                  {info.href && (
                    <Link href={info.href} className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-muted hover:text-ink">
                      Abrir <ArrowRight size={14} />
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">Semana</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {week.map((items, day) => (
          <DayCard
            key={day}
            day={day}
            isToday={day === today}
            items={items}
            onAdd={(item) => addItem(day, item)}
            onRemove={(id) => removeItem(day, id)}
          />
        ))}
      </div>
    </div>
  );
}

function DayCard({
  day,
  isToday,
  items,
  onAdd,
  onRemove,
}: {
  day: number;
  isToday: boolean;
  items: PlanItem[];
  onAdd: (item: Omit<PlanItem, "id">) => void;
  onRemove: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [activity, setActivity] = useState(ACTIVITIES[0].id);
  const [custom, setCustom] = useState("");
  const [minutes, setMinutes] = useState("15");
  const total = items.reduce((n, it) => n + (it.minutes ?? 0), 0);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const value = activity === "outra" ? custom.trim() : activity;
    if (!value) return;
    const m = parseInt(minutes, 10);
    onAdd({ activity: value, minutes: m > 0 ? m : undefined });
    setCustom("");
    setOpen(false);
  }

  return (
    <div className={cn("surface flex flex-col p-4", isToday && "border-ink")}>
      <div className="mb-3 flex items-baseline justify-between">
        <h3 className="font-bold">
          {WEEKDAYS[day]}
          {isToday && <span className="ml-2 text-[11px] font-semibold uppercase tracking-wide text-muted">hoje</span>}
        </h3>
        {total > 0 && <span className="text-xs tabular-nums text-muted">{total} min</span>}
      </div>

      {items.length === 0 && !open && <p className="mb-3 text-sm text-muted">Livre</p>}
      {items.length > 0 && (
        <ul className="mb-3 space-y-1.5">
          {items.map((it) => (
            <li key={it.id} className="group flex items-center justify-between gap-2 text-sm">
              <span className="min-w-0 truncate">
                {activityInfo(it.activity).label}
                {it.minutes ? <span className="ml-1.5 text-muted">· {it.minutes} min</span> : null}
              </span>
              <button
                type="button"
                onClick={() => onRemove(it.id)}
                aria-label="Remover"
                className="shrink-0 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-red-600"
              >
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {open ? (
        <form onSubmit={submit} className="mt-auto space-y-2">
          <select className="input" value={activity} onChange={(e) => setActivity(e.target.value)}>
            {ACTIVITIES.map((a) => (
              <option key={a.id} value={a.id}>{a.label}</option>
            ))}
            <option value="outra">Outra…</option>
          </select>
          {activity === "outra" && (
            <input className="input" placeholder="Ex.: assistir série em inglês" value={custom} onChange={(e) => setCustom(e.target.value)} autoFocus />
          )}
          <div className="flex gap-2">
            <input
              className="input w-24"
              type="number"
              min={0}
              inputMode="numeric"
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
              aria-label="Minutos"
            />
            <span className="self-center text-xs text-muted">min</span>
            <button type="submit" className="btn-primary ml-auto py-2">Adicionar</button>
            <button type="button" className="btn-ghost px-3 py-2" onClick={() => setOpen(false)} aria-label="Cancelar">
              <X size={16} />
            </button>
          </div>
        </form>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className="mt-auto inline-flex items-center gap-1.5 self-start text-xs font-semibold text-muted hover:text-ink">
          <Plus size={14} /> Adicionar
        </button>
      )}
    </div>
  );
}
