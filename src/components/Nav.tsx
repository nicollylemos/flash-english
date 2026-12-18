"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { Mascot } from "@/components/Mascot";
import { BarChart3, BookOpen, CalendarDays, Dumbbell, Home, Layers, Monitor, Moon, Repeat, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme, type ThemeChoice } from "@/lib/theme";

const LINKS = [
  { href: "/", label: "Início", icon: Home },
  { href: "/estudar", label: "Estudar", icon: Repeat },
  { href: "/cards", label: "Cards", icon: Layers },
  { href: "/praticar", label: "Praticar", icon: Dumbbell },
  { href: "/gramatica", label: "Gramática", icon: BookOpen },
  { href: "/cronograma", label: "Cronograma", icon: CalendarDays, desktopOnly: true },
  { href: "/relatorios", label: "Relatórios", icon: BarChart3, desktopOnly: true },
];

/** Telas que ficam dentro de "Praticar". */
const PRACTICE = ["/praticar", "/escrever", "/significados", "/historias"];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href === "/praticar") return PRACTICE.some((p) => pathname.startsWith(p));
  return pathname.startsWith(href);
}

const THEME_NEXT: Record<ThemeChoice, ThemeChoice> = { system: "light", light: "dark", dark: "system" };
const THEME_LABEL: Record<ThemeChoice, string> = { system: "Tema do sistema", light: "Tema claro", dark: "Tema escuro" };

function ThemeToggle() {
  const { choice, setTheme } = useTheme();
  const Icon = choice === "dark" ? Moon : choice === "light" ? Sun : Monitor;
  return (
    <button
      type="button"
      onClick={() => setTheme(THEME_NEXT[choice])}
      aria-label={`${THEME_LABEL[choice]} (toque para trocar)`}
      title={THEME_LABEL[choice]}
      className="grid h-9 w-9 place-items-center rounded-lg text-muted transition hover:bg-white hover:text-ink"
    >
      <Icon size={18} />
    </button>
  );
}

/** Atalho pro perfil com o saldo de pontos; mostra "+N" quando ganha. */
function PointsPill() {
  const { ready, profile } = useStore();
  const prev = useRef<number | null>(null);
  const [gain, setGain] = useState<{ n: number; k: number } | null>(null);

  useEffect(() => {
    if (!ready) return;
    if (prev.current !== null && profile.points > prev.current) {
      setGain({ n: profile.points - prev.current, k: Date.now() });
      const t = setTimeout(() => setGain(null), 1600);
      prev.current = profile.points;
      return () => clearTimeout(t);
    }
    prev.current = profile.points;
  }, [ready, profile.points]);

  return (
    <Link
      href="/perfil"
      aria-label={`Perfil: ${profile.points} pontos`}
      className="relative flex items-center gap-1.5 rounded-full border border-line bg-white py-1 pl-1 pr-3 text-xs font-bold tabular-nums transition hover:border-slate-400"
    >
      <span className="h-7 w-7 overflow-hidden rounded-full">
        <Mascot equipped={profile.equipped} className="h-full w-full" />
      </span>
      {ready ? profile.points : "–"}
      {gain && (
        <span key={gain.k} className="points-pop pointer-events-none absolute -bottom-5 right-1 text-[11px] font-bold text-emerald-700">
          +{gain.n}
        </span>
      )}
    </Link>
  );
}

export function Nav() {
  const pathname = usePathname();
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line/70 bg-page/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-display font-extrabold tracking-tight">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink text-xs text-white">FE</span>
            <span>Flash English</span>
          </Link>
          <div className="flex items-center gap-1">
            <nav className="hidden items-center gap-1 sm:flex">
              {LINKS.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm font-medium transition",
                    isActive(pathname, href) ? "bg-white text-ink shadow-card" : "text-muted hover:text-ink",
                  )}
                >
                  {label}
                </Link>
              ))}
            </nav>
            <ThemeToggle />
            <PointsPill />
          </div>
        </div>
      </header>

      {/* Barra inferior no celular */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden">
        <div className="grid grid-cols-5">
          {LINKS.filter((l) => !l.desktopOnly).map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium",
                isActive(pathname, href) ? "text-ink" : "text-slate-400",
              )}
            >
              <Icon size={20} strokeWidth={isActive(pathname, href) ? 2.4 : 1.8} />
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
