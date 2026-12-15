import { createSign, generateKeyPairSync } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { authDestination, authReturnCookie } from '@/lib/auth-return';
import { clearGoogleJwksCache, googleOAuthCookie } from '@/lib/google-oauth';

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
import { GET as googleCallbackRoute } from '@/app/auth/google/callback/route';
import { isPublicPath } from '@/lib/access-policy';

const site = 'http://localhost:3000';
const account = site + '/api/account';
const callbackUrl = site + '/api/auth/callback';
const googleCallbackUrl = site + '/auth/google/callback';
const authHost = 'https://example.supabase.co';
const googleClientId = 'fixture-google-client.apps.googleusercontent.com';
const googleClientSecret = 'fixture-google-client-secret';
const fixtureAccount = {
  id: '77f01d8b-ea39-498c-b228-933cfa444b5c',
  email: 'traveler@example.com',
  email_confirmed_at: '2026-01-01T00:00:00.000Z',
  aud: 'authenticated',
  role: 'authenticated',
  app_metadata: {},
  user_metadata: {},
  created_at: '2026-01-01T00:00:00.000Z',
};

const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'test-kid-1', use: 'sig', alg: 'RS256' };

function makeIdToken(overrides: Record<string, unknown>) {
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', kid: 'test-kid-1', typ: 'JWT' })).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(
    JSON.stringify({
      iss: 'https://accounts.google.com',
      aud: googleClientId,
      sub: 'google-sub-123',
      email: fixtureAccount.email,
      email_verified: true,
      name: 'Traveler',
      iat: now,
      exp: now + 300,
      ...overrides,
    }),
  ).toString('base64url');
  const signer = createSign('RSA-SHA256');
  signer.update(`${header}.${payload}`);
  const sig = signer.sign(privateKey).toString('base64url');
  return `${header}.${payload}.${sig}`;
}

function signIn(data: object, origin = site) {
  return POST(
    new Request(account, {
      method: 'POST',
      headers: { origin, host: 'localhost:3000', 'content-type': 'application/json' },
      body: JSON.stringify(data),
    }),
  );
}

beforeEach(() => {
  cookieJar.clear();
  clearGoogleJwksCache();
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', authHost);
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'test-publishable-key');
  vi.stubEnv('SUPABASE_SECRET_KEY', 'test-secret-key');
  vi.stubEnv('AUTH_GOOGLE_ENABLED', 'true');
  vi.stubEnv('GOOGLE_CLIENT_ID', googleClientId);
  vi.stubEnv('GOOGLE_CLIENT_SECRET', googleClientSecret);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('authentication', () => {
  it('completes direct Google OAuth PKCE flow without Supabase Google provider and mints session cookies', async () => {
    const start = await signIn({ action: 'google', lang: 'en', next: '/en/journey' });
    expect(start.status).toBe(200);
    const url = new URL((await start.json()).url);
    expect(url.origin).toBe('https://accounts.google.com');
    expect(url.pathname).toBe('/o/oauth2/v2/auth');
    expect(url.searchParams.get('client_id')).toBe(googleClientId);
    expect(url.searchParams.get('redirect_uri')).toBe(googleCallbackUrl);
    expect(url.searchParams.get('code_challenge_method')).toBe('S256');
    expect(isPublicPath('/auth/google/callback')).toBe(true);
    const state = url.searchParams.get('state')!;
    const nonce = url.searchParams.get('nonce')!;
    expect(state.length).toBeGreaterThan(16);
    expect(nonce.length).toBeGreaterThan(16);
    expect(cookieJar.get(authReturnCookie)).toBe('/en/journey');
    expect(cookieJar.has(googleOAuthCookie)).toBe(true);

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
        const target = new URL(input instanceof Request ? input.url : String(input));
        if (target.href === 'https://oauth2.googleapis.com/token') {
          const params = new URLSearchParams(String(init?.body));
          expect(params.get('code')).toBe('google-auth-code');
          expect(params.get('client_id')).toBe(googleClientId);
          expect(params.get('client_secret')).toBe(googleClientSecret);
          expect(params.get('redirect_uri')).toBe(googleCallbackUrl);
          expect(params.get('code_verifier')).toEqual(expect.any(String));
          return Response.json({ id_token: makeIdToken({ nonce }) });
        }
        if (target.href === 'https://www.googleapis.com/oauth2/v3/certs') {
          return Response.json({ keys: [jwk] });
        }
        if (target.origin === authHost && target.pathname === '/auth/v1/admin/generate_link') {
          expect(JSON.parse(String(init?.body))).toMatchObject({
            type: 'magiclink',
            email: fixtureAccount.email,
          });
          return Response.json({
            ...fixtureAccount,
            action_link: authHost + '/auth/v1/verify?token=hashed-token-1&type=magiclink',
            email_otp: '123456',
            hashed_token: 'hashed-token-1',
            redirect_to: site,
            verification_type: 'magiclink',
          });
        }
        if (target.origin === authHost && target.pathname === '/auth/v1/admin/users/' + fixtureAccount.id) {
          return Response.json(fixtureAccount);
        }
        if (target.origin === authHost && target.pathname === '/auth/v1/verify') {
          expect(JSON.parse(String(init?.body))).toMatchObject({
            token_hash: 'hashed-token-1',
            type: 'magiclink',
          });
          return Response.json({
            access_token: 'fixture-token',
            refresh_token: 'fixture-refresh',
            token_type: 'bearer',
            expires_in: 3600,
            user: fixtureAccount,
          });
        }
        throw new Error('Unexpected fetch: ' + target.href);
      }),
    );

    const end = await googleCallbackRoute(
      new Request(`${googleCallbackUrl}?code=google-auth-code&state=${encodeURIComponent(state)}`),
    );
    expect(end.status).toBe(303);
    expect(end.headers.get('location')).toBe('/en/journey');
    expect(cookieJar.has(authReturnCookie)).toBe(false);
    expect(cookieJar.has(googleOAuthCookie)).toBe(false);
    expect([...cookieJar.entries()].some(([key, value]) => key.startsWith('sb-') && !!value)).toBe(true);
  });

  it('rejects mismatched OAuth state and prevents session minting', async () => {
    const start = await signIn({ action: 'google', lang: 'vi', next: '/vi/dashboard' });
    expect(start.status).toBe(200);
    const end = await googleCallbackRoute(
      new Request(`${googleCallbackUrl}?code=google-auth-code&state=wrong-state`),
    );
    expect(end.status).toBe(303);
    expect(end.headers.get('location')).toBe('/vi/auth/login?next=%2Fvi%2Fdashboard&error=callback');
    expect(cookieJar.has(googleOAuthCookie)).toBe(false);
    expect([...cookieJar.keys()].some((k) => k.startsWith('sb-'))).toBe(false);
  });

  it('reports a disabled Google provider when credentials or flag are missing and rejects cross-origin requests', async () => {
    vi.stubEnv('AUTH_GOOGLE_ENABLED', 'false');
    const disabled = await signIn({ action: 'google' });
    expect(disabled.status).toBe(503);
    expect(await disabled.json()).toEqual({ error: 'googleDisabled' });
    expect(cookieJar.size).toBe(0);

    vi.stubEnv('AUTH_GOOGLE_ENABLED', 'true');
    vi.stubEnv('GOOGLE_CLIENT_ID', '');
    const missingCreds = await signIn({ action: 'google' });
    expect(missingCreds.status).toBe(503);
    expect(await missingCreds.json()).toEqual({ error: 'googleDisabled' });

    expect((await signIn({ action: 'google' }, 'https://example.com')).status).toBe(403);
  });

  it('keeps password sign-in and email PKCE callback available', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: string) => {
      const url = new URL(input);
      if (url.pathname === '/auth/v1/signup') {
        return Response.json({ user: fixtureAccount, session: null });
      }
      if (url.searchParams.get('grant_type') === 'password') {
        return Response.json({
          access_token: 'fixture-token',
          refresh_token: 'fixture-refresh',
          token_type: 'bearer',
          expires_in: 3600,
          user: fixtureAccount,
        });
      }
      expect(url.pathname).toBe('/auth/v1/token');
      expect(url.searchParams.get('grant_type')).toBe('pkce');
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

    const reg = await signIn({
      action: 'register',
      email: fixtureAccount.email,
      password: 'fixture-password',
      lang: 'vi',
      next: '/vi/explore',
    });
    expect(reg.status).toBe(200);
    expect(await reg.json()).toEqual({ confirm: true });

    const emailCb = await callback(new Request(callbackUrl + '?code=email-pkce-code'));
    expect(emailCb.status).toBe(303);
    expect(emailCb.headers.get('location')).toBe('/vi/explore');
  });

  it('returns a cancellation to the localized login and restricts post-login destinations', async () => {
    cookieJar.set(authReturnCookie, '/zh/places/HCM-0001');
    const response = await googleCallbackRoute(
      new Request(googleCallbackUrl + '?error=access_denied&state=any'),
    );
    const location = new URL(response.headers.get('location')!, site);
    expect(location.pathname).toBe('/zh/auth/login');
    expect(location.searchParams.get('error')).toBe('cancelled');
    expect(location.searchParams.get('next')).toBe('/zh/places/HCM-0001');
    expect(authDestination('zh', 'https://example.com/en/journey')).toBe('/zh/explore');
    expect(authDestination('en', '/en/auth/login')).toBe('/en/explore');
  });
});
