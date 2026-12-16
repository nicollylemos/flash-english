export type Exercise =
  | { kind: "gap"; prompt: string; answers: string[]; explain: string; personal?: boolean; pt?: string }
  | { kind: "choice"; prompt: string; options: string[]; answer: string; explain: string; personal?: boolean; pt?: string }
  | { kind: "order"; words: string[]; explain: string; personal?: boolean; pt?: string }
  /** "Ache o erro": clicar na palavra errada; `wrong` é o índice em `words` */
  | { kind: "spot"; words: string[]; wrong: number; fix: string; explain: string; personal?: boolean; pt?: string };

export type Level = "Básico" | "Intermediário" | "Avançado";

export interface Lesson {
  title: string;
  /** a regra em 1–3 frases */
  rule: string;
  /** fórmula em blocos; blocos entre [colchetes] ganham destaque */
  formula?: string[];
  /** palavras que indicam esse uso */
  signals?: string[];
  /** primeira linha = cabeçalho */
  table?: string[][];
  examples?: { en: string; pt: string }[];
  mistakes?: { wrong: string; right: string; why: string }[];
  /** pergunta rápida no fim da aula */
  check?: Extract<Exercise, { kind: "choice" }>;
}

export interface Topic {
  slug: string;
  title: string;
  level: Level;
  short: string;
  lessons: Lesson[];
  core: Exercise[];
  /** palavras-alvo usadas para criar exercícios a partir das SUAS frases de exemplo */
  targets?: string[];
}

export const LEVELS: Level[] = ["Básico", "Intermediário", "Avançado"];

export const TOPICS: Topic[] = [
  /* ───────────────────────────── BÁSICO ───────────────────────────── */
  {
    slug: "verb-to-be",
    title: "Verb to be",
    level: "Básico",
    short: "Am, is, are, was, were: o verbo ser/estar, base de quase tudo.",
    targets: ["am", "is", "are", "was", "were"],
    lessons: [
      {
        title: "Presente: am, is, are",
        rule: "Em inglês, ser e estar são o mesmo verbo. A forma muda conforme o sujeito.",
        table: [
          ["Sujeito", "Forma", "Contração"],
          ["I", "am", "I'm"],
          ["he / she / it", "is", "she's, it's"],
          ["you / we / they", "are", "you're, they're"],
        ],
        examples: [
          { en: "I'm tired today.", pt: "Estou cansada hoje." },
          { en: "She is a developer.", pt: "Ela é desenvolvedora." },
        ],
        check: { kind: "choice", prompt: "They ___ in the meeting now.", options: ["is", "are", "am"], answer: "are", explain: "They → are." },
      },
      {
        title: "Negativa e pergunta",
        rule: "Na negativa, coloque not depois do verbo. Na pergunta, inverta: o verbo vem antes do sujeito. Não use do/does com o verb to be.",
        formula: ["sujeito", "[am/is/are]", "[not]", "..."],
        examples: [
          { en: "He isn't at home.", pt: "Ele não está em casa." },
          { en: "Are you ready?", pt: "Você está pronta?" },
        ],
        mistakes: [
          { wrong: "Do you are ready?", right: "Are you ready?", why: "Verb to be faz a pergunta sozinho, sem do." },
          { wrong: "I no am tired.", right: "I'm not tired.", why: "A negação é not, e vem depois do verbo." },
        ],
        check: { kind: "choice", prompt: "Qual pergunta está correta?", options: ["Is she your sister?", "Does she is your sister?", "She is your sister?"], answer: "Is she your sister?", explain: "Inversão: Is + sujeito." },
      },
      {
        title: "Passado: was, were",
        rule: "I/he/she/it usam was. You/we/they usam were.",
        signals: ["yesterday", "last night", "in 2020", "ago"],
        examples: [
          { en: "I was at work yesterday.", pt: "Eu estava no trabalho ontem." },
          { en: "They were very happy.", pt: "Eles estavam muito felizes." },
        ],
        check: { kind: "choice", prompt: "We ___ late for class.", options: ["was", "were"], answer: "were", explain: "We → were." },
      },
      {
        title: "Usos que não são iguais ao português",
        rule: "Idade, fome, frio, sede, medo e certo/errado usam be em inglês, não 'ter'.",
        table: [
          ["Português", "Inglês"],
          ["Tenho 19 anos.", "I am 19 years old."],
          ["Estou com fome.", "I'm hungry."],
          ["Você tem razão.", "You're right."],
          ["Tenho medo.", "I'm afraid / I'm scared."],
        ],
        mistakes: [{ wrong: "I have 19 years.", right: "I am 19 (years old).", why: "Idade usa be." }],
        check: { kind: "choice", prompt: "Como dizer 'Estou com sede'?", options: ["I have thirst.", "I'm thirsty.", "I stay thirsty."], answer: "I'm thirsty.", explain: "Be + adjetivo: thirsty." },
      },
    ],
    core: [
      { kind: "gap", prompt: "My parents ___ teachers.", answers: ["are"], explain: "Plural → are." },
      { kind: "gap", prompt: "It ___ cold yesterday.", answers: ["was"], explain: "Passado com it → was." },
      { kind: "choice", prompt: "___ you at the party last night?", options: ["Was", "Were", "Did"], answer: "Were", explain: "You → were, e o verb to be faz a pergunta sozinho." },
      { kind: "spot", words: ["She", "have", "twenty", "years", "old."], wrong: 1, fix: "is", explain: "Idade usa be: She is twenty years old." },
      { kind: "spot", words: ["Do", "you", "are", "hungry?"], wrong: 0, fix: "(remover)", explain: "Sem do: Are you hungry?" },
      { kind: "order", words: ["Where", "were", "you", "yesterday?"], explain: "Pergunta com wh-word + were + sujeito." },
      { kind: "gap", prompt: "I ___ not sure about that.", answers: ["am", "'m"], explain: "I → am." },
    ],
  },
  {
    slug: "present-simple",
    title: "Present Simple",
    level: "Básico",
    short: "Rotinas, fatos e verdades. O tempo mais usado do inglês.",
    targets: ["does", "do", "doesn't", "don't"],
    lessons: [
      {
        title: "Quando usar",
        rule: "Para hábitos, rotinas, fatos e coisas que são sempre verdade.",
        signals: ["always", "usually", "often", "sometimes", "never", "every day", "on Mondays"],
        examples: [
          { en: "I work from home on Fridays.", pt: "Trabalho de casa às sextas." },
          { en: "Water boils at 100°C.", pt: "A água ferve a 100°C." },
        ],
        check: { kind: "choice", prompt: "Qual frase é um hábito?", options: ["I usually drink coffee in the morning.", "I'm drinking coffee now."], answer: "I usually drink coffee in the morning.", explain: "Usually indica rotina → present simple." },
      },
      {
        title: "O -s da 3ª pessoa",
        rule: "Com he, she e it, o verbo ganha -s. É o erro mais comum de quem fala português!",
        formula: ["he/she/it", "+", "verbo", "[+ s / es]"],
        table: [
          ["Terminação", "Regra", "Exemplo"],
          ["maioria", "+ s", "work → works"],
          ["-s, -sh, -ch, -x, -o", "+ es", "watch → watches, go → goes"],
          ["consoante + y", "y → ies", "study → studies"],
          ["have", "irregular", "has"],
        ],
        mistakes: [{ wrong: "She work at a bank.", right: "She works at a bank.", why: "3ª pessoa leva -s." }],
        check: { kind: "choice", prompt: "He ___ English every night.", options: ["study", "studys", "studies"], answer: "studies", explain: "Consoante + y → ies." },
      },
      {
        title: "Negativa e pergunta: do / does",
        rule: "Use do (I/you/we/they) ou does (he/she/it). Quando does aparece, o -s sai do verbo, porque ele já está no does.",
        formula: ["sujeito", "[don't / doesn't]", "verbo base"],
        table: [
          ["", "Negativa", "Pergunta"],
          ["I / you / we / they", "I don't like it.", "Do you like it?"],
          ["he / she / it", "She doesn't like it.", "Does she like it?"],
        ],
        mistakes: [
          { wrong: "She doesn't works.", right: "She doesn't work.", why: "Depois de does o verbo volta à forma base." },
          { wrong: "Does he likes pizza?", right: "Does he like pizza?", why: "O -s já está no does." },
        ],
        check: { kind: "choice", prompt: "___ your brother live here?", options: ["Do", "Does", "Is"], answer: "Does", explain: "He (your brother) → does." },
      },
    ],
    core: [
      { kind: "gap", prompt: "She ___ (watch) TV every night.", answers: ["watches"], explain: "-ch → watches." },
      { kind: "gap", prompt: "My dad ___ (have) two cars.", answers: ["has"], explain: "have → has na 3ª pessoa." },
      { kind: "choice", prompt: "They ___ like spicy food.", options: ["doesn't", "don't", "aren't"], answer: "don't", explain: "They → don't." },
      { kind: "spot", words: ["He", "don't", "speak", "Spanish."], wrong: 1, fix: "doesn't", explain: "He → doesn't." },
      { kind: "spot", words: ["Does", "she", "works", "here?"], wrong: 2, fix: "work", explain: "Depois de does, verbo base." },
      { kind: "order", words: ["How", "often", "do", "you", "go", "to", "the", "gym?"], explain: "Wh-word + do + sujeito + verbo." },
      { kind: "gap", prompt: "The store ___ (open) at 9 a.m.", answers: ["opens"], explain: "It (the store) → opens." },
      { kind: "choice", prompt: "Which is correct?", options: ["I always am late.", "I am always late.", "Always I am late."], answer: "I am always late.", explain: "Advérbio de frequência vem depois do be e antes dos outros verbos." },
    ],
  },
  {
    slug: "present-continuous",
    title: "Present Continuous",
    level: "Básico",
    short: "O que está acontecendo agora, e planos já combinados.",
    targets: ["am", "is", "are"],
    lessons: [
      {
        title: "Estrutura",
        rule: "Verb to be no presente + verbo com -ing.",
        formula: ["sujeito", "[am/is/are]", "verbo", "[+ ing]"],
        signals: ["now", "right now", "at the moment", "today", "Look!", "Listen!"],
        examples: [
          { en: "I'm studying English right now.", pt: "Estou estudando inglês agora." },
          { en: "Look! It's raining.", pt: "Olha! Está chovendo." },
        ],
        check: { kind: "choice", prompt: "Listen! The baby ___.", options: ["cries", "is crying", "cry"], answer: "is crying", explain: "Listen! indica agora → is crying." },
      },
      {
        title: "Como escrever o -ing",
        rule: "Na maioria dos verbos é só acrescentar -ing, mas há três ajustes.",
        table: [
          ["Regra", "Exemplo"],
          ["termina em -e: tira o e", "make → making"],
          ["termina em -ie: vira y", "lie → lying"],
          ["consoante-vogal-consoante curta: dobra", "run → running, stop → stopping"],
        ],
        check: { kind: "choice", prompt: "write + ing =", options: ["writeing", "writing", "writting"], answer: "writing", explain: "Termina em -e: tira o e." },
      },
      {
        title: "Simple × Continuous",
        rule: "Simple é rotina. Continuous é agora ou temporário. Verbos de estado (like, love, know, want, need, understand) quase nunca vão para o -ing.",
        examples: [
          { en: "I work in an office, but today I'm working from home.", pt: "Trabalho num escritório, mas hoje estou trabalhando de casa." },
          { en: "We're meeting the client tomorrow.", pt: "Vamos encontrar o cliente amanhã (já combinado)." },
        ],
        mistakes: [
          { wrong: "I'm knowing the answer.", right: "I know the answer.", why: "Know é verbo de estado." },
          { wrong: "I am understand.", right: "I understand.", why: "Não se mistura be com verbo base." },
        ],
        check: { kind: "choice", prompt: "I ___ what you mean.", options: ["understand", "am understanding"], answer: "understand", explain: "Understand é verbo de estado." },
      },
    ],
    core: [
      { kind: "gap", prompt: "She ___ (cook) dinner right now.", answers: ["is cooking", "'s cooking"], explain: "is + cooking." },
      { kind: "gap", prompt: "We ___ (not / work) today.", answers: ["are not working", "aren't working", "'re not working"], explain: "Negativa: are not + -ing." },
      { kind: "choice", prompt: "Be quiet! I ___.", options: ["study", "am studying", "studying"], answer: "am studying", explain: "Ação acontecendo agora." },
      { kind: "spot", words: ["They", "are", "play", "soccer", "now."], wrong: 2, fix: "playing", explain: "Be + verbo com -ing." },
      { kind: "spot", words: ["I", "am", "wanting", "a", "coffee."], wrong: 2, fix: "want", explain: "Want é verbo de estado: I want." },
      { kind: "order", words: ["What", "are", "you", "doing", "right", "now?"], explain: "Wh-word + are + sujeito + -ing." },
      { kind: "choice", prompt: "run + ing =", options: ["runing", "running", "runnning"], answer: "running", explain: "CVC curto: dobra a consoante." },
    ],
  },
  {
    slug: "artigos",
    title: "Artigos: a, an, the",
    level: "Básico",
    short: "Quando usar a, an, the, ou nenhum artigo.",
    targets: ["a", "an", "the"],
    lessons: [
      {
        title: "A × An",
        rule: "A decisão é pelo SOM da próxima palavra, não pela letra. Som de vogal → an. Som de consoante → a.",
        table: [
          ["a", "an"],
          ["a car, a book", "an apple, an idea"],
          ["a university (som de 'iu')", "an hour (h mudo)"],
          ["a one-day trip (som de 'uan')", "an MBA (som de 'em')"],
        ],
        check: { kind: "choice", prompt: "I waited for ___ hour.", options: ["a", "an"], answer: "an", explain: "Hour começa com som de vogal (h mudo)." },
      },
      {
        title: "A/An × The",
        rule: "A/an apresenta algo pela primeira vez ou fala de qualquer um. The fala de algo específico, que os dois já sabem qual é.",
        examples: [
          { en: "I bought a laptop. The laptop is very fast.", pt: "Comprei um notebook. O notebook é muito rápido." },
          { en: "Can you close the door?", pt: "Pode fechar a porta? (aquela porta)" },
        ],
        check: { kind: "choice", prompt: "She has a dog and a cat. ___ dog is black.", options: ["A", "The"], answer: "The", explain: "Já foi mencionado: the." },
      },
      {
        title: "Sem artigo",
        rule: "Diferente do português, não se usa artigo para falar de coisas em geral (plural ou incontável), nem com a maioria dos nomes de lugares, refeições, esportes e idiomas.",
        mistakes: [
          { wrong: "The people are strange.", right: "People are strange.", why: "Pessoas em geral: sem artigo." },
          { wrong: "I love the coffee.", right: "I love coffee.", why: "Café em geral." },
          { wrong: "She speaks the English.", right: "She speaks English.", why: "Idiomas não levam artigo." },
          { wrong: "I'm a engineer.", right: "I'm an engineer.", why: "Profissão leva a/an, e engineer começa com som de vogal." },
        ],
        check: { kind: "choice", prompt: "Qual está correta?", options: ["I like the music.", "I like music.", "I like a music."], answer: "I like music.", explain: "Música em geral: sem artigo." },
      },
    ],
    core: [
      { kind: "choice", prompt: "She is ___ honest person.", options: ["a", "an", "the"], answer: "an", explain: "Honest: h mudo → an." },
      { kind: "choice", prompt: "He studies at ___ university in São Paulo.", options: ["a", "an"], answer: "a", explain: "University começa com som de 'iu' (consoante)." },
      { kind: "choice", prompt: "___ dogs are loyal animals.", options: ["The", "—", "A"], answer: "—", explain: "Cães em geral: sem artigo." },
      { kind: "spot", words: ["My", "sister", "is", "a", "architect."], wrong: 3, fix: "an", explain: "Architect começa com som de vogal." },
      { kind: "spot", words: ["I", "don't", "like", "the", "coffee", "in", "general."], wrong: 3, fix: "(remover)", explain: "Em geral: sem artigo." },
      { kind: "gap", prompt: "Can you pass me ___ salt, please?", answers: ["the"], explain: "Específico, o sal da mesa: the." },
      { kind: "order", words: ["I", "need", "an", "umbrella", "today"], explain: "Umbrella: som de vogal → an." },
    ],
  },
  {
    slug: "preposicoes",
    title: "Preposições",
    level: "Básico",
    short: "In, on, at e as combinações que mais confundem quem fala português.",
    targets: ["in", "on", "at", "for", "with", "about", "from", "during", "since"],
    lessons: [
      {
        title: "Tempo: o funil IN → ON → AT",
        rule: "IN para períodos grandes, ON para dias, AT para momentos exatos.",
        table: [
          ["Preposição", "Uso", "Exemplos"],
          ["in", "meses, anos, estações, partes do dia", "in July, in 2025, in the morning"],
          ["on", "dias e datas", "on Monday, on May 5th, on my birthday"],
          ["at", "horários e momentos", "at 10 a.m., at night, at lunch"],
        ],
        check: { kind: "choice", prompt: "The class starts ___ 7 p.m.", options: ["in", "on", "at"], answer: "at", explain: "Horário exato: at." },
      },
      {
        title: "Lugar: dentro, sobre, ponto",
        rule: "IN = dentro de um espaço. ON = sobre uma superfície. AT = um ponto ou local específico.",
        examples: [
          { en: "The keys are in the drawer.", pt: "As chaves estão na gaveta." },
          { en: "The book is on the table.", pt: "O livro está na mesa." },
          { en: "I'll wait for you at the station.", pt: "Te espero na estação." },
        ],
        check: { kind: "choice", prompt: "There's a picture ___ the wall.", options: ["in", "on", "at"], answer: "on", explain: "Superfície: on." },
      },
      {
        title: "Combinações fixas",
        rule: "Algumas preposições vêm grudadas em verbos e adjetivos. Não traduza do português: decore em bloco.",
        mistakes: [
          { wrong: "It depends of you.", right: "It depends on you.", why: "depend on" },
          { wrong: "She's married with John.", right: "She's married to John.", why: "married to" },
          { wrong: "I'm good in math.", right: "I'm good at math.", why: "good at" },
          { wrong: "We arrived to the airport.", right: "We arrived at the airport.", why: "arrive at (lugar) / in (cidade)" },
          { wrong: "I'm thinking in you.", right: "I'm thinking about you.", why: "think about / of" },
        ],
        check: { kind: "choice", prompt: "I'm interested ___ data science.", options: ["on", "in", "about"], answer: "in", explain: "interested in." },
      },
    ],
    core: [
      { kind: "choice", prompt: "My birthday is ___ June.", options: ["in", "on", "at"], answer: "in", explain: "Mês: in." },
      { kind: "choice", prompt: "I'll see you ___ Monday.", options: ["in", "on", "at"], answer: "on", explain: "Dia da semana: on." },
      { kind: "gap", prompt: "It depends ___ the weather.", answers: ["on"], explain: "depend on." },
      { kind: "gap", prompt: "She is really good ___ math.", answers: ["at"], explain: "good at." },
      { kind: "spot", words: ["We", "arrived", "to", "the", "hotel", "late."], wrong: 2, fix: "at", explain: "arrive at." },
      { kind: "spot", words: ["See", "you", "in", "Friday!"], wrong: 2, fix: "on", explain: "Dia da semana: on." },
      { kind: "order", words: ["I", "usually", "study", "at", "night"], explain: "at night." },
    ],
  },
  {
    slug: "past-simple",
    title: "Past Simple",
    level: "Básico",
    short: "Ações terminadas no passado, com tempo definido.",
    targets: ["did", "didn't", "was", "were"],
    lessons: [
      {
        title: "Regulares e irregulares",
        rule: "Regulares ganham -ed. Irregulares têm forma própria e precisam ser decorados. A mesma forma serve para todas as pessoas.",
        formula: ["sujeito", "verbo", "[+ ed]", "/ forma irregular"],
        signals: ["yesterday", "last week", "in 2020", "two days ago", "when I was a kid"],
        table: [
          ["Regular", "Irregular"],
          ["work → worked", "go → went"],
          ["study → studied", "have → had"],
          ["stop → stopped", "buy → bought"],
        ],
        check: { kind: "choice", prompt: "Yesterday I ___ a new book.", options: ["buyed", "bought", "buy"], answer: "bought", explain: "Buy é irregular: bought." },
      },
      {
        title: "Negativa e pergunta: did",
        rule: "Use didn't / did para todas as pessoas. Com did, o verbo volta para a forma base.",
        formula: ["sujeito", "[didn't]", "verbo base"],
        mistakes: [
          { wrong: "I didn't went.", right: "I didn't go.", why: "O passado já está no did." },
          { wrong: "Did you saw it?", right: "Did you see it?", why: "Depois de did: forma base." },
        ],
        check: { kind: "choice", prompt: "Did she ___ the email?", options: ["send", "sent", "sends"], answer: "send", explain: "Did + verbo base." },
      },
    ],
    core: [
      { kind: "gap", prompt: "Yesterday I ___ (go) to the gym.", answers: ["went"], explain: "go → went." },
      { kind: "gap", prompt: "We ___ (study) for three hours.", answers: ["studied"], explain: "Consoante + y → ied." },
      { kind: "gap", prompt: "She ___ (not / come) to the party.", answers: ["didn't come", "did not come"], explain: "didn't + base." },
      { kind: "spot", words: ["Did", "you", "watched", "the", "game?"], wrong: 2, fix: "watch", explain: "Did + base." },
      { kind: "spot", words: ["I", "goed", "to", "the", "beach."], wrong: 1, fix: "went", explain: "Go é irregular." },
      { kind: "order", words: ["What", "did", "you", "do", "last", "weekend?"], explain: "Wh-word + did + sujeito + base." },
      { kind: "choice", prompt: "He ___ his phone two days ago.", options: ["lost", "losed", "has lost"], answer: "lost", explain: "Ago indica passado definido: lost." },
    ],
  },

  /* ─────────────────────────── INTERMEDIÁRIO ─────────────────────────── */
  {
    slug: "futuro",
    title: "Futuro: will × going to",
    level: "Intermediário",
    short: "Decisões na hora, promessas, planos e previsões.",
    targets: ["will", "won't", "going"],
    lessons: [
      {
        title: "Will",
        rule: "Decisão tomada na hora, promessa, oferta e previsão baseada em opinião.",
        formula: ["sujeito", "[will]", "verbo base"],
        signals: ["I think", "probably", "I promise", "maybe"],
        examples: [
          { en: "I'll call you later.", pt: "Te ligo mais tarde (decidi agora)." },
          { en: "I think it will rain.", pt: "Acho que vai chover (opinião)." },
        ],
        check: { kind: "choice", prompt: "The phone is ringing. — I ___ answer it!", options: ["will", "am going to"], answer: "will", explain: "Decisão na hora: will." },
      },
      {
        title: "Going to",
        rule: "Plano já decidido antes de falar, ou previsão com evidência visível.",
        formula: ["sujeito", "[am/is/are going to]", "verbo base"],
        examples: [
          { en: "I'm going to start a course in March.", pt: "Vou começar um curso em março (plano)." },
          { en: "Look at those clouds. It's going to rain.", pt: "Olha essas nuvens. Vai chover (evidência)." },
        ],
        mistakes: [
          { wrong: "I will to travel.", right: "I will travel.", why: "Will + verbo sem to." },
          { wrong: "I going to study.", right: "I'm going to study.", why: "Falta o verb to be." },
        ],
        check: { kind: "choice", prompt: "We've already bought the tickets. We ___ visit Rio.", options: ["will", "are going to"], answer: "are going to", explain: "Plano decidido antes: going to." },
      },
    ],
    core: [
      { kind: "choice", prompt: "Look at those clouds! It ___ rain.", options: ["will", "is going to"], answer: "is going to", explain: "Evidência visível." },
      { kind: "choice", prompt: "I promise I ___ tell anyone.", options: ["won't", "am not going to"], answer: "won't", explain: "Promessa: will / won't." },
      { kind: "gap", prompt: "She ___ (going to / move) to Curitiba next year.", answers: ["is going to move", "'s going to move"], explain: "is going to + base." },
      { kind: "spot", words: ["I", "will", "to", "help", "you."], wrong: 2, fix: "(remover)", explain: "Will + base, sem to." },
      { kind: "spot", words: ["They", "going", "to", "travel", "in", "July."], wrong: 1, fix: "are going", explain: "Falta o are." },
      { kind: "order", words: ["I", "think", "she", "will", "like", "it"], explain: "Opinião + will." },
    ],
  },
  {
    slug: "present-perfect",
    title: "Present Perfect",
    level: "Intermediário",
    short: "A ponte entre passado e presente: experiências, since e for.",
    targets: ["have", "has", "since", "for", "already", "yet", "ever", "never"],
    lessons: [
      {
        title: "Estrutura",
        rule: "Have / has + particípio passado (3ª coluna dos irregulares; -ed nos regulares).",
        formula: ["sujeito", "[have/has]", "particípio"],
        table: [
          ["Base", "Passado", "Particípio"],
          ["work", "worked", "worked"],
          ["go", "went", "gone"],
          ["see", "saw", "seen"],
          ["write", "wrote", "written"],
        ],
        check: { kind: "choice", prompt: "She has ___ that movie twice.", options: ["saw", "seen", "see"], answer: "seen", explain: "Particípio de see: seen." },
      },
      {
        title: "Experiências (sem dizer quando)",
        rule: "Use para experiências de vida quando o momento não importa. Se disser quando, vira past simple.",
        signals: ["ever", "never", "before", "already", "yet", "just"],
        examples: [
          { en: "Have you ever been to London?", pt: "Você já foi a Londres?" },
          { en: "I've already finished the report.", pt: "Já terminei o relatório." },
        ],
        mistakes: [{ wrong: "I have visited Rio last year.", right: "I visited Rio last year.", why: "Com tempo definido (last year), use past simple." }],
        check: { kind: "choice", prompt: "Qual está correta?", options: ["I have met her in 2019.", "I met her in 2019."], answer: "I met her in 2019.", explain: "In 2019 é tempo definido." },
      },
      {
        title: "Since × For",
        rule: "Para algo que começou no passado e continua até agora. Since = desde (ponto de início). For = por/há (duração).",
        table: [
          ["since", "for"],
          ["since 2020", "for five years"],
          ["since Monday", "for two weeks"],
          ["since I was a kid", "for a long time"],
        ],
        mistakes: [{ wrong: "I live here since 2019.", right: "I have lived here since 2019.", why: "Continua até hoje: present perfect." }],
        check: { kind: "choice", prompt: "I've worked here ___ three years.", options: ["since", "for"], answer: "for", explain: "Duração: for." },
      },
    ],
    core: [
      { kind: "choice", prompt: "I ___ here since 2020.", options: ["live", "lived", "have lived"], answer: "have lived", explain: "Since + até agora: present perfect." },
      { kind: "gap", prompt: "Have you ever ___ (eat) sushi?", answers: ["eaten"], explain: "eat → eaten." },
      { kind: "gap", prompt: "She has worked here ___ 2018.", answers: ["since"], explain: "Ponto de início: since." },
      { kind: "spot", words: ["I", "have", "went", "to", "Paris", "twice."], wrong: 2, fix: "been", explain: "Particípio: have been / have gone." },
      { kind: "spot", words: ["We", "have", "met", "yesterday."], wrong: 1, fix: "(remover: We met)", explain: "Yesterday pede past simple." },
      { kind: "order", words: ["Have", "you", "finished", "the", "project", "yet?"], explain: "Have + sujeito + particípio + yet." },
      { kind: "choice", prompt: "He hasn't called me ___.", options: ["already", "yet", "ever"], answer: "yet", explain: "Yet em negativas e perguntas." },
    ],
  },
  {
    slug: "modals",
    title: "Modal Verbs",
    level: "Intermediário",
    short: "Can, could, should, must, might, would: habilidade, conselho, obrigação.",
    targets: ["can", "could", "should", "must", "might", "may", "would"],
    lessons: [
      {
        title: "Três regras de ouro",
        rule: "Modais não mudam com o sujeito, não usam to depois e fazem pergunta e negativa sozinhos.",
        formula: ["sujeito", "[modal]", "verbo base"],
        mistakes: [
          { wrong: "She cans drive.", right: "She can drive.", why: "Modal não ganha -s." },
          { wrong: "I can to help.", right: "I can help.", why: "Sem to." },
          { wrong: "Do you can swim?", right: "Can you swim?", why: "O modal faz a pergunta sozinho." },
        ],
        check: { kind: "choice", prompt: "Qual está correta?", options: ["He should to rest.", "He shoulds rest.", "He should rest."], answer: "He should rest.", explain: "Modal + verbo base." },
      },
      {
        title: "O sentido de cada um",
        rule: "Escolha pelo que você quer comunicar.",
        table: [
          ["Modal", "Sentido", "Exemplo"],
          ["can", "habilidade, permissão", "I can speak Spanish."],
          ["could", "pedido educado, habilidade no passado", "Could you help me?"],
          ["should", "conselho", "You should rest."],
          ["must", "obrigação forte, dedução", "You must wear a helmet."],
          ["might / may", "possibilidade", "It might rain later."],
          ["would", "pedido educado, hipótese", "I would like a coffee."],
        ],
        check: { kind: "choice", prompt: "You look tired. You ___ go to bed early.", options: ["should", "can", "might"], answer: "should", explain: "Conselho: should." },
      },
      {
        title: "Must not × Don't have to",
        rule: "Mustn't = é proibido. Don't have to = não é necessário (mas pode).",
        examples: [
          { en: "You mustn't smoke here.", pt: "É proibido fumar aqui." },
          { en: "You don't have to come.", pt: "Você não precisa vir." },
        ],
        check: { kind: "choice", prompt: "It's Sunday. I ___ wake up early.", options: ["mustn't", "don't have to"], answer: "don't have to", explain: "Não é necessário." },
      },
    ],
    core: [
      { kind: "choice", prompt: "___ you open the window, please?", options: ["Could", "Must", "Should"], answer: "Could", explain: "Pedido educado." },
      { kind: "gap", prompt: "Take an umbrella. It ___ rain later.", answers: ["might", "may", "could"], explain: "Possibilidade." },
      { kind: "spot", words: ["She", "can", "speaks", "three", "languages."], wrong: 2, fix: "speak", explain: "Modal + base." },
      { kind: "spot", words: ["You", "should", "to", "see", "a", "doctor."], wrong: 2, fix: "(remover)", explain: "Should + base, sem to." },
      { kind: "choice", prompt: "Passengers ___ use phones during takeoff.", options: ["mustn't", "don't have to"], answer: "mustn't", explain: "Proibição." },
      { kind: "order", words: ["Would", "you", "like", "some", "coffee?"], explain: "Oferta educada: would you like." },
    ],
  },
  {
    slug: "comparativos",
    title: "Comparativos e Superlativos",
    level: "Intermediário",
    short: "Bigger, more reliable, the best: como comparar.",
    targets: ["more", "most", "than", "better", "best", "worse", "worst", "as", "less"],
    lessons: [
      {
        title: "Curto × longo",
        rule: "Adjetivo curto (1 sílaba, ou 2 terminando em -y): -er / -est. Adjetivo longo: more / most.",
        formula: ["adjetivo", "[+ er]", "than", "/", "[more]", "adjetivo", "than"],
        table: [
          ["Adjetivo", "Comparativo", "Superlativo"],
          ["cheap", "cheaper than", "the cheapest"],
          ["big", "bigger than", "the biggest"],
          ["easy", "easier than", "the easiest"],
          ["reliable", "more reliable than", "the most reliable"],
        ],
        check: { kind: "choice", prompt: "This exam was ___ than the last one.", options: ["more easy", "easier", "easyer"], answer: "easier", explain: "-y → ier." },
      },
      {
        title: "Irregulares e igualdade",
        rule: "Good, bad e far são irregulares. Para igualdade use as … as.",
        table: [
          ["Adjetivo", "Comparativo", "Superlativo"],
          ["good", "better", "the best"],
          ["bad", "worse", "the worst"],
          ["far", "farther / further", "the farthest"],
        ],
        mistakes: [
          { wrong: "It's more better.", right: "It's better.", why: "Better já é comparativo." },
          { wrong: "She's taller that me.", right: "She's taller than me.", why: "Comparação usa than." },
        ],
        check: { kind: "choice", prompt: "My car is not as fast ___ yours.", options: ["than", "as", "that"], answer: "as", explain: "as … as." },
      },
    ],
    core: [
      { kind: "gap", prompt: "This phone is ___ (cheap) than that one.", answers: ["cheaper"], explain: "Curto: -er." },
      { kind: "gap", prompt: "It was the ___ (good) day of my life.", answers: ["best"], explain: "good → the best." },
      { kind: "choice", prompt: "She is the ___ person I know.", options: ["most reliable", "more reliable", "reliablest"], answer: "most reliable", explain: "Longo: the most." },
      { kind: "spot", words: ["Python", "is", "more", "easier", "than", "Java."], wrong: 2, fix: "(remover)", explain: "Easier já é comparativo." },
      { kind: "spot", words: ["He", "is", "older", "that", "me."], wrong: 3, fix: "than", explain: "Comparativo usa than." },
      { kind: "order", words: ["This", "is", "the", "biggest", "city", "in", "Brazil"], explain: "the + superlativo." },
    ],
  },
  {
    slug: "contaveis",
    title: "Contáveis e incontáveis",
    level: "Intermediário",
    short: "Much, many, some, any, a lot of, few, little.",
    targets: ["much", "many", "some", "any", "few", "little"],
    lessons: [
      {
        title: "O que é incontável",
        rule: "Contável dá pra contar (one apple, two apples). Incontável não tem plural e usa verbo no singular. Atenção: vários incontáveis em inglês são contáveis em português.",
        table: [
          ["Incontáveis comuns", "Como contar"],
          ["information, advice, news", "a piece of advice"],
          ["money, time, work", "two hours of work"],
          ["water, coffee, bread", "a cup of coffee, a slice of bread"],
          ["furniture, equipment, homework", "a piece of furniture"],
        ],
        mistakes: [
          { wrong: "She gave me some advices.", right: "She gave me some advice.", why: "Advice não tem plural." },
          { wrong: "The news are good.", right: "The news is good.", why: "News é incontável (singular)." },
        ],
        check: { kind: "choice", prompt: "I need some ___.", options: ["informations", "information"], answer: "information", explain: "Incontável, sem s." },
      },
      {
        title: "Much × Many × A lot of",
        rule: "Many com contáveis. Much com incontáveis (mais em perguntas e negativas). A lot of serve para os dois.",
        table: [
          ["", "Contável", "Incontável"],
          ["muito", "many / a lot of", "much / a lot of"],
          ["pouco", "few", "little"],
          ["quanto?", "How many?", "How much?"],
        ],
        check: { kind: "choice", prompt: "How ___ money do you have?", options: ["many", "much"], answer: "much", explain: "Money é incontável." },
      },
      {
        title: "Some × Any",
        rule: "Some em afirmativas e em ofertas/pedidos. Any em negativas e perguntas.",
        examples: [
          { en: "I have some ideas.", pt: "Tenho algumas ideias." },
          { en: "We don't have any milk.", pt: "Não temos leite." },
          { en: "Would you like some tea?", pt: "Quer um chá? (oferta usa some)" },
        ],
        check: { kind: "choice", prompt: "Are there ___ questions?", options: ["some", "any"], answer: "any", explain: "Pergunta: any." },
      },
    ],
    core: [
      { kind: "choice", prompt: "There aren't ___ people here.", options: ["much", "many"], answer: "many", explain: "People é contável." },
      { kind: "choice", prompt: "I don't have ___ time.", options: ["much", "many"], answer: "much", explain: "Time é incontável." },
      { kind: "gap", prompt: "Could I have ___ water, please?", answers: ["some"], explain: "Pedido: some." },
      { kind: "spot", words: ["I", "need", "some", "advices."], wrong: 3, fix: "advice", explain: "Advice é incontável." },
      { kind: "spot", words: ["How", "many", "money", "is", "it?"], wrong: 1, fix: "much", explain: "Money: how much." },
      { kind: "order", words: ["We", "don't", "have", "any", "bread"], explain: "Negativa: any." },
    ],
  },
  {
    slug: "phrasal-verbs",
    title: "Phrasal Verbs",
    level: "Intermediário",
    short: "Verbo + partícula com sentido novo: o inglês do dia a dia.",
    lessons: [
      {
        title: "O que são",
        rule: "Verbo + partícula (up, out, off, on, down…) que juntos ganham outro sentido. Give é dar; give up é desistir.",
        table: [
          ["Phrasal", "Sentido"],
          ["give up", "desistir"],
          ["find out", "descobrir (uma informação)"],
          ["turn on / off", "ligar / desligar"],
          ["look for", "procurar"],
          ["run out of", "ficar sem"],
        ],
        check: { kind: "choice", prompt: "Don't ___! You're almost there.", options: ["give up", "give in", "give out"], answer: "give up", explain: "give up = desistir." },
      },
      {
        title: "Separáveis × inseparáveis",
        rule: "Nos separáveis, o objeto pode ficar no meio. Se o objeto for pronome (it, them, her…), ele OBRIGATORIAMENTE fica no meio. Os inseparáveis não se separam nunca.",
        formula: ["verbo", "[it / them]", "partícula"],
        table: [
          ["Tipo", "Com substantivo", "Com pronome"],
          ["Separável", "turn off the TV / turn the TV off", "turn it off"],
          ["Inseparável", "look after the kids", "look after them"],
        ],
        mistakes: [{ wrong: "Turn off it.", right: "Turn it off.", why: "Pronome vai no meio." }],
        check: { kind: "choice", prompt: "Qual está correta?", options: ["Pick up them.", "Pick them up."], answer: "Pick them up.", explain: "Pronome no meio." },
      },
      {
        title: "A pista da partícula",
        rule: "Não é regra fixa, mas ajuda a deduzir o sentido.",
        table: [
          ["Partícula", "Ideia", "Exemplo"],
          ["up", "completar, aumentar", "eat up, speed up"],
          ["out", "sair, descobrir, até o fim", "find out, sell out"],
          ["off", "desligar, partir", "turn off, take off"],
          ["on", "continuar, ligar", "go on, turn on"],
          ["down", "diminuir, registrar", "slow down, write down"],
        ],
        check: { kind: "choice", prompt: "Please slow ___, you're driving too fast.", options: ["up", "down", "off"], answer: "down", explain: "Down = diminuir." },
      },
    ],
    core: [
      { kind: "choice", prompt: "Can you turn ___ the TV? I'm trying to sleep.", options: ["on", "off", "up"], answer: "off", explain: "turn off = desligar." },
      { kind: "gap", prompt: "We need to find ___ what happened.", answers: ["out"], explain: "find out = descobrir." },
      { kind: "spot", words: ["Please", "turn", "off", "it."], wrong: 2, fix: "it off", explain: "Turn it off." },
      { kind: "choice", prompt: "We ran ___ of milk.", options: ["out", "off", "away"], answer: "out", explain: "run out of = ficar sem." },
      { kind: "order", words: ["Please", "write", "it", "down"], explain: "Pronome entre verbo e partícula." },
      { kind: "choice", prompt: "I'm looking ___ my keys.", options: ["for", "after", "up"], answer: "for", explain: "look for = procurar." },
    ],
  },

  /* ───────────────────────────── AVANÇADO ───────────────────────────── */
  {
    slug: "conditionals",
    title: "Conditionals",
    level: "Avançado",
    short: "Frases com IF: realidade, possibilidade, hipótese e arrependimento.",
    targets: ["will", "would", "if", "unless"],
    lessons: [
      {
        title: "Zero e First: o real",
        rule: "Zero: fatos e regras (presente + presente). First: situação real e provável no futuro (presente + will). Nunca use will na parte do if.",
        formula: ["If", "[presente]", ",", "[will]", "+ verbo"],
        examples: [
          { en: "If you heat ice, it melts.", pt: "Se você aquece gelo, ele derrete." },
          { en: "If it rains, I will stay home.", pt: "Se chover, vou ficar em casa." },
        ],
        mistakes: [{ wrong: "If it will rain, I'll stay home.", right: "If it rains, I'll stay home.", why: "Na parte do if, presente." }],
        check: { kind: "choice", prompt: "If you ___ hard, you will pass.", options: ["study", "will study", "studied"], answer: "study", explain: "First: if + presente." },
      },
      {
        title: "Second: o imaginário",
        rule: "Hipótese irreal ou pouco provável no presente/futuro. If + passado, would + verbo. 'If I were you' é a forma clássica de dar conselho.",
        formula: ["If", "[passado]", ",", "[would]", "+ verbo"],
        examples: [
          { en: "If I had more time, I would learn Japanese.", pt: "Se eu tivesse mais tempo, aprenderia japonês." },
          { en: "If I were you, I would accept the offer.", pt: "Se eu fosse você, aceitaria a proposta." },
        ],
        check: { kind: "choice", prompt: "If I ___ rich, I would travel the world.", options: ["am", "were", "will be"], answer: "were", explain: "Second: if + passado (were)." },
      },
      {
        title: "Third: o arrependimento",
        rule: "Passado que não aconteceu. If + had + particípio, would have + particípio.",
        formula: ["If", "[had + particípio]", ",", "[would have]", "+ particípio"],
        examples: [{ en: "If I had studied, I would have passed.", pt: "Se eu tivesse estudado, teria passado." }],
        check: { kind: "choice", prompt: "If she had left earlier, she ___ the bus.", options: ["would catch", "would have caught", "will catch"], answer: "would have caught", explain: "Third: would have + particípio." },
      },
    ],
    core: [
      { kind: "choice", prompt: "If it rains tomorrow, we ___ stay home.", options: ["will", "would", "would have"], answer: "will", explain: "First conditional." },
      { kind: "gap", prompt: "If you heat water to 100°C, it ___ (boil).", answers: ["boils"], explain: "Zero conditional." },
      { kind: "gap", prompt: "If I had known, I would have ___ (help) you.", answers: ["helped"], explain: "Third: would have + particípio." },
      { kind: "spot", words: ["If", "I", "will", "see", "him,", "I'll", "tell", "him."], wrong: 2, fix: "(remover: If I see)", explain: "Sem will na parte do if." },
      { kind: "spot", words: ["If", "I", "was", "you,", "I", "would", "call", "her."], wrong: 2, fix: "were", explain: "Conselho: If I were you." },
      { kind: "order", words: ["If", "I", "were", "you,", "I", "would", "apply"], explain: "Second conditional." },
      { kind: "choice", prompt: "We'll miss the bus ___ we hurry.", options: ["if", "unless"], answer: "unless", explain: "Unless = if not." },
    ],
  },
  {
    slug: "passive-voice",
    title: "Voz passiva",
    level: "Avançado",
    short: "Quando a ação importa mais do que quem fez.",
    targets: ["was", "were", "is", "are", "been", "by"],
    lessons: [
      {
        title: "Estrutura",
        rule: "Verb to be no tempo desejado + particípio. Quem fez a ação aparece com by, se importar.",
        formula: ["objeto", "[be]", "[particípio]", "(by ...)"],
        table: [
          ["Tempo", "Ativa", "Passiva"],
          ["presente", "They clean the office.", "The office is cleaned."],
          ["passado", "Someone stole my bike.", "My bike was stolen."],
          ["perfect", "They have fixed the bug.", "The bug has been fixed."],
          ["futuro", "They will announce it.", "It will be announced."],
        ],
        check: { kind: "choice", prompt: "English ___ all over the world.", options: ["speaks", "is spoken", "is speaking"], answer: "is spoken", explain: "Passiva: is + particípio." },
      },
      {
        title: "Quando usar",
        rule: "Quando quem fez não importa, é óbvio ou é desconhecido. Muito comum em textos técnicos, notícias e relatórios.",
        examples: [
          { en: "The report was sent yesterday.", pt: "O relatório foi enviado ontem." },
          { en: "This house was built in 1950.", pt: "Esta casa foi construída em 1950." },
        ],
        mistakes: [{ wrong: "The car was stole.", right: "The car was stolen.", why: "Passiva usa o particípio, não o passado." }],
        check: { kind: "choice", prompt: "The meeting ___ to Friday.", options: ["was moved", "moved", "was move"], answer: "was moved", explain: "was + particípio." },
      },
    ],
    core: [
      { kind: "gap", prompt: "The windows ___ (clean) every week.", answers: ["are cleaned"], explain: "Presente plural: are + particípio." },
      { kind: "gap", prompt: "The bug has been ___ (fix).", answers: ["fixed"], explain: "has been + particípio." },
      { kind: "choice", prompt: "Harry Potter ___ by J.K. Rowling.", options: ["wrote", "was written", "is writing"], answer: "was written", explain: "Passado passivo." },
      { kind: "spot", words: ["The", "email", "was", "send", "yesterday."], wrong: 3, fix: "sent", explain: "Particípio de send: sent." },
      { kind: "order", words: ["The", "results", "will", "be", "announced", "tomorrow"], explain: "will be + particípio." },
    ],
  },
  {
    slug: "gerund-infinitive",
    title: "Gerúndio × Infinitivo",
    level: "Avançado",
    short: "Enjoy doing ou want to do? Quando usar cada forma.",
    targets: ["to"],
    lessons: [
      {
        title: "Verbos que pedem -ing",
        rule: "Depois destes verbos, o próximo verbo vai com -ing. Depois de preposição, também é sempre -ing.",
        table: [
          ["Verbo + -ing", "Exemplo"],
          ["enjoy, finish, avoid", "I enjoy reading."],
          ["mind, suggest, keep", "Do you mind waiting?"],
          ["look forward to", "I look forward to hearing from you."],
          ["preposição + -ing", "She's good at drawing."],
        ],
        check: { kind: "choice", prompt: "I've finished ___ the report.", options: ["to write", "writing"], answer: "writing", explain: "finish + -ing." },
      },
      {
        title: "Verbos que pedem to + verbo",
        rule: "Estes verbos pedem infinitivo com to.",
        table: [
          ["Verbo + to", "Exemplo"],
          ["want, need, decide", "I want to learn English."],
          ["plan, hope, promise", "We plan to travel."],
          ["would like, learn, agree", "I'd like to help."],
        ],
        mistakes: [
          { wrong: "I want learn.", right: "I want to learn.", why: "want + to." },
          { wrong: "I look forward to hear from you.", right: "I look forward to hearing from you.", why: "Aqui to é preposição: -ing." },
        ],
        check: { kind: "choice", prompt: "She decided ___ the job.", options: ["to accept", "accepting"], answer: "to accept", explain: "decide + to." },
      },
    ],
    core: [
      { kind: "choice", prompt: "I enjoy ___ in the morning.", options: ["to run", "running"], answer: "running", explain: "enjoy + -ing." },
      { kind: "choice", prompt: "We need ___ more water.", options: ["to drink", "drinking"], answer: "to drink", explain: "need + to." },
      { kind: "gap", prompt: "Thanks for ___ (help) me.", answers: ["helping"], explain: "Preposição + -ing." },
      { kind: "spot", words: ["I", "want", "learn", "Python."], wrong: 1, fix: "want to", explain: "want + to." },
      { kind: "spot", words: ["Do", "you", "mind", "to", "wait?"], wrong: 3, fix: "waiting", explain: "mind + -ing." },
      { kind: "order", words: ["I", "look", "forward", "to", "seeing", "you"], explain: "look forward to + -ing." },
    ],
  },
];

export function getTopic(slug: string): Topic | undefined {
  return TOPICS.find((t) => t.slug === slug);
}
