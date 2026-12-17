import { distance, type Place, type Point } from './journey';

export type RoadLeg = { km: number; minutes: number };
export type Road = { path: Point[]; legs: RoadLeg[] };
export function roadRequests(rows: Place[], mode: number) {
  const runs: { index: number; coords: string[] }[] = [];
  rows.forEach(({ point }, index) => {
    if (!point) return;
    if (!rows[index - 1]?.point) runs.push({ index, coords: [] });
    // The route endpoint accepts 14 stops per call. Reuse the last
    // waypoint so the first leg of the next request connects to the last.
    const previous = runs.at(-1)!;
    if (previous.coords.length === 14)
      runs.push({ index: index - 1, coords: [previous.coords.at(-1)!] });
    runs.at(-1)!.coords.push(point.lng.toFixed(6) + ',' + point.lat.toFixed(6));
  });
  return runs
    .filter((r) => r.coords.length > 1)
    .map(({ index, coords }) => ({
      index,
      count: coords.length - 1,
      api:
        '/api/route?mode=' +
        (mode === 0 ? 'foot' : 'car') +
        '&stops=' +
        encodeURIComponent(
          rows
            .slice(index, index + coords.length)
            .map((p) => p.id)
            .join(','),
        ),
      url:
        'https://routing.openstreetmap.de/routed-' +
        (mode === 0 ? 'foot' : 'car') +
        '/route/v1/driving/' +
        coords.join(';') +
        '?overview=full&geometries=geojson&steps=false&radiuses=' +
        coords.map(() => 250).join(';'),
    }));
}
export function parseRoad(data: unknown, count: number): Road {
  const result = data as {
    code?: string;
    routes?: {
      geometry?: { type: string; coordinates: number[][] };
      legs?: { distance: number; duration: number }[];
    }[];
  };
  const route = result?.routes?.[0],
    geometry = route?.geometry;
  if (
    result?.code !== 'Ok' ||
    geometry?.type !== 'LineString' ||
    !Array.isArray(geometry.coordinates) ||
    geometry.coordinates.length < 2 ||
    !Array.isArray(route?.legs) ||
    route.legs.length !== count
  )
    throw Error('Missing route');
  return {
    path: geometry.coordinates.map(([lng, lat]) => {
      if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        Math.abs(lat) > 90 ||
        Math.abs(lng) > 180
      )
        throw Error('Invalid coordinate');
      return { lat, lng };
    }),
    legs: route.legs.map(({ distance, duration }) => {
      if (!Number.isFinite(distance) || !Number.isFinite(duration) || distance < 0 || duration < 0)
        throw Error('Invalid leg');
      return { km: distance / 1000, minutes: Math.max(1, Math.ceil(duration / 60)) };
    }),
  };
}

// The full geometry includes repeated intersections and U-turns. Split by
// cumulative distance instead of matching each stop to the closest vertex.
export function splitLegs({ path, legs }: Road): Point[][] {
  const lengths = [0];
  for (let i = 1; i < path.length; i++)
    lengths.push(lengths[i - 1] + distance(path[i - 1], path[i]));
  const scale = lengths.at(-1)! / (legs.reduce((total, leg) => total + leg.km, 0) || 1);
  let target = 0,
    cursor = 0;
  return legs.map(({ km }, i) => {
    const start = cursor;
    target += km * scale;
    if (i === legs.length - 1) cursor = path.length - 1;
    else
      while (cursor + 1 < path.length && (lengths[cursor] + lengths[cursor + 1]) / 2 <= target)
        cursor++;
    return path.slice(start, cursor + 1);
  });
}
