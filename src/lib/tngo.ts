import rawStations from '@/data/tngo-stations.json' with { type: 'json' };
import { distance, fold, type Place, type Point } from './journey';

export type TngoStation = {
  id: string;
  stationId: string;
  code: string;
  name: string;
  title: string;
  address: string;
  city: string;
  lat: number;
  lng: number;
  sourceUrl: string;
};

export const tngoStations: TngoStation[] = rawStations as TngoStation[];

export const tngoCityCounts = (() => {
  const counts = new Map<string, number>();
  for (const s of tngoStations) {
    counts.set(s.city, (counts.get(s.city) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([city, count]) => ({ city, count }))
    .sort((a, b) => {
      if (a.city === 'Hồ Chí Minh') return -1;
      if (b.city === 'Hồ Chí Minh') return 1;
      return b.count - a.count;
    });
})();

const byId = new Map(tngoStations.map((s) => [s.id.toLowerCase(), s]));

export function findTngoStation(id: string): TngoStation | undefined {
  return byId.get(id.trim().toLowerCase());
}

export function nearestTngoStations(point: Point, limit = 3, maxKm = 2.0, excludeId?: string) {
  return tngoStations
    .filter((s) => s.id !== excludeId)
    .map((s) => ({ s, km: distance(point, { lat: s.lat, lng: s.lng }) }))
    .filter((x) => x.km <= maxKm)
    .sort((a, b) => a.km - b.km)
    .slice(0, limit)
    .map(({ s, km }) => ({
      id: s.id,
      code: s.code,
      name: s.name,
      title: s.title,
      address: s.address,
      city: s.city,
      lat: s.lat,
      lng: s.lng,
      km: Math.round(km * 100) / 100,
    }));
}

export function matchesTngoStation(s: TngoStation, query: string) {
  return fold([s.code, s.name, s.address, s.city].join(' ')).includes(fold(query));
}

export function tngoAsPlace(s: TngoStation): Place {
  return {
    id: s.id,
    name: `Trạm xe đạp TNGo ${s.title}`,
    address: s.address,
    area: s.city,
    topic: 'local',
    image: null,
    point: { lat: s.lat, lng: s.lng },
    verified: true,
  };
}
