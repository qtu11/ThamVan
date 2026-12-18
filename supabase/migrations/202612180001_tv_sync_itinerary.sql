-- Save itinerary settings, stop order and locked times as one transaction.
-- Only the server's service role may call this function.
create or replace function public.tv_sync_itinerary(
  p_user_id uuid,
  p_theme text,
  p_start_minute integer,
  p_hours numeric,
  p_transport smallint,
  p_stops jsonb
) returns void
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_id uuid;
  v_existing jsonb;
begin
  if jsonb_typeof(p_stops) is distinct from 'array'
     or jsonb_array_length(p_stops) > 20 then
    raise exception 'Invalid itinerary stops';
  end if;
  -- Serialize updates from concurrent requests for the same traveller.
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));
  select id into v_id
  from public.tv_itineraries
  where user_id = p_user_id and is_active
  for update;

  if v_id is null then
    insert into public.tv_itineraries
      (user_id, theme, start_minute, hours, transport, is_active)
    values
      (p_user_id, p_theme, p_start_minute, p_hours, p_transport, true)
    returning id into v_id;
  else
    update public.tv_itineraries
    set theme = p_theme, start_minute = p_start_minute,
        hours = p_hours, transport = p_transport, updated_at = now()
    where id = v_id;
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'place_id', place_id, 'begin_minute', begin_minute, 'end_minute', end_minute
  ) order by position), '[]'::jsonb)
  into v_existing
  from public.tv_itinerary_stops where itinerary_id = v_id;

  if v_existing is distinct from p_stops then
    delete from public.tv_itinerary_stops where itinerary_id = v_id;
    insert into public.tv_itinerary_stops
      (itinerary_id, position, place_id, begin_minute, end_minute)
    select v_id, (ordinality - 1)::integer, item->>'place_id',
      (item->>'begin_minute')::integer, (item->>'end_minute')::integer
    from jsonb_array_elements(p_stops) with ordinality as r(item, ordinality);
  end if;
end;
$$;

revoke all on function public.tv_sync_itinerary(uuid, text, integer, numeric, smallint, jsonb)
  from public, anon, authenticated;
grant execute on function public.tv_sync_itinerary(uuid, text, integer, numeric, smallint, jsonb)
  to service_role;
