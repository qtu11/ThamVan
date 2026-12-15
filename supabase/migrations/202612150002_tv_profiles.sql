-- Traveller profiles and discovery survey answers live on their own row so they
-- can be queried, audited and moderated without reading auth.users metadata.
-- Writes are performed by the Next.js API with the service key after the user
-- has been authenticated; members may only read their own row.
begin;
create table if not exists public.tv_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  lang text not null default 'vi' check (lang in ('vi', 'en', 'zh')),
  name text not null default '' check (char_length(name) <= 24),
  country text check (country is null or country ~ '^[A-Z]{2}$'),
  answers jsonb not null default '{}'::jsonb check (jsonb_typeof(answers) = 'object'),
  profile jsonb not null check (jsonb_typeof(profile) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.tv_profiles enable row level security;
revoke all on public.tv_profiles from public, anon, authenticated;
grant select, insert, update, delete on public.tv_profiles to service_role;
grant select on public.tv_profiles to authenticated;
drop policy if exists view_own_profile on public.tv_profiles;
create policy view_own_profile on public.tv_profiles for select to authenticated
  using ((select auth.uid()) = id);
create index if not exists tv_profiles_recent on public.tv_profiles(updated_at desc);
create index if not exists tv_profiles_answers on public.tv_profiles using gin (answers);
comment on table public.tv_profiles is 'Traveller profile + discovery survey answers (server-written, own-row read).';
commit;
