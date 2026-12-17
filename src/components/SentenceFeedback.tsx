"use client";

import { CheckCircle2, CircleHelp, CircleX, Trash2 } from "lucide-react";
import type { Feedback, SentenceStatus } from "@/lib/sentenceCheck";
import type { UserSentence } from "@/lib/types";
import { getStructure } from "@/lib/structures";
import { cn } from "@/lib/utils";
import { SpeakButtons } from "./ui";

const VERDICT = {
  ok: { cls: "bg-emerald-50 text-emerald-800", icon: CheckCircle2, title: "Não encontrei erros", text: "Leia em voz alta e compare com os exemplos do card." },
  unsure: { cls: "bg-amber-50 text-amber-800", icon: CircleHelp, title: "Não tenho certeza", text: "Algo parece estranho. Vale revisar antes de confiar nessa frase." },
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

/** Resultado da verificação: veredito, linha da estrutura (no treino) e cada aviso. */
export function SentenceFeedback({
  feedback,
  verdict,
  checking,
  ltOk,
  structureLine,
}: {
  feedback: Feedback[];
  verdict: SentenceStatus | null;
  checking: boolean;
  ltOk: boolean;
  structureLine?: { found: boolean; text: string };
}) {
  return (
    <ul className="mt-5 space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
      {verdict && <VerdictBanner verdict={verdict} />}
      {structureLine && !checking && (
        <li className={cn("flex items-start gap-2 font-medium", structureLine.found ? "text-emerald-800" : "text-amber-800")}>
          {structureLine.found ? (
            <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />
          ) : (
            <CircleHelp size={16} className="mt-0.5 shrink-0 text-amber-600" />
          )}
          <span>{structureLine.text}</span>
        </li>
      )}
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
      {checking && <li className="text-xs text-muted">Verificando a frase...</li>}
      <li className="pt-1 text-xs text-muted">
        Corretor automático: pega erros de gramática e de escrita, mas não entende o sentido da frase. Frases incompletas ou sem lógica podem passar.
        {!ltOk && " (O corretor online não respondeu agora; só as regras do app foram usadas.)"}
        {" "}Ao salvar, a frase guarda esse resultado: as marcadas para revisar ficam destacadas na lista.
      </li>
    </ul>
  );
}

/** Uma frase salva, com selo de revisão e da estrutura treinada. */
export function SavedSentence({
  sentence: s,
  onStatus,
  onDelete,
}: {
  sentence: UserSentence;
  onStatus: (status: UserSentence["status"]) => void;
  onDelete?: () => void;
}) {
  const review = s.status === "unsure" || s.status === "error";
  const structure = getStructure(s.structure);
  return (
    <li
      className={cn(
        "rounded-xl border p-3",
        s.status === "unsure" ? "border-amber-200 bg-amber-50" : s.status === "error" ? "border-red-200 bg-red-50" : "border-line",
      )}
    >
      {review && (
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className={cn("text-[11px] font-semibold", s.status === "error" ? "text-red-700" : "text-amber-700")}>
            {s.status === "error" ? "Com erro · revisar" : "Revisar · não tenho certeza"}
          </span>
          <button className="text-[11px] font-semibold text-muted underline-offset-2 hover:text-ink hover:underline" onClick={() => onStatus("ok")}>
            marcar como revisada
          </button>
        </div>
      )}
      <p className="text-sm leading-relaxed">{s.text}</p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-1.5 text-[11px] text-slate-400">
          {new Date(s.createdAt).toLocaleDateString("pt-BR")}
          {structure && <span className="truncate rounded-full border border-line bg-white px-1.5 py-px font-medium text-muted">{structure.title}</span>}
        </span>
        <div className="flex shrink-0 items-center gap-1">
          <SpeakButtons text={s.text} size="sm" />
          {!review && (
            <button
              aria-label="Marcar para revisar"
              title="Marcar para revisar"
              className="rounded-lg p-2 text-slate-300 hover:text-amber-600"
              onClick={() => onStatus("unsure")}
            >
              <CircleHelp size={14} />
            </button>
          )}
          {onDelete && (
            <button aria-label="Apagar frase" className="rounded-lg p-2 text-slate-300 hover:text-red-500" onClick={onDelete}>
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
