"use client";

import { useCallback, useEffect, useState } from "react";

export type ThemeChoice = "system" | "light" | "dark";

export const THEME_KEY = "flash-english:theme";
const EVENT = "flash-english:theme";

/** Script que roda antes da página pintar, para não piscar claro → escuro. */
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");var d=t==="dark"||((!t||t==="system")&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);var p=localStorage.getItem("flash-english:palette");if(p)document.documentElement.dataset.palette=p;}catch(e){}})();`;

function readChoice(): ThemeChoice {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t === "light" || t === "dark" ? t : "system";
  } catch {
    return "system";
  }
}

function apply(choice: ThemeChoice) {
  const dark = choice === "dark" || (choice === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

export function useTheme() {
  const [choice, setChoice] = useState<ThemeChoice>("system");

  useEffect(() => {
    setChoice(readChoice());
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystem = () => readChoice() === "system" && apply("system");
    const onChange = () => setChoice(readChoice());
    media.addEventListener("change", onSystem);
    window.addEventListener(EVENT, onChange);
    return () => {
      media.removeEventListener("change", onSystem);
      window.removeEventListener(EVENT, onChange);
    };
  }, []);

  const set = useCallback((next: ThemeChoice) => {
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* sem storage: vale só para esta visita */
    }
    apply(next);
    setChoice(next);
    window.dispatchEvent(new Event(EVENT));
  }, []);

  return { choice, setTheme: set };
}
