import { afterEach, expect, it, vi } from 'vitest';
import { POST, GET } from '@/app/api/account/route';
import { defaults } from '@/lib/journey';

const jar = vi.hoisted(() => new Map<string, { value: string; httpOnly: boolean }>());
vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    getAll: () => Array.from(jar, ([name, item]) => ({ name, value: item.value })),
    set: (name: string, value: string, options: { httpOnly: boolean }) => {
      if (!value) jar.delete(name);
      else jar.set(name, { value, httpOnly: !!options.httpOnly });
    },
  }),
}));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  jar.clear();
});

it('round trips theme, visit times and winter wardrobe through Supabase SSR Auth and session cookies', async () => {
  const base = 'https://fixture.supabase.invalid';
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', base);
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_local_fixture');
  const user = {
    id: crypto.randomUUID(),
    aud: 'authenticated',
    role: 'authenticated',
    email: 'qa@example.org',
    email_confirmed_at: new Date().toISOString(),
    user_metadata: {},
    app_metadata: { provider: 'email' },
    created_at: new Date().toISOString(),
  };
  const calls: string[] = [];
  // Use the installed SDK including cookie chunking and session recovery. Only the HTTP boundary is simulated.
  const token = crypto.randomUUID();
  vi.stubGlobal('fetch', async (url: RequestInfo | URL, options?: RequestInit) => {
    const target = new URL(url instanceof Request ? url.url : String(url));
    const method = options?.method ?? 'GET';
    const path = target.pathname;
    expect(target.origin).toBe(base);
    calls.push(method + ' ' + path);
    if (path === '/auth/v1/token' && target.searchParams.get('grant_type') === 'password') {
      return Response.json({
        user,
        access_token: token,
        token_type: 'bearer',
        expires_in: 3600,
        refresh_token: crypto.randomUUID(),
      });
    }
    expect(new Headers(options?.headers).get('authorization')).toBe('Bearer ' + token);
    if (path === '/auth/v1/user') {
      if (method === 'PUT') user.user_metadata = JSON.parse(String(options?.body)).data;
      return Response.json(user);
    }
    if (path === '/auth/v1/logout') return new Response(null, { status: 204 });
    return new Response(null, { status: 404 });
  });
  function req(payload?: unknown) {
    return new Request('https://app.test/api/account', {
      method: payload ? 'POST' : 'GET',
      headers: {
        host: 'app.test',
        origin: 'https://app.test',
        'content-type': 'application/json',
        cookie: Array.from(jar, ([name, item]) => name + '=' + item.value).join('; '),
      },
      body: JSON.stringify(payload),
    });
  }
  expect(
    (await POST(req({ action: 'login', email: user.email, password: 'fixture-only' }))).status,
  ).toBe(200);
  expect(jar.size).toBeGreaterThan(0);
  expect([...jar.values()].every((item) => item.httpOnly)).toBe(true);
  const profile = {
    ...defaults('vi'),
    theme: 'night',
    hours: 5,
    startMinute: 1020,
    hat: 5,
    accessory: 8,
    route: ['HCM-0049'],
    slots: { 'HCM-0049': [1035, 1080] },
  };
  expect((await POST(req({ action: 'save', profile }))).status).toBe(200);
  expect((await (await GET(req())).json()).profile).toEqual(profile);
  expect((await POST(req({ action: 'logout' }))).status).toBe(200);
  expect((await (await GET(req())).json()).email).toBeNull();
  expect(calls).toEqual(
    expect.arrayContaining([
      'POST /auth/v1/token',
      'GET /auth/v1/user',
      'PUT /auth/v1/user',
      'POST /auth/v1/logout',
    ]),
  );
});
