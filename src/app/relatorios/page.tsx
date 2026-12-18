"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Target } from "lucide-react";
import { useStore } from "@/lib/store";
import { getTopic } from "@/lib/grammar";
import { classifyCards, type WordClass } from "@/lib/wordClass";
import type { ActivityEvent, ActivitySource, Card } from "@/lib/types";
import { EmptyState, Loading, PageHeader, Segmented } from "@/components/ui";
import { cn } from "@/lib/utils";

type Period = "7" | "30" | "all";
type View = "tags" | "class";

const DAY = 24 * 60 * 60 * 1000;
const MIN_FOR_FOCUS = 3;

const SOURCE_LABEL: Record<ActivitySource, string> = {
  card: "Flashcards",
  grammar: "Gramática",
  meanings: "Significados",
  text: "Texto com palavras",
  story: "Histórias",
};

type Row = { key: string; n: number; errors: number; rate: number };

function group(events: ActivityEvent[], keysOf: (e: ActivityEvent) => string[]): Row[] {
  const map = new Map<string, { n: number; errors: number }>();
  for (const e of events) {
    for (const k of keysOf(e)) {
      const cur = map.get(k) ?? { n: 0, errors: 0 };
      cur.n++;
      cur.errors += 1 - e.score;
      map.set(k, cur);
    }
  }
  return [...map.entries()]
    .map(([key, v]) => ({ key, n: v.n, errors: v.errors, rate: v.n ? v.errors / v.n : 0 }))
    .sort((a, b) => b.rate - a.rate || b.n - a.n);
}

/** Sem histórico ainda: usa o que o próprio card guarda (revisões e esquecimentos). */
function fromSrs(cards: Card[]): ActivityEvent[] {
  const out: ActivityEvent[] = [];
  for (const c of cards) {
    const { reviews, lapses, lastReview } = c.srs;
    for (let i = 0; i < reviews; i++) {
      out.push({ at: lastReview ?? c.updatedAt, src: "card", score: i < lapses ? 0 : 1, tags: c.tags, ref: c.id });
    }
  }
  return out;
}

const pct = (x: number) => `${Math.round(x * 100)}%`;

export default function ReportsPage() {
  const { ready, data, cards, updateSettings } = useStore();
  const router = useRouter();
  const [period, setPeriod] = useState<Period>("30");
  const [view, setView] = useState<View>("tags");
  const [classes, setClasses] = useState<Record<string, WordClass> | null>(null);

  useEffect(() => {
    if (!ready) return;
    let alive = true;
    classifyCards(cards)
      .then((c) => alive && setClasses(c))
      .catch(() => alive && setClasses({}));
    return () => {
      alive = false;
    };
  }, [ready, cards]);

  const events = useMemo(() => {
    const hasCardLog = data.log.some((e) => e.src === "card");
    const all = hasCardLog ? data.log : [...fromSrs(cards), ...data.log];
    if (period === "all") return all;
    const since = Date.now() - Number(period) * DAY;
    return all.filter((e) => e.at >= since);
  }, [data.log, cards, period]);

  const cardById = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);
  const cardEvents = useMemo(() => events.filter((e) => e.src === "card" || e.src === "text"), [events]);

  const byTag = useMemo(() => group(cardEvents, (e) => (e.tags.length ? e.tags : ["Sem categoria"])), [cardEvents]);
  const byClass = useMemo(
    () => (classes ? group(cardEvents.filter((e) => e.ref && classes[e.ref]), (e) => [classes[e.ref!]]) : []),
    [cardEvents, classes],
  );
  const bySource = useMemo(() => group(events, (e) => [e.src]), [events]);
  const byTopic = useMemo(() => group(events.filter((e) => e.src === "grammar" && e.ref), (e) => [e.ref!]), [events]);
  const byMeaning = useMemo(() => group(events.filter((e) => e.src === "meanings" && e.ref), (e) => [e.ref!]), [events]);

  const worstCards = useMemo(() => {
    const rows = group(cardEvents.filter((e) => e.ref && cardById.has(e.ref)), (e) => [e.ref!]);
    return rows.filter((r) => r.errors > 0).sort((a, b) => b.errors - a.errors || b.rate - a.rate).slice(0, 8);
  }, [cardEvents, cardById]);

  if (!ready) return <Loading />;

  const total = events.length;
  const errors = events.reduce((s, e) => s + (1 - e.score), 0);
  const rows = view === "tags" ? byTag : byClass;
  const focusTags = byTag.filter((r) => r.n >= MIN_FOR_FOCUS && r.rate > 0 && r.key !== "Sem categoria").slice(0, 3);
  const focusClass = byClass.find((r) => r.n >= MIN_FOR_FOCUS && r.rate > 0);
  const focusTopic = byTopic.find((r) => r.n >= MIN_FOR_FOCUS && r.rate > 0.2);

  function studyTag(tag: string) {
    updateSettings({ studyTags: [tag] });
    router.push("/estudar");
  }

  function studyClass(cls: WordClass) {
    if (!classes) return;
    // a sessão filtra por categoria; aqui as categorias dos cards dessa classe
    const tags = new Set<string>();
    for (const c of cards) if (classes[c.id] === cls) c.tags.forEach((t) => tags.add(t));
    updateSettings({ studyTags: [...tags] });
    router.push("/estudar");
  }

  return (
    <div>
      <PageHeader
        title="Relatórios"
        subtitle="Onde você mais erra, por categoria e por classe de palavra, e o que vale focar agora."
        action={
          <Segmented<Period>
            value={period}
            onChange={setPeriod}
            options={[
              { value: "7", label: "7 dias" },
              { value: "30", label: "30 dias" },
              { value: "all", label: "Tudo" },
            ]}
          />
        }
      />

      {total === 0 ? (
        <EmptyState
          title="Ainda sem respostas nesse período"
          text="Estude alguns cards ou faça uma rodada de gramática. Cada resposta entra aqui."
          action={<Link href="/estudar" className="btn-primary">Estudar agora</Link>}
        />
      ) : (
        <div className="space-y-8">
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Tile label="Respostas" value={String(total)} />
            <Tile label="Acerto" value={pct(1 - errors / total)} />
            <Tile label="Mais fraca" value={byTag[0]?.key ?? "—"} small />
            <Tile label="Classe mais fraca" value={byClass[0]?.key ?? (classes ? "—" : "…")} small />
          </section>

          {(focusTags.length > 0 || focusClass || focusTopic) && (
            <section>
              <h2 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
                <Target size={14} /> Onde focar
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {focusTags.map((r) => (
                  <FocusCard
                    key={r.key}
                    title={r.key}
                    text={`Você errou ${pct(r.rate)} das ${r.n} respostas dessa categoria.`}
                    cta="Estudar essa categoria"
                    onClick={() => studyTag(r.key)}
                  />
                ))}
                {focusClass && (
                  <FocusCard
                    title={`Classe: ${focusClass.key}`}
                    text={`${pct(focusClass.rate)} de erro em ${focusClass.n} respostas. ${CLASS_TIP[focusClass.key as WordClass] ?? ""}`}
                    cta="Estudar cards dessa classe"
                    onClick={() => studyClass(focusClass.key as WordClass)}
                  />
                )}
                {focusTopic && (
                  <FocusCard
                    title={`Gramática: ${getTopic(focusTopic.key)?.title ?? focusTopic.key}`}
                    text={`${pct(focusTopic.rate)} de erro nos exercícios desse tópico.`}
                    cta="Revisar o tópico"
                    onClick={() => router.push(`/gramatica/${focusTopic.key}`)}
                  />
                )}
              </div>
            </section>
          )}

          <section className="surface p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold">Erros por {view === "tags" ? "categoria" : "classe de palavra"}</h2>
              <Segmented<View>
                value={view}
                onChange={setView}
                options={[
                  { value: "tags", label: "Suas categorias" },
                  { value: "class", label: "Classe gramatical" },
                ]}
              />
            </div>
            {view === "class" && !classes ? (
              <Loading />
            ) : rows.length === 0 ? (
              <p className="text-sm text-muted">Sem respostas de cards nesse período.</p>
            ) : (
              <Bars rows={rows} />
            )}
            {view === "class" && (
              <p className="mt-4 text-[11px] text-muted">
                A classe vem da categoria do card (ex.: &quot;Verbos&quot;) ou, quando ela não diz, de uma análise automática da palavra.
              </p>
            )}
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="surface p-6">
              <h2 className="mb-4 text-base font-bold">Palavras que você mais erra</h2>
              {worstCards.length === 0 ? (
                <p className="text-sm text-muted">Nenhum erro nos cards nesse período.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {worstCards.map((r) => {
                    const c = cardById.get(r.key)!;
                    return (
                      <li key={r.key} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                        <span className="min-w-0">
                          <span className="block truncate font-semibold">{c.en}</span>
                          <span className="block truncate text-xs text-muted">{c.pt}</span>
                        </span>
                        <span className="shrink-0 text-xs font-semibold tabular-nums text-red-600">
                          {Math.round(r.errors * 10) / 10} erro(s)
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="surface p-6">
              <h2 className="mb-4 text-base font-bold">Por atividade</h2>
              <ul className="space-y-3">
                {bySource
                  .slice()
                  .sort((a, b) => b.n - a.n)
                  .map((r) => (
                    <li key={r.key} className="flex items-center justify-between text-sm">
                      <span>{SOURCE_LABEL[r.key as ActivitySource] ?? r.key}</span>
                      <span className="tabular-nums text-muted">
                        {r.n} resp. · <strong className="text-ink">{pct(1 - r.rate)}</strong> de acerto
                      </span>
                    </li>
                  ))}
              </ul>

              {byTopic.length > 0 && (
                <>
                  <h3 className="mb-3 mt-6 text-xs font-semibold uppercase tracking-wide text-muted">Gramática</h3>
                  <Bars rows={byTopic.map((r) => ({ ...r, key: getTopic(r.key)?.title ?? r.key }))} compact />
                </>
              )}
              {byMeaning.length > 0 && (
                <>
                  <h3 className="mb-3 mt-6 text-xs font-semibold uppercase tracking-wide text-muted">Significados</h3>
                  <Bars rows={byMeaning.slice(0, 6)} compact />
                </>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}

const CLASS_TIP: Partial<Record<WordClass, string>> = {
  Conectivo: "Treine escrevendo frases que liguem duas ideias.",
  "Phrasal verb": "Vale rever o sentido da partícula (up, out, off...).",
  Verbo: "Pratique as formas no passado e com modais.",
  Adjetivo: "Use em comparações: more ... than, the most ...",
  Preposição: "Reveja o tópico de preposições na gramática.",
};

function Tile({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <div className="surface min-w-0 p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className={cn("mt-2 truncate font-bold tabular-nums", small ? "text-lg" : "text-3xl")} title={value}>
        {value}
      </p>
    </div>
  );
}

function FocusCard({ title, text, cta, onClick }: { title: string; text: string; cta: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="surface group flex flex-col items-start p-5 text-left transition hover:-translate-y-0.5">
      <span className="font-semibold">{title}</span>
      <span className="mt-1 text-sm text-muted">{text}</span>
      <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
        {cta} <ArrowRight size={14} className="transition group-hover:translate-x-0.5" />
      </span>
    </button>
  );
}

function Bars({ rows, compact }: { rows: Row[]; compact?: boolean }) {
  return (
    <ul className={cn(compact ? "space-y-2.5" : "space-y-3.5")}>
      {rows.map((r) => (
        <li key={r.key}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate font-medium">{r.key}</span>
            <span className="shrink-0 text-xs tabular-nums text-muted">
              {pct(r.rate)} de erro · {r.n}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-line">
            <div
              className={cn("h-full rounded-full", r.rate >= 0.4 ? "bg-red-500" : r.rate >= 0.2 ? "bg-amber-600" : "bg-ink")}
              style={{ width: `${Math.max(2, r.rate * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
