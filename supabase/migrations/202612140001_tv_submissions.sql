-- Private moderation queue. End users cannot mark entries reviewed or mint rewards.
create table if not exists public.tv_submissions (
 id uuid primary key default gen_random_uuid(),
 author uuid not null references auth.users(id) on delete cascade,
 place_id text not null check (place_id ~ '^HCM-[A-Za-z0-9-]{2,24}$'),
 kind smallint not null check (kind between 1 and 5),
 body text not null check (char_length(body) between 12 and 1600),
 photo_jpeg text check (char_length(photo_jpeg) <= 2000000),
 consent boolean not null check (consent),
 digest text not null check(length(digest)=64),
 created_at timestamptz not null default now(),
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 reviewed_at timestamptz,
 unique(author,digest)
);
alter table public.tv_submissions enable row level security;
revoke all on public.tv_submissions from public,anon,authenticated;
grant insert (author,place_id,kind,body,photo_jpeg,consent,digest) on public.tv_submissions to authenticated;
drop policy if exists submit_own_for_moderation on public.tv_submissions;
create policy submit_own_for_moderation on public.tv_submissions for insert to authenticated
 with check ((select auth.uid()) = author and consent and status='pending' and reviewed_at is null);
