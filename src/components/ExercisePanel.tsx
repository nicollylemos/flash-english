"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, RefreshCw, RotateCcw, Sparkles, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { getTopic, type Exercise } from "@/lib/grammar";
import { buildRound, checkGap } from "@/lib/exercises";
import { cn, normalize, shuffle } from "@/lib/utils";
import { Loading, SpeakButtons } from "./ui";

type Result = "right" | "wrong" | null;
type Item = { ex: Exercise; retry?: boolean };

const KIND_LABEL: Record<Exercise["kind"], string> = {
  gap: "Complete a lacuna",
  choice: "Escolha a opção certa",
  order: "Monte a frase",
  spot: "Toque na palavra errada",
};

/** Texto da resposta certa, para o resumo final. */
function answerText(ex: Exercise): string {
  switch (ex.kind) {
    case "gap":
      return ex.prompt.replace(/___\s*(\([^)]*\))?/, ex.answers[0]);
    case "choice":
      return ex.prompt.includes("___") ? ex.prompt.replace("___", ex.answer) : ex.answer;
    case "order":
      return ex.words.join(" ");
    case "spot":
      return `${ex.words[ex.wrong]} → ${ex.fix}`;
  }
}

function promptText(ex: Exercise): string {
  if (ex.kind === "order") return ex.pt ?? "Monte a frase";
  if (ex.kind === "spot") return ex.words.join(" ");
  return ex.prompt;
}

export function ExercisePanel({ slug }: { slug: string }) {
  const { ready, cards, saveGrammar } = useStore();
  const topic = getTopic(slug);
  const [queue, setQueue] = useState<Item[] | null>(null);
  const [i, setI] = useState(0);
  const [firstTry, setFirstTry] = useState(0);
  const [baseSize, setBaseSize] = useState(0);
  const [result, setResult] = useState<Result>(null);
  const [mistakes, setMistakes] = useState<Exercise[]>([]);
  const [saved, setSaved] = useState(false);

  const newRound = useCallback(() => {
    if (!topic) return;
    const round = buildRound(topic, cards);
    setQueue(round.map((ex) => ({ ex })));
    setBaseSize(round.length);
    setI(0);
    setFirstTry(0);
    setResult(null);
    setMistakes([]);
    setSaved(false);
  }, [topic, cards]);

  // a rodada é aleatória: gera só no cliente, depois que os cards carregam
  useEffect(() => {
    if (ready && !queue) newRound();
  }, [ready, queue, newRound]);

  const done = !!queue && i >= queue.length;

  useEffect(() => {
    if (done && !saved && baseSize > 0) {
      saveGrammar(slug, { score: firstTry / baseSize });
      setSaved(true);
    }
  }, [done, saved, baseSize, firstTry, slug, saveGrammar]);

  const next = useCallback(() => {
    setResult(null);
    setI((n) => n + 1);
  }, []);

  if (!topic) return null;
  if (!queue) return <div className="surface"><Loading /></div>;

  const item = queue[i];
  const personalCount = queue.filter((q) => !q.retry && q.ex.personal).length;

  function answer(ok: boolean) {
    if (!queue || !item) return;
    setResult(ok ? "right" : "wrong");
    if (!item.retry) {
      if (ok) setFirstTry((s) => s + 1);
      else {
        setMistakes((m) => [...m, item.ex]);
        setQueue([...queue, { ex: item.ex, retry: true }]);
      }
    }
  }

  if (done) {
    const pct = baseSize ? Math.round((firstTry / baseSize) * 100) : 0;
    return (
      <section className="surface p-6 sm:p-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Resultado</p>
          <p className="mt-2 text-5xl font-bold tabular-nums">{pct}%</p>
          <p className="mt-2 text-sm text-muted">
            {firstTry} de {baseSize} certas de primeira.{" "}
            {pct === 100 ? "Perfeito!" : pct >= 80 ? "Tópico concluído." : "Faça mais uma rodada pra fixar."}
          </p>
        </div>

        {mistakes.length > 0 && (
          <div className="mt-8">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">Revise o que errou</p>
            <ul className="space-y-2">
              {mistakes.map((ex, k) => (
                <li key={k} className="rounded-xl border border-line px-4 py-3 text-sm">
                  <p className="text-muted">{promptText(ex)}</p>
                  <p className="mt-1 font-semibold text-emerald-700">{answerText(ex)}</p>
                  <p className="mt-1 text-xs text-muted">{ex.explain}</p>
                </li>
              ))}
            </ul>
          </div>
        )}

        <button className="btn-primary mt-8 w-full" onClick={newRound}>
          <RefreshCw size={16} /> Nova rodada
        </button>
      </section>
    );
  }

  const ex = item.ex;

  return (
    <section className="surface p-6 sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-muted">
          {item.retry ? "Revisão do erro" : `${Math.min(i + 1, baseSize)} de ${baseSize}`}
          {personalCount > 0 && !item.retry && ` · ${personalCount} com seu vocabulário`}
        </span>
        <button onClick={newRound} className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink">
          <RefreshCw size={14} /> Recomeçar
        </button>
      </div>

      <div className="mt-3 flex gap-1">
        {Array.from({ length: baseSize }).map((_, k) => (
          <span key={k} className={cn("h-1 flex-1 rounded-full", k < Math.min(i, baseSize) ? "bg-ink" : k === i ? "bg-slate-400" : "bg-line")} />
        ))}
      </div>

      <div className="mt-7" key={i}>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">{KIND_LABEL[ex.kind]}</span>
          {item.retry && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              <RotateCcw size={11} /> de novo
            </span>
          )}
          {ex.personal && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
              <Sparkles size={11} /> seu vocabulário
            </span>
          )}
        </div>

        {ex.kind === "gap" && <GapExercise ex={ex} result={result} onAnswer={answer} />}
        {ex.kind === "choice" && <ChoiceExercise ex={ex} result={result} onAnswer={answer} />}
        {ex.kind === "order" && <OrderExercise ex={ex} result={result} onAnswer={answer} />}
        {ex.kind === "spot" && <SpotExercise ex={ex} result={result} onAnswer={answer} />}

        {result && (
          <div className={cn("mt-6 rounded-xl p-4 text-sm", result === "right" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800")}>
            <p className="flex items-center gap-1.5 font-bold">
              {result === "right" ? <Check size={16} /> : <X size={16} />}
              {result === "right" ? "Isso aí!" : item.retry ? "Ainda não. Leia a explicação com calma." : "Não foi dessa vez. Essa volta no fim da rodada."}
            </p>
            <p className="mt-1 leading-relaxed">{ex.explain}</p>
            {ex.pt && ex.kind !== "order" && <p className="mt-1 opacity-75">{ex.pt}</p>}
          </div>
        )}

        {result && (
          <button className="btn-primary mt-4 w-full" onClick={next} autoFocus>
            {i + 1 === queue.length ? "Ver resultado" : "Continuar"}
            <span className="hidden text-xs font-normal opacity-60 sm:inline">Enter</span>
          </button>
        )}
      </div>
    </section>
  );
}

function Prompt({ text }: { text: string }) {
  const parts = text.split("___");
  return (
    <p className="text-xl font-semibold leading-relaxed">
      {parts.map((p, k) => (
        <span key={k}>
          {p}
          {k < parts.length - 1 && <span className="mx-1 inline-block min-w-[3.5rem] border-b-2 border-ink align-baseline">&nbsp;</span>}
        </span>
      ))}
    </p>
  );
}

function GapExercise({ ex, result, onAnswer }: { ex: Extract<Exercise, { kind: "gap" }>; result: Result; onAnswer: (ok: boolean) => void }) {
  const [value, setValue] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!result && value.trim()) onAnswer(checkGap(value, ex.answers));
      }}
    >
      <Prompt text={ex.prompt} />
      <div className="mt-5 flex gap-2">
        <input
          className={cn("input text-base", result === "right" && "border-emerald-400", result === "wrong" && "border-red-300")}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Digite a resposta"
          disabled={!!result}
          autoFocus
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
        />
        {!result && (
          <button className="btn-primary" disabled={!value.trim()}>
            Checar
          </button>
        )}
      </div>
      {result === "wrong" && (
        <p className="mt-3 text-sm">
          Resposta: <strong>{ex.answers[0]}</strong>
        </p>
      )}
    </form>
  );
}

function ChoiceExercise({ ex, result, onAnswer }: { ex: Extract<Exercise, { kind: "choice" }>; result: Result; onAnswer: (ok: boolean) => void }) {
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    if (result) return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= ex.options.length) {
        const o = ex.options[n - 1];
        setPicked(o);
        onAnswer(o === ex.answer);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ex, result, onAnswer]);

  return (
    <div>
      <Prompt text={ex.prompt} />
      <div className="mt-5 grid gap-2">
        {ex.options.map((o, k) => {
          const isAnswer = o === ex.answer;
          return (
            <button
              key={o}
              disabled={!!result}
              onClick={() => {
                setPicked(o);
                onAnswer(isAnswer);
              }}
              className={cn(
                "flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition",
                !result && "border-line bg-white hover:border-slate-400",
                result && isAnswer && "border-emerald-400 bg-emerald-50",
                result && picked === o && !isAnswer && "border-red-300 bg-red-50",
                result && picked !== o && !isAnswer && "border-line opacity-50",
              )}
            >
              <span className="hidden h-6 w-6 shrink-0 place-items-center rounded-md border border-line text-[11px] text-muted sm:grid">{k + 1}</span>
              {o}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function OrderExercise({ ex, result, onAnswer }: { ex: Extract<Exercise, { kind: "order" }>; result: Result; onAnswer: (ok: boolean) => void }) {
  const initial = useMemo(() => {
    // esconde as "pistas": maiúscula inicial e pontuação final
    const last = ex.words.length - 1;
    const tokens = ex.words.map((w, k) => {
      let t = k === last ? w.replace(/[.!?]+$/, "") : w;
      if (k === 0 && t !== "I" && !/^I'/.test(t)) t = t.charAt(0).toLowerCase() + t.slice(1);
      return { id: k, w: t };
    });
    let s = shuffle(tokens);
    for (let t = 0; t < 5 && s.every((x, k) => x.id === k); t++) s = shuffle(tokens);
    return s;
  }, [ex]);
  const [pool, setPool] = useState(initial);
  const [line, setLine] = useState<typeof initial>([]);
  const target = ex.words.join(" ");

  return (
    <div>
      {ex.pt && <p className="mb-4 text-lg font-semibold">{ex.pt}</p>}
      <div className={cn("flex min-h-[60px] flex-wrap gap-2 rounded-xl border-2 border-dashed p-2.5", line.length ? "border-slate-300" : "border-line")}>
        {line.length === 0 && <span className="self-center px-1 text-sm text-slate-400">Toque nas palavras na ordem certa</span>}
        {line.map((t) => (
          <button
            key={t.id}
            disabled={!!result}
            onClick={() => {
              setLine(line.filter((x) => x.id !== t.id));
              setPool([...pool, t]);
            }}
            className="rounded-lg bg-ink px-3 py-1.5 text-sm font-medium text-white"
          >
            {t.w}
          </button>
        ))}
      </div>
      <div className="mt-3 flex min-h-[40px] flex-wrap gap-2">
        {pool.map((t) => (
          <button
            key={t.id}
            disabled={!!result}
            onClick={() => {
              setPool(pool.filter((x) => x.id !== t.id));
              setLine([...line, t]);
            }}
            className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-medium hover:border-slate-400"
          >
            {t.w}
          </button>
        ))}
      </div>
      {!result && (
        <button
          className="btn-primary mt-5 w-full"
          disabled={pool.length > 0}
          onClick={() => onAnswer(normalize(line.map((t) => t.w).join(" ")) === normalize(target))}
        >
          Checar
        </button>
      )}
      {result && (
        <div className="mt-4 flex items-center justify-between gap-2 text-sm">
          <span>
            Correta: <strong>{target}</strong>
          </span>
          <SpeakButtons text={target} size="sm" />
        </div>
      )}
    </div>
  );
}

function SpotExercise({ ex, result, onAnswer }: { ex: Extract<Exercise, { kind: "spot" }>; result: Result; onAnswer: (ok: boolean) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {ex.words.map((w, k) => {
          const isWrong = k === ex.wrong;
          return (
            <button
              key={k}
              disabled={!!result}
              onClick={() => {
                setPicked(k);
                onAnswer(isWrong);
              }}
              className={cn(
                "rounded-lg border px-3 py-2 text-lg font-semibold transition",
                !result && "border-line bg-white hover:border-slate-400",
                result && isWrong && "border-red-300 bg-red-50 text-red-700 line-through decoration-2",
                result && picked === k && !isWrong && "border-slate-400 bg-slate-100",
                result && !isWrong && picked !== k && "border-transparent",
              )}
            >
              {w}
            </button>
          );
        })}
      </div>
      {result && (
        <p className="mt-4 text-sm">
          Correção: <strong className="text-emerald-700">{ex.fix}</strong>
        </p>
      )}
    </div>
  );
}
