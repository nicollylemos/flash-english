"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CheckCircle2, ChevronRight, CircleHelp, CircleX, Lightbulb, Save, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { cardStatus, STATUS_LABEL, writingPriority } from "@/lib/srs";
import { checkSentence, statusOf, structureHints, type Feedback, type SentenceStatus } from "@/lib/sentenceCheck";
import { structureCheck } from "@/lib/structureCheck";
import { cn } from "@/lib/utils";
import { languageToolCheck } from "@/lib/languageTool";
import { EmptyState, Highlight, Loading, PageHeader, SpeakButtons } from "@/components/ui";

export default function WritePage() {
  const { ready, cards, addSentence, setSentenceStatus, deleteSentence } = useStore();
  const [skipped, setSkipped] = useState<string[]>([]);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [feedback, setFeedback] = useState<Feedback[] | null>(null);
  const [checking, setChecking] = useState(false);
  const [ltOk, setLtOk] = useState(true);
  const [checkedText, setCheckedText] = useState<string | null>(null);
  const [showHints, setShowHints] = useState(false);
  const [showPt, setShowPt] = useState(false);

  const ordered = useMemo(
    () => [...cards].sort((a, b) => writingPriority(a) - writingPriority(b)),
    [cards],
  );

  const card = useMemo(() => {
    if (pickedId) return cards.find((c) => c.id === pickedId);
    return ordered.find((c) => !skipped.includes(c.id)) ?? ordered[0];
  }, [pickedId, cards, ordered, skipped]);

  if (!ready) return <Loading />;
  if (!card) {
    return (
      <EmptyState
        title="Sem palavras para treinar"
        text="Cadastre algumas palavras e volte aqui para criar frases com elas."
        action={<Link href="/cards?novo=1" className="btn-primary">Criar card</Link>}
      />
    );
  }

  function next() {
    if (!card) return;
    const nextSkipped = [...skipped, card.id];
    setSkipped(nextSkipped.length >= cards.length ? [] : nextSkipped);
    setPickedId(null);
    reset();
  }

  function reset() {
    setText("");
    setFeedback(null);
    setShowHints(false);
    setShowPt(false);
  }

  async function save() {
    if (!card || !text.trim() || checking) return;
    // salva já com o resultado da verificação (verifica antes, se ainda não verificou)
    const result = checkedText === text && feedback ? feedback : await verify();
    addSentence(card.id, text, result ? statusOf(result) : undefined);
    setText("");
    setFeedback(null);
    setCheckedText(null);
  }

  async function verify(): Promise<Feedback[] | null> {
    if (!card || !text.trim() || checking) return null;
    const sentence = text;
    const local = checkSentence(sentence, card);
    setFeedback(local);
    setChecking(true);
    const [lt, structure] = await Promise.all([languageToolCheck(sentence), structureCheck(sentence).catch(() => [] as Feedback[])]);
    setChecking(false);
    setLtOk(lt !== null);
    // evita repetir um aviso que já apareceu (mesmo texto, ou o mesmo problema com a mesma palavra entre aspas)
    const firstQuoted = (t: string) => t.match(/"([^"]+)"/)?.[1]?.toLowerCase();
    const all = [...local];
    for (const f of [...structure, ...(lt ?? [])]) {
      const q = firstQuoted(f.text);
      const dup = all.some((l) => !l.ok && (l.text.toLowerCase() === f.text.toLowerCase() || (q && firstQuoted(l.text) === q && l.level !== "task")));
      if (!dup) all.push(f);
    }
    // sem o corretor online a análise fica incompleta: não dá para afirmar que está certa
    if (lt === null && statusOf(all) === "ok") {
      all.push({ ok: false, level: "unsure", text: "O corretor online não respondeu agora, então só parte da verificação foi feita." });
    }
    setFeedback(all);
    setCheckedText(sentence);
    return all;
  }

  const status = cardStatus(card);
  const verdict: SentenceStatus | null = feedback && !checking ? statusOf(feedback) : null;
  const toReview = card.sentences.filter((s) => s.status === "unsure" || s.status === "error").length;

  return (
    <div>
      <PageHeader
        title="Treino de frases"
        subtitle="Escreva suas próprias frases com a palavra. Priorizamos as que você está aprendendo."
        action={
          <select
            className="input w-auto max-w-[220px]"
            value={card.id}
            onChange={(e) => {
              setPickedId(e.target.value);
              reset();
            }}
            aria-label="Escolher palavra"
          >
            {ordered.map((c) => (
              <option key={c.id} value={c.id}>
                {c.en}
              </option>
            ))}
          </select>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-6">
          <section className="surface p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="chip mb-3">{STATUS_LABEL[status]}</span>
                <h2 className="text-3xl font-bold tracking-tight">{card.en}</h2>
                <button className="mt-1 text-sm text-muted underline-offset-4 hover:underline" onClick={() => setShowPt((v) => !v)}>
                  {showPt ? card.pt : "mostrar tradução"}
                </button>
              </div>
              <SpeakButtons text={card.en} />
            </div>

            <label htmlFor="sentence" className="label mt-8">
              Sua frase
            </label>
            <textarea
              id="sentence"
              rows={3}
              className="input resize-none text-base leading-relaxed"
              placeholder={`Escreva uma frase usando "${card.en}"...`}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setFeedback(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) verify();
              }}
            />

            <div className="mt-4 flex flex-wrap gap-2">
              <button className="btn-ghost" disabled={!text.trim() || checking} onClick={verify}>
                <CheckCircle2 size={16} /> {checking ? "Verificando..." : "Verificar"}
              </button>
              <button className="btn-ghost" onClick={() => setShowHints((v) => !v)}>
                <Lightbulb size={16} /> Dica de estrutura
              </button>
              {text.trim() && <SpeakButtons text={text} size="sm" className="ml-1" />}
              <div className="flex-1" />
              <button className="btn-primary" disabled={!text.trim()} onClick={save}>
                <Save size={16} /> Salvar frase
              </button>
            </div>

            {feedback && (
              <ul className="mt-5 space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
                {verdict && <VerdictBanner verdict={verdict} />}
                {feedback.map((f, i) => (
                  <li key={i} className="flex items-start gap-2">
                    {f.ok ? (
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                    ) : f.level === "unsure" || f.level === "task" ? (
                      <CircleHelp size={16} className="mt-0.5 shrink-0 text-amber-600" />
                    ) : (
                      <CircleX size={16} className="mt-0.5 shrink-0 text-red-600" />
                    )}
                    <span>{f.text}</span>
                  </li>
                ))}
                {checking && <li className="text-xs text-muted">Consultando o corretor gramatical...</li>}
                <li className="pt-1 text-xs text-muted">
                  Corretor automático: pega erros de gramática e de escrita, mas não entende o sentido da frase. Frases incompletas ou sem lógica podem passar.
                  {!ltOk && " (O corretor online não respondeu agora; só as regras do app foram usadas.)"}
                  {" "}Ao salvar, a frase guarda esse resultado: as marcadas para revisar ficam destacadas na lista.
                </li>
              </ul>
            )}

            {showHints && (
              <div className="mt-5 rounded-xl border border-line p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Estruturas possíveis</p>
                <ul className="space-y-1.5 text-sm">
                  {structureHints(card).map((h) => (
                    <li key={h}>• {h}</li>
                  ))}
                </ul>
                {card.examples.length > 0 && (
                  <>
                    <p className="mb-2 mt-4 text-xs font-semibold uppercase tracking-wide text-muted">Exemplos do card</p>
                    <ul className="space-y-1.5 text-sm">
                      {card.examples.map((ex, i) => (
                        <li key={i}>
                          <Highlight text={ex.en} word={card.en} />
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            )}
          </section>

          <button className="btn-ghost w-full" onClick={next}>
            Próxima palavra <ChevronRight size={16} />
          </button>
        </div>

        <aside className="surface h-fit p-5">
          <h3 className="text-sm font-bold">Minhas frases com &ldquo;{card.en}&rdquo;</h3>
          {toReview > 0 && <p className="mt-1 text-xs font-medium text-amber-700">{toReview} para revisar</p>}
          {card.sentences.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Nenhuma frase salva ainda.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {card.sentences.map((s) => (
                <li
                  key={s.id}
                  className={cn(
                    "group rounded-xl border p-3",
                    s.status === "unsure" ? "border-amber-200 bg-amber-50" : s.status === "error" ? "border-red-200 bg-red-50" : "border-line",
                  )}
                >
                  {(s.status === "unsure" || s.status === "error") && (
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className={cn("text-[11px] font-semibold", s.status === "error" ? "text-red-700" : "text-amber-700")}>
                        {s.status === "error" ? "Com erro · revisar" : "Revisar · não tenho certeza"}
                      </span>
                      <button
                        className="text-[11px] font-semibold text-muted underline-offset-2 hover:text-ink hover:underline"
                        onClick={() => setSentenceStatus(card.id, s.id, "ok")}
                      >
                        marcar como revisada
                      </button>
                    </div>
                  )}
                  <p className="text-sm leading-relaxed">{s.text}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">{new Date(s.createdAt).toLocaleDateString("pt-BR")}</span>
                    <div className="flex items-center gap-1">
                      <SpeakButtons text={s.text} size="sm" />
                      {(!s.status || s.status === "ok") && (
                        <button
                          aria-label="Marcar para revisar"
                          title="Marcar para revisar"
                          className="rounded-lg p-2 text-slate-300 hover:text-amber-600"
                          onClick={() => setSentenceStatus(card.id, s.id, "unsure")}
                        >
                          <CircleHelp size={14} />
                        </button>
                      )}
                      <button
                        aria-label="Apagar frase"
                        className="rounded-lg p-2 text-slate-300 hover:text-red-500"
                        onClick={() => deleteSentence(card.id, s.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}

const VERDICT = {
  ok: { cls: "bg-emerald-50 text-emerald-800", icon: CheckCircle2, title: "Não encontrei erros", text: "Leia em voz alta e compare com os exemplos do card." },
  unsure: { cls: "bg-amber-50 text-amber-800", icon: CircleHelp, title: "Não tenho certeza", text: "Algo na estrutura parece estranho. Vale revisar antes de confiar nessa frase." },
  error: { cls: "bg-red-50 text-red-800", icon: CircleX, title: "Encontrei erro", text: "Veja os pontos abaixo e tente reescrever." },
};

function VerdictBanner({ verdict }: { verdict: SentenceStatus }) {
  const v = VERDICT[verdict];
  const Icon = v.icon;
  return (
    <li className={cn("-mx-1 mb-1 flex items-start gap-2 rounded-lg px-3 py-2.5", v.cls)}>
      <Icon size={18} className="mt-0.5 shrink-0" />
      <span>
        <strong>{v.title}.</strong> {v.text}
      </span>
    </li>
  );
}
