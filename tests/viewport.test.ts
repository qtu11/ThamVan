import { describe, it, expect } from 'vitest';
import { centre, type Place } from '@/lib/journey';
import {
  world,
  coordinates,
  fit,
  groupsFor,
  journeyGroups,
  metersPerPixel,
  localTiles,
  screen,
  centerOn,
  shift,
} from '@/lib/viewport';

const size = { width: 660, height: 510 };
const market = { lat: 10.772571, lng: 106.698017 },
  palace = { lat: 10.777017, lng: 106.695403 };
describe('Tham Van map', () => {
  it('projects and recovers actual longitude and latitude at street zoom', () => {
    for (const p of [market, palace, { lat: -10.25, lng: -73.27 }]) {
      const point = coordinates(world(p, 15.5), 15.5);
      expect(point.lat).toBeCloseTo(p.lat, 8);
      expect(point.lng).toBeCloseTo(p.lng, 8);
    }
  });
  it('preserves distance ratios and keeps north up', () => {
    const v = centerOn(market, 16);
    expect(metersPerPixel(v)).toBeCloseTo(2.35, 1);
    expect(screen(palace, v, size).y).toBeLessThan(size.height / 2);
    expect(screen(market, shift(v, 41, 23), size).x).toBeCloseTo(size.width / 2 - 41, 5);
  });
  it('reserves space for the preview when fitting a route', () => {
    const list = [market, palace, { lat: 10.779981, lng: 106.700021 }];
    for (const box of [size, { width: 285, height: 460 }]) {
      const v = fit(list, box, 159);
      for (const point of list) {
        const { x, y } = screen(point, v, box);
        expect(x).toBeGreaterThan(49);
        expect(x).toBeLessThan(box.width - 49);
        expect(y).toBeGreaterThan(70);
        expect(y).toBeLessThan(box.height - 190);
      }
    }
  });
  it('does not invent a GPS origin for an empty map or duplicate a grouped point', () => {
    expect(fit([], size)).toMatchObject(centre);
    const marks = [40, 40, 45, 180].map((x, index) => ({
      x,
      y: 40,
      index,
      p: { id: String(index), image: null } as Place,
    }));
    const groups = groupsFor(marks, '1', false);
    expect(groups).toHaveLength(2);
    expect(groups[0][0].p.id).toBe('1');
    expect(
      groups
        .flat()
        .map((m) => m.index)
        .sort(),
    ).toEqual([0, 1, 2, 3]);
  });
  it('only requests visible raster tiles within the world', () => {
    const tiles = localTiles(centerOn(market, 15.2), size);
    expect(tiles.length).toBeGreaterThan(1);
    for (const tile of tiles) {
      expect(tile.x + tile.tile).toBeGreaterThan(0);
      expect(tile.y + tile.tile).toBeGreaterThan(0);
      expect(tile.x).toBeLessThan(size.width);
      expect(tile.y).toBeLessThan(size.height);
      expect(tile.id).toMatch(/^15\/\d+\/\d+$/);
    }
  });
  it('keeps nearby points reachable when their pins collide with an itinerary stop', () => {
    const marks = [40, 41, 42, 150].map((x, index) => ({
      x, y: 40, index, p: { id: String(index), image: null } as Place,
    }));
    const groups = journeyGroups(marks, '', new Map([['1', 1]]));
    expect(groups.flat().map((m) => m.p.id).sort()).toEqual(['0', '1', '2', '3']);
    expect(groups.find((group) => group[0].p.id === '1')?.map((m) => m.p.id).sort()).toEqual(['0', '1', '2']);
    expect(groups.find((group) => group[0].p.id === '3')).toHaveLength(1);
    // Selecting context must still retain the route marker and all of its members.
    expect(journeyGroups(marks, '0', new Map([['1', 1]]))[0].map((m) => m.p.id).sort()).toEqual(['0', '1', '2']);
  });
});
