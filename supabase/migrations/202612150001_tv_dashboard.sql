-- Admin writes go through the Next.js API. The public directory contains no account data.
begin;
create table if not exists public.tv_edits (
  key text primary key check (length(key) between 1 and 128),
  value jsonb not null,
  updated_at timestamptz not null default now(),
  editor uuid references auth.users(id) on delete set null
);
alter table public.tv_edits enable row level security;
revoke all on public.tv_edits from public, anon, authenticated;
grant select,insert,update,delete on public.tv_edits to service_role;
grant select,update on public.tv_submissions, public.tv_rooms, public.tv_votes to service_role;
grant select(id,author,place_id,kind,body,status,created_at,reviewed_at) on public.tv_submissions to authenticated;
drop policy if exists view_own_submissions on public.tv_submissions;
create policy view_own_submissions on public.tv_submissions for select to authenticated
  using ((select auth.uid()) = author);
create index if not exists tv_submissions_by_author on public.tv_submissions(author,created_at desc);
commit;
