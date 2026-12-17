-- Rode no SQL Editor do Supabase (uma vez).
-- Guarda todos os dados do app (cards, progresso, configurações) num único JSON.
create table if not exists public.app_data (
  id text primary key,
  data jsonb not null,
  updated_ms bigint not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.app_data enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.app_data to anon, authenticated;

-- Uso pessoal: a chave anon pode ler e gravar.
drop policy if exists "app_data acesso anon" on public.app_data;
create policy "app_data acesso anon" on public.app_data
  for all to anon, authenticated using (true) with check (true);
