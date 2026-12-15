import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { authDestination, authReturnCookie } from '@/lib/auth-return';

const cookieJar = vi.hoisted(() => new Map<string, string>());
vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => ({ value: cookieJar.get(name) }),
    getAll: () => Array.from(cookieJar, ([name, value]) => ({ name, value })),
    set: (name: string, value: string) => cookieJar.set(name, value),
    delete: (name: string) => cookieJar.delete(name),
  }),
}));

import { POST } from '@/app/api/account/route';
import { GET as callback } from '@/app/api/auth/callback/route';

const site = 'http://localhost:3000';
const account = site + '/api/account';
const callbackUrl = site + '/api/auth/callback';
const authHost = 'https://example.supabase.co';
const fixtureAccount = {
  id: '77f01d8b-ea39-498c-b228-933cfa444b5c',
  email: 'traveler@example.com',
  aud: 'authenticated',
  role: 'authenticated',
  app_metadata: {},
  user_metadata: {},
  created_at: '2026-01-01T00:00:00.000Z',
};

function signIn(data: object, origin = site) {
  return POST(new Request(account, {
    method: 'POST',
    headers: { origin, host: 'localhost:3000', 'content-type': 'application/json' },
    body: JSON.stringify(data),
  }));
}

beforeEach(() => {
  cookieJar.clear();
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', authHost);
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'test-publishable-key');
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('authentication', () => {
  it('starts a PKCE flow and returns to the requested localized page after exchange', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: string, init?: RequestInit) => {
      const url = new URL(input);
      if (url.pathname === '/auth/v1/settings') return Response.json({ external: { google: true } });
      expect(url.pathname).toBe('/auth/v1/token');
      expect(url.searchParams.get('grant_type')).toBe('pkce');
      expect(JSON.parse(String(init?.body))).toMatchObject({
        auth_code: 'fixture-code',
        code_verifier: expect.any(String),
      });
      return Response.json({
        access_token: 'fixture-token',
        refresh_token: 'fixture-refresh',
        token_type: 'bearer',
        expires_in: 3600,
        user: fixtureAccount,
      });
    }));
    const start = await signIn({ action: 'google', lang: 'en', next: '/en/journey' });
    expect(start.status).toBe(200);
    const url = new URL((await start.json()).url);
    expect(url.origin).toBe(authHost);
    expect(url.searchParams.get('provider')).toBe('google');
    expect(url.searchParams.get('redirect_to')).toBe(callbackUrl);
    expect(url.searchParams.get('code_challenge_method')).toBe('s256');
    expect(cookieJar.get(authReturnCookie)).toBe('/en/journey');
    expect([...cookieJar.keys()].some((key) => key.endsWith('-code-verifier'))).toBe(true);

    const end = await callback(new Request(callbackUrl + '?code=fixture-code'));
    expect(end.status).toBe(303);
    expect(end.headers.get('location')).toBe('/en/journey');
    expect(cookieJar.has(authReturnCookie)).toBe(false);
    expect([...cookieJar.entries()].some(([key, value]) => key.startsWith('sb-') && !!value)).toBe(true);
  });

  it('reports a disabled Google provider and rejects requests from another origin', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ external: { google: false } })));
    const disabled = await signIn({ action: 'google' });
    expect(disabled.status).toBe(503);
    expect(await disabled.json()).toEqual({ error: 'googleDisabled' });
    expect(cookieJar.size).toBe(0);
    expect((await signIn({ action: 'google' }, 'https://example.com')).status).toBe(403);
  });

  it('keeps password sign-in available', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: string) => {
      expect(new URL(input).searchParams.get('grant_type')).toBe('password');
      return Response.json({
        access_token: 'fixture-token',
        refresh_token: 'fixture-refresh',
        token_type: 'bearer',
        expires_in: 3600,
        user: fixtureAccount,
      });
    }));
    const response = await signIn({ action: 'login', email: fixtureAccount.email, password: 'fixture-password' });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ confirm: false });
  });

  it('returns a cancellation to the localized login and restricts post-login destinations', async () => {
    cookieJar.set(authReturnCookie, '/zh/places/HCM-0001');
    const response = await callback(new Request(callbackUrl + '?error=access_denied'));
    const location = new URL(response.headers.get('location')!, site);
    expect(location.pathname).toBe('/zh/auth/login');
    expect(location.searchParams.get('error')).toBe('cancelled');
    expect(location.searchParams.get('next')).toBe('/zh/places/HCM-0001');
    expect(authDestination('zh', 'https://example.com/en/journey')).toBe('/zh/explore');
    expect(authDestination('en', '/en/auth/login')).toBe('/en/explore');
  });
});
