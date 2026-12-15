import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { GET, POST } from '@/app/api/activity/route';
import { defaults } from '@/lib/journey';

const mocks = vi.hoisted(() => ({
  session: vi.fn(),
  service: vi.fn(),
  updateUser: vi.fn(),
  upsert: vi.fn(),
  deleteEq: vi.fn(),
  insertSingle: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('@/lib/supabase', async (orig) => ({
  ...(await orig<typeof import('@/lib/supabase')>()),
  signedIn: mocks.session,
}));
vi.mock('@/lib/staff', async (orig) => ({
  ...(await orig<typeof import('@/lib/staff')>()),
  service: mocks.service,
}));
vi.mock('@/lib/profiles', () => ({
  storeProfile: vi.fn(async () => true),
}));

const req = (body: unknown) =>
  new Request('http://localhost/api/activity', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { host: 'localhost', origin: 'http://localhost', 'content-type': 'application/json' },
  });

function fakeDb() {
  return {
    auth: { updateUser: mocks.updateUser },
    from: (table: string) => ({
      upsert: (row: unknown, opts: unknown) => {
        mocks.upsert(table, row, opts);
        return Promise.resolve({ error: null });
      },
      delete: () => ({
        eq: (c1: string, v1: unknown) => ({
          eq: (c2: string, v2: unknown) => {
            mocks.deleteEq(table, c1, v1, c2, v2);
            return Promise.resolve({ error: null });
          },
        }),
      }),
      insert: (row: unknown) => ({
        select: () => ({
          single: () => mocks.insertSingle(table, row),
        }),
      }),
      select: () => ({
        eq: () => ({
          order: () => Promise.resolve({ data: [], error: null }),
        }),
      }),
    }),
  };
}

describe('/api/activity', () => {
  beforeEach(() => {
    mocks.upsert.mockReset();
    mocks.deleteEq.mockReset();
    mocks.insertSingle.mockReset();
    mocks.updateUser.mockResolvedValue({ error: null });
    const db = fakeDb();
    mocks.service.mockReturnValue(null);
    mocks.session.mockResolvedValue({
      user: {
        id: crypto.randomUUID(),
        email: 'traveler@example.org',
        user_metadata: { thamvan: defaults('vi') },
      },
      db,
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('requires authentication for GET and POST', async () => {
    mocks.session.mockResolvedValueOnce(null);
    expect((await GET()).status).toBe(401);
    mocks.session.mockResolvedValueOnce(null);
    expect((await POST(req({ action: 'checkin', place_id: 'HCM-0049', visited: true }))).status).toBe(401);
  });

  it('persists and removes checkins in tv_checkins and syncs metadata', async () => {
    const addRes = await POST(
      req({ action: 'checkin', place_id: 'HCM-0049', visited: true, source: 'map' }),
    );
    expect(addRes.status).toBe(200);
    expect(await addRes.json()).toMatchObject({ ok: true, stored: true, done: ['HCM-0049'] });
    expect(mocks.upsert).toHaveBeenCalledWith(
      'tv_checkins',
      expect.objectContaining({ place_id: 'HCM-0049', source: 'map' }),
      { onConflict: 'user_id,place_id' },
    );

    const removeRes = await POST(
      req({ action: 'checkin', place_id: 'HCM-0049', visited: false, source: 'map' }),
    );
    expect(removeRes.status).toBe(200);
    expect(mocks.deleteEq).toHaveBeenCalledWith(
      'tv_checkins',
      'user_id',
      expect.any(String),
      'place_id',
      'HCM-0049',
    );
  });

  it('creates real pass orders in tv_pass_orders with server-side pricing', async () => {
    mocks.insertSingle.mockResolvedValueOnce({
      data: {
        id: crypto.randomUUID(),
        pass_code: 'wanderer',
        amount_usd: 7.99,
        status: 'pending',
        created_at: '2026-12-15T10:00:00.000Z',
      },
      error: null,
    });
    const res = await POST(req({ action: 'order_pass', pass_code: 'wanderer' }));
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.order).toMatchObject({ pass_code: 'wanderer', amount_usd: 7.99, status: 'pending' });
    expect(mocks.insertSingle).toHaveBeenCalledWith(
      'tv_pass_orders',
      expect.objectContaining({ pass_code: 'wanderer', amount_usd: 7.99, status: 'pending' }),
    );
  });
});
