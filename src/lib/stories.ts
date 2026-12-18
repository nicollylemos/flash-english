/**
 * Histórias curtas para ouvir, traduzir e ver como cada frase foi montada.
 * Cada frase é dividida em blocos: [inglês, português, função na frase].
 * A frase em inglês é a junção dos blocos.
 */
export type Part = [en: string, pt: string, role: string];

export interface StorySentence {
  parts: Part[];
  pt: string;
  /** o ponto de gramática que essa frase mostra */
  note: string;
}

export interface Story {
  id: string;
  title: string;
  pt: string;
  level: "Básico" | "Intermediário" | "Avançado";
  summary: string;
  focus: string;
  sentences: StorySentence[];
}

export const sentenceText = (s: StorySentence) => s.parts.map((p) => p[0]).join(" ");

export const STORIES: Story[] = [
  {
    id: "new-job",
    title: "A New Job",
    pt: "Um emprego novo",
    level: "Básico",
    summary: "O primeiro dia da Ana numa empresa nova.",
    focus: "Present simple e verb to be",
    sentences: [
      {
        parts: [["Ana", "Ana", "Sujeito"], ["is", "é", "Verbo (to be)"], ["a developer", "uma desenvolvedora", "Complemento"], ["from Brazil.", "do Brasil.", "Origem"]],
        pt: "Ana é uma desenvolvedora do Brasil.",
        note: "Com profissão, o inglês usa a/an: \"a developer\", \"an engineer\". Em português o artigo some.",
      },
      {
        parts: [["Today", "Hoje", "Tempo"], ["is", "é", "Verbo (to be)"], ["her first day", "o primeiro dia dela", "Complemento"], ["at a new company.", "numa empresa nova.", "Lugar"]],
        pt: "Hoje é o primeiro dia dela numa empresa nova.",
        note: "O adjetivo vem antes do substantivo: \"new company\" (empresa nova). \"Her\" = dela.",
      },
      {
        parts: [["She", "Ela", "Sujeito"], ["wakes up", "acorda", "Verbo (phrasal)"], ["early", "cedo", "Modo/Tempo"], ["and", "e", "Conectivo"], ["takes", "pega", "Verbo"], ["the bus", "o ônibus", "Objeto"], ["to work.", "para o trabalho.", "Destino"]],
        pt: "Ela acorda cedo e pega o ônibus para o trabalho.",
        note: "Present simple com she/he/it: o verbo ganha -s (wakes, takes).",
      },
      {
        parts: [["Her new team", "A equipe nova dela", "Sujeito"], ["is", "é", "Verbo (to be)"], ["very friendly.", "muito simpática.", "Complemento (adjetivo)"]],
        pt: "A equipe nova dela é muito simpática.",
        note: "\"Friendly\" termina em -ly mas é adjetivo, não advérbio. Por isso vem depois do to be.",
      },
      {
        parts: [["Her manager", "O gerente dela", "Sujeito"], ["shows", "mostra", "Verbo"], ["her", "a ela", "Objeto (pessoa)"], ["the office", "o escritório", "Objeto (coisa)"], ["and", "e", "Conectivo"], ["explains", "explica", "Verbo"], ["the project.", "o projeto.", "Objeto"]],
        pt: "O gerente dela mostra o escritório para ela e explica o projeto.",
        note: "Show + pessoa + coisa, sem preposição: \"shows her the office\". Mesma ideia: give me, tell him.",
      },
      {
        parts: [["At lunch,", "No almoço,", "Tempo"], ["they", "eles", "Sujeito"], ["eat", "comem", "Verbo"], ["together", "juntos", "Modo"], ["in a small restaurant.", "num restaurante pequeno.", "Lugar"]],
        pt: "No almoço, eles comem juntos num restaurante pequeno.",
        note: "Refeições usam \"at\" (at lunch, at dinner). Dentro de um lugar fechado: \"in\".",
      },
      {
        parts: [["In the afternoon,", "À tarde,", "Tempo"], ["Ana", "Ana", "Sujeito"], ["fixes", "corrige", "Verbo"], ["her first bug.", "o primeiro bug dela.", "Objeto"]],
        pt: "À tarde, Ana corrige o primeiro bug dela.",
        note: "Verbos terminados em x, s, sh, ch ganham -es: fix → fixes, watch → watches.",
      },
      {
        parts: [["She", "Ela", "Sujeito"], ["goes", "vai", "Verbo"], ["home", "para casa", "Destino"], ["tired,", "cansada,", "Estado"], ["but", "mas", "Conectivo"], ["very happy.", "muito feliz.", "Estado"]],
        pt: "Ela vai para casa cansada, mas muito feliz.",
        note: "\"Go home\" não leva \"to\". E \"but\" liga duas ideias que se opõem.",
      },
    ],
  },
  {
    id: "lost-phone",
    title: "The Lost Phone",
    pt: "O celular perdido",
    level: "Básico",
    summary: "Um sábado na praia e um celular que sumiu.",
    focus: "Past simple (regulares e irregulares)",
    sentences: [
      {
        parts: [["Last Saturday,", "Sábado passado,", "Tempo"], ["Leo", "Leo", "Sujeito"], ["went", "foi", "Verbo (passado de go)"], ["to the beach", "à praia", "Destino"], ["with his friends.", "com os amigos dele.", "Companhia"]],
        pt: "Sábado passado, Leo foi à praia com os amigos.",
        note: "Go é irregular: go → went. \"Last + tempo\" (last Saturday, last week) pede passado.",
      },
      {
        parts: [["They", "Eles", "Sujeito"], ["swam,", "nadaram,", "Verbo (swim)"], ["played", "jogaram", "Verbo (play)"], ["volleyball", "vôlei", "Objeto"], ["and", "e", "Conectivo"], ["ate", "comeram", "Verbo (eat)"], ["fish.", "peixe.", "Objeto"]],
        pt: "Eles nadaram, jogaram vôlei e comeram peixe.",
        note: "Regular ganha -ed (played). Irregulares mudam: swim → swam, eat → ate.",
      },
      {
        parts: [["At the end of the day,", "No fim do dia,", "Tempo"], ["Leo", "Leo", "Sujeito"], ["couldn't", "não conseguiu", "Modal (negativa)"], ["find", "encontrar", "Verbo (base)"], ["his phone.", "o celular dele.", "Objeto"]],
        pt: "No fim do dia, Leo não conseguiu encontrar o celular.",
        note: "Depois de could/couldn't o verbo fica na forma base: \"couldn't find\", nunca \"couldn't found\".",
      },
      {
        parts: [["He", "Ele", "Sujeito"], ["looked", "procurou", "Verbo"], ["everywhere,", "em todo lugar,", "Lugar"], ["but", "mas", "Conectivo"], ["it", "ele (o celular)", "Sujeito"], ["wasn't", "não estava", "Verbo (to be negativo)"], ["there.", "lá.", "Lugar"]],
        pt: "Ele procurou em todo lugar, mas o celular não estava lá.",
        note: "Objetos usam \"it\". Passado do to be: was/were, negativa wasn't/weren't.",
      },
      {
        parts: [["A little girl", "Uma menininha", "Sujeito"], ["saw", "viu", "Verbo (see)"], ["him", "ele", "Objeto"], ["and", "e", "Conectivo"], ["asked:", "perguntou:", "Verbo"], ["\"Is this your phone?\"", "\"Esse é o seu celular?\"", "Fala (pergunta)"]],
        pt: "Uma menininha viu ele e perguntou: \"Esse é o seu celular?\"",
        note: "Pergunta com to be: o verbo vai antes do sujeito (Is this...?). See → saw.",
      },
      {
        parts: [["Leo", "Leo", "Sujeito"], ["smiled", "sorriu", "Verbo"], ["and", "e", "Conectivo"], ["thanked", "agradeceu", "Verbo"], ["her.", "a ela.", "Objeto"]],
        pt: "Leo sorriu e agradeceu a ela.",
        note: "Thank + pessoa direto, sem \"to\": \"thanked her\".",
      },
      {
        parts: [["Since that day,", "Desde aquele dia,", "Tempo"], ["he", "ele", "Sujeito"], ["always", "sempre", "Frequência"], ["checks", "confere", "Verbo"], ["his pockets", "os bolsos", "Objeto"], ["before he leaves.", "antes de sair.", "Oração de tempo"]],
        pt: "Desde aquele dia, ele sempre confere os bolsos antes de sair.",
        note: "Advérbios de frequência (always, never, usually) ficam antes do verbo principal.",
      },
    ],
  },
  {
    id: "booking-trip",
    title: "Booking a Trip",
    pt: "Reservando uma viagem",
    level: "Intermediário",
    summary: "Maria vai viajar para fora pela primeira vez.",
    focus: "Present perfect, futuro e \"book\" com dois sentidos",
    sentences: [
      {
        parts: [["Maria", "Maria", "Sujeito"], ["has never traveled", "nunca viajou", "Verbo (present perfect)"], ["abroad.", "para o exterior.", "Lugar"]],
        pt: "Maria nunca viajou para o exterior.",
        note: "Present perfect + never: experiência de vida, sem dizer quando. \"Abroad\" já significa \"para fora\" (sem \"to\").",
      },
      {
        parts: [["This year,", "Este ano,", "Tempo"], ["she", "ela", "Sujeito"], ["has decided", "decidiu", "Verbo (present perfect)"], ["to visit", "visitar", "Verbo (to + infinitivo)"], ["Canada.", "o Canadá.", "Objeto"]],
        pt: "Este ano, ela decidiu visitar o Canadá.",
        note: "Decide pede \"to + verbo\": decide to visit. \"This year\" ainda não terminou, então combina com present perfect.",
      },
      {
        parts: [["She", "Ela", "Sujeito"], ["is going to", "vai", "Futuro (plano)"], ["book", "reservar", "Verbo"], ["her flight", "o voo dela", "Objeto"], ["tonight.", "hoje à noite.", "Tempo"]],
        pt: "Ela vai reservar o voo hoje à noite.",
        note: "Aqui \"book\" é VERBO (reservar), porque vem depois de \"going to\". Going to = plano já decidido.",
      },
      {
        parts: [["She", "Ela", "Sujeito"], ["has already read", "já leu", "Verbo (present perfect)"], ["three books", "três livros", "Objeto"], ["about Toronto.", "sobre Toronto.", "Assunto"]],
        pt: "Ela já leu três livros sobre Toronto.",
        note: "Agora \"books\" é SUBSTANTIVO (livros): vem depois de um número. \"Already\" fica entre have e o particípio.",
      },
      {
        parts: [["If", "Se", "Conectivo (condição)"], ["the tickets are cheap,", "as passagens estiverem baratas,", "Condição"], ["she", "ela", "Sujeito"], ["will buy", "vai comprar", "Verbo (futuro)"], ["them", "elas", "Objeto"], ["immediately.", "imediatamente.", "Modo"]],
        pt: "Se as passagens estiverem baratas, ela vai comprá-las na hora.",
        note: "First conditional: if + presente, will + verbo. Nunca \"if ... will be cheap\".",
      },
      {
        parts: [["Her friend,", "A amiga dela,", "Sujeito"], ["who lives there,", "que mora lá,", "Oração relativa"], ["will show", "vai mostrar", "Verbo (futuro)"], ["her", "a ela", "Objeto (pessoa)"], ["the city.", "a cidade.", "Objeto (coisa)"]],
        pt: "A amiga dela, que mora lá, vai mostrar a cidade para ela.",
        note: "\"Who\" liga uma informação extra sobre uma pessoa. Para coisas, use \"which\" ou \"that\".",
      },
      {
        parts: [["Maria", "Maria", "Sujeito"], ["can't wait", "mal pode esperar", "Expressão"], ["to see", "para ver", "Verbo"], ["the snow", "a neve", "Objeto"], ["for the first time.", "pela primeira vez.", "Tempo"]],
        pt: "Maria mal pode esperar para ver a neve pela primeira vez.",
        note: "\"Can't wait to\" é expressão de empolgação, não é \"não pode esperar\" literal.",
      },
    ],
  },
  {
    id: "lights-out",
    title: "The Lights Went Out",
    pt: "As luzes apagaram",
    level: "Intermediário",
    summary: "Uma apresentação que deu errado e acabou muito bem.",
    focus: "Past continuous, conectivos e -ing",
    sentences: [
      {
        parts: [["While", "Enquanto", "Conectivo (tempo)"], ["Paulo", "Paulo", "Sujeito"], ["was presenting", "estava apresentando", "Verbo (past continuous)"], ["the report,", "o relatório,", "Objeto"], ["the lights", "as luzes", "Sujeito"], ["went out.", "apagaram.", "Verbo (phrasal, passado)"]],
        pt: "Enquanto Paulo estava apresentando o relatório, as luzes apagaram.",
        note: "Past continuous (ação em andamento) + past simple (o que interrompeu). \"Go out\" = apagar (luz, fogo).",
      },
      {
        parts: [["Everyone", "Todo mundo", "Sujeito"], ["was looking", "estava olhando", "Verbo (past continuous)"], ["at him,", "para ele,", "Objeto"], ["waiting", "esperando", "Verbo (-ing)"], ["for a solution.", "por uma solução.", "Objeto"]],
        pt: "Todo mundo estava olhando para ele, esperando uma solução.",
        note: "\"Everyone\" é singular (was). Look at / wait for: as preposições fazem parte do verbo.",
      },
      {
        parts: [["Instead of stopping,", "Em vez de parar,", "Conectivo + -ing"], ["he", "ele", "Sujeito"], ["kept talking", "continuou falando", "Verbo (keep + -ing)"], ["without the slides.", "sem os slides.", "Modo"]],
        pt: "Em vez de parar, ele continuou falando sem os slides.",
        note: "Depois de preposição (of, without) o verbo vai para -ing. Keep + -ing = continuar fazendo.",
      },
      {
        parts: [["Although", "Embora", "Conectivo (contraste)"], ["he was nervous,", "ele estivesse nervoso,", "Oração"], ["he", "ele", "Sujeito"], ["explained", "explicou", "Verbo"], ["the numbers", "os números", "Objeto"], ["clearly.", "com clareza.", "Modo (advérbio)"]],
        pt: "Embora estivesse nervoso, ele explicou os números com clareza.",
        note: "\"Although\" introduz um contraste. \"Clearly\" é advérbio (-ly) e diz COMO ele explicou.",
      },
      {
        parts: [["When", "Quando", "Conectivo (tempo)"], ["the lights came back,", "as luzes voltaram,", "Oração"], ["the director", "a diretora", "Sujeito"], ["was smiling.", "estava sorrindo.", "Verbo (past continuous)"]],
        pt: "Quando as luzes voltaram, a diretora estava sorrindo.",
        note: "Come back → came back (irregular). O past continuous mostra o que já estava acontecendo.",
      },
      {
        parts: [["A week later,", "Uma semana depois,", "Tempo"], ["Paulo", "Paulo", "Sujeito"], ["was promoted", "foi promovido", "Verbo (voz passiva)"], ["to team leader.", "a líder da equipe.", "Complemento"]],
        pt: "Uma semana depois, Paulo foi promovido a líder da equipe.",
        note: "Voz passiva: was/were + particípio. O foco é em quem recebeu a ação, não em quem fez.",
      },
      {
        parts: [["He", "Ele", "Sujeito"], ["learned", "aprendeu", "Verbo"], ["that", "que", "Conectivo"], ["being prepared", "estar preparado", "Sujeito (-ing)"], ["matters more", "importa mais", "Verbo"], ["than having perfect slides.", "do que ter slides perfeitos.", "Comparação"]],
        pt: "Ele aprendeu que estar preparado importa mais do que ter slides perfeitos.",
        note: "O -ing pode ser sujeito da frase: \"Being prepared matters\". Em português usamos o infinitivo.",
      },
    ],
  },
  {
    id: "last-train",
    title: "The Last Train",
    pt: "O último trem",
    level: "Avançado",
    summary: "Uma greve, uma estação lotada e uma amizade inesperada.",
    focus: "Condicionais, past perfect e wish",
    sentences: [
      {
        parts: [["Had I known", "Se eu soubesse", "Condição (inversão)"], ["about the strike,", "da greve,", "Assunto"], ["I", "eu", "Sujeito"], ["would have stayed", "teria ficado", "Verbo (third conditional)"], ["home.", "em casa.", "Lugar"]],
        pt: "Se eu soubesse da greve, teria ficado em casa.",
        note: "\"Had I known\" = \"If I had known\" (mais formal). Third conditional: passado que não aconteceu.",
      },
      {
        parts: [["The station", "A estação", "Sujeito"], ["was", "estava", "Verbo (to be)"], ["so crowded", "tão lotada", "Complemento"], ["that", "que", "Conectivo"], ["nobody", "ninguém", "Sujeito"], ["could move.", "conseguia se mexer.", "Verbo"]],
        pt: "A estação estava tão lotada que ninguém conseguia se mexer.",
        note: "So + adjetivo + that = tão ... que. \"Nobody\" já é negativo: não use \"nobody couldn't\".",
      },
      {
        parts: [["An old man,", "Um senhor,", "Sujeito"], ["whose train had been cancelled,", "cujo trem tinha sido cancelado,", "Oração relativa"], ["started", "começou", "Verbo"], ["telling stories.", "a contar histórias.", "Objeto (-ing)"]],
        pt: "Um senhor, cujo trem tinha sido cancelado, começou a contar histórias.",
        note: "\"Whose\" = cujo (posse). \"Had been cancelled\" é past perfect na voz passiva.",
      },
      {
        parts: [["By the time", "Quando (até o momento em que)", "Conectivo (tempo)"], ["the last train arrived,", "o último trem chegou,", "Oração"], ["we", "nós", "Sujeito"], ["had become", "já tínhamos virado", "Verbo (past perfect)"], ["friends.", "amigos.", "Complemento"]],
        pt: "Quando o último trem chegou, já tínhamos virado amigos.",
        note: "By the time + passado, past perfect na outra parte: o que já tinha acontecido antes.",
      },
      {
        parts: [["He", "Ele", "Sujeito"], ["told", "contou", "Verbo"], ["me", "para mim", "Objeto (pessoa)"], ["he used to work", "que costumava trabalhar", "Discurso indireto"], ["on these railways", "nessas ferrovias", "Lugar"], ["when he was young.", "quando era jovem.", "Tempo"]],
        pt: "Ele me contou que costumava trabalhar nessas ferrovias quando era jovem.",
        note: "\"Used to\" = hábito no passado que não existe mais. Tell + pessoa (told me); say não leva pessoa direto.",
      },
      {
        parts: [["I", "Eu", "Sujeito"], ["wish", "queria", "Verbo"], ["I had asked", "ter perguntado", "Verbo (past perfect)"], ["for his name.", "o nome dele.", "Objeto"]],
        pt: "Queria ter perguntado o nome dele.",
        note: "Wish + past perfect = arrependimento sobre o passado. Ask for = pedir/perguntar por algo.",
      },
    ],
  },
];

export function getStory(id: string) {
  return STORIES.find((s) => s.id === id);
}
