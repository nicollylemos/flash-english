#!/usr/bin/env bash
# Cria o repositório no seu GitHub, envia o código e publica na Vercel.
# Requer: gh (GitHub CLI) e vercel (npm i -g vercel), já logados.
set -e

REPO_NAME="${1:-flash-english}"

command -v gh >/dev/null || { echo "Instale o GitHub CLI: https://cli.github.com"; exit 1; }
command -v vercel >/dev/null || { echo "Instale a Vercel CLI: npm i -g vercel"; exit 1; }

gh auth status >/dev/null 2>&1 || gh auth login

npm install
npm run build

if [ ! -d .git ]; then
  git init
  git branch -M main
fi
git add .
git commit -m "first commit" || true

if ! git remote get-url origin >/dev/null 2>&1; then
  gh repo create "$REPO_NAME" --public --source=. --remote=origin --push
else
  git push -u origin main
fi

vercel --prod
