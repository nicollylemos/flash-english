"use client";

import Link from "next/link";
import { ArrowRight, BarChart3, Headphones, PenLine, Shuffle, Split } from "lucide-react";
import { PageHeader } from "@/components/ui";

const ITEMS = [
  { href: "/escrever", icon: PenLine, title: "Frases com seus cards", text: "Escreva frases com uma palavra ou numa estrutura de gramática." },
  { href: "/praticar/texto", icon: Shuffle, title: "Texto com palavras sorteadas", text: "O app sorteia palavras e você monta uma frase, um parágrafo ou uma história com todas." },
  { href: "/significados", icon: Split, title: "Uma palavra, vários sentidos", text: "Book (livro) x will book (reservar): aprenda a reconhecer pelo uso." },
  { href: "/historias", icon: Headphones, title: "Histórias", text: "Ouça, traduza e veja frase a frase como a história foi montada." },
  { href: "/relatorios", icon: BarChart3, title: "Relatórios", text: "Quais categorias e classes de palavra você mais erra e onde focar." },
];

export default function PracticeHub() {
  return (
    <div>
      <PageHeader title="Praticar" subtitle="Treinos para usar o vocabulário de verdade, além dos flashcards." />
      <div className="grid gap-3 sm:grid-cols-2">
        {ITEMS.map(({ href, icon: Icon, title, text }) => (
          <Link key={href} href={href} className="surface group flex items-start gap-4 p-5 transition hover:-translate-y-0.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-ink">
              <Icon size={18} />
            </span>
            <span className="flex-1">
              <span className="flex items-center justify-between font-semibold">
                {title}
                <ArrowRight size={16} className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-ink" />
              </span>
              <span className="mt-1 block text-sm text-muted">{text}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
