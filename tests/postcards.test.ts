import { describe, expect, it, vi } from 'vitest';
import { companionName } from '@/lib/locale-copy';
import { catalog } from '@/lib/catalog';
import { defaults, profileSchema, timetable } from '@/lib/journey';
import { postcard } from '@/lib/postcards';
import { splitLegs, roadRequests } from '@/lib/street-route';

vi.mock('server-only', () => ({}));
const user = defaults('vi');
it('uses the mascot brand for new and legacy profiles, retaining personal names', () => {
  expect(user.name).toBe('Thám Văn');
  expect(defaults('en').name).toBe('SaiGonPass');
  expect(companionName('Mây', 'vi', 'en')).toBe('SaiGonPass');
  expect(companionName('Thám Văn', 'vi', 'en')).toBe('SaiGonPass');
  expect(companionName('SaiGonPass', 'en', 'vi')).toBe('Thám Văn');
  expect(companionName('Linh', 'vi', 'en')).toBe('Linh');
});
describe('SaigonPass route gallery', () => {
  it.each([
    ['footprints', 6],
    ['taste', 5],
    ['architecture', 6],
    ['soul', 6],
    ['thousand', 5],
  ] as const)('opens %s with unique, mapped stops and a valid profile', (id, count) => {
    const { stops, patch } = postcard(id, catalog, user);
    const route = stops.map((p) => p.id);
    const profile = profileSchema.parse({ ...user, ...patch, route });
    expect(new Set(route).size).toBe(count);
    expect(stops.every((p) => p.point)).toBe(true);
    const days = timetable(stops, profile);
    expect(days.filter((d) => d.conflict).map((d) => d.p.name)).toEqual([]);
    expect(
      days.every(
        (d, i) => d.begin >= (i ? days[i - 1].finish : profile.startMinute) && d.finish > d.begin,
      ),
    ).toBe(true);
    expect(Object.keys(profile.slots)).toEqual(route);
  });
  it('preserves the food exclusion even when switching themes', () => {
    const r = { ...user, answers: { t07: ['t07-b'], t01: ['t01-f'] } };
    const { stops, patch } = postcard('taste', catalog, r);
    expect(stops.every((p) => !['food', 'cafe'].includes(p.topic))).toBe(true);
    expect(patch.answers).toEqual({ t07: ['t07-b'] });
  });
  it('skips unpublished stops without leaving orphaned times', () => {
    const { stops, patch } = postcard('footprints', [], user);
    expect(stops).toHaveLength(0);
    expect(patch.slots).toEqual({});
  });
});
describe('Route insets', () => {
  it('keeps all 19 legs on a 20-stop itinerary', () => {
    const rows = catalog.filter((p) => p.point).slice(0, 20);
    const requests = roadRequests(rows, 0);
    expect(requests.map((r) => [r.index, r.count])).toEqual([
      [0, 13],
      [13, 6],
    ]);
    expect(decodeURIComponent(requests[1].api)).toContain('stops=' + rows[13].id + ',');
  });
  it('keeps the return leg of a route which doubles back over itself', () => {
    const path = [0, 1, 2, 1, 0, 1].map((x) => ({ lat: 10.78, lng: 106.7 + x * 0.001 }));
    const legs = [2, 2, 1].map((km) => ({ km, minutes: km * 12 }));
    expect(splitLegs({ path, legs })).toEqual([path.slice(0, 3), path.slice(2, 5), path.slice(4)]);
  });
  it('does not draw a segment between coincident locations', () => {
    const path = [
      { lat: 10.71, lng: 106.7 },
      { lat: 10.72, lng: 106.7 },
    ];
    expect(
      splitLegs({
        path,
        legs: [
          { km: 0, minutes: 1 },
          { km: 1, minutes: 8 },
        ],
      }),
    ).toEqual([[path[0]], path]);
  });
});
