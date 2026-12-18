"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Languages, Layers, Pause, Play, Snail, Volume2 } from "lucide-react";
import { getStory, sentenceText, type Story, type StorySentence } from "@/lib/stories";
import { speak, speakAsync, stopSpeaking } from "@/lib/tts";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Loading, Segmented, SpeakButtons } from "./ui";

type Mode = "text" | "step";

const clean = (w: string) => w.replace(/^["'(]+|["'),.:;!?]+$/g, "");

export function StoryReader({ id }: { id: string }) {
  const story = getStory(id)!;
  const { ready, settings } = useStore();
  const [mode, setMode] = useState<Mode>("text");
  const [idx, setIdx] = useState(0);
  const [showPt, setShowPt] = useState(false);
  const [slow, setSlow] = useState(false);
  const [playing, setPlaying] = useState<number | null>(null);
  const runId = useRef(0);

  useEffect(() => () => stopSpeaking(), []);

  async function playFrom(start: number) {
    const my = ++runId.current;
    stopSpeaking();
    for (let k = start; k < story.sentences.length; k++) {
      if (runId.current !== my) return;
      setPlaying(k);
      await speakAsync(sentenceText(story.sentences[k]), { accent: settings.accent, slow });
      if (runId.current !== my) return;
      await new Promise((r) => setTimeout(r, 350));
    }
    if (runId.current === my) setPlaying(null);
  }

  function stop() {
    runId.current++;
    stopSpeaking();
    setPlaying(null);
  }

  if (!ready) return <Loading />;

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/historias" className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft size={16} /> Histórias
      </Link>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">
        {story.level} · {story.focus}
      </p>
      <h1 className="mt-1 text-2xl font-display font-extrabold uppercase tracking-tight sm:text-3xl">{story.title}</h1>
      <p className="mt-1 text-sm text-muted">{story.pt}</p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Segmented<Mode>
          value={mode}
          onChange={(m) => {
            stop();
            setMode(m);
          }}
          options={[
            { value: "text", label: "História inteira" },
            { value: "step", label: "Frase a frase" },
          ]}
        />
        {mode === "text" && (
          <div className="flex flex-wrap items-center gap-2">
            <button className="btn-ghost py-2" onClick={() => setShowPt((v) => !v)}>
              {showPt ? <EyeOff size={15} /> : <Eye size={15} />} Tradução
            </button>
            <button className={cn("btn-ghost py-2", slow && "border-slate-400")} onClick={() => setSlow((v) => !v)} title="Ler devagar">
              <Snail size={15} /> Devagar
            </button>
            <button className="btn-primary py-2" onClick={() => (playing !== null ? stop() : playFrom(0))}>
              {playing !== null ? <Pause size={15} /> : <Play size={15} />} {playing !== null ? "Parar" : "Ouvir história"}
            </button>
          </div>
        )}
      </div>

      {mode === "text" ? (
        <section className="surface mt-5 space-y-1 p-6 sm:p-8">
          {story.sentences.map((s, k) => (
            <div
              key={k}
              className={cn("group -mx-3 rounded-xl px-3 py-2 transition", playing === k ? "bg-amber-50" : "hover:bg-slate-50")}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-lg leading-relaxed">
                  <Words sentence={s} />
                </p>
                <span className="flex shrink-0 items-center gap-1 opacity-60 transition group-hover:opacity-100">
                  <button
                    title="Ouvir a partir daqui"
                    aria-label="Ouvir a partir daqui"
                    onClick={() => playFrom(k)}
                    className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-white hover:text-ink"
                  >
                    <Play size={14} />
                  </button>
                  <button
                    title="Estudar essa frase"
                    aria-label="Estudar essa frase"
                    onClick={() => {
                      stop();
                      setIdx(k);
                      setMode("step");
                    }}
                    className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-white hover:text-ink"
                  >
                    <Layers size={14} />
                  </button>
                </span>
              </div>
              {showPt && <p className="text-sm text-muted">{s.pt}</p>}
            </div>
          ))}
          <p className="pt-4 text-xs text-muted">Toque numa palavra para ouvir e ver a tradução do trecho. O ícone de camadas abre a frase passo a passo.</p>
        </section>
      ) : (
        <SentenceStep
          key={idx}
          story={story}
          idx={idx}
          onGo={(n) => {
            setIdx(n);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      )}
    </div>
  );
}

/** Frase com cada palavra clicável: fala a palavra e mostra o bloco traduzido. */
function Words({ sentence, onPick }: { sentence: StorySentence; onPick?: (part: number, word: string) => void }) {
  const { settings } = useStore();
  const [open, setOpen] = useState<{ part: number; w: number } | null>(null);
  return (
    <>
      {sentence.parts.map((p, pi) => (
        <span key={pi}>
          {p[0].split(" ").map((w, wi) => {
            const isOpen = open?.part === pi && open.w === wi;
            return (
              <span key={wi} className="relative inline-block">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speak(clean(w), { accent: settings.accent });
                    setOpen(isOpen ? null : { part: pi, w: wi });
                    onPick?.(pi, clean(w));
                  }}
                  className={cn("rounded px-0.5 transition hover:bg-amber-100", isOpen && "bg-amber-100")}
                >
                  {w}
                </button>
                {isOpen && (
                  <span className="absolute left-0 top-full z-20 mt-1 w-max max-w-[240px] rounded-xl border border-line bg-white px-3 py-2 text-left text-xs font-normal leading-snug shadow-card">
                    <span className="block font-semibold text-ink">{p[0]}</span>
                    <span className="block text-muted">{p[1]}</span>
                    <span className="mt-1 block text-[10px] font-semibold uppercase tracking-wide text-muted">{p[2]}</span>
                  </span>
                )}{" "}
              </span>
            );
          })}
        </span>
      ))}
    </>
  );
}

type Tab = "translate" | "structure";

function SentenceStep({ story, idx, onGo }: { story: Story; idx: number; onGo: (n: number) => void }) {
  const { settings, logActivity, data } = useStore();
  const s = story.sentences[idx];
  const text = sentenceText(s);
  const [tab, setTab] = useState<Tab>("translate");
  const [guess, setGuess] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [graded, setGraded] = useState<number | null>(null);
  const [built, setBuilt] = useState(0);
  const total = story.sentences.length;
  const ref = `${story.id}#${idx}`;
  const doneBefore = data.log.some((e) => e.src === "story" && e.ref === ref);

  function grade(score: number) {
    setGraded(score);
    logActivity([{ src: "story", score, tags: ["Histórias"], ref }]);
  }

  return (
    <section className="surface mt-5 p-6 sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-muted">
          Frase {idx + 1} de {total}
          {doneBefore && " · já traduzida"}
        </span>
        <div className="flex gap-1">
          {story.sentences.map((_, k) => (
            <button
              key={k}
              aria-label={`Frase ${k + 1}`}
              onClick={() => onGo(k)}
              className={cn("h-1.5 w-5 rounded-full", k === idx ? "bg-ink" : k < idx ? "bg-slate-400" : "bg-line")}
            />
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-start justify-between gap-3">
        <p className="text-xl font-semibold leading-relaxed sm:text-2xl">
          <Words sentence={s} />
        </p>
        <SpeakButtons text={text} className="shrink-0" />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl border border-line bg-white p-1">
        {(
          [
            ["translate", "Traduzir", Languages],
            ["structure", "Como foi montada", Layers],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition sm:text-sm",
              tab === id ? "bg-ink text-white" : "text-muted hover:text-ink",
            )}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {tab === "translate" ? (
        <div className="mt-5">
          <textarea
            className="input min-h-[80px] text-base"
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            placeholder="Escreva sua tradução em português..."
            disabled={revealed}
          />
          {!revealed ? (
            <button className="btn-primary mt-3 w-full" onClick={() => setRevealed(true)}>
              {guess.trim() ? "Comparar com a tradução" : "Ver tradução"}
            </button>
          ) : (
            <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Tradução</p>
              <p className="mt-1 text-base font-semibold">{s.pt}</p>
              {graded === null ? (
                <div className="mt-4">
                  <p className="mb-2 text-xs text-muted">Como foi a sua?</p>
                  <div className="grid grid-cols-3 gap-2">
                    <button className="btn-ghost py-2 text-red-600" onClick={() => grade(0)}>
                      Errei
                    </button>
                    <button className="btn-ghost py-2 text-amber-700" onClick={() => grade(0.5)}>
                      Quase
                    </button>
                    <button className="btn-ghost py-2 text-emerald-700" onClick={() => grade(1)}>
                      Acertei
                    </button>
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-xs text-muted">
                  {graded === 1 ? "Boa!" : "Veja em \"Como foi montada\" o que cada parte significa."}
                </p>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="mt-5">
          <ol className="space-y-2">
            {s.parts.slice(0, built).map((p, k) => (
              <li key={k} className="flex items-center justify-between gap-3 rounded-xl border border-line px-4 py-2.5">
                <span className="min-w-0">
                  <span className="block text-[10px] font-semibold uppercase tracking-wide text-muted">
                    {k + 1}. {p[2]}
                  </span>
                  <span className="block font-semibold">{p[0]}</span>
                  <span className="block text-xs text-muted">{p[1]}</span>
                </span>
                <button
                  aria-label={`Ouvir "${p[0]}"`}
                  onClick={() => speak(p[0], { accent: settings.accent })}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line text-muted hover:text-ink"
                >
                  <Volume2 size={14} />
                </button>
              </li>
            ))}
          </ol>
          {built === 0 && <p className="text-sm text-muted">Veja a frase sendo montada um bloco de cada vez, com a função de cada parte.</p>}
          {built < s.parts.length ? (
            <div className="mt-4 flex gap-2">
              <button className="btn-primary flex-1" onClick={() => setBuilt((b) => b + 1)}>
                {built === 0 ? "Começar" : "Próximo bloco"} <ArrowRight size={16} />
              </button>
              <button className="btn-ghost" onClick={() => setBuilt(s.parts.length)}>
                Mostrar tudo
              </button>
            </div>
          ) : (
            <div className="mt-4 rounded-xl bg-sky-50 p-4 text-sm text-sky-700">
              <p className="font-semibold">Ponto de gramática</p>
              <p className="mt-1">{s.note}</p>
            </div>
          )}
        </div>
      )}

      <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-5">
        <button className="btn-ghost" disabled={idx === 0} onClick={() => onGo(idx - 1)}>
          <ArrowLeft size={16} /> Anterior
        </button>
        {idx < total - 1 ? (
          <button className="btn-primary" onClick={() => onGo(idx + 1)}>
            Próxima <ArrowRight size={16} />
          </button>
        ) : (
          <Link href="/historias" className="btn-primary">
            Terminar
          </Link>
        )}
      </div>
    </section>
  );
}
