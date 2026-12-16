# Flash English

Flashcards de inglês com repetição espaçada, treino de escrita de frases e gramática com exercícios que usam o **seu** vocabulário.

Next.js 15 (App Router) · TypeScript · Tailwind CSS · Montserrat · Web Speech API

---

## Funcionalidades

**Cards (sem limite)**
- Palavra/expressão em inglês, tradução, 2+ frases de exemplo com tradução, imagem (upload ou URL) e categorias.
- Busca, filtro por categoria, editar, excluir e zerar progresso.
- Áudio em todas as palavras e frases (velocidade normal e lenta, sotaque americano ou britânico).

**Estudo com repetição espaçada (SRS)**
- Direção EN ➔ PT ou PT ➔ EN, alternável a qualquer momento.
- Card com animação de flip revelando tradução, imagem, áudio e exemplos.
- Avaliação:
  - **Não lembro**: volta na mesma sessão depois de 3 cards e reinicia o ciclo.
  - **Revisar**: volta em 1 dia (cards novos) ou 3 dias (cards mais avançados).
  - **Lembro**: sobe na escada 7 ➔ 15 ➔ 30 ➔ 60 ➔ 90 ➔ 120 ➔ 180 dias (depois cresce 1,5x).
- Cada botão mostra quando o card vai voltar. Atalhos: `espaço` vira, `1` `2` `3` avaliam.

**Treino de frases**
- Escolhe palavras priorizando as que você está aprendendo e com menos frases escritas.
- Verificação automática (uso da palavra e variações, pontuação, maiúsculas e erros comuns de brasileiros).
- Dica de estrutura conforme a categoria (verbo, phrasal verb, adjetivo, conectivo…), com conjugações corretas.
- Histórico de frases salvo em cada card.

**Gramática**
- Tópicos: Tempos Verbais, Preposições, Phrasal Verbs, Conditionals, Modal Verbs, Comparativos.
- Explicação direta com tabelas e exemplos com áudio.
- Exercícios de lacuna, múltipla escolha e ordenação. Parte deles é gerada a partir dos seus cards: seus verbos conjugados em cada tempo, suas frases de exemplo virando lacunas/ordenação, seus adjetivos no comparativo etc. (marcados como "seu vocabulário").

**Dados e backup**
- Tudo fica salvo no navegador (IndexedDB, com fallback para localStorage). Imagens enviadas são redimensionadas para no máx. 800px.
- Exportar/Importar JSON na tela inicial (juntar com os cards atuais ou substituir tudo).

### Por que sem banco externo?

Foi a opção mais rápida para ir ao ar na Vercel sem nada para configurar: **não há variáveis de ambiente**. O lado ruim é que os dados ficam em cada navegador; use o backup JSON para passar de um aparelho para outro. A camada de dados está isolada em `src/lib/storage.ts`, então trocar por Supabase depois mexe em um arquivo só.

---

## Rodando localmente

Requer Node.js 18.18+ (recomendado 20+).

```bash
npm install
npm run dev
```

Abra http://localhost:3000.

Build de produção:

```bash
npm run build
npm start
```

---

## Deploy: GitHub + Vercel

Pré-requisitos (uma vez só): [GitHub CLI](https://cli.github.com) e Vercel CLI.

```bash
npm i -g vercel
gh auth login
vercel login
```

Dentro da pasta do projeto:

```bash
git init
git add .
git commit -m "first commit"
gh repo create flash-english --public --source=. --remote=origin --push
vercel --prod
```

No `vercel --prod`, aceite as opções padrão (o framework Next.js é detectado sozinho). Ao final ele mostra a URL do site.

Ou rode o script que faz tudo isso: `bash deploy.sh`.

**Alternativa sem Vercel CLI:** depois do push, entre em [vercel.com/new](https://vercel.com/new), importe o repositório `flash-english` e clique em Deploy. A partir daí, todo `git push` na branch `main` publica sozinho.

Variáveis de ambiente: **nenhuma**.

---

## Estrutura

```
src/
├── app/
│   ├── layout.tsx              # Montserrat, navegação, provider de dados
│   ├── page.tsx                # painel, preferências e backup
│   ├── cards/page.tsx          # lista + cadastro/edição
│   ├── estudar/page.tsx        # sessão SRS com flip
│   ├── escrever/page.tsx       # treino de frases
│   └── gramatica/
│       ├── page.tsx            # lista de tópicos
│       └── [slug]/page.tsx     # explicação + exercícios
├── components/
│   ├── CardForm.tsx
│   ├── ExercisePanel.tsx
│   ├── Flashcard.tsx
│   ├── Nav.tsx
│   └── ui.tsx                  # botões de áudio, header, segmented etc.
└── lib/
    ├── store.tsx               # estado global (React Context) + persistência
    ├── storage.ts              # IndexedDB, backup JSON, redimensionar imagem
    ├── srs.ts                  # algoritmo de repetição espaçada
    ├── tts.ts                  # Web Speech API
    ├── grammar.ts              # conteúdo dos tópicos e exercícios base
    ├── exercises.ts            # exercícios gerados com o seu vocabulário
    ├── conjugate.ts            # conjugador (regulares + irregulares comuns)
    ├── sentenceCheck.ts        # verificação e dicas de frases
    ├── seed.ts                 # baralho inicial de exemplo
    ├── types.ts
    └── utils.ts
```

## Observações

- As vozes do áudio dependem do sistema/navegador. Chrome e Edge costumam ter vozes melhores; no celular, Safari e Chrome funcionam bem.
- A verificação de frases é por regras, não é uma correção completa de gramática.
