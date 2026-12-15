import { currentEdition } from '@/lib/editions';
import type { Place } from '@/lib/journey';
import { roadRequests, parseRoad } from '@/lib/street-route';

const cache = new Map<string, { until: number; result: unknown }>();
const pending = new Map<string, Promise<unknown>>();
let nextSlot = 0;
async function load(url: string, count: number) {
  const wait = Math.max(0, nextSlot - Date.now());
  if (wait > 3000) return null;
  nextSlot = Date.now() + wait + 1100;
  if (wait) await new Promise((resolve) => setTimeout(resolve, wait));
  const res = await fetch(url, {
    headers: { 'User-Agent': 'ThamVan/2.0 (Ho Chi Minh City trip planner)' },
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(11000),
  });
  if (!res.ok) throw Error('Route unavailable');
  const json = await res.json();
  parseRoad(json, count);
  const route = json.routes[0];
  const result = {
    code: 'Ok',
    routes: [
      {
        geometry: route.geometry,
        legs: route.legs.map(({ distance, duration }: { distance: number; duration: number }) => ({
          distance,
          duration,
        })),
      },
    ],
  };
  if (cache.size >= 80) cache.delete(cache.keys().next().value!);
  cache.set(url, { until: Date.now() + 1800000, result });
  return result;
}
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const mode = params.get('mode');
  const ids = (params.get('stops') ?? '').split(',');
  const invalid = () => Response.json({ error: 'Invalid route' }, { status: 400 });
  if (
    (mode !== 'car' && mode !== 'foot') ||
    ids.length < 2 ||
    ids.length > 14 ||
    new Set(ids).size !== ids.length
  )
    return invalid();
  const directory = new Map((await currentEdition()).places.map((p) => [p.id, p]));
  const rows = ids.map((id) => directory.get(id)).filter((p): p is Place => !!p?.point);
  if (rows.length !== ids.length) return invalid();
  const [{ url, count }] = roadRequests(rows, mode === 'car' ? 2 : 0);
  try {
    const saved = cache.get(url);
    if (saved && saved.until > Date.now()) return Response.json(saved.result);
    let work = pending.get(url);
    if (!work) {
      work = load(url, count).finally(() => pending.delete(url));
      pending.set(url, work);
    }
    const data = await work;
    if (!data)
      return Response.json({ error: 'Busy' }, { status: 429, headers: { 'Retry-After': '4' } });
    return Response.json(data);
  } catch {
    return Response.json({ error: 'No route' }, { status: 502 });
  }
}
