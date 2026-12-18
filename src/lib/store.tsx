"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ActivityEvent, AppData, Card, CardInput, GrammarProgress, Rating, Schedule, Settings, UserSentence } from "./types";
import { loadData, saveData } from "./storage";
import { newSrs, schedule } from "./srs";
import { SEED_CARDS } from "./seed";
import { todayKey, uid } from "./utils";
import { emptySchedule, sanitizeSchedule } from "./schedule";

const DEFAULT_SETTINGS: Settings = { direction: "en-pt", accent: "en-US", newPerSession: 15, studyTags: [] };

function makeCard(input: CardInput, now = Date.now()): Card {
  return {
    id: uid(),
    en: input.en.trim(),
    pt: input.pt.trim(),
    examples: input.examples.filter((e) => e.en.trim() || e.pt.trim()),
    image: input.image?.trim() || undefined,
    tags: input.tags,
    createdAt: now,
    updatedAt: now,
    srs: newSrs(now),
    sentences: [],
  };
}

function initialData(): AppData {
  const now = Date.now();
  return {
    version: 1,
    cards: SEED_CARDS.map((c, i) => makeCard(c, now + i)),
    settings: DEFAULT_SETTINGS,
    studyDays: [],
    grammar: {},
    log: [],
    schedule: emptySchedule(),
  };
}

/** Guarda só os últimos eventos para o JSON não crescer sem limite. */
const LOG_LIMIT = 4000;

/** Garante formato válido ao carregar/importar. */
function sanitize(raw: unknown): AppData {
  const d = raw as Partial<AppData> | null;
  if (!d || !Array.isArray(d.cards)) throw new Error("Arquivo inválido");
  const cards: Card[] = d.cards
    .filter((c) => c && typeof c.en === "string" && typeof c.pt === "string")
    .map((c) => ({
      ...c,
      id: c.id || uid(),
      examples: Array.isArray(c.examples) ? c.examples : [],
      tags: Array.isArray(c.tags) ? c.tags : [],
      sentences: Array.isArray(c.sentences) ? c.sentences : [],
      createdAt: c.createdAt ?? Date.now(),
      updatedAt: c.updatedAt ?? Date.now(),
      srs: { ...newSrs(), ...(c.srs ?? {}) },
    }));
  return {
    version: 1,
    cards,
    settings: { ...DEFAULT_SETTINGS, ...(d.settings ?? {}) },
    studyDays: Array.isArray(d.studyDays) ? d.studyDays : [],
    grammar: d.grammar && typeof d.grammar === "object" ? d.grammar : {},
    log: Array.isArray(d.log) ? d.log.filter((e) => e && typeof e.score === "number").slice(-LOG_LIMIT) : [],
    schedule: sanitizeSchedule(d.schedule),
  };
}

interface Store {
  ready: boolean;
  data: AppData;
  cards: Card[];
  settings: Settings;
  addCard: (input: CardInput) => Card;
  addCards: (inputs: CardInput[]) => number;
  updateCard: (id: string, input: CardInput) => void;
  deleteCard: (id: string) => void;
  rateCard: (id: string, rating: Rating) => void;
  resetProgress: (id: string) => void;
  toggleFlag: (id: string) => void;
  addSentence: (id: string, text: string, status?: UserSentence["status"], structure?: string) => void;
  setSentenceStatus: (cardId: string, sentenceId: string, status: UserSentence["status"]) => void;
  deleteSentence: (cardId: string, sentenceId: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  saveGrammar: (slug: string, patch: { lessons?: number; score?: number }) => void;
  logActivity: (events: Omit<ActivityEvent, "at">[]) => void;
  updateSchedule: (fn: (s: Schedule) => Schedule) => void;
  importData: (raw: unknown, mode: "replace" | "merge") => number;
  clearAll: () => void;
  restoreSample: () => void;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(() => ({ version: 1, cards: [], settings: DEFAULT_SETTINGS, studyDays: [], grammar: {}, log: [], schedule: emptySchedule() }));
  const [ready, setReady] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dataRef = useRef(data);
  dataRef.current = data;

  useEffect(() => {
    let alive = true;
    loadData().then((stored) => {
      if (!alive) return;
      let next: AppData;
      try {
        next = stored ? sanitize(stored) : initialData();
      } catch {
        next = initialData();
      }
      setData(next);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveData(data), 250);
  }, [data, ready]);

  const mutateCard = useCallback((id: string, fn: (c: Card) => Card) => {
    setData((d) => ({ ...d, cards: d.cards.map((c) => (c.id === id ? fn(c) : c)) }));
  }, []);

  const addCard = useCallback((input: CardInput) => {
    const card = makeCard(input);
    setData((d) => ({ ...d, cards: [card, ...d.cards] }));
    return card;
  }, []);

  const addCards = useCallback((inputs: CardInput[]) => {
    const now = Date.now();
    const fresh = inputs.map((input, i) => makeCard(input, now + i));
    setData((d) => ({ ...d, cards: [...fresh.reverse(), ...d.cards] }));
    return fresh.length;
  }, []);

  const updateCard = useCallback(
    (id: string, input: CardInput) =>
      mutateCard(id, (c) => ({
        ...c,
        en: input.en.trim(),
        pt: input.pt.trim(),
        examples: input.examples.filter((e) => e.en.trim() || e.pt.trim()),
        image: input.image?.trim() || undefined,
        tags: input.tags,
        updatedAt: Date.now(),
      })),
    [mutateCard],
  );

  const deleteCard = useCallback((id: string) => {
    setData((d) => ({ ...d, cards: d.cards.filter((c) => c.id !== id) }));
  }, []);

  const rateCard = useCallback((id: string, rating: Rating) => {
    const today = todayKey();
    setData((d) => {
      const card = d.cards.find((c) => c.id === id);
      const event: ActivityEvent | null = card
        ? { at: Date.now(), src: "card", score: rating === "good" ? 1 : rating === "hard" ? 0.5 : 0, tags: card.tags, ref: id }
        : null;
      return {
        ...d,
        studyDays: d.studyDays.includes(today) ? d.studyDays : [...d.studyDays, today].slice(-400),
        cards: d.cards.map((c) => (c.id === id ? { ...c, srs: schedule(c.srs, rating) } : c)),
        log: event ? [...d.log, event].slice(-LOG_LIMIT) : d.log,
      };
    });
  }, []);

  const logActivity = useCallback((events: Omit<ActivityEvent, "at">[]) => {
    if (!events.length) return;
    const now = Date.now();
    const today = todayKey();
    setData((d) => ({
      ...d,
      studyDays: d.studyDays.includes(today) ? d.studyDays : [...d.studyDays, today].slice(-400),
      log: [...d.log, ...events.map((e, i) => ({ ...e, at: now + i }))].slice(-LOG_LIMIT),
    }));
  }, []);

  const resetProgress = useCallback((id: string) => mutateCard(id, (c) => ({ ...c, srs: newSrs() })), [mutateCard]);

  const toggleFlag = useCallback((id: string) => mutateCard(id, (c) => ({ ...c, flagged: !c.flagged })), [mutateCard]);

  const addSentence = useCallback(
    (id: string, text: string, status?: UserSentence["status"], structure?: string) =>
      mutateCard(id, (c) => ({
        ...c,
        sentences: [{ id: uid(), text: text.trim(), createdAt: Date.now(), status, structure }, ...c.sentences],
      })),
    [mutateCard],
  );

  const setSentenceStatus = useCallback(
    (cardId: string, sentenceId: string, status: UserSentence["status"]) =>
      mutateCard(cardId, (c) => ({ ...c, sentences: c.sentences.map((s) => (s.id === sentenceId ? { ...s, status } : s)) })),
    [mutateCard],
  );

  const deleteSentence = useCallback(
    (cardId: string, sentenceId: string) =>
      mutateCard(cardId, (c) => ({ ...c, sentences: c.sentences.filter((s) => s.id !== sentenceId) })),
    [mutateCard],
  );

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setData((d) => ({ ...d, settings: { ...d.settings, ...patch } }));
  }, []);

  const saveGrammar = useCallback((slug: string, patch: { lessons?: number; score?: number }) => {
    setData((d) => {
      const cur: GrammarProgress = d.grammar[slug] ?? { lessons: 0, best: 0, rounds: 0, at: 0 };
      const next: GrammarProgress = {
        lessons: Math.max(cur.lessons, patch.lessons ?? 0),
        best: patch.score !== undefined ? Math.max(cur.best, patch.score) : cur.best,
        rounds: cur.rounds + (patch.score !== undefined ? 1 : 0),
        at: Date.now(),
      };
      if (next.lessons === cur.lessons && next.best === cur.best && next.rounds === cur.rounds) return d;
      return { ...d, grammar: { ...d.grammar, [slug]: next } };
    });
  }, []);

  const updateSchedule = useCallback((fn: (s: Schedule) => Schedule) => {
    setData((d) => ({ ...d, schedule: fn(d.schedule) }));
  }, []);

  const importData = useCallback((raw: unknown, mode: "replace" | "merge") => {
    const incoming = sanitize(raw);
    if (mode === "replace") {
      setData(incoming);
      return incoming.cards.length;
    }
    const current = dataRef.current;
    const ids = new Set(current.cards.map((c) => c.id));
    const words = new Set(current.cards.map((c) => c.en.toLowerCase()));
    const fresh = incoming.cards.filter((c) => !ids.has(c.id) && !words.has(c.en.toLowerCase()));
    setData((d) => ({ ...d, cards: [...fresh, ...d.cards] }));
    return fresh.length;
  }, []);

  const clearAll = useCallback(() => setData((d) => ({ ...d, cards: [], studyDays: [], log: [] })), []);

  const restoreSample = useCallback(() => {
    setData((d) => {
      const words = new Set(d.cards.map((c) => c.en.toLowerCase()));
      const now = Date.now();
      const fresh = SEED_CARDS.filter((c) => !words.has(c.en.toLowerCase())).map((c, i) => makeCard(c, now + i));
      return { ...d, cards: [...d.cards, ...fresh] };
    });
  }, []);

  const value = useMemo<Store>(
    () => ({
      ready,
      data,
      cards: data.cards,
      settings: data.settings,
      addCard,
      addCards,
      updateCard,
      deleteCard,
      rateCard,
      resetProgress,
      toggleFlag,
      addSentence,
      setSentenceStatus,
      deleteSentence,
      updateSettings,
      saveGrammar,
      logActivity,
      updateSchedule,
      importData,
      clearAll,
      restoreSample,
    }),
    [ready, data, addCard, addCards, updateCard, deleteCard, rateCard, resetProgress, toggleFlag, addSentence, setSentenceStatus, deleteSentence, updateSettings, saveGrammar, logActivity, updateSchedule, importData, clearAll, restoreSample],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore precisa estar dentro de <StoreProvider>");
  return ctx;
}
