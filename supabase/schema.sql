-- GU 꿀조합 편의점: Supabase 초기 테이블 (SQL Editor에 붙여 넣고 Run)
-- 1) 유저 프로필 (로그인한 사람마다 닉네임 1개)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text unique not null check (char_length(nickname) between 2 and 12),
  created_at timestamptz default now()
);
-- 2) 내가 만든 레시피
create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 24),
  items text[] not null,
  how text[] default '{}',
  total int not null,
  grade text not null,
  mode text,
  is_public boolean default true,
  created_at timestamptz default now()
);
-- 3) 친구 (나중에 사용)
create table if not exists public.friends (
  user_id uuid references auth.users(id) on delete cascade,
  friend_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, friend_id)
);
-- 보안 규칙(RLS): 자기 데이터만 쓰고, 공개 레시피와 닉네임은 누구나 읽기
alter table public.profiles enable row level security;
alter table public.recipes enable row level security;
alter table public.friends enable row level security;
create policy "닉네임은 누구나 보기" on public.profiles for select using (true);
create policy "내 프로필 만들기" on public.profiles for insert with check (auth.uid() = id);
create policy "내 프로필 고치기" on public.profiles for update using (auth.uid() = id);
create policy "공개 레시피 보기" on public.recipes for select using (is_public or auth.uid() = user_id);
create policy "내 레시피 저장" on public.recipes for insert with check (auth.uid() = user_id);
create policy "내 레시피 고치기" on public.recipes for update using (auth.uid() = user_id);
create policy "내 레시피 지우기" on public.recipes for delete using (auth.uid() = user_id);
create policy "내 친구 목록 보기" on public.friends for select using (auth.uid() = user_id);
create policy "친구 추가" on public.friends for insert with check (auth.uid() = user_id);
create policy "친구 삭제" on public.friends for delete using (auth.uid() = user_id);
