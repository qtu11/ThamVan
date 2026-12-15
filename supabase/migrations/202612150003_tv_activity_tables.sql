-- Normalize interactive user travel data out of auth metadata blobs into dedicated
-- PostgreSQL tables with row-level security and server-side constraints.
begin;

create table if not exists public.tv_checkins (
  user_id uuid not null references auth.users(id) on delete cascade,
  place_id text not null check (place_id ~ '^(HCM|TNGO)-[A-Za-z0-9-]{2,24}$'),
  source text not null default 'map' check (source in ('map', 'journey', 'detail', 'quest')),
  visited_at timestamptz not null default now(),
  primary key (user_id, place_id)
);

alter table public.tv_checkins enable row level security;
revoke all on public.tv_checkins from public, anon, authenticated;
grant select, insert, update, delete on public.tv_checkins to service_role;
grant select, insert, delete on public.tv_checkins to authenticated;

drop policy if exists manage_own_checkins on public.tv_checkins;
create policy manage_own_checkins on public.tv_checkins
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create index if not exists tv_checkins_recent on public.tv_checkins(user_id, visited_at desc);

create table if not exists public.tv_saved_places (
  user_id uuid not null references auth.users(id) on delete cascade,
  place_id text not null check (place_id ~ '^(HCM|TNGO)-[A-Za-z0-9-]{2,24}$'),
  created_at timestamptz not null default now(),
  primary key (user_id, place_id)
);

alter table public.tv_saved_places enable row level security;
revoke all on public.tv_saved_places from public, anon, authenticated;
grant select, insert, update, delete on public.tv_saved_places to service_role;
grant select, insert, delete on public.tv_saved_places to authenticated;

drop policy if exists manage_own_saved_places on public.tv_saved_places;
create policy manage_own_saved_places on public.tv_saved_places
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create index if not exists tv_saved_places_recent on public.tv_saved_places(user_id, created_at desc);

create table if not exists public.tv_itineraries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  theme text,
  start_minute integer not null default 540 check (start_minute between 0 and 1380),
  hours numeric(4, 2) not null default 12 check (hours between 1 and 16),
  transport smallint not null default 0 check (transport between 0 and 3),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.tv_itineraries enable row level security;
revoke all on public.tv_itineraries from public, anon, authenticated;
grant select, insert, update, delete on public.tv_itineraries to service_role;
grant select, insert, update, delete on public.tv_itineraries to authenticated;

drop policy if exists manage_own_itineraries on public.tv_itineraries;
create policy manage_own_itineraries on public.tv_itineraries
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create unique index if not exists tv_itineraries_one_active
  on public.tv_itineraries(user_id)
  where is_active;

create table if not exists public.tv_itinerary_stops (
  itinerary_id uuid not null references public.tv_itineraries(id) on delete cascade,
  position integer not null check (position >= 0 and position < 30),
  place_id text not null check (place_id ~ '^HCM-[A-Za-z0-9-]{2,24}$'),
  begin_minute integer check (begin_minute is null or begin_minute between 0 and 1439),
  end_minute integer check (end_minute is null or (end_minute between 1 and 1440 and (begin_minute is null or end_minute > begin_minute))),
  primary key (itinerary_id, position),
  unique (itinerary_id, place_id)
);

alter table public.tv_itinerary_stops enable row level security;
revoke all on public.tv_itinerary_stops from public, anon, authenticated;
grant select, insert, update, delete on public.tv_itinerary_stops to service_role;
grant select, insert, update, delete on public.tv_itinerary_stops to authenticated;

drop policy if exists manage_own_itinerary_stops on public.tv_itinerary_stops;
create policy manage_own_itinerary_stops on public.tv_itinerary_stops
  for all to authenticated
  using (
    exists (
      select 1 from public.tv_itineraries it
      where it.id = itinerary_id and it.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.tv_itineraries it
      where it.id = itinerary_id and it.user_id = (select auth.uid())
    )
  );

create table if not exists public.tv_quest_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  quest_id text not null check (char_length(quest_id) between 1 and 32),
  marks smallint not null default 15 check (marks between 1 and 100),
  completed_at timestamptz not null default now(),
  primary key (user_id, quest_id)
);

alter table public.tv_quest_progress enable row level security;
revoke all on public.tv_quest_progress from public, anon, authenticated;
grant select, insert, update, delete on public.tv_quest_progress to service_role;
grant select, insert on public.tv_quest_progress to authenticated;

drop policy if exists manage_own_quests on public.tv_quest_progress;
create policy manage_own_quests on public.tv_quest_progress
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id and marks = 15);

create table if not exists public.tv_pass_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  pass_code text not null check (pass_code in ('wanderer', 'crew')),
  amount_usd numeric(8, 2) not null check (amount_usd > 0),
  status text not null default 'pending' check (status in ('pending', 'active', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.tv_pass_orders enable row level security;
revoke all on public.tv_pass_orders from public, anon, authenticated;
grant select, insert, update, delete on public.tv_pass_orders to service_role;
grant select, insert (user_id, pass_code, amount_usd) on public.tv_pass_orders to authenticated;

drop policy if exists view_own_pass_orders on public.tv_pass_orders;
create policy view_own_pass_orders on public.tv_pass_orders
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists create_own_pass_order on public.tv_pass_orders;
create policy create_own_pass_order on public.tv_pass_orders
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and status = 'pending'
    and (
      (pass_code = 'wanderer' and amount_usd = 7.99)
      or (pass_code = 'crew' and amount_usd = 24.99)
    )
  );

create index if not exists tv_pass_orders_user on public.tv_pass_orders(user_id, created_at desc);

commit;
