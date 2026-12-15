-- A room is entered with a high-entropy invitation code. No user IDs or emails
-- are exposed to other members. Members may update only their own choices.
create table if not exists public.tv_rooms(
 code text primary key default replace(gen_random_uuid()::text,'-',''),
 creator uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default now()+interval '7 days'
);
create table if not exists public.tv_votes(
 room text not null references public.tv_rooms(code) on delete cascade,
 member uuid not null references auth.users(id) on delete cascade,
 choices text[] not null default '{}',
 joined timestamptz not null default clock_timestamp(),
 primary key(room, member),
 check (cardinality(choices)<=160)
);
alter table public.tv_rooms enable row level security;
alter table public.tv_votes enable row level security;
revoke all on public.tv_rooms, public.tv_votes from public, anon, authenticated;
create or replace function public.tv_group(action text, token text default null, selection text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 uid uuid:=auth.uid();
 room_code text:=lower(trim(token));
 response jsonb;
begin
 if uid is null then raise exception 'auth_required'; end if;
 if action='create' then
   perform pg_advisory_xact_lock(hashtext(uid::text));
   if (select count(*) from public.tv_rooms where creator=uid and expires_at>now())>=5 then raise exception 'room_limit'; end if;
   insert into public.tv_rooms(creator) values(uid) returning code into room_code;
 elsif action not in ('join','read','toggle','leave') then raise exception 'unsupported';
 end if;
 perform 1 from public.tv_rooms where code=room_code and expires_at>now() for update;
 if not found then raise exception 'unknown_room'; end if;
 if action in ('create','join') and not exists(select 1 from public.tv_votes where room=room_code and member=uid) then
   if (select count(*) from public.tv_votes where room=room_code)>=5 then raise exception 'full_room'; end if;
   insert into public.tv_votes(room,member) values(room_code,uid);
 end if;
 if not exists(select 1 from public.tv_votes where room=room_code and member=uid) then raise exception 'not_member'; end if;
 if action='leave' then
   delete from public.tv_votes where room=room_code and member=uid;
   if not exists(select 1 from public.tv_votes where room=room_code) then delete from public.tv_rooms where code=room_code; end if;
   return jsonb_build_object('left',true);
 end if;
 if action='toggle' then
   if selection is null or selection !~ '^HCM-[A-Za-z0-9-]{2,24}$' then raise exception 'invalid_selection'; end if;
   update public.tv_votes set choices=case when selection=any(choices) then array_remove(choices,selection)
   else array_append(choices,selection) end where room=room_code and member=uid;
 end if;
 select jsonb_build_object('code',room_code,'votes',jsonb_agg(jsonb_build_object('self',member=uid,'ids',choices) order by joined,member))
 into response from public.tv_votes where room=room_code;
 return response;
end; $$;
revoke all on function public.tv_group(text,text,text) from public, anon;
grant execute on function public.tv_group(text,text,text) to authenticated;
