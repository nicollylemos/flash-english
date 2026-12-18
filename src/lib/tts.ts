import type { Accent } from "./types";

let cachedVoices: SpeechSynthesisVoice[] = [];

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  const list = window.speechSynthesis.getVoices();
  if (list.length) cachedVoices = list;
  return cachedVoices;
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  loadVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
}

export function ttsSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function pickVoice(accent: Accent): SpeechSynthesisVoice | undefined {
  const voices = loadVoices();
  const norm = (l: string) => l.replace("_", "-").toLowerCase();
  const exact = voices.filter((v) => norm(v.lang) === accent.toLowerCase());
  const preferred = exact.find((v) => /google|natural|premium|enhanced|samantha|daniel/i.test(v.name));
  return preferred ?? exact[0] ?? voices.find((v) => norm(v.lang).startsWith("en"));
}

function utterance(text: string, opts: { accent: Accent; slow?: boolean; lang?: string }): SpeechSynthesisUtterance {
  const u = new SpeechSynthesisUtterance(text);
  if (opts.lang && !opts.lang.startsWith("en")) {
    u.lang = opts.lang;
  } else {
    const voice = pickVoice(opts.accent);
    if (voice) u.voice = voice;
    u.lang = opts.accent;
  }
  u.rate = opts.slow ? 0.6 : 0.95;
  return u;
}

/** Fala e resolve quando termina (ou é interrompida). Usado para ler a história frase a frase. */
export function speakAsync(text: string, opts: { accent: Accent; slow?: boolean; lang?: string }): Promise<void> {
  return new Promise((resolve) => {
    if (!ttsSupported() || !text.trim()) return resolve();
    const u = utterance(text, opts);
    u.onend = () => resolve();
    u.onerror = () => resolve();
    window.speechSynthesis.speak(u);
  });
}

export function stopSpeaking() {
  if (ttsSupported()) window.speechSynthesis.cancel();
}

export function speak(text: string, opts: { accent: Accent; slow?: boolean; lang?: string } ) {
  if (!ttsSupported() || !text.trim()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  if (opts.lang && !opts.lang.startsWith("en")) {
    u.lang = opts.lang;
  } else {
    const voice = pickVoice(opts.accent);
    if (voice) u.voice = voice;
    u.lang = opts.accent;
  }
  u.rate = opts.slow ? 0.6 : 0.95;
  synth.speak(u);
}
