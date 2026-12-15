import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

it('validates objects without probing or compiling dynamic code under CSP', async () => {
  vi.resetModules();
  const blockedFunction = vi.fn(() => {
    throw new EvalError('Dynamic code blocked by CSP');
  });
  vi.stubGlobal('Function', blockedFunction);
  const { z } = await import('@/lib/validation');
  const schema = z.object({ name: z.string().min(1), count: z.number().int() });

  expect(schema.parse({ name: 'ThamVan', count: 1 })).toEqual({ name: 'ThamVan', count: 1 });
  expect(schema.safeParse({ name: '', count: 1.5 }).success).toBe(false);
  expect(blockedFunction).not.toHaveBeenCalled();
});
