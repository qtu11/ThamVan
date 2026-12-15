import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Profile } from './journey';

export type CheckinSource = 'map' | 'journey' | 'detail' | 'quest';
export type PassCode = 'wanderer' | 'crew';

export type PassOrder = {
  id: string;
  pass_code: PassCode;
  amount_usd: number;
  status: 'pending' | 'active' | 'cancelled';
  created_at: string;
};

export const PASS_PRICING: Record<PassCode, number> = {
  wanderer: 7.99,
  crew: 24.99,
};

export async function setCheckin(
  db: SupabaseClient,
  userId: string,
  placeId: string,
  visited: boolean,
  source: CheckinSource = 'map',
): Promise<boolean> {
  try {
    if (visited) {
      const { error } = await db.from('tv_checkins').upsert(
        {
          user_id: userId,
          place_id: placeId,
          source,
          visited_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,place_id' },
      );
      return !error;
    }
    const { error } = await db
      .from('tv_checkins')
      .delete()
      .eq('user_id', userId)
      .eq('place_id', placeId);
    return !error;
  } catch {
    return false;
  }
}

export async function setSavedPlace(
  db: SupabaseClient,
  userId: string,
  placeId: string,
  saved: boolean,
): Promise<boolean> {
  try {
    if (saved) {
      const { error } = await db.from('tv_saved_places').upsert(
        {
          user_id: userId,
          place_id: placeId,
          created_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,place_id' },
      );
      return !error;
    }
    const { error } = await db
      .from('tv_saved_places')
      .delete()
      .eq('user_id', userId)
      .eq('place_id', placeId);
    return !error;
  } catch {
    return false;
  }
}

export async function recordQuestCompletion(
  db: SupabaseClient,
  userId: string,
  questId: string,
): Promise<boolean> {
  try {
    const { error } = await db.from('tv_quest_progress').upsert(
      {
        user_id: userId,
        quest_id: questId,
        marks: 15,
        completed_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,quest_id' },
    );
    return !error;
  } catch {
    return false;
  }
}

export async function createPassOrder(
  db: SupabaseClient,
  userId: string,
  passCode: PassCode,
): Promise<PassOrder | null> {
  try {
    const amount = PASS_PRICING[passCode];
    const { data, error } = await db
      .from('tv_pass_orders')
      .insert({
        user_id: userId,
        pass_code: passCode,
        amount_usd: amount,
        status: 'pending',
      })
      .select('id,pass_code,amount_usd,status,created_at')
      .single();
    if (error || !data) return null;
    return {
      id: data.id,
      pass_code: data.pass_code as PassCode,
      amount_usd: Number(data.amount_usd),
      status: data.status as PassOrder['status'],
      created_at: data.created_at,
    };
  } catch {
    return null;
  }
}

async function syncSet(
  db: SupabaseClient,
  table: 'tv_checkins' | 'tv_saved_places' | 'tv_quest_progress',
  userId: string,
  column: string,
  wanted: string[],
  buildRow: (value: string) => Record<string, unknown>,
) {
  const { data: existing, error: readError } = await db
    .from(table)
    .select(column)
    .eq('user_id', userId);
  if (readError) return false;
  const current = new Set(
    (existing ?? []).map((row) => String((row as unknown as Record<string, unknown>)[column])),
  );
  const next = new Set(wanted);
  const toRemove = [...current].filter((id) => !next.has(id));
  const toAdd = [...next].filter((id) => !current.has(id));
  if (toRemove.length) {
    const { error } = await db.from(table).delete().eq('user_id', userId).in(column, toRemove);
    if (error) return false;
  }
  if (toAdd.length) {
    const { error } = await db.from(table).upsert(toAdd.map(buildRow), {
      onConflict: `user_id,${column}`,
    });
    if (error) return false;
  }
  return true;
}

async function syncItinerary(db: SupabaseClient, userId: string, profile: Profile) {
  const { data: active, error: readError } = await db
    .from('tv_itineraries')
    .select('id')
    .eq('user_id', userId)
    .eq('is_active', true)
    .maybeSingle();
  if (readError) return false;

  let itineraryId = active?.id as string | undefined;
  const payload = {
    user_id: userId,
    theme: profile.theme,
    start_minute: profile.startMinute,
    hours: profile.hours,
    transport: profile.transport,
    is_active: true,
    updated_at: new Date().toISOString(),
  };

  if (itineraryId) {
    const { error } = await db.from('tv_itineraries').update(payload).eq('id', itineraryId);
    if (error) return false;
  } else {
    const { data: created, error } = await db
      .from('tv_itineraries')
      .insert(payload)
      .select('id')
      .single();
    if (error || !created) return false;
    itineraryId = created.id;
  }

  const { error: clearError } = await db
    .from('tv_itinerary_stops')
    .delete()
    .eq('itinerary_id', itineraryId);
  if (clearError) return false;

  if (profile.route.length) {
    const rows = profile.route.map((placeId, position) => {
      const slot = profile.slots[placeId];
      return {
        itinerary_id: itineraryId,
        position,
        place_id: placeId,
        begin_minute: slot ? slot[0] : null,
        end_minute: slot ? slot[1] : null,
      };
    });
    const { error } = await db.from('tv_itinerary_stops').insert(rows);
    if (error) return false;
  }
  return true;
}

export async function syncActivityTables(
  db: SupabaseClient,
  userId: string,
  profile: Profile,
): Promise<boolean> {
  try {
    const now = new Date().toISOString();
    const results = await Promise.all([
      syncSet(db, 'tv_checkins', userId, 'place_id', profile.done, (placeId) => ({
        user_id: userId,
        place_id: placeId,
        source: 'journey',
        visited_at: now,
      })),
      syncSet(db, 'tv_saved_places', userId, 'place_id', profile.saved, (placeId) => ({
        user_id: userId,
        place_id: placeId,
        created_at: now,
      })),
      syncSet(db, 'tv_quest_progress', userId, 'quest_id', profile.quiz, (questId) => ({
        user_id: userId,
        quest_id: questId,
        marks: 15,
        completed_at: now,
      })),
      syncItinerary(db, userId, profile),
    ]);
    return results.every(Boolean);
  } catch {
    return false;
  }
}

export async function readActivityState(
  db: SupabaseClient,
  userId: string,
): Promise<{
  checkins: string[] | null;
  saved: string[] | null;
  quests: string[] | null;
  orders: PassOrder[];
}> {
  try {
    const [checkinsRes, savedRes, questsRes, ordersRes] = await Promise.all([
      db
        .from('tv_checkins')
        .select('place_id')
        .eq('user_id', userId)
        .order('visited_at', { ascending: true }),
      db
        .from('tv_saved_places')
        .select('place_id')
        .eq('user_id', userId)
        .order('created_at', { ascending: true }),
      db
        .from('tv_quest_progress')
        .select('quest_id')
        .eq('user_id', userId)
        .order('completed_at', { ascending: true }),
      db
        .from('tv_pass_orders')
        .select('id,pass_code,amount_usd,status,created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(20),
    ]);
    return {
      checkins: checkinsRes.error ? null : checkinsRes.data.map((r) => String(r.place_id)),
      saved: savedRes.error ? null : savedRes.data.map((r) => String(r.place_id)),
      quests: questsRes.error ? null : questsRes.data.map((r) => String(r.quest_id)),
      orders: ordersRes.error
        ? []
        : ordersRes.data.map((o) => ({
            id: String(o.id),
            pass_code: o.pass_code as PassCode,
            amount_usd: Number(o.amount_usd),
            status: o.status as PassOrder['status'],
            created_at: String(o.created_at),
          })),
    };
  } catch {
    return { checkins: null, saved: null, quests: null, orders: [] };
  }
}
