import { describe, expect, it } from 'vitest';
import { defaults, profileSchema } from '@/lib/journey';
import { wardrobe, shuffleLook } from '@/lib/wardrobe';
import { landing, constrain, inFlight } from '@/lib/flight';

describe('Thám Văn companion', () => {
  it('upgrades existing accounts without changing their old palette, name or trip', () => {
    const legacy: Partial<ReturnType<typeof defaults>> = {
      ...defaults('vi'),
      name: 'An',
      coat: 3,
      hair: 2,
      face: 1,
      accessory: 3,
      route: ['HCM-0049'],
    };
    for (const key of ['motion', 'size', 'dye', 'hat', 'outfit', 'skin', 'prop'] as const)
      delete legacy[key];
    expect(profileSchema.parse(legacy)).toEqual({ ...defaults('vi'), ...legacy });
  });
  it('accepts each available style but rejects invalid indices and modes', () => {
    const user = defaults('zh');
    for (const [key, n] of Object.entries(wardrobe)) {
      for (let i = 0; i < n; i++)
        expect(profileSchema.safeParse({ ...user, [key]: i }).success).toBe(true);
      for (const bad of [-1, 0.5, n])
        expect(profileSchema.safeParse({ ...user, [key]: bad }).success).toBe(false);
    }
    expect(profileSchema.safeParse({ ...user, size: 'xl' }).success).toBe(false);
    expect(profileSchema.safeParse({ ...user, motion: 'turbo' }).success).toBe(false);
    expect(profileSchema.safeParse({ ...user, ...shuffleLook() }).success).toBe(true);
  });
  const box = { width: 320, top: 64, bottom: 547 };
  it('reacts to scroll direction and speed and recovers the original position', () => {
    const spot = landing(box, false, 0.5, 88);
    expect(inFlight(spot, 1, 1, box).y).toBeLessThan(spot.y);
    expect(inFlight(spot, -1, 1, box).y).toBeGreaterThan(spot.y);
    expect(inFlight(spot, -1, 1, box).height).toBeLessThan(inFlight(spot, -0.25, 1, box).height);
    expect(inFlight(spot, 2, 0, box)).toEqual(spot);
    expect(inFlight(spot, 0, 1, box)).toEqual(spot);
  });
  it('bounds drag and fast flight between header and bottom navigation', () => {
    for (const left of [true, false])
      for (const y of [-300, 150, 440, 900])
        for (const v of [-4, 0, 4]) {
          const at = constrain({ x: left ? -45 : 410, y, height: 92 }, box);
          const next = inFlight(at, v, 1, box);
          expect(next.x - next.height * 0.4).toBeGreaterThan(0);
          expect(next.x + next.height * 0.4).toBeLessThan(box.width);
          expect(next.y - next.height / 2).toBeGreaterThanOrEqual(box.top);
          expect(next.y + next.height / 2).toBeLessThanOrEqual(box.bottom);
        }
  });
});
