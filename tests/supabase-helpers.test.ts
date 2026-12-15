import { afterEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { createClient as serverClient } from '@/utils/supabase/server';
import { createClient as proxyClient } from '@/utils/supabase/middleware';
import { cookies } from 'next/headers';
const captured = vi.hoisted(() => ({ options: null as unknown }));
vi.mock('server-only', () => ({}));
vi.mock('@supabase/ssr', () => ({
  createServerClient: (_url: string, _key: string, options: unknown) => {
    captured.options = options;
    return { auth: {} };
  },
}));
afterEach(() => vi.unstubAllEnvs());
function configure() {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://fixture.supabase.invalid');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_fixture');
}
function adapter() {
  return captured.options as {
    cookies: {
      setAll: (
        items: { name: string; value: string; options: { httpOnly: boolean; path: string } }[],
      ) => void;
    };
  };
}
const update = [
  { name: 'sb-fixture-auth-token', value: 'updated', options: { httpOnly: true, path: '/' } },
];
it('permits read-only Server Components while surfacing write failures in Route Handlers', async () => {
  configure();
  const jar = {
    getAll: () => [],
    set: () => {
      throw Error('read only');
    },
  };
  await serverClient(jar as unknown as Awaited<ReturnType<typeof cookies>>);
  expect(() => adapter().cookies.setAll(update)).not.toThrow();
  await serverClient(jar as unknown as Awaited<ReturnType<typeof cookies>>, true);
  expect(() => adapter().cookies.setAll(update)).toThrow('read only');
});
it('forwards refreshed cookies to both the request and final response without losing earlier chunks or nonce', () => {
  configure();
  const request = new NextRequest('https://app.test/vi/journey');
  const headers = new Headers(request.headers);
  headers.set('x-nonce', 'fixture-nonce');
  const session = proxyClient(request, headers);
  adapter().cookies.setAll(update);
  adapter().cookies.setAll([
    { name: 'sb-fixture-auth-token.1', value: 'second', options: { httpOnly: true, path: '/' } },
  ]);
  expect(request.cookies.get(update[0].name)?.value).toBe('updated');
  expect(session.response().cookies.get(update[0].name)).toMatchObject({
    value: 'updated',
    httpOnly: true,
    path: '/',
  });
  expect(session.response().cookies.get('sb-fixture-auth-token.1')?.value).toBe('second');
  expect(session.response().headers.get('x-middleware-request-cookie')).toContain('updated');
  expect(session.response().headers.get('x-middleware-request-x-nonce')).toBe('fixture-nonce');
});
