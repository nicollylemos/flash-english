export type Exercise =
  | { kind: "gap"; prompt: string; answers: string[]; explain: string; personal?: boolean; pt?: string }
  | { kind: "choice"; prompt: string; options: string[]; answer: string; explain: string; personal?: boolean; pt?: string }
  | { kind: "order"; words: string[]; explain: string; personal?: boolean; pt?: string };

export interface Section {
  title: string;
  body: string;
  /** primeira linha = cabeçalho */
  table?: string[][];
  examples?: { en: string; pt: string }[];
}

export interface Topic {
  slug: string;
  title: string;
  short: string;
  sections: Section[];
  core: Exercise[];
  /** palavras-alvo usadas para criar exercícios a partir das SUAS frases de exemplo */
  targets?: string[];
}

export const TOPICS: Topic[] = [
  {
    slug: "tempos-verbais",
    title: "Tempos Verbais",
    short: "Presente, passado, futuro e present perfect: quando usar cada um.",
    targets: ["is", "are", "am", "was", "were", "have", "has", "had", "will", "did", "does", "do", "been"],
    sections: [
      {
        title: "Present Simple",
        body: "Rotinas, fatos e coisas que são sempre verdade. Na 3ª pessoa (he/she/it) o verbo ganha -s. Negativa e pergunta usam do/does.",
        table: [
          ["", "Afirmativa", "Negativa", "Pergunta"],
          ["I / you / we / they", "I work", "I don't work", "Do you work?"],
          ["he / she / it", "She works", "She doesn't work", "Does she work?"],
        ],
        examples: [{ en: "She works from home on Fridays.", pt: "Ela trabalha de casa às sextas." }],
      },
      {
        title: "Present Continuous",
        body: "Algo acontecendo agora ou um plano já combinado. Estrutura: am/is/are + verbo-ing.",
        examples: [
          { en: "I'm studying English right now.", pt: "Estou estudando inglês agora." },
          { en: "We're meeting the client tomorrow.", pt: "Vamos encontrar o cliente amanhã (já combinado)." },
        ],
      },
      {
        title: "Past Simple",
        body: "Ação terminada num momento definido do passado (yesterday, last week, in 2020). Regulares terminam em -ed; irregulares têm forma própria. Negativa e pergunta usam did + verbo na forma base.",
        table: [
          ["Afirmativa", "Negativa", "Pergunta"],
          ["I worked / I went", "I didn't work / go", "Did you work / go?"],
        ],
        examples: [{ en: "I finished the report yesterday.", pt: "Terminei o relatório ontem." }],
      },
      {
        title: "Present Perfect",
        body: "Liga passado e presente: experiências (sem dizer quando), ações que começaram no passado e continuam, ou resultados recentes. Estrutura: have/has + particípio. Combina com ever, never, already, yet, since, for.",
        examples: [
          { en: "I have lived here since 2019.", pt: "Moro aqui desde 2019." },
          { en: "Have you ever been to London?", pt: "Você já foi a Londres?" },
        ],
      },
      {
        title: "Futuro: will × going to",
        body: "Will: decisões na hora, promessas e previsões sem evidência. Going to: planos já decididos ou previsões com evidência visível.",
        examples: [
          { en: "I'll call you later.", pt: "Te ligo mais tarde (decidi agora)." },
          { en: "I'm going to start a new course in March.", pt: "Vou começar um curso novo em março (plano)." },
        ],
      },
    ],
    core: [
      { kind: "gap", prompt: "She ___ (work) at a bank.", answers: ["works"], explain: "3ª pessoa no present simple: verbo + s." },
      { kind: "gap", prompt: "Yesterday I ___ (go) to the gym.", answers: ["went"], explain: "Passado de go é irregular: went." },
      { kind: "choice", prompt: "I ___ here since 2020.", options: ["live", "lived", "have lived", "am living"], answer: "have lived", explain: "Since + ponto no tempo pede present perfect." },
      { kind: "choice", prompt: "Look at those clouds! It ___ rain.", options: ["will", "is going to", "rains", "rained"], answer: "is going to", explain: "Previsão com evidência visível: going to." },
      { kind: "gap", prompt: "Did you ___ (see) the email?", answers: ["see"], explain: "Depois de did, o verbo fica na forma base." },
      { kind: "order", words: ["I", "am", "studying", "English", "right", "now"], explain: "Present continuous: sujeito + am/is/are + -ing." },
    ],
  },
  {
    slug: "preposicoes",
    title: "Preposições",
    short: "In, on, at e as preposições que mais confundem quem fala português.",
    targets: ["in", "on", "at", "for", "with", "about", "from", "during", "since"],
    sections: [
      {
        title: "Tempo: in, on, at",
        body: "Pense num funil: IN para períodos grandes, ON para dias, AT para horários exatos.",
        table: [
          ["Preposição", "Uso", "Exemplos"],
          ["in", "meses, anos, estações, partes do dia", "in July, in 2025, in the morning"],
          ["on", "dias e datas", "on Monday, on May 5th, on my birthday"],
          ["at", "horários e momentos", "at 10 a.m., at night, at the weekend (UK)"],
        ],
      },
      {
        title: "Lugar: in, on, at",
        body: "IN = dentro de um espaço; ON = sobre uma superfície; AT = um ponto/local específico.",
        examples: [
          { en: "The keys are in the drawer.", pt: "As chaves estão na gaveta." },
          { en: "The book is on the table.", pt: "O livro está na mesa." },
          { en: "I'll wait for you at the station.", pt: "Te espero na estação." },
        ],
      },
      {
        title: "Combinações fixas",
        body: "Algumas preposições vêm 'grudadas' em verbos e adjetivos e não têm tradução literal. Vale decorar em blocos.",
        table: [
          ["Certo", "Errado (influência do português)"],
          ["depend on", "depend of"],
          ["married to", "married with"],
          ["good at", "good in"],
          ["arrive in/at", "arrive to"],
          ["think about / of", "think in"],
        ],
      },
    ],
    core: [
      { kind: "choice", prompt: "My birthday is ___ June.", options: ["in", "on", "at"], answer: "in", explain: "Mês sozinho: in." },
      { kind: "choice", prompt: "The meeting starts ___ 3 p.m.", options: ["in", "on", "at"], answer: "at", explain: "Horário exato: at." },
      { kind: "choice", prompt: "I'll see you ___ Monday.", options: ["in", "on", "at"], answer: "on", explain: "Dias da semana: on." },
      { kind: "gap", prompt: "It depends ___ the weather.", answers: ["on"], explain: "Combinação fixa: depend on." },
      { kind: "gap", prompt: "She is really good ___ math.", answers: ["at"], explain: "Combinação fixa: good at." },
      { kind: "order", words: ["We", "arrived", "at", "the", "airport", "at", "night"], explain: "at + local específico; at night." },
    ],
  },
  {
    slug: "phrasal-verbs",
    title: "Phrasal Verbs",
    short: "Verbo + partícula com sentido novo: o coração do inglês do dia a dia.",
    sections: [
      {
        title: "O que são",
        body: "Um verbo + uma partícula (up, out, off, on, in, down…) que juntos ganham outro significado. 'Give' é dar, mas 'give up' é desistir.",
        examples: [
          { en: "Don't give up!", pt: "Não desista!" },
          { en: "Can you turn off the lights?", pt: "Pode apagar as luzes?" },
        ],
      },
      {
        title: "Separáveis × inseparáveis",
        body: "Nos separáveis, o objeto pode ficar no meio (turn the TV off). Se o objeto for pronome, ele OBRIGATORIAMENTE fica no meio: turn it off (nunca 'turn off it'). Os inseparáveis não se separam: look after the kids.",
        table: [
          ["Tipo", "Exemplo", "Com pronome"],
          ["Separável", "pick up the kids / pick the kids up", "pick them up"],
          ["Inseparável", "look after the kids", "look after them"],
        ],
      },
      {
        title: "O que cada partícula costuma indicar",
        body: "Não é regra fixa, mas ajuda a deduzir: UP = completar/aumentar; OUT = sair, descobrir, até o fim; OFF = desligar, partir; ON = continuar, ligar; DOWN = diminuir, registrar.",
        examples: [
          { en: "Let's figure it out.", pt: "Vamos descobrir isso." },
          { en: "Please write it down.", pt: "Por favor, anote." },
        ],
      },
    ],
    core: [
      { kind: "choice", prompt: "I'm tired, but I won't give ___.", options: ["up", "out", "off", "in"], answer: "up", explain: "give up = desistir." },
      { kind: "choice", prompt: "Can you turn ___ the TV? I'm trying to sleep.", options: ["on", "off", "up", "in"], answer: "off", explain: "turn off = desligar." },
      { kind: "choice", prompt: "Which is correct?", options: ["Turn off it.", "Turn it off.", "Turn it of."], answer: "Turn it off.", explain: "Com pronome, o phrasal separável fica: verbo + pronome + partícula." },
      { kind: "gap", prompt: "We need to find ___ what happened.", answers: ["out"], explain: "find out = descobrir (uma informação)." },
      { kind: "order", words: ["Please", "write", "it", "down"], explain: "Pronome entre verbo e partícula." },
    ],
  },
  {
    slug: "conditionals",
    title: "Conditionals",
    short: "Frases com IF: realidade, possibilidade, hipótese e arrependimento.",
    targets: ["will", "would", "if", "unless"],
    sections: [
      {
        title: "Os 4 tipos",
        body: "A vírgula vai depois da oração com if quando ela vem primeiro. Se a ordem inverter, a vírgula sai.",
        table: [
          ["Tipo", "Estrutura", "Uso", "Exemplo"],
          ["Zero", "if + presente, presente", "fatos/regras", "If you heat ice, it melts."],
          ["First", "if + presente, will + verbo", "situação real/provável", "If it rains, I will stay home."],
          ["Second", "if + passado, would + verbo", "hipótese/irreal no presente", "If I had money, I would travel."],
          ["Third", "if + had + particípio, would have + particípio", "passado que não aconteceu", "If I had studied, I would have passed."],
        ],
      },
      {
        title: "Dicas rápidas",
        body: "Nunca use will na mesma parte do if (If it will rain ✗). No second conditional, 'If I were you' é a forma preferida para dar conselhos. Unless = if not.",
        examples: [
          { en: "If I were you, I would accept the offer.", pt: "Se eu fosse você, aceitaria a proposta." },
          { en: "We'll miss the bus unless we hurry.", pt: "Vamos perder o ônibus se não nos apressarmos." },
        ],
      },
    ],
    core: [
      { kind: "choice", prompt: "If it rains tomorrow, we ___ stay home.", options: ["will", "would", "would have"], answer: "will", explain: "First conditional: if + presente, will." },
      { kind: "choice", prompt: "If I ___ rich, I would buy a house.", options: ["am", "was/were", "will be"], answer: "was/were", explain: "Second conditional: if + passado (were é o mais formal)." },
      { kind: "gap", prompt: "If you heat water to 100°C, it ___ (boil).", answers: ["boils"], explain: "Zero conditional: fato científico, presente nas duas partes." },
      { kind: "gap", prompt: "If I had known, I would have ___ (help) you.", answers: ["helped"], explain: "Third conditional: would have + particípio." },
      { kind: "order", words: ["If", "I", "were", "you,", "I", "would", "apply"], explain: "Second conditional para conselho." },
    ],
  },
  {
    slug: "modals",
    title: "Modal Verbs",
    short: "Can, could, should, must, might, would: habilidade, conselho, obrigação e possibilidade.",
    targets: ["can", "could", "should", "must", "might", "may", "would", "will"],
    sections: [
      {
        title: "Regras de ouro",
        body: "Modais não mudam na 3ª pessoa (she can, não she cans), não usam 'to' depois (can go, não can to go) e fazem pergunta/negativa sozinhos (Can you…? / I can't).",
      },
      {
        title: "Para que serve cada um",
        body: "Escolha pelo sentido que você quer passar:",
        table: [
          ["Modal", "Sentido", "Exemplo"],
          ["can", "habilidade, permissão", "I can speak Spanish."],
          ["could", "habilidade no passado, pedido educado", "Could you help me?"],
          ["should", "conselho", "You should rest."],
          ["must", "obrigação forte, certeza", "You must wear a helmet."],
          ["might / may", "possibilidade", "It might rain later."],
          ["would", "pedidos, hipóteses", "I would like a coffee."],
        ],
      },
    ],
    core: [
      { kind: "choice", prompt: "You look tired. You ___ go to bed early.", options: ["should", "can", "might"], answer: "should", explain: "Conselho: should." },
      { kind: "choice", prompt: "___ you open the window, please?", options: ["Could", "Must", "Should"], answer: "Could", explain: "Pedido educado: could." },
      { kind: "choice", prompt: "Which is correct?", options: ["She can to drive.", "She cans drive.", "She can drive."], answer: "She can drive.", explain: "Modal + verbo base, sem to e sem -s." },
      { kind: "gap", prompt: "Take an umbrella. It ___ rain later. (possibilidade)", answers: ["might", "may", "could"], explain: "Possibilidade: might / may / could." },
      { kind: "order", words: ["You", "must", "not", "smoke", "here"], explain: "Proibição: must not (mustn't)." },
    ],
  },
  {
    slug: "comparativos",
    title: "Comparativos e Superlativos",
    short: "Bigger, more reliable, the best: como comparar coisas.",
    targets: ["more", "most", "than", "better", "best", "worse", "worst", "as", "less"],
    sections: [
      {
        title: "Como formar",
        body: "Adjetivos curtos ganham -er/-est. Adjetivos longos (2+ sílabas, em geral) usam more/most. Terminados em -y viram -ier/-iest.",
        table: [
          ["Adjetivo", "Comparativo", "Superlativo"],
          ["cheap", "cheaper than", "the cheapest"],
          ["big", "bigger than", "the biggest"],
          ["easy", "easier than", "the easiest"],
          ["reliable", "more reliable than", "the most reliable"],
          ["good / bad", "better / worse", "the best / the worst"],
        ],
      },
      {
        title: "Igualdade",
        body: "as + adjetivo + as para dizer que são iguais; not as … as para dizer que é menos.",
        examples: [{ en: "This laptop is as fast as mine.", pt: "Este notebook é tão rápido quanto o meu." }],
      },
    ],
    core: [
      { kind: "gap", prompt: "This phone is ___ (cheap) than that one.", answers: ["cheaper"], explain: "Adjetivo curto: -er." },
      { kind: "gap", prompt: "It was the ___ (good) day of my life.", answers: ["best"], explain: "good → better → the best (irregular)." },
      { kind: "choice", prompt: "Python is ___ than C for beginners.", options: ["easyer", "more easy", "easier"], answer: "easier", explain: "-y → -ier." },
      { kind: "choice", prompt: "She is the ___ person I know.", options: ["most reliable", "more reliable", "reliablest"], answer: "most reliable", explain: "Adjetivo longo no superlativo: the most." },
      { kind: "order", words: ["My", "car", "is", "not", "as", "fast", "as", "yours"], explain: "not as … as = menos que." },
    ],
  },
];

export function getTopic(slug: string): Topic | undefined {
  return TOPICS.find((t) => t.slug === slug);
}
