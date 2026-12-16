"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, RefreshCw, Sparkles, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { getTopic, type Exercise } from "@/lib/grammar";
import { buildRound, checkGap } from "@/lib/exercises";
import { cn, normalize, shuffle } from "@/lib/utils";
import { Loading, SpeakButtons } from "./ui";

type Result = "right" | "wrong" | null;

export function ExercisePanel({ slug }: { slug: string }) {
  const { ready, cards } = useStore();
  const topic = getTopic(slug);
  const [round, setRound] = useState<Exercise[] | null>(null);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [result, setResult] = useState<Result>(null);

  function newRound() {
    if (!topic) return;
    setRound(buildRound(topic, cards));
    setI(0);
    setScore(0);
    setResult(null);
  }

  // gera a rodada só no cliente (é aleatória) e quando os cards carregarem
  useEffect(() => {
    if (ready) newRound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, slug]);

  if (!topic) return null;
  if (!round) return <div className="surface"><Loading /></div>;

  const done = i >= round.length;
  const ex = round[i];
  const personalCount = round.filter((e) => e.personal).length;

  function answer(ok: boolean) {
    setResult(ok ? "right" : "wrong");
    if (ok) setScore((s) => s + 1);
  }

  function next() {
    setResult(null);
    setI((n) => n + 1);
  }

  return (
    <section className="surface p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold">Exercícios</h2>
        <button onClick={newRound} className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink">
          <RefreshCw size={14} /> Nova rodada
        </button>
      </div>
      <p className="mt-1 text-xs text-muted">
        {personalCount > 0
          ? `${personalCount} de ${round.length} usam o seu vocabulário.`
          : "Cadastre verbos, adjetivos e exemplos nos seus cards para ganhar exercícios personalizados."}
      </p>

      {done ? (
        <div className="py-10 text-center">
          <p className="text-4xl font-bold tabular-nums">
            {score}/{round.length}
          </p>
          <p className="mt-2 text-sm text-muted">{score === round.length ? "Perfeito!" : "Bora mais uma rodada?"}</p>
          <button className="btn-primary mt-6" onClick={newRound}>
            <RefreshCw size={16} /> Nova rodada
          </button>
        </div>
      ) : (
        <>
          <div className="mt-5 flex gap-1">
            {round.map((_, k) => (
              <span key={k} className={cn("h-1 flex-1 rounded-full", k < i ? "bg-ink" : k === i ? "bg-slate-400" : "bg-line")} />
            ))}
          </div>

          <div className="mt-6" key={i}>
            <div className="mb-3 flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                {ex.kind === "gap" ? "Complete" : ex.kind === "choice" ? "Escolha" : "Ordene a frase"}
              </span>
              {ex.personal && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                  <Sparkles size={11} /> seu vocabulário
                </span>
              )}
            </div>

            {ex.kind === "gap" && <GapExercise ex={ex} result={result} onAnswer={answer} />}
            {ex.kind === "choice" && <ChoiceExercise ex={ex} result={result} onAnswer={answer} />}
            {ex.kind === "order" && <OrderExercise ex={ex} result={result} onAnswer={answer} />}

            {result && (
              <div className={cn("mt-5 rounded-xl p-4 text-sm", result === "right" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800")}>
                <p className="flex items-center gap-1.5 font-bold">
                  {result === "right" ? <Check size={16} /> : <X size={16} />}
                  {result === "right" ? "Isso aí!" : "Não foi dessa vez."}
                </p>
                <p className="mt-1 leading-relaxed">{ex.explain}</p>
                {ex.pt && <p className="mt-1 opacity-75">{ex.pt}</p>}
              </div>
            )}

            {result && (
              <button className="btn-primary mt-4 w-full" onClick={next}>
                {i + 1 === round.length ? "Ver resultado" : "Próximo"}
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}

function Prompt({ text }: { text: string }) {
  const parts = text.split("___");
  return (
    <p className="text-lg font-semibold leading-relaxed">
      {parts.map((p, k) => (
        <span key={k}>
          {p}
          {k < parts.length - 1 && <span className="mx-1 inline-block min-w-[3rem] border-b-2 border-ink align-baseline">&nbsp;</span>}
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
      <div className="mt-4 flex gap-2">
        <input
          className={cn("input", result === "right" && "border-emerald-400", result === "wrong" && "border-red-300")}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Sua resposta"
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
  return (
    <div>
      <Prompt text={ex.prompt} />
      <div className="mt-4 grid gap-2">
        {ex.options.map((o) => {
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
                "rounded-xl border px-4 py-3 text-left text-sm font-medium transition",
                !result && "border-line bg-white hover:border-slate-400",
                result && isAnswer && "border-emerald-400 bg-emerald-50",
                result && picked === o && !isAnswer && "border-red-300 bg-red-50",
                result && picked !== o && !isAnswer && "border-line opacity-50",
              )}
            >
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
      {ex.pt && <p className="mb-3 text-sm text-muted">{ex.pt}</p>}
      <div className="flex min-h-[56px] flex-wrap gap-2 rounded-xl border-2 border-dashed border-line p-2.5">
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
      <div className="mt-3 flex flex-wrap gap-2">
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
          className="btn-primary mt-4 w-full"
          disabled={pool.length > 0}
          onClick={() => onAnswer(normalize(line.map((t) => t.w).join(" ")) === normalize(target))}
        >
          Checar
        </button>
      )}
      {result && (
        <div className="mt-3 flex items-center justify-between gap-2 text-sm">
          <span>
            Correta: <strong>{target}</strong>
          </span>
          <SpeakButtons text={target} size="sm" />
        </div>
      )}
    </div>
  );
}
