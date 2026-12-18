import { centre, type Point, type Place } from './journey';
export type View = { lat: number; lng: number; zoom: number };
export type Size = { width: number; height: number };
export type Pixel = { x: number; y: number };
export type Mark = Pixel & { p: Place; index: number };
export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));
export const pixels = (zoom: number) => 256 * 2 ** zoom;
export function world({ lat, lng }: Point, zoom: number): Pixel {
  const side = pixels(zoom);
  const phi = (clamp(lat, -85.05112878, 85.05112878) * Math.PI) / 180;
  return {
    x: ((lng + 180) / 360) * side,
    y: ((1 - Math.asinh(Math.tan(phi)) / Math.PI) * side) / 2,
  };
}
export function coordinates({ x, y }: Pixel, zoom: number): View {
  const side = pixels(zoom);
  return {
    lng: (((((x / side) * 360) % 360) + 360) % 360) - 180,
    lat: (Math.atan(Math.sinh(Math.PI * (1 - 2 * clamp(y / side, 0, 1)))) * 180) / Math.PI,
    zoom,
  };
}
export function screen(p: Point, view: View, size: Size): Pixel {
  const pos = world(p, view.zoom),
    c = world(view, view.zoom);
  const side = pixels(view.zoom),
    dx = pos.x - c.x;
  return {
    x: dx - Math.round(dx / side) * side + size.width / 2,
    y: pos.y - c.y + size.height / 2,
  };
}
export const metersPerPixel = (view: View) =>
  (40075016.686 * Math.cos((view.lat * Math.PI) / 180)) / pixels(view.zoom);
export function shift(view: View, dx: number, dy: number) {
  const c = world(view, view.zoom);
  return coordinates({ x: c.x + dx, y: c.y + dy }, view.zoom);
}
export function centerOn(p: Point, zoom: number, dy = 0) {
  // Allow room for the place card below a selected pin. Do not carry GPS metadata into the map.
  return shift({ lat: p.lat, lng: p.lng, zoom }, 0, dy);
}
export function fit(points: Point[], size: Size, reserved = 0): View {
  if (!points.length) return { ...centre, zoom: 15 };
  const coords = points.map((p) => world(p, 0));
  let west = Infinity,
    east = -Infinity,
    north = Infinity,
    south = -Infinity;
  for (const { x, y } of coords) {
    west = Math.min(west, x);
    east = Math.max(east, x);
    north = Math.min(north, y);
    south = Math.max(south, y);
  }
  const width = Math.max(60, size.width - 150),
    height = Math.max(45, size.height - 170 - reserved);
  const zoom = clamp(Math.log2(Math.min(width / (east - west), height / (south - north))), 3, 16);
  const mid = coordinates({ x: (west + east) / 2, y: (north + south) / 2 }, 0);
  return centerOn(mid, zoom, reserved / 2);
}
export function groupsFor(marks: Mark[], selected: string, route: boolean, stopOrder?: ReadonlyMap<string, number>) {
  // Merge close pins, including duplicate coordinates. Every pin remains reachable via the group list.
  const bins = new Map<string, Mark[][]>(),
    result: Mark[][] = [];
  const gap = route ? 53 : 88;
  const ordered = marks
    .slice()
    .sort(
      (a, b) =>
        Number(!!stopOrder?.has(b.p.id)) - Number(!!stopOrder?.has(a.p.id)) ||
        Number(b.p.id === selected) - Number(a.p.id === selected) ||
        (stopOrder?.get(a.p.id) ?? 0) - (stopOrder?.get(b.p.id) ?? 0) ||
        Number(!!b.p.image) - Number(!!a.p.image) ||
        a.index - b.index,
    );
  for (const mark of ordered) {
    const x = Math.floor(mark.x / gap),
      y = Math.floor(mark.y / gap);
    let group: Mark[] | undefined;
    for (let dx = -1; dx <= 1 && !group; dx++)
      for (let dy = -1; dy <= 1 && !group; dy++) {
        group = bins
          .get([x + dx, y + dy].join())
          ?.find(([other]) => Math.hypot(other.x - mark.x, other.y - mark.y) < gap);
      }
    if (group) {
      group.push(mark);
      continue;
    }
    const k = [x, y].join(),
      items = bins.get(k) ?? [];
    const first = [mark];
    items.push(first);
    bins.set(k, items);
    result.push(first);
  }
  return result;
}
/** Prioritize trip pins; colliding nearby places stay reachable in the same cluster. */
export function journeyGroups(marks: Mark[], selected: string, stopOrder: ReadonlyMap<string, number>) {
  if (!stopOrder.size) return groupsFor(marks, selected, false);
  return groupsFor(marks, selected, true, stopOrder);
}
export function localTiles(view: View, size: Size, maxZoom = 19) {
  const z = clamp(Math.floor(view.zoom), 3, maxZoom),
    tile = 256 * 2 ** (view.zoom - z),
    max = 2 ** z;
  const c = world(view, z),
    left = c.x / 256 - size.width / (2 * tile),
    top = c.y / 256 - size.height / (2 * tile);
  const tiles = [];
  for (let x = Math.floor(left); x < left + size.width / tile; x++) {
    for (let y = Math.max(0, Math.floor(top)); y < Math.min(max, top + size.height / tile); y++) {
      const id = [z, ((x % max) + max) % max, y].join('/');
      tiles.push({ id, x: (x - left) * tile, y: (y - top) * tile, tile });
    }
  }
  return tiles;
}
