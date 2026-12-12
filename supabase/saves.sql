-- v0.38 진행 상황 서버 저장 (SQL Editor에 붙여 넣고 Run, 한 번만)
create table if not exists public.saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.saves enable row level security;
drop policy if exists "내 저장 보기" on public.saves;
drop policy if exists "내 저장 만들기" on public.saves;
drop policy if exists "내 저장 고치기" on public.saves;
create policy "내 저장 보기" on public.saves for select using (auth.uid() = user_id);
create policy "내 저장 만들기" on public.saves for insert with check (auth.uid() = user_id);
create policy "내 저장 고치기" on public.saves for update using (auth.uid() = user_id);
grant select, insert, update on public.saves to authenticated;
