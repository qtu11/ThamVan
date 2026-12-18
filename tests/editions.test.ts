import { beforeEach, expect, it, vi } from 'vitest';
import { currentEdition, invalidateEdition } from '@/lib/editions';

const mocks = vi.hoisted(() => ({ load: vi.fn() }));
vi.mock('server-only', () => ({}));
vi.mock('@/lib/staff', () => ({
  service: () => ({
    from: () => ({
      select: () => ({ order: () => ({ range: () => ({ abortSignal: mocks.load }) }) }),
    }),
  }),
}));

beforeEach(() => {
  invalidateEdition();
  mocks.load.mockReset();
});

it('serves the full base catalog between failed storage requests without blocking every map request', async () => {
  mocks.load.mockResolvedValueOnce({ error: 'offline' });
  const first = await currentEdition();
  const next = await currentEdition();
  expect(first.places.length).toBe(1500);
  expect(next.places).toBe(first.places);
  expect(mocks.load).toHaveBeenCalledTimes(1);
  mocks.load.mockResolvedValueOnce({ data: [], error: null });
  // Admin uses a strict read, not the public fallback.
  expect((await currentEdition(true)).places.length).toBe(1500);
  expect(mocks.load).toHaveBeenCalledTimes(2);
});

it('invalidates the failure cooldown after editorial changes', async () => {
  mocks.load.mockResolvedValueOnce({ error: 'offline' });
  await currentEdition();
  invalidateEdition();
  mocks.load.mockResolvedValueOnce({ data: [], error: null });
  await currentEdition();
  expect(mocks.load).toHaveBeenCalledTimes(2);
});
