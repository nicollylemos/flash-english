import type { CardInput } from "./types";

/** Baralho inicial para o app não começar vazio. Pode ser apagado a qualquer momento. */
export const SEED_CARDS: CardInput[] = [
  {
    en: "figure out",
    pt: "descobrir, entender (depois de pensar)",
    tags: ["Phrasal Verbs"],
    examples: [
      { en: "I can't figure out how this app works.", pt: "Não consigo entender como esse app funciona." },
      { en: "We need to figure out a solution before Monday.", pt: "Precisamos descobrir uma solução antes de segunda." },
    ],
  },
  {
    en: "deadline",
    pt: "prazo final",
    tags: ["Negócios"],
    examples: [
      { en: "The deadline for the report is on Friday.", pt: "O prazo do relatório é na sexta." },
      { en: "She always finishes her tasks before the deadline.", pt: "Ela sempre termina as tarefas antes do prazo." },
    ],
  },
  {
    en: "improve",
    pt: "melhorar",
    tags: ["Verbos"],
    examples: [
      { en: "I want to improve my English this year.", pt: "Quero melhorar meu inglês este ano." },
      { en: "You should practice every day if you want to improve.", pt: "Você deveria praticar todo dia se quer melhorar." },
    ],
  },
  {
    en: "check in",
    pt: "fazer o check-in, registrar a chegada",
    tags: ["Viagem", "Phrasal Verbs"],
    examples: [
      { en: "We can check in at the hotel after 2 p.m.", pt: "Podemos fazer o check-in no hotel depois das 14h." },
      { en: "If you arrive early, you might wait in the lobby.", pt: "Se você chegar cedo, talvez espere no saguão." },
    ],
  },
  {
    en: "reliable",
    pt: "confiável",
    tags: ["Adjetivos"],
    examples: [
      { en: "He is the most reliable person on the team.", pt: "Ele é a pessoa mais confiável da equipe." },
      { en: "This car has been reliable for ten years.", pt: "Este carro tem sido confiável há dez anos." },
    ],
  },
  {
    en: "look forward to",
    pt: "estar ansioso(a) por, aguardar com expectativa",
    tags: ["Phrasal Verbs", "Negócios"],
    examples: [
      { en: "I look forward to hearing from you.", pt: "Fico no aguardo do seu retorno." },
      { en: "We are looking forward to the trip in July.", pt: "Estamos ansiosos pela viagem em julho." },
    ],
  },
  {
    en: "meeting",
    pt: "reunião",
    tags: ["Negócios"],
    examples: [
      { en: "I have a meeting with my manager at 10.", pt: "Tenho uma reunião com meu gestor às 10." },
      { en: "The meeting was moved to Thursday.", pt: "A reunião foi remarcada para quinta." },
    ],
  },
  {
    en: "although",
    pt: "embora, apesar de",
    tags: ["Conectivos"],
    examples: [
      { en: "Although it was raining, we went to the beach.", pt: "Embora estivesse chovendo, fomos à praia." },
      { en: "She passed the test although she didn't study much.", pt: "Ela passou na prova, embora não tenha estudado muito." },
    ],
  },
];

export const SUGGESTED_TAGS = [
  "Verbos",
  "Substantivos",
  "Adjetivos",
  "Phrasal Verbs",
  "Expressões",
  "Negócios",
  "Viagem",
  "Tecnologia",
  "Conectivos",
];
