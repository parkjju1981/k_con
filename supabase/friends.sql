-- v0.39 친구 기능 (SQL Editor에 전체 붙여 넣고 Run, 한 번만. 여러 번 실행해도 괜찮아요)
alter table public.profiles add column if not exists friend_code text unique;
alter table public.profiles add column if not exists avatar text;
alter table public.profiles add column if not exists level int default 1;
alter table public.profiles add column if not exists title text;
alter table public.profiles add column if not exists best jsonb;
drop policy if exists "내 프로필 고치기" on public.profiles;
create policy "내 프로필 고치기" on public.profiles for update using (auth.uid() = id);
grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;

create table if not exists public.friend_requests (
  id uuid primary key default gen_random_uuid(),
  from_id uuid not null references auth.users(id) on delete cascade,
  to_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','declined')),
  created_at timestamptz not null default now(),
  unique (from_id, to_id)
);
alter table public.friend_requests enable row level security;
drop policy if exists "내 요청 보기" on public.friend_requests;
drop policy if exists "내 요청 지우기" on public.friend_requests;
create policy "내 요청 보기" on public.friend_requests for select using (auth.uid() in (from_id, to_id));
create policy "내 요청 지우기" on public.friend_requests for delete using (auth.uid() in (from_id, to_id));
grant select, delete on public.friend_requests to authenticated;
grant select, insert, delete on public.friends to authenticated;

-- 내 친구 코드 만들기(없으면)
create or replace function public.my_friend_code() returns text
language plpgsql security definer set search_path = public as $$
declare c text; tries int := 0;
begin
  select friend_code into c from profiles where id = auth.uid();
  if c is not null then return c; end if;
  loop
    c := 'GU-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 5));
    begin
      update profiles set friend_code = c where id = auth.uid();
      return c;
    exception when unique_violation then
      tries := tries + 1; if tries > 5 then raise; end if;
    end;
  end loop;
end $$;

-- 친구 코드로 요청 보내기
create or replace function public.send_friend_request(code text) returns text
language plpgsql security definer set search_path = public as $$
declare tgt uuid; n int;
begin
  select id into tgt from profiles where friend_code = upper(trim(code));
  if tgt is null then return 'no_code'; end if;
  if tgt = auth.uid() then return 'self'; end if;
  if exists(select 1 from friends where user_id = auth.uid() and friend_id = tgt) then return 'already'; end if;
  select count(*) into n from friends where user_id = auth.uid();
  if n >= 50 then return 'full'; end if;
  if exists(select 1 from friend_requests where from_id = tgt and to_id = auth.uid() and status='pending') then
    perform public.accept_friend((select id from friend_requests where from_id = tgt and to_id = auth.uid()));
    return 'accepted';
  end if;
  insert into friend_requests(from_id, to_id) values (auth.uid(), tgt)
    on conflict (from_id, to_id) do update set status = 'pending', created_at = now();
  return 'sent';
end $$;

-- 받은 요청 수락
create or replace function public.accept_friend(req uuid) returns text
language plpgsql security definer set search_path = public as $$
declare r friend_requests; n1 int; n2 int;
begin
  select * into r from friend_requests where id = req and to_id = auth.uid() and status = 'pending';
  if r.id is null then return 'no_req'; end if;
  select count(*) into n1 from friends where user_id = r.to_id;
  select count(*) into n2 from friends where user_id = r.from_id;
  if n1 >= 50 or n2 >= 50 then return 'full'; end if;
  insert into friends(user_id, friend_id) values (r.to_id, r.from_id), (r.from_id, r.to_id) on conflict do nothing;
  update friend_requests set status = 'accepted' where id = req;
  return 'accepted';
end $$;

-- 친구 끊기(양쪽 모두)
create or replace function public.remove_friend(fid uuid) returns text
language plpgsql security definer set search_path = public as $$
begin
  delete from friends where (user_id = auth.uid() and friend_id = fid) or (user_id = fid and friend_id = auth.uid());
  delete from friend_requests where (from_id = auth.uid() and to_id = fid) or (from_id = fid and to_id = auth.uid());
  return 'removed';
end $$;

-- 요청 거절
create or replace function public.decline_friend(req uuid) returns text
language plpgsql security definer set search_path = public as $$
begin
  update friend_requests set status = 'declined' where id = req and to_id = auth.uid();
  return 'declined';
end $$;

grant execute on function public.my_friend_code(), public.send_friend_request(text), public.accept_friend(uuid), public.remove_friend(uuid), public.decline_friend(uuid) to authenticated;
