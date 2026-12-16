import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Profile } from './journey';
import { syncActivityTables } from './activity';

type Identity = { id: string; email?: string | null };

/** Mirror a validated profile + survey answers into public.tv_profiles and normalized activity tables. */
export async function storeProfile(
  db: SupabaseClient,
  user: Identity,
  profile: Profile,
): Promise<boolean> {
  try {
    const { error } = await db.from('tv_profiles').upsert({
      id: user.id,
      email: user.email ?? null,
      lang: profile.lang,
      name: profile.name,
      country: profile.country,
      answers: profile.answers,
      profile,
      updated_at: new Date().toISOString(),
    });
    if (error) return false;
    await syncActivityTables(db, user.id, profile);
    return true;
  } catch {
    return false;
  }
}

/** Create the row for an account that predates the table, then leave it alone. */
export async function ensureProfile(
  db: SupabaseClient,
  user: Identity,
  profile: Profile,
): Promise<boolean> {
  try {
    const { data, error } = await db
      .from('tv_profiles')
      .select('id')
      .eq('id', user.id)
      .maybeSingle();
    if (error) return false;
    if (data) {
      const { data: itinerary, error: itError } = await db
        .from('tv_itineraries')
        .select('id')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .maybeSingle();
      if (!itError && !itinerary && (profile.done.length || profile.saved.length || profile.quiz.length || profile.route.length)) {
        await syncActivityTables(db, user.id, profile);
      }
      return true;
    }
    return storeProfile(db, user, profile);
  } catch {
    return false;
  }
}
