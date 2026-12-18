"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, Plus, RefreshCw, Search, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { findWord, MULTI_WORDS, type MultiWord, type Sense } from "@/lib/meanings";
import { Loading, PageHeader, Segmented, SpeakButtons } from "@/components/ui";
import { cn, shuffle } from "@/lib/utils";

type Tab = "learn" | "quiz";
const LEVELS = ["Todos", "Básico", "Intermediário", "Avançado"] as const;

export default function MeaningsPage() {
  const { ready } = useStore();
  const [tab, setTab] = useState<Tab>("learn");
  if (!ready) return <Loading />;
  return (
    <div>
      <Link href="/praticar" className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft size={16} /> Praticar
      </Link>
      <PageHeader
        title="Uma palavra, vários sentidos"
        subtitle='"Book" é livro, mas "will book" é reservar. Aqui você aprende a reconhecer o sentido pelo jeito que a palavra é usada.'
        action={
          <Segmented<Tab>
            value={tab}
            onChange={setTab}
            options={[
              { value: "learn", label: "Aprender" },
              { value: "quiz", label: "Testar" },
            ]}
          />
        }
      />
      {tab === "learn" ? <Learn /> : <Quiz />}
    </div>
  );
}

function Marked({ text, word }: { text: string; word: string }) {
  const r = findWord(text, word);
  if (!r) return <>{text}</>;
  return (
    <>
      {text.slice(0, r[0])}
      <mark className="rounded bg-amber-100 px-0.5 font-semibold text-ink">{text.slice(r[0], r[1])}</mark>
      {text.slice(r[1])}
    </>
  );
}

function Learn() {
  const { cards, addCard } = useStore();
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("Todos");
  const [q, setQ] = useState("");
  const list = MULTI_WORDS.filter((w) => (level === "Todos" || w.level === level) && w.word.includes(q.trim().toLowerCase()));
  const has = (w: string, s: Sense) => cards.some((c) => c.en.toLowerCase() === w && c.pt === s.pt);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Segmented<(typeof LEVELS)[number]> value={level} onChange={setLevel} options={LEVELS.map((l) => ({ value: l, label: l }))} />
        <label className="relative min-w-[180px] flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar palavra" />
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {list.map((w) => (
          <section key={w.word} className="surface p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold">{w.word}</h2>
              <div className="flex items-center gap-2">
                <span className="chip">{w.level}</span>
                <SpeakButtons text={w.word} size="sm" />
              </div>
            </div>
            <ol className="mt-4 space-y-4">
              {w.senses.map((s, k) => (
                <li key={k} className="border-l-2 border-line pl-3">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-muted">{s.kind}</span>
                    <span className="font-semibold">{s.pt}</span>
                  </div>
                  <p className="mt-1 text-xs text-muted">{s.cue}</p>
                  <div className="mt-2 flex items-start justify-between gap-2">
                    <p className="text-sm">
                      <Marked text={s.example.en} word={w.word} />
                      <span className="mt-0.5 block text-xs text-muted">{s.example.pt}</span>
                    </p>
                    <SpeakButtons text={s.example.en} size="sm" className="shrink-0" />
                  </div>
                  <button
                    disabled={has(w.word, s)}
                    onClick={() => addCard({ en: w.word, pt: s.pt, examples: [s.example], tags: ["Significados"] })}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-ink disabled:opacity-60"
                  >
                    {has(w.word, s) ? <Check size={13} /> : <Plus size={13} />}
                    {has(w.word, s) ? "No seu baralho" : "Virar card"}
                  </button>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}

type Q = { word: MultiWord; sense: Sense; options: Sense[] };
type Answer = { q: Q; picked: Sense; ok: boolean };

function buildQuiz(size: number): Q[] {
  const all = MULTI_WORDS.flatMap((w) => w.senses.map((sense) => ({ word: w, sense })));
  return shuffle(all)
    .slice(0, size)
    .map(({ word, sense }) => ({ word, sense, options: shuffle(word.senses) }));
}

function Quiz() {
  const { logActivity } = useStore();
  const [size, setSize] = useState(10);
  const [quiz, setQuiz] = useState<Q[] | null>(null);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [picked, setPicked] = useState<Sense | null>(null);

  function start() {
    setQuiz(buildQuiz(size));
    setI(0);
    setAnswers([]);
    setPicked(null);
  }

  const q = quiz?.[i];

  function pick(s: Sense) {
    if (!q || picked) return;
    const ok = s === q.sense;
    setPicked(s);
    setAnswers((a) => [...a, { q, picked: s, ok }]);
    logActivity([{ src: "meanings", score: ok ? 1 : 0, tags: ["Significados"], ref: q.word.word }]);
  }

  function next() {
    setPicked(null);
    setI((n) => n + 1);
  }

  useEffect(() => {
    if (!q || picked) return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= q.options.length) pick(q.options[n - 1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const wrong = useMemo(() => answers.filter((a) => !a.ok), [answers]);

  if (!quiz) {
    return (
      <section className="surface mx-auto max-w-xl space-y-5 p-6">
        <p className="text-sm text-muted">Você vê a palavra numa frase e escolhe qual sentido ela tem ali.</p>
        <div>
          <span className="label">Perguntas</span>
          <Segmented<string> value={String(size)} onChange={(v) => setSize(Number(v))} options={[5, 10, 20].map((n) => ({ value: String(n), label: String(n) }))} />
        </div>
        <button className="btn-primary w-full" onClick={start}>
          Começar
        </button>
      </section>
    );
  }

  if (!q) {
    const right = answers.length - wrong.length;
    return (
      <section className="surface mx-auto max-w-2xl p-6 sm:p-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Resultado</p>
          <p className="mt-2 text-5xl font-bold tabular-nums">{Math.round((right / answers.length) * 100)}%</p>
          <p className="mt-2 text-sm text-muted">
            {right} de {answers.length} certas.
          </p>
        </div>
        {wrong.length > 0 && (
          <ul className="mt-8 space-y-2">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Onde você errou</p>
            {wrong.map((a, k) => (
              <li key={k} className="rounded-xl border border-line px-4 py-3 text-sm">
                <p>
                  <Marked text={a.q.sense.example.en} word={a.q.word.word} />
                </p>
                <p className="mt-1">
                  <span className="text-red-600 line-through decoration-red-300">{a.picked.pt}</span>
                  <span className="mx-2 text-slate-300">→</span>
                  <span className="font-semibold text-emerald-700">{a.q.sense.pt}</span>
                </p>
                <p className="mt-1 text-xs text-muted">{a.q.sense.cue}</p>
              </li>
            ))}
          </ul>
        )}
        <button className="btn-primary mt-8 w-full" onClick={start}>
          <RefreshCw size={16} /> Nova rodada
        </button>
      </section>
    );
  }

  return (
    <section className="surface mx-auto max-w-2xl p-6 sm:p-8">
      <div className="flex gap-1">
        {quiz.map((_, k) => (
          <span key={k} className={cn("h-1 flex-1 rounded-full", k < i ? "bg-ink" : k === i ? "bg-slate-400" : "bg-line")} />
        ))}
      </div>
      <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-muted">
        O que <span className="text-ink">&quot;{q.word.word}&quot;</span> significa aqui?
      </p>
      <div className="mt-3 flex items-start justify-between gap-3">
        <p className="text-xl font-semibold leading-relaxed">
          <Marked text={q.sense.example.en} word={q.word.word} />
        </p>
        <SpeakButtons text={q.sense.example.en} size="sm" className="shrink-0" />
      </div>
      <div className="mt-5 grid gap-2">
        {q.options.map((o, k) => {
          const isAnswer = o === q.sense;
          return (
            <button
              key={k}
              disabled={!!picked}
              onClick={() => pick(o)}
              className={cn(
                "flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition",
                !picked && "border-line bg-white hover:border-slate-400",
                picked && isAnswer && "border-emerald-400 bg-emerald-50",
                picked === o && !isAnswer && "border-red-300 bg-red-50",
                picked && picked !== o && !isAnswer && "border-line opacity-50",
              )}
            >
              <span className="hidden h-6 w-6 shrink-0 place-items-center rounded-md border border-line text-[11px] text-muted sm:grid">{k + 1}</span>
              <span>
                <span className="font-semibold">{o.pt}</span>
                <span className="ml-2 text-xs text-muted">{o.kind}</span>
              </span>
            </button>
          );
        })}
      </div>
      {picked && (
        <>
          <div className={cn("mt-5 rounded-xl p-4 text-sm", picked === q.sense ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800")}>
            <p className="flex items-center gap-1.5 font-bold">
              {picked === q.sense ? <Check size={16} /> : <X size={16} />}
              {picked === q.sense ? "Isso!" : `Aqui é "${q.sense.pt}".`}
            </p>
            <p className="mt-1">{q.sense.cue}</p>
            <p className="mt-1 opacity-75">{q.sense.example.pt}</p>
          </div>
          <button className="btn-primary mt-4 w-full" onClick={next} autoFocus>
            {i + 1 === quiz.length ? "Ver resultado" : "Continuar"}
          </button>
        </>
      )}
    </section>
  );
}
