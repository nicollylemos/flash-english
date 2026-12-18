"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Check, CheckCircle2, CircleHelp, CircleX, Loader2, Shuffle, Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import { checkText, FORMATS, quickCheck, scoreWords, type Issue, type TextFormat, type TextResult } from "@/lib/textCheck";
import { languageToolIssues } from "@/lib/languageTool";
import type { Card } from "@/lib/types";
import { EmptyState, Loading, PageHeader, Segmented, SpeakButtons } from "@/components/ui";
import { cn, shuffle } from "@/lib/utils";

const COUNTS = [3, 4, 5, 6, 8];

/** Sorteia as palavras; com "priorizar erros" os cards mais esquecidos têm mais chance. */
function draw(cards: Card[], n: number, weak: boolean): Card[] {
  if (!weak) return shuffle(cards).slice(0, n);
  const scored = cards.map((c) => ({ c, w: Math.random() + c.srs.lapses * 0.6 + (c.srs.reviews > 0 && c.srs.step <= 1 ? 0.4 : 0) }));
  return scored.sort((a, b) => b.w - a.w).slice(0, n).map((x) => x.c);
}

export default function TextPracticePage() {
  const { ready, cards, logActivity } = useStore();
  const [count, setCount] = useState(4);
  const [format, setFormat] = useState<TextFormat>("paragrafo");
  const [weak, setWeak] = useState(true);
  const [tags, setTags] = useState<string[]>([]);
  const [words, setWords] = useState<Card[] | null>(null);
  const [text, setText] = useState("");
  const [result, setResult] = useState<TextResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [logged, setLogged] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [live, setLive] = useState<Issue[]>([]);
  const liveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const allTags = useMemo(() => [...new Set(cards.flatMap((c) => c.tags))].sort((a, b) => a.localeCompare(b, "pt-BR")), [cards]);
  const pool = useMemo(() => (tags.length ? cards.filter((c) => c.tags.some((t) => tags.includes(t))) : cards), [cards, tags]);

  const quick = useMemo(() => (words ? quickCheck(text, words) : null), [text, words]);

  // aviso enquanto digita: o corretor online roda depois de uma pausa
  useEffect(() => {
    if (liveTimer.current) clearTimeout(liveTimer.current);
    setLive([]);
    if (!words || text.trim().length < 15) return;
    liveTimer.current = setTimeout(async () => {
      const r = await languageToolIssues(text);
      if (r) setLive(r.map((i) => ({ ...i, source: "corretor" as const })));
    }, 1800);
    return () => {
      if (liveTimer.current) clearTimeout(liveTimer.current);
    };
  }, [text, words]);

  if (!ready) return <Loading />;

  if (cards.length < 3) {
    return (
      <EmptyState
        title="Poucos cards"
        text="Cadastre pelo menos 3 palavras para sortear."
        action={<Link href="/cards?novo=1" className="btn-primary">Criar card</Link>}
      />
    );
  }

  function start() {
    setWords(draw(pool.length >= count ? pool : cards, count, weak));
    setText("");
    setResult(null);
    setLogged(false);
    setAttempts(0);
  }

  async function verify() {
    if (!words || !text.trim()) return;
    setChecking(true);
    const r = await checkText(text, words, format);
    setResult(r);
    setChecking(false);
    setAttempts((a) => a + 1);
    // o relatório conta só a primeira tentativa de cada sorteio
    if (!logged) {
      const scores = scoreWords(text, words, r);
      logActivity(words.map((c) => ({ src: "text", score: scores[c.id], tags: c.tags, ref: c.id })));
      setLogged(true);
    }
  }

  const fmt = FORMATS.find((f) => f.value === format)!;

  if (!words) {
    return (
      <div className="mx-auto max-w-2xl">
        <BackLink />
        <PageHeader title="Texto com palavras" subtitle="O app sorteia palavras dos seus cards e você escreve um texto usando todas. Depois o site aponta o que pode estar errado e você corrige." />
        <section className="surface space-y-6 p-6">
          <div>
            <span className="label">Quantas palavras</span>
            <Segmented<string> value={String(count)} onChange={(v) => setCount(Number(v))} options={COUNTS.map((n) => ({ value: String(n), label: String(n) }))} />
          </div>
          <div>
            <span className="label">O que escrever</span>
            <Segmented<TextFormat> value={format} onChange={setFormat} options={FORMATS.map((f) => ({ value: f.value, label: f.label }))} />
            <p className="mt-2 text-xs text-muted">{fmt.hint}</p>
          </div>
          {allTags.length > 0 && (
            <div>
              <span className="label">Categorias (opcional)</span>
              <div className="flex flex-wrap gap-1.5">
                {allTags.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTags((s) => (s.includes(t) ? s.filter((x) => x !== t) : [...s, t]))}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-semibold transition",
                      tags.includes(t) ? "border-ink bg-ink text-white" : "border-line bg-white text-muted hover:text-ink",
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={weak} onChange={(e) => setWeak(e.target.checked)} className="h-4 w-4 accent-current" />
            Priorizar palavras que eu mais erro
          </label>
          <button className="btn-primary w-full" onClick={start}>
            <Shuffle size={16} /> Sortear palavras
          </button>
        </section>
      </div>
    );
  }

  const issues = result ? result.issues : [...(quick?.issues ?? []), ...live.filter((l) => !(quick?.issues ?? []).some((q) => l.offset < q.offset + q.length && q.offset < l.offset + l.length))];
  const used = result && result.issues === issues ? result.used : quick?.used ?? {};
  const resultFresh = result !== null;
  const errorCount = issues.length + (result?.notes.filter((n) => n.level !== "unsure").length ?? 0);
  const verdict = !result ? null : errorCount === 0 && result.notes.length === 0 ? "ok" : errorCount === 0 ? "unsure" : "error";

  return (
    <div className="mx-auto max-w-3xl">
      <BackLink />
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display font-extrabold uppercase tracking-tight">Escreva {format === "frase" ? "uma frase" : format === "paragrafo" ? "um parágrafo" : "uma história"}</h1>
          <p className="mt-1 text-sm text-muted">{fmt.hint}</p>
        </div>
        <button className="btn-ghost" onClick={() => setWords(null)}>
          <Shuffle size={16} /> Outro sorteio
        </button>
      </div>

      <section className="surface p-5">
        <p className="label">Use estas palavras</p>
        <ul className="flex flex-wrap gap-2">
          {words.map((c) => (
            <li
              key={c.id}
              className={cn(
                "flex items-center gap-2 rounded-xl border py-1.5 pl-3 pr-1.5 text-sm transition",
                used[c.id] ? "border-emerald-200 bg-emerald-50" : "border-line bg-white",
              )}
            >
              {used[c.id] && <Check size={14} className="text-emerald-600" />}
              <span>
                <span className="font-semibold">{c.en}</span>
                <span className="ml-1.5 text-xs text-muted">{c.pt}</span>
              </span>
              <SpeakButtons text={c.en} size="sm" />
            </li>
          ))}
        </ul>
      </section>

      <section className="surface mt-4 p-5">
        <textarea
          className="input min-h-[180px] resize-y text-base leading-relaxed"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (resultFresh) setResult(null);
          }}
          placeholder="Start writing here..."
          autoCapitalize="sentences"
          spellCheck={false}
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <span className={cn("text-xs font-medium", issues.length ? "text-amber-700" : "text-muted")}>
            {text.trim().length < 15
              ? "Os avisos aparecem enquanto você escreve."
              : issues.length
                ? `${issues.length} possível(is) erro(s) — veja abaixo`
                : resultFresh
                  ? ""
                  : "Nenhum aviso até agora."}
          </span>
          <button className="btn-primary" onClick={verify} disabled={checking || !text.trim()}>
            {checking ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            {attempts > 0 ? "Verificar de novo" : "Verificar"}
          </button>
        </div>

        {text.trim().length >= 15 && issues.length > 0 && <Marked text={text} issues={issues} />}
      </section>

      {result && (
        <section className="mt-4 rounded-2xl bg-slate-50 p-5 text-sm">
          <Verdict v={verdict!} attempts={attempts} />
          <ul className="mt-3 space-y-2">
            {result.notes.map((n, k) => (
              <li key={k} className="flex items-start gap-2">
                {n.level === "error" ? (
                  <CircleX size={16} className="mt-0.5 shrink-0 text-red-600" />
                ) : (
                  <CircleHelp size={16} className="mt-0.5 shrink-0 text-amber-600" />
                )}
                <span>{n.text}</span>
              </li>
            ))}
          </ul>
          {verdict === "ok" && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <span className="text-muted">Ouça o seu texto:</span>
              <SpeakButtons text={text} size="sm" />
            </div>
          )}
        </section>
      )}
    </div>
  );
}

function BackLink() {
  return (
    <Link href="/praticar" className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
      <ArrowLeft size={16} /> Praticar
    </Link>
  );
}

function Verdict({ v, attempts }: { v: "ok" | "unsure" | "error"; attempts: number }) {
  const map = {
    ok: { cls: "bg-emerald-50 text-emerald-800", Icon: CheckCircle2, t: "Não encontrei erros", d: attempts > 1 ? "Boa, corrigiu tudo!" : "Leia em voz alta para fixar." },
    unsure: { cls: "bg-amber-50 text-amber-800", Icon: CircleHelp, t: "Quase lá", d: "Alguns pontos parecem estranhos. Vale revisar." },
    error: { cls: "bg-red-50 text-red-800", Icon: CircleX, t: "Tem coisa pra corrigir", d: "Toque nos trechos sublinhados, ajuste o texto e verifique de novo." },
  }[v];
  return (
    <div className={cn("flex items-start gap-2 rounded-lg px-3 py-2.5", map.cls)}>
      <map.Icon size={18} className="mt-0.5 shrink-0" />
      <span>
        <strong>{map.t}.</strong> {map.d}
      </span>
    </div>
  );
}

/** Mostra o texto com os trechos suspeitos sublinhados e a lista de avisos. */
function Marked({ text, issues }: { text: string; issues: Issue[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const sorted = [...issues].sort((a, b) => a.offset - b.offset);
  const parts: React.ReactNode[] = [];
  let pos = 0;
  sorted.forEach((i, k) => {
    if (i.offset < pos) return;
    parts.push(<span key={`t${k}`}>{text.slice(pos, i.offset)}</span>);
    parts.push(
      <button
        key={`m${k}`}
        type="button"
        onClick={() => setOpen(open === k ? null : k)}
        className={cn(
          "rounded px-0.5 underline decoration-wavy decoration-2 underline-offset-4",
          i.source === "corretor" ? "decoration-red-500" : "decoration-amber-600",
          open === k && "bg-amber-100",
        )}
      >
        {text.slice(i.offset, i.offset + i.length) || "␣"}
      </button>,
    );
    pos = i.offset + i.length;
  });
  parts.push(<span key="end">{text.slice(pos)}</span>);

  return (
    <div className="mt-5 border-t border-line pt-5">
      <p className="whitespace-pre-wrap text-base leading-loose">{parts}</p>
      <ul className="mt-4 space-y-2 text-sm">
        {sorted.map((i, k) => (
          <li
            key={k}
            className={cn("flex cursor-pointer items-start gap-2 rounded-lg px-2 py-1.5 transition", open === k ? "bg-slate-50" : "hover:bg-slate-50")}
            onClick={() => setOpen(open === k ? null : k)}
          >
            <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", i.source === "corretor" ? "bg-red-500" : "bg-amber-600")} />
            <span>
              <strong>&quot;{text.slice(i.offset, i.offset + i.length)}&quot;</strong>: {i.message}
              {i.fix && (
                <>
                  {" "}
                  Sugestão: <span className="font-semibold text-emerald-700">{i.fix}</span>
                </>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
