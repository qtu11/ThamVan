import { beforeEach, afterEach, it, expect, vi } from 'vitest';
import { GET, POST } from '@/app/api/admin/route';
import { GET as places } from '@/app/api/places/route';
import { authDestination } from '@/lib/auth-return';
import { isAdmin } from '@/lib/staff';
import { originalPlace, invalidateEdition } from '@/lib/editions';
import { catalog } from '@/lib/catalog';
import { sections, validFields } from '@/lib/sections';
import { languages, placeEdit, copyEdit } from '@/lib/editorial';
const session = vi.hoisted(() => vi.fn());
vi.mock('server-only', () => ({}));
vi.mock('@/lib/supabase', async (orig) => ({
  ...(await orig<typeof import('@/lib/supabase')>()),
  signedIn: session,
}));
const user = {
  id: crypto.randomUUID(),
  email: 'test@example.org',
  email_confirmed_at: new Date().toISOString(),
  app_metadata: {},
  user_metadata: { tv_admin: true },
};
const url = 'http://localhost/api/admin';
const request = (data: unknown) =>
  new Request(url, {
    method: 'POST',
    body: JSON.stringify(data),
    headers: { host: 'localhost', origin: 'http://localhost', 'content-type': 'application/json' },
  });
beforeEach(() => {
  invalidateEdition();
  vi.stubEnv('ADMIN_EMAIL', 'owner@example.org');
  vi.stubEnv('ADMIN_USER_ID', '');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://fixture.supabase.invalid');
  vi.stubEnv('SUPABASE_SECRET_KEY', 'sb_secret_test_fixture');
  session.mockResolvedValue({ user });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  invalidateEdition();
});
it('only accepts server roles or a confirmed configured owner, never client profile flags', async () => {
  expect(isAdmin(user)).toBe(false);
  expect(isAdmin({ ...user, email: 'owner@example.org' })).toBe(true);
  expect(isAdmin({ ...user, email: 'owner@example.org', email_confirmed_at: undefined })).toBe(
    false,
  );
  expect(isAdmin({ ...user, app_metadata: { tv_admin: true } })).toBe(true);
  expect(
    isAdmin({
      ...user,
      app_metadata: { tv_admin: true },
      banned_until: new Date(Date.now() + 60000).toISOString(),
    }),
  ).toBe(false);
  vi.stubEnv('ADMIN_USER_ID', crypto.randomUUID());
  expect(isAdmin({ ...user, email: 'owner@example.org' })).toBe(false);
  expect(authDestination('vi', '/en/dashboard')).toBe('/vi/dashboard');
  expect(authDestination('vi', '/vi/admin')).toBe('/vi/admin');
  session.mockResolvedValueOnce(null);
  expect((await GET(new Request(url))).status).toBe(401);
  expect((await GET(new Request(url))).status).toBe(403);
  expect((await POST(request({ action: 'user' }))).status).toBe(403);
});
it('accepts the built-in directory and all language editions', () => {
  const bad = catalog.filter((p) => !placeEdit.safeParse(originalPlace(p.id)).success);
  expect(bad.map((p) => p.id).slice(0, 5)).toEqual([]);
  for (const lang of languages)
    for (const section of sections(lang)) {
      expect(copyEdit.safeParse(section.fields).success, section.id).toBe(true);
      expect(validFields(section, section.fields)).toBe(true);
    }
});
it('propagates a place revision to the directory and detail with the installed Supabase client', async () => {
  session.mockResolvedValue({ user: { ...user, email: 'owner@example.org' } });
  const rows: unknown[] = [];
  vi.stubGlobal('fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
    const target = new URL(String(input));
    expect(target.pathname).toBe('/rest/v1/tv_edits');
    if (init?.method === 'POST') {
      rows.push(JSON.parse(String(init.body)));
      return new Response(null, { status: 201 });
    }
    return Response.json(rows);
  });
  const value = { ...originalPlace('HCM-0049'), name: 'Tên thử nghiệm' };
  const res = await POST(request({ action: 'place', value }));
  expect(res.status).toBe(200);
  const updated = await places(new Request(url + '?id=HCM-0049'));
  expect((await updated.json()).name).toBe(value.name);
  const list = await (await places(new Request(url))).json();
  expect(list.find((p: { id: string }) => p.id === 'HCM-0049').name).toBe(value.name);
  expect(
    (await POST(request({ action: 'place', value: { ...value, source: 'invalid' } }))).status,
  ).toBe(400);
});
it('loads survey profiles with sanitized search filters and per-row auth state', async () => {
  const ownerId = crypto.randomUUID();
  const travelerId = crypto.randomUUID();
  const secondAdminId = crypto.randomUUID();
  session.mockResolvedValue({
    user: { ...user, id: secondAdminId, email: 'helper@example.org', app_metadata: { tv_admin: true } },
  });
  const requests: string[] = [];
  vi.stubGlobal('fetch', async (input: RequestInfo | URL) => {
    const target = new URL(String(input));
    requests.push(target.pathname + target.search);
    if (target.pathname === '/rest/v1/tv_profiles') {
      expect(target.searchParams.get('or')).toBe('(email.ilike.%an%,name.ilike.%an%)');
      const headers = new Headers({ 'content-range': '0-1/2' });
      return Response.json(
        [
          {
            id: ownerId,
            email: 'owner@example.org',
            lang: 'vi',
            name: 'An Owner',
            country: 'VN',
            answers: { pace: 'steady', focus: 'history' },
            profile: null,
            updated_at: '2026-12-15T00:00:00.000Z',
          },
          {
            id: travelerId,
            email: 'old@example.org',
            lang: 'en',
            name: 'An Traveler',
            country: 'US',
            answers: { pace: 'fast' },
            profile: null,
            updated_at: '2026-12-14T00:00:00.000Z',
          },
        ],
        { headers },
      );
    }
    if (target.pathname === `/auth/v1/admin/users/${ownerId}`) {
      return Response.json({
        id: ownerId,
        email: 'owner@example.org',
        email_confirmed_at: '2026-12-01T00:00:00.000Z',
        app_metadata: {},
        user_metadata: {},
      });
    }
    if (target.pathname === `/auth/v1/admin/users/${travelerId}`) {
      return Response.json({
        id: travelerId,
        email: 'fresh@example.org',
        email_confirmed_at: '2026-12-02T00:00:00.000Z',
        banned_until: '2099-01-01T00:00:00.000Z',
        app_metadata: {},
        user_metadata: {},
      });
    }
    throw new Error('Unexpected fetch: ' + target.pathname + target.search);
  });
  const res = await GET(new Request(url + '?section=profiles&q=' + encodeURIComponent(' an(%,)*"\\ ')));
  expect(res.status).toBe(200);
  const body = await res.json();
  expect(requests.some((r) => r === '/auth/v1/admin/users')).toBe(false);
  expect(body.rows).toHaveLength(2);
  expect(body.rows[0]).toMatchObject({
    id: ownerId,
    email: 'owner@example.org',
    admin: true,
    locked: true,
    confirmed: true,
    suspended: false,
    answers: 2,
  });
  expect(body.rows[1]).toMatchObject({
    id: travelerId,
    email: 'fresh@example.org',
    admin: false,
    locked: false,
    confirmed: true,
    suspended: true,
    answers: 1,
  });
});
