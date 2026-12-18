"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ArrowRight, BarChart3, BookOpen, CalendarDays, Download, Headphones, PenLine, Plus, Upload } from "lucide-react";
import { useStore } from "@/lib/store";
import { cardStatus, isDue } from "@/lib/srs";
import { downloadJson } from "@/lib/storage";
import { streak } from "@/lib/utils";
import { Loading, Segmented } from "@/components/ui";
import { useTheme, type ThemeChoice } from "@/lib/theme";
import type { Accent } from "@/lib/types";

export default function HomePage() {
  const { ready, cards, data, settings, updateSettings, importData } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const { choice: theme, setTheme } = useTheme();
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, setPending] = useState<unknown>(null);

  const stats = useMemo(() => {
    const now = Date.now();
    const s = { total: cards.length, due: 0, fresh: 0, learning: 0, mastered: 0 };
    for (const c of cards) {
      const st = cardStatus(c);
      if (isDue(c, now)) s.due++;
      if (st === "new") s.fresh++;
      if (st === "learning" || st === "review") s.learning++;
      if (st === "mastered") s.mastered++;
    }
    return s;
  }, [cards]);

  if (!ready) return <Loading />;

  const toStudy = stats.due + Math.min(stats.fresh, settings.newPerSession);
  const days = streak(data.studyDays);

  async function onImport(file: File) {
    try {
      setPending(JSON.parse(await file.text()));
      setMsg(null);
    } catch {
      setMsg("Não consegui ler esse arquivo. Use um backup gerado pelo próprio app.");
    }
  }

  function confirmImport(mode: "merge" | "replace") {
    try {
      const n = importData(pending, mode);
      setMsg(mode === "merge" ? `${n} card(s) novo(s) importado(s).` : `Backup restaurado com ${n} card(s).`);
    } catch {
      setMsg("Arquivo inválido. Use um backup gerado pelo próprio app.");
    }
    setPending(null);
  }

  return (
    <div className="space-y-8">
      <section className="surface overflow-hidden p-6 sm:p-10">
        <p className="text-sm font-medium text-muted">{days > 0 ? `${days} dia(s) seguidos de estudo` : "Bora começar hoje"}</p>
        <h1 className="mt-2 text-3xl font-display font-extrabold uppercase tracking-tight sm:text-4xl">
          {toStudy > 0 ? `${toStudy} card${toStudy > 1 ? "s" : ""} para hoje` : "Tudo em dia por aqui"}
        </h1>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
          {toStudy > 0
            ? `${stats.due} revisão(ões) vencida(s) e até ${Math.min(stats.fresh, settings.newPerSession)} palavra(s) nova(s).`
            : "Nenhuma revisão pendente. Que tal cadastrar palavras novas ou treinar frases?"}
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/estudar" className="btn-primary">
            Começar estudo <ArrowRight size={16} />
          </Link>
          <Link href="/cards?novo=1" className="btn-ghost">
            <Plus size={16} /> Novo card
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Total" value={stats.total} />
        <Stat label="Novos" value={stats.fresh} />
        <Stat label="Aprendendo" value={stats.learning} />
        <Stat label="Dominados" value={stats.mastered} hint="intervalo ≥ 60 dias" />
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <Shortcut
          href="/cronograma"
          icon={<CalendarDays size={18} />}
          title="Cronograma"
          text="Monte sua semana de estudo e marque o que já fez hoje."
        />
        <Shortcut
          href="/escrever"
          icon={<PenLine size={18} />}
          title="Treino de frases"
          text="Crie frases com as palavras que você está aprendendo."
        />
        <Shortcut
          href="/gramatica"
          icon={<BookOpen size={18} />}
          title="Trilha de gramática"
          text="Aprenda a regra, construa frases e pratique com ou sem tempo."
        />
        <Shortcut
          href="/historias"
          icon={<Headphones size={18} />}
          title="Histórias"
          text="Ouça, traduza e veja como cada frase foi montada."
        />
        <Shortcut
          href="/relatorios"
          icon={<BarChart3 size={18} />}
          title="Relatórios"
          text="Veja as categorias em que você mais erra e onde focar."
        />
      </section>

      <section className="surface space-y-6 p-6">
        <h2 className="text-base font-bold">Preferências</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <span className="label">Tema</span>
            <Segmented<ThemeChoice>
              value={theme}
              onChange={setTheme}
              options={[
                { value: "system", label: "Sistema" },
                { value: "light", label: "Claro" },
                { value: "dark", label: "Escuro" },
              ]}
            />
          </div>
          <div>
            <span className="label">Sotaque do áudio</span>
            <Segmented<Accent>
              value={settings.accent}
              onChange={(accent) => updateSettings({ accent })}
              options={[
                { value: "en-US", label: "Americano" },
                { value: "en-GB", label: "Britânico" },
              ]}
            />
          </div>
          <div>
            <span className="label">Direção padrão</span>
            <Segmented
              value={settings.direction}
              onChange={(direction) => updateSettings({ direction })}
              options={[
                { value: "en-pt", label: "EN ➔ PT" },
                { value: "pt-en", label: "PT ➔ EN" },
              ]}
            />
          </div>
          <div>
            <label className="label" htmlFor="newPer">
              Novos por sessão
            </label>
            <input
              id="newPer"
              type="number"
              min={0}
              max={200}
              className="input max-w-[120px]"
              value={settings.newPerSession}
              onChange={(e) => updateSettings({ newPerSession: Math.max(0, Math.min(200, Number(e.target.value) || 0)) })}
            />
          </div>
        </div>

        <div className="border-t border-line pt-6">
          <span className="label">Backup</span>
          <p className="mb-4 text-sm text-muted">
            Seus cards ficam salvos neste navegador. Exporte um backup para levar para outro aparelho ou não perder nada.
          </p>
          <div className="flex flex-wrap gap-3">
            <button className="btn-ghost" onClick={() => downloadJson(data)}>
              <Download size={16} /> Exportar JSON
            </button>
            <button className="btn-ghost" onClick={() => fileRef.current?.click()}>
              <Upload size={16} /> Importar JSON
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onImport(f);
                e.target.value = "";
              }}
            />
          </div>
          {pending !== null && (
            <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-line bg-slate-50 p-3 text-sm">
              <span className="mr-2 font-medium">Como importar?</span>
              <button className="btn-primary py-2" onClick={() => confirmImport("merge")}>
                Juntar com os atuais
              </button>
              <button className="btn-ghost py-2" onClick={() => confirmImport("replace")}>
                Substituir tudo
              </button>
              <button className="btn py-2 text-muted" onClick={() => setPending(null)}>
                Cancelar
              </button>
            </div>
          )}
          {msg && <p className="mt-3 text-sm font-medium text-ink">{msg}</p>}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div className="surface p-5" title={hint}>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-2 text-3xl font-bold tabular-nums">{value}</p>
    </div>
  );
}

function Shortcut({ href, icon, title, text }: { href: string; icon: React.ReactNode; title: string; text: string }) {
  return (
    <Link href={href} className="surface group flex items-start gap-4 p-5 transition hover:-translate-y-0.5">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-ink">{icon}</span>
      <span className="flex-1">
        <span className="flex items-center justify-between font-semibold">
          {title}
          <ArrowRight size={16} className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-ink" />
        </span>
        <span className="mt-1 block text-sm text-muted">{text}</span>
      </span>
    </Link>
  );
}
