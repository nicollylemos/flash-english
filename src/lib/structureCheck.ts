import type { Feedback } from "./sentenceCheck";

/**
 * Análise de estrutura com a biblioteca compromise (classifica cada palavra:
 * verbo, substantivo, advérbio...). Não corrige com certeza: aponta padrões que
 * costumam indicar erro. Avisos marcados como "unsure" deixam a frase para revisar.
 * A biblioteca é carregada só quando a pessoa clica em Verificar.
 */

/** w = forma normalizada (para comparar); x = como foi escrita (para mostrar) */
export type Term = { w: string; x: string; tags: Set<string> };

/** Classifica cada palavra da frase (verbo, substantivo, advérbio...). */
export async function tagSentence(sentence: string): Promise<Term[]> {
  const { default: nlp } = await import("compromise");
  const json = nlp(sentence).json() as { terms: { normal: string; text: string; tags: string[] }[] }[];
  return json
    .flatMap((s) => s.terms)
    .map((t) => ({ w: t.normal, x: t.text || t.normal, tags: new Set(t.tags) }))
    .filter((t) => t.w);
}

const NEEDS_OBJECT = new Set([
  "need", "needs", "needed", "want", "wants", "wanted", "like", "likes", "liked", "love", "loves", "loved",
  "hate", "hates", "hated", "enjoy", "enjoys", "enjoyed", "prefer", "prefers", "preferred", "buy", "buys", "bought",
  "bring", "brings", "brought", "make", "makes", "take", "takes", "took", "give", "gives", "gave",
  "find", "finds", "found", "use", "uses", "speak", "speaks", "spoke", "eat", "eats", "ate", "drink", "drinks", "drank",
  "watch", "watches", "watched", "read", "reads", "visit", "visits", "visited",
]);

const NEEDS_TO = new Set([
  "want", "wants", "wanted", "need", "needs", "needed", "decide", "decides", "decided", "plan", "plans", "planned",
  "hope", "hopes", "hoped", "try", "tries", "tried", "learn", "learns", "learned", "forget", "forgets", "forgot",
  "promise", "promises", "promised", "agree", "agrees", "agreed", "refuse", "refuses", "refused",
]);

const has = (t: Term | undefined, ...tags: string[]) => !!t && tags.some((x) => t.tags.has(x));
const isVerb = (t?: Term) => has(t, "Verb") && !has(t, "Particle");
/** advérbios de intensidade/modo que a biblioteca às vezes marca como outra classe */
const COMMON_ADV = ["much", "well", "very", "really", "so", "too", "quite", "also", "always", "never"];
const isAdv = (t?: Term) => !!t && ((has(t, "Adverb") && !has(t, "Particle")) || COMMON_ADV.includes(t.w));
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export async function structureCheck(sentence: string, tagged?: Term[]): Promise<Feedback[]> {
  const terms = tagged ?? (await tagSentence(sentence));
  const out: Feedback[] = [];
  const unsure = (text: string) => out.push({ ok: false, level: "unsure", text });
  const error = (text: string) => out.push({ ok: false, level: "error", text });
  if (terms.length < 2) return out;

  const isQuestion = sentence.trim().endsWith("?");
  const verbs = terms.filter((t) => isVerb(t));

  // 1) frase sem verbo
  if (verbs.length === 0 && terms.length >= 3) {
    const nounIdx = terms.findIndex((t) => has(t, "Noun", "Pronoun"));
    const adjIdx = terms.findIndex((t, i) => i > nounIdx && has(t, "Adjective"));
    if (nounIdx >= 0 && adjIdx > nounIdx) {
      const subject = terms.slice(0, nounIdx + 1).map((t) => t.x).join(" ");
      const rest = terms.slice(nounIdx + 1, adjIdx + 1).map((t) => t.x).join(" ");
      const be = has(terms[nounIdx], "Plural") || ["we", "you", "they"].includes(terms[nounIdx].w) ? "are" : terms[nounIdx].w === "i" ? "am" : "is";
      unsure(`Parece faltar o verbo. Para descrever algo, use o verb to be: "${cap(subject)} ${be} ${rest}".`);
    } else {
      unsure("Não encontrei um verbo nessa frase. Toda frase completa em inglês precisa de um (exceto expressões curtas, como \"So long!\").");
    }
  }

  // 2) sem sujeito: começa com "is/are/was" ou "have" sem ser pergunta (influência do "É muito...", "Tem...")
  if (!isQuestion && has(terms[0], "Copula")) {
    unsure(`A frase começa com "${terms[0].w}" e não é pergunta: falta o sujeito? Ex.: "It ${terms[0].w} ..." / "There ${terms[0].w} ...".`);
  } else if (!isQuestion && ["have", "has"].includes(terms[0].w)) {
    unsure(`A frase começa com "${terms[0].w}": se a ideia é "tem/existe", use "There is / There are ...".`);
  }

  for (let i = 0; i < terms.length; i++) {
    const t = terms[i];
    const next = terms[i + 1];
    const prev = terms[i - 1];

    // 3) "very" + verbo
    if (t.w === "very" && isVerb(next) && !has(next, "Gerund", "PastTense", "Adjective")) {
      error(`"very" não acompanha verbo ("very ${next!.w}"). Use "very" com adjetivo ou advérbio (very good, very quickly).`);
    }

    if (!isVerb(t) || has(prev, "Copula", "Auxiliary", "Modal") && !NEEDS_TO.has(t.w)) continue;

    // 4) want/need/decide... + verbo sem "to"
    if (NEEDS_TO.has(t.w) && isVerb(next) && has(next, "Infinitive", "PresentTense") && !has(next, "Gerund", "Modal")) {
      error(`Depois de "${t.w}" vem "to" + verbo: "${t.w} to ${next!.w}".`);
      continue;
    }

    if (!NEEDS_OBJECT.has(t.w)) continue;

    // 5) advérbio entre o verbo e o objeto: "I like very much coffee"
    let j = i + 1;
    while (isAdv(terms[j])) j++;
    if (j > i + 1) {
      let k = j;
      if (has(terms[k], "Determiner", "Possessive")) k++;
      if (has(terms[k], "Noun") && !has(terms[k], "Pronoun") && !isVerb(terms[k])) {
        const adv = terms.slice(i + 1, j).map((x) => x.x).join(" ");
        const obj = terms.slice(j, k + 1).map((x) => x.x).join(" ");
        unsure(`Em inglês o advérbio não costuma ficar entre o verbo e o objeto: prefira "${t.w} ${obj} ${adv}".`);
        continue;
      }
      // verbo + advérbio + verbo = uso como auxiliar ("have already eaten"): ok
      if (isVerb(terms[j])) continue;
    }

    // 6) verbo que pede complemento seguido de advérbio/preposição: "I need quickly at home"
    if (has(next, "Adverb", "Preposition") && !has(next, "Particle") && next!.w !== "to") {
      unsure(`"${t.w}" normalmente pede um complemento logo depois (algo ou alguém, ou "to" + verbo), e aqui vem "${next!.w}". Ex.: "${t.w} to go ..." / "${t.w} something ...".`);
    }
  }

  // evita avisos repetidos
  const seen = new Set<string>();
  return out.filter((f) => (seen.has(f.text) ? false : (seen.add(f.text), true)));
}
