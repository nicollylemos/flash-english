/**
 * Palavras que mudam de sentido conforme o uso (classe da palavra, preposição
 * ou contexto). Cada sentido tem o "sinal" que ajuda a reconhecer.
 */
export interface Sense {
  /** classe/uso: substantivo, verbo, modal... */
  kind: string;
  pt: string;
  /** como reconhecer esse sentido na frase */
  cue: string;
  example: { en: string; pt: string };
}

export interface MultiWord {
  word: string;
  level: "Básico" | "Intermediário" | "Avançado";
  senses: Sense[];
}

export const MULTI_WORDS: MultiWord[] = [
  {
    word: "book",
    level: "Básico",
    senses: [
      { kind: "substantivo", pt: "livro", cue: "Vem depois de a/the/my: a book, the book.", example: { en: "I'm reading a great book.", pt: "Estou lendo um livro ótimo." } },
      { kind: "verbo", pt: "reservar, agendar", cue: "Vem depois do sujeito, de to, will, can...: book a table, will book.", example: { en: "I will book a table for two.", pt: "Vou reservar uma mesa para dois." } },
    ],
  },
  {
    word: "will",
    level: "Básico",
    senses: [
      { kind: "auxiliar (futuro)", pt: "(futuro) vai / irá", cue: "Seguido de verbo na forma base: will go, will book.", example: { en: "She will call you tomorrow.", pt: "Ela vai te ligar amanhã." } },
      { kind: "substantivo", pt: "vontade, força de vontade", cue: "Com artigo ou possessivo: the will, her will.", example: { en: "He has a strong will.", pt: "Ele tem uma força de vontade forte." } },
      { kind: "substantivo", pt: "testamento", cue: "Contexto de herança: left in his will.", example: { en: "She left the house to him in her will.", pt: "Ela deixou a casa para ele no testamento." } },
    ],
  },
  {
    word: "can",
    level: "Básico",
    senses: [
      { kind: "modal", pt: "poder, conseguir", cue: "Seguido de verbo: can swim, can help.", example: { en: "Can you help me?", pt: "Você pode me ajudar?" } },
      { kind: "substantivo", pt: "lata", cue: "Com artigo: a can of soda.", example: { en: "I bought a can of soda.", pt: "Comprei uma lata de refrigerante." } },
    ],
  },
  {
    word: "watch",
    level: "Básico",
    senses: [
      { kind: "verbo", pt: "assistir, observar", cue: "Depois do sujeito: watch TV, watch a movie.", example: { en: "We watch movies on Fridays.", pt: "Assistimos filmes às sextas." } },
      { kind: "substantivo", pt: "relógio (de pulso)", cue: "Com artigo/possessivo: my watch.", example: { en: "My watch stopped working.", pt: "Meu relógio parou de funcionar." } },
    ],
  },
  {
    word: "park",
    level: "Básico",
    senses: [
      { kind: "substantivo", pt: "parque", cue: "Lugar: in the park, to the park.", example: { en: "The kids are playing in the park.", pt: "As crianças estão brincando no parque." } },
      { kind: "verbo", pt: "estacionar", cue: "Ação com carro: park the car, can I park here?", example: { en: "You can't park here.", pt: "Você não pode estacionar aqui." } },
    ],
  },
  {
    word: "right",
    level: "Básico",
    senses: [
      { kind: "adjetivo", pt: "certo, correto", cue: "Depois de be: you're right, the right answer.", example: { en: "You're right, I was wrong.", pt: "Você está certa, eu estava errado." } },
      { kind: "direção", pt: "direita", cue: "Com turn / on the / to the: turn right.", example: { en: "Turn right at the bank.", pt: "Vire à direita no banco." } },
      { kind: "substantivo", pt: "direito (lei)", cue: "the right to + verbo, human rights.", example: { en: "Everyone has the right to vote.", pt: "Todos têm o direito de votar." } },
      { kind: "advérbio", pt: "agora mesmo / logo", cue: "right now, right away, right after.", example: { en: "I'll do it right now.", pt: "Vou fazer isso agora mesmo." } },
    ],
  },
  {
    word: "kind",
    level: "Básico",
    senses: [
      { kind: "adjetivo", pt: "gentil, bondoso", cue: "Depois de be ou antes de pessoa: she is kind.", example: { en: "Thank you, that's very kind of you.", pt: "Obrigada, é muita gentileza sua." } },
      { kind: "substantivo", pt: "tipo, espécie", cue: "kind of, what kind of...", example: { en: "What kind of music do you like?", pt: "Que tipo de música você gosta?" } },
    ],
  },
  {
    word: "play",
    level: "Básico",
    senses: [
      { kind: "verbo", pt: "jogar, brincar", cue: "Com esporte/jogo: play soccer, play games.", example: { en: "They play soccer every weekend.", pt: "Eles jogam futebol todo fim de semana." } },
      { kind: "verbo", pt: "tocar (instrumento)", cue: "play the + instrumento: play the guitar.", example: { en: "She plays the piano.", pt: "Ela toca piano." } },
      { kind: "substantivo", pt: "peça de teatro", cue: "Com artigo: a play, the play.", example: { en: "We saw a play at the theater.", pt: "Vimos uma peça no teatro." } },
    ],
  },
  {
    word: "light",
    level: "Básico",
    senses: [
      { kind: "substantivo", pt: "luz", cue: "turn on the light, the light.", example: { en: "Can you turn off the light?", pt: "Pode apagar a luz?" } },
      { kind: "adjetivo", pt: "leve", cue: "Peso: this bag is light.", example: { en: "This laptop is really light.", pt: "Esse notebook é bem leve." } },
      { kind: "adjetivo", pt: "claro (cor)", cue: "Antes de cor: light blue.", example: { en: "She's wearing a light blue dress.", pt: "Ela está usando um vestido azul-claro." } },
    ],
  },
  {
    word: "train",
    level: "Básico",
    senses: [
      { kind: "substantivo", pt: "trem", cue: "by train, the train.", example: { en: "I go to work by train.", pt: "Vou trabalhar de trem." } },
      { kind: "verbo", pt: "treinar", cue: "Depois do sujeito: train new employees, train hard.", example: { en: "We need to train the new team.", pt: "Precisamos treinar a equipe nova." } },
    ],
  },
  {
    word: "mean",
    level: "Intermediário",
    senses: [
      { kind: "verbo", pt: "significar / querer dizer", cue: "What does X mean? / I mean...", example: { en: "What does this word mean?", pt: "O que essa palavra significa?" } },
      { kind: "adjetivo", pt: "malvado, grosso", cue: "Depois de be ou to someone: he was mean to me.", example: { en: "Don't be mean to your sister.", pt: "Não seja malvado com a sua irmã." } },
      { kind: "verbo", pt: "ter a intenção (mean to)", cue: "mean to + verbo: I didn't mean to.", example: { en: "Sorry, I didn't mean to hurt you.", pt: "Desculpa, não foi minha intenção te magoar." } },
    ],
  },
  {
    word: "miss",
    level: "Intermediário",
    senses: [
      { kind: "verbo", pt: "sentir falta / saudade", cue: "Com pessoa/lugar: I miss you.", example: { en: "I miss my family.", pt: "Sinto falta da minha família." } },
      { kind: "verbo", pt: "perder (ônibus, chance, aula)", cue: "Com algo que passou: miss the bus, miss a class.", example: { en: "Hurry or we'll miss the bus!", pt: "Corre ou vamos perder o ônibus!" } },
      { kind: "verbo", pt: "errar (o alvo)", cue: "Em jogos: he missed the goal.", example: { en: "He kicked the ball and missed.", pt: "Ele chutou a bola e errou." } },
    ],
  },
  {
    word: "fine",
    level: "Intermediário",
    senses: [
      { kind: "adjetivo", pt: "bem, ok", cue: "I'm fine / it's fine.", example: { en: "Don't worry, everything is fine.", pt: "Não se preocupe, está tudo bem." } },
      { kind: "substantivo", pt: "multa", cue: "pay a fine, get a fine.", example: { en: "I got a fine for speeding.", pt: "Levei uma multa por excesso de velocidade." } },
      { kind: "adjetivo", pt: "fino (espessura)", cue: "Textura/espessura: fine hair, fine sand.", example: { en: "The beach has very fine sand.", pt: "A praia tem uma areia bem fina." } },
    ],
  },
  {
    word: "leave",
    level: "Intermediário",
    senses: [
      { kind: "verbo", pt: "sair, ir embora", cue: "leave + lugar / leave at + hora.", example: { en: "I leave work at six.", pt: "Saio do trabalho às seis." } },
      { kind: "verbo", pt: "deixar (algo em algum lugar)", cue: "leave + algo + lugar: I left my keys...", example: { en: "I left my phone at home.", pt: "Deixei meu celular em casa." } },
      { kind: "substantivo", pt: "licença (do trabalho)", cue: "on leave, sick leave, maternity leave.", example: { en: "She's on maternity leave.", pt: "Ela está de licença-maternidade." } },
    ],
  },
  {
    word: "order",
    level: "Intermediário",
    senses: [
      { kind: "verbo", pt: "pedir (comida, produto)", cue: "Em restaurante/loja: order a pizza.", example: { en: "Let's order a pizza.", pt: "Vamos pedir uma pizza." } },
      { kind: "substantivo", pt: "pedido", cue: "your order, place an order.", example: { en: "Your order will arrive tomorrow.", pt: "Seu pedido chega amanhã." } },
      { kind: "substantivo", pt: "ordem, sequência", cue: "in order, in alphabetical order.", example: { en: "Put the names in alphabetical order.", pt: "Coloque os nomes em ordem alfabética." } },
      { kind: "conectivo", pt: "para (in order to)", cue: "in order to + verbo.", example: { en: "I study every day in order to improve.", pt: "Estudo todo dia para melhorar." } },
    ],
  },
  {
    word: "still",
    level: "Intermediário",
    senses: [
      { kind: "advérbio", pt: "ainda", cue: "Antes do verbo principal: I still live here.", example: { en: "Do you still work there?", pt: "Você ainda trabalha lá?" } },
      { kind: "adjetivo", pt: "parado, quieto", cue: "stand/sit/keep still.", example: { en: "Please keep still for the photo.", pt: "Fique parado para a foto, por favor." } },
      { kind: "conectivo", pt: "mesmo assim", cue: "No início da frase, depois de uma ideia oposta.", example: { en: "It was raining. Still, we went out.", pt: "Estava chovendo. Mesmo assim, saímos." } },
    ],
  },
  {
    word: "close",
    level: "Intermediário",
    senses: [
      { kind: "verbo (som de z)", pt: "fechar", cue: "close the door — pronúncia /kloʊz/.", example: { en: "Please close the window.", pt: "Feche a janela, por favor." } },
      { kind: "adjetivo (som de s)", pt: "perto, próximo", cue: "close to, a close friend — pronúncia /kloʊs/.", example: { en: "My house is close to the station.", pt: "Minha casa fica perto da estação." } },
    ],
  },
  {
    word: "present",
    level: "Intermediário",
    senses: [
      { kind: "substantivo", pt: "presente (de dar)", cue: "a present for you — tônica no início: PRE-sent.", example: { en: "I bought you a present.", pt: "Comprei um presente pra você." } },
      { kind: "verbo", pt: "apresentar", cue: "present the project — tônica no fim: pre-SENT.", example: { en: "I'll present the results on Monday.", pt: "Vou apresentar os resultados na segunda." } },
      { kind: "adjetivo", pt: "presente (estar lá) / atual", cue: "be present, the present time.", example: { en: "All students were present.", pt: "Todos os alunos estavam presentes." } },
    ],
  },
  {
    word: "run",
    level: "Intermediário",
    senses: [
      { kind: "verbo", pt: "correr", cue: "Movimento: run in the park.", example: { en: "I run every morning.", pt: "Eu corro toda manhã." } },
      { kind: "verbo", pt: "administrar, comandar", cue: "run + empresa/negócio.", example: { en: "She runs a small company.", pt: "Ela administra uma pequena empresa." } },
      { kind: "verbo", pt: "rodar, executar (programa)", cue: "run the code / the app.", example: { en: "Run the tests before you deploy.", pt: "Rode os testes antes de publicar." } },
    ],
  },
  {
    word: "figure",
    level: "Avançado",
    senses: [
      { kind: "substantivo", pt: "número, valor", cue: "sales figures, the figures.", example: { en: "The sales figures look good.", pt: "Os números de vendas estão bons." } },
      { kind: "substantivo", pt: "figura, personalidade", cue: "a public figure, a key figure.", example: { en: "She's an important figure in tech.", pt: "Ela é uma figura importante na tecnologia." } },
      { kind: "phrasal verb", pt: "descobrir, entender (figure out)", cue: "figure out + algo.", example: { en: "I can't figure out this bug.", pt: "Não consigo descobrir esse bug." } },
    ],
  },
  {
    word: "address",
    level: "Avançado",
    senses: [
      { kind: "substantivo", pt: "endereço", cue: "my address, email address.", example: { en: "What's your email address?", pt: "Qual é o seu e-mail?" } },
      { kind: "verbo", pt: "tratar, lidar com (um problema)", cue: "address the issue / the problem.", example: { en: "We need to address this issue now.", pt: "Precisamos tratar esse problema agora." } },
    ],
  },
  {
    word: "sentence",
    level: "Avançado",
    senses: [
      { kind: "substantivo", pt: "frase", cue: "Contexto de língua: write a sentence.", example: { en: "Write a sentence with this word.", pt: "Escreva uma frase com essa palavra." } },
      { kind: "substantivo / verbo", pt: "sentença, pena (justiça)", cue: "Contexto de tribunal: a prison sentence, was sentenced.", example: { en: "He received a two-year sentence.", pt: "Ele recebeu uma pena de dois anos." } },
    ],
  },
  {
    word: "deal",
    level: "Avançado",
    senses: [
      { kind: "substantivo", pt: "acordo, negócio", cue: "make a deal, it's a deal.", example: { en: "We closed the deal yesterday.", pt: "Fechamos o negócio ontem." } },
      { kind: "phrasal verb", pt: "lidar com (deal with)", cue: "deal with + problema/pessoa.", example: { en: "I'll deal with the client.", pt: "Eu lido com o cliente." } },
      { kind: "expressão", pt: "grande coisa (big deal)", cue: "it's no big deal / what's the big deal?", example: { en: "Relax, it's not a big deal.", pt: "Relaxa, não é grande coisa." } },
    ],
  },
  {
    word: "even",
    level: "Avançado",
    senses: [
      { kind: "advérbio", pt: "até, mesmo", cue: "Dá ênfase: even my mom, even if.", example: { en: "Even my boss liked the idea.", pt: "Até meu chefe gostou da ideia." } },
      { kind: "adjetivo", pt: "par (número)", cue: "even number.", example: { en: "Four is an even number.", pt: "Quatro é um número par." } },
      { kind: "adjetivo", pt: "quite, empatado", cue: "we're even, an even game.", example: { en: "You paid lunch, I paid dinner, so we're even.", pt: "Você pagou o almoço, eu o jantar, estamos quites." } },
    ],
  },
];

const IRREGULAR: Record<string, string[]> = { leave: ["left"], mean: ["meant"], run: ["ran"], deal: ["dealt"] };

/** Encontra a forma da palavra dentro do exemplo (book, booked, left...) para destacar. */
export function findWord(sentence: string, word: string): [number, number] | null {
  const forms = [`${word}(?:s|es|ed|d|ing)?`, ...(IRREGULAR[word] ?? [])];
  const m = sentence.match(new RegExp(`\\b(?:${forms.join("|")})\\b`, "i"));
  return m && m.index !== undefined ? [m.index, m.index + m[0].length] : null;
}
