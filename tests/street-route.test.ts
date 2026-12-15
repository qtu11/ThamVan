import { expect, it } from 'vitest';
import { roadRequests, parseRoad } from '@/lib/street-route';
import { defaults, timetable, type Place } from '@/lib/journey';

const sample = (id: string, lng: number | null) =>
  ({ id, topic: 'nature', point: lng ? { lng, lat: 10.76 } : null }) as Place;
const a = sample('A', 106.68),
  b = sample('B', 106.69),
  c = sample('C', 106.7),
  d = sample('D', 106.71);
it('keeps the visiting order, selects a walking network and skips gaps in the route', () => {
  const runs = roadRequests([b, a, sample('unknown', null), c, d], 0);
  expect(runs.map((r) => r.index)).toEqual([0, 3]);
  expect(runs[0].url).toContain('/routed-foot/');
  expect(runs[0].url).toContain('106.690000,10.760000;106.680000,10.760000');
  expect(roadRequests([a, b], 2)[0].url).toContain('/routed-car/');
  expect(roadRequests([a, sample('unknown', null), b], 0)).toEqual([]);
});
it('preserves turns and uses routing distance and duration in the itinerary', () => {
  const road = parseRoad(
    {
      code: 'Ok',
      routes: [
        {
          geometry: {
            type: 'LineString',
            coordinates: [
              [106.68, 10.76],
              [106.685, 10.77],
              [106.69, 10.76],
            ],
          },
          legs: [{ distance: 2910, duration: 1280 }],
        },
      ],
    },
    1,
  );
  expect(road.path[1]).toEqual({ lat: 10.77, lng: 106.685 });
  const times = timetable([a, b], defaults('vi'), undefined, { 1: road.legs[0] });
  expect(times[1].km).toBeCloseTo(2.91);
  expect(times[1].begin - times[0].finish).toBe(22);
});
it('rejects invalid routes instead of connecting stops by air', () => {
  expect(() => parseRoad({ code: 'NoRoute' }, 1)).toThrow();
  expect(() =>
    parseRoad(
      {
        code: 'Ok',
        routes: [
          {
            geometry: {
              type: 'LineString',
              coordinates: [
                [0, 0],
                [0, 91],
              ],
            },
            legs: [{ distance: 1, duration: 1 }],
          },
        ],
      },
      1,
    ),
  ).toThrow();
});
