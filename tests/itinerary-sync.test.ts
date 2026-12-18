import { expect, it, vi } from 'vitest';
import { syncActivityTables } from '@/lib/activity';
import { defaults } from '@/lib/journey';
import type { SupabaseClient } from '@supabase/supabase-js';

vi.mock('server-only', () => ({}));

function dbFixture(error: unknown) {
  const rpc = vi.fn(async () => ({ error }));
  const from = vi.fn(() => ({
    select: () => ({ eq: async () => ({ data: [], error: null }) }),
  }));
  return { db: { rpc, from } as unknown as SupabaseClient, rpc, from };
}

it('writes a whole itinerary atomically, including ordered stops and locked times', async () => {
  const { db, rpc, from } = dbFixture(null);
  const profile = { ...defaults('vi'), route: ['HCM-0041', 'HCM-0051'],
    slots: { 'HCM-0041': [540, 600] as [number, number] } };
  expect(await syncActivityTables(db, 'user', profile)).toBe(true);
  expect(rpc).toHaveBeenCalledWith('tv_sync_itinerary', expect.objectContaining({
    p_user_id: 'user',
    p_stops: [
      { place_id: 'HCM-0041', begin_minute: 540, end_minute: 600 },
      { place_id: 'HCM-0051', begin_minute: null, end_minute: null },
    ],
  }));
  expect(from).not.toHaveBeenCalledWith('tv_itinerary_stops');
});

it('surfaces a real transaction error without destructively retrying the old write sequence', async () => {
  const { db, from } = dbFixture({ code: '23505' });
  expect(await syncActivityTables(db, 'user', defaults('vi'))).toBe(false);
  expect(from).not.toHaveBeenCalledWith('tv_itinerary_stops');
});
