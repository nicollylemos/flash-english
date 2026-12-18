"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { PALETTE_KEY } from "@/lib/shop";

/** Aplica o tema de cores do perfil no <html> e guarda pra próxima visita não piscar. */
export function PaletteSync() {
  const { ready, profile } = useStore();
  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    if (profile.palette && profile.palette !== "padrao") root.dataset.palette = profile.palette;
    else delete root.dataset.palette;
    try {
      localStorage.setItem(PALETTE_KEY, profile.palette);
    } catch {
      /* sem storage */
    }
  }, [ready, profile.palette]);
  return null;
}
