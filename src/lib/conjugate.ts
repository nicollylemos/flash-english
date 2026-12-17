/** Conjugador simples para verbos do baralho (regulares + irregulares mais comuns). */

const IRREGULAR: Record<string, [string, string]> = {
  be: ["was", "been"], become: ["became", "become"], begin: ["began", "begun"], break: ["broke", "broken"],
  bring: ["brought", "brought"], build: ["built", "built"], buy: ["bought", "bought"], catch: ["caught", "caught"],
  choose: ["chose", "chosen"], come: ["came", "come"], cost: ["cost", "cost"], cut: ["cut", "cut"],
  do: ["did", "done"], draw: ["drew", "drawn"], drink: ["drank", "drunk"], drive: ["drove", "driven"],
  eat: ["ate", "eaten"], fall: ["fell", "fallen"], feel: ["felt", "felt"], fight: ["fought", "fought"],
  find: ["found", "found"], fly: ["flew", "flown"], forget: ["forgot", "forgotten"], forgive: ["forgave", "forgiven"],
  get: ["got", "gotten"], give: ["gave", "given"], go: ["went", "gone"], grow: ["grew", "grown"],
  hang: ["hung", "hung"], have: ["had", "had"], hear: ["heard", "heard"], hide: ["hid", "hidden"],
  hit: ["hit", "hit"], hold: ["held", "held"], hurt: ["hurt", "hurt"], keep: ["kept", "kept"],
  know: ["knew", "known"], lay: ["laid", "laid"], lead: ["led", "led"], learn: ["learned", "learned"],
  leave: ["left", "left"], lend: ["lent", "lent"], let: ["let", "let"], lie: ["lay", "lain"],
  lose: ["lost", "lost"], make: ["made", "made"], mean: ["meant", "meant"], meet: ["met", "met"],
  pay: ["paid", "paid"], put: ["put", "put"], quit: ["quit", "quit"], read: ["read", "read"],
  ride: ["rode", "ridden"], ring: ["rang", "rung"], rise: ["rose", "risen"], run: ["ran", "run"],
  say: ["said", "said"], see: ["saw", "seen"], sell: ["sold", "sold"], send: ["sent", "sent"],
  set: ["set", "set"], shake: ["shook", "shaken"], shine: ["shone", "shone"], shoot: ["shot", "shot"],
  show: ["showed", "shown"], shut: ["shut", "shut"], sing: ["sang", "sung"], sit: ["sat", "sat"],
  sleep: ["slept", "slept"], speak: ["spoke", "spoken"], spend: ["spent", "spent"], stand: ["stood", "stood"],
  steal: ["stole", "stolen"], stick: ["stuck", "stuck"], swim: ["swam", "swum"], take: ["took", "taken"],
  teach: ["taught", "taught"], tear: ["tore", "torn"], tell: ["told", "told"], think: ["thought", "thought"],
  throw: ["threw", "thrown"], understand: ["understood", "understood"], wake: ["woke", "woken"],
  wear: ["wore", "worn"], win: ["won", "won"], write: ["wrote", "written"], set_up: ["set", "set"],
};

/** particípios e passados irregulares (para reconhecer voz passiva, perfect e past simple) */
export const IRREGULAR_PARTICIPLES = new Set(Object.values(IRREGULAR).map(([, p]) => p));
export const IRREGULAR_PASTS = new Set(Object.values(IRREGULAR).map(([p]) => p));

export function isParticiple(word: string): boolean {
  const w = word.toLowerCase();
  return IRREGULAR_PARTICIPLES.has(w) || (w.length > 3 && /[^e]ed$|[^aeiou]ed$|ied$/.test(w));
}

const DOUBLE = new Set(["stop", "plan", "prefer", "admit", "refer", "occur", "commit", "control", "drop", "shop", "chat", "jog", "hug", "beg", "rob", "ban", "skip", "step", "regret", "permit", "omit", "submit", "upset"]);

const VOWEL = /[aeiou]/;

function shouldDouble(v: string): boolean {
  if (DOUBLE.has(v)) return true;
  // monossílabo CVC curto: stop, run, get, sit
  return v.length <= 4 && /^[^aeiou]*[aeiou][^aeiouwxy]$/.test(v);
}

function third(v: string): string {
  if (v === "have") return "has";
  if (v === "be") return "is";
  if (/(s|sh|ch|x|z|o)$/.test(v)) return v + "es";
  if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + "ies";
  return v + "s";
}

function ing(v: string): string {
  if (v === "be") return "being";
  if (/ie$/.test(v)) return v.slice(0, -2) + "ying";
  if (/[^e]e$/.test(v) && v !== "see") return v.slice(0, -1) + "ing";
  if (shouldDouble(v)) return v + v.slice(-1) + "ing";
  return v + "ing";
}

function pastRegular(v: string): string {
  if (/e$/.test(v)) return v + "d";
  if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + "ied";
  if (shouldDouble(v)) return v + v.slice(-1) + "ed";
  return v + "ed";
}

export interface Forms {
  base: string;
  third: string;
  ing: string;
  past: string;
  participle: string;
}

/** Aceita verbos simples ("improve") e phrasal verbs ("figure out", "look forward to"). */
export function conjugate(phrase: string): Forms | null {
  const words = phrase.trim().toLowerCase().replace(/^to\s+/, "").split(/\s+/);
  const head = words[0];
  if (!head || !VOWEL.test(head) || !/^[a-z]+$/.test(head)) return null;
  const tail = words.slice(1).join(" ");
  const join = (h: string) => (tail ? `${h} ${tail}` : h);
  const irr = IRREGULAR[head];
  return {
    base: join(head),
    third: join(third(head)),
    ing: join(ing(head)),
    past: join(irr ? irr[0] : pastRegular(head)),
    participle: join(irr ? irr[1] : pastRegular(head)),
  };
}
