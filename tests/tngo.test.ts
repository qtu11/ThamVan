import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { GET as places } from '@/app/api/places/route';
import { tngoStations, tngoCityCounts, nearestTngoStations, matchesTngoStation } from '@/lib/tngo';
import type { Detail } from '@/lib/journey';

describe('TNGo 253 bike stations integration', () => {
  it('contains all 253 unique stations with valid coordinates across cities', () => {
    expect(tngoStations).toHaveLength(253);
    expect(new Set(tngoStations.map((s) => s.id)).size).toBe(253);
    for (const s of tngoStations) {
      expect(Number.isFinite(s.lat) && s.lat !== 0).toBe(true);
      expect(Number.isFinite(s.lng) && s.lng !== 0).toBe(true);
      expect(s.name.length).toBeGreaterThan(0);
    }
    const counts = Object.fromEntries(tngoCityCounts.map((c) => [c.city, c.count]));
    expect(counts['Hồ Chí Minh']).toBe(57);
    expect(counts['Hà Nội']).toBe(146);
    expect(counts['Vũng Tàu']).toBe(46);
  });

  it('attaches nearest TNGo bike stations to HCMC attractions', async () => {
    const res = await places(new Request('http://localhost/api/places?id=HCM-0049&lang=vi'));
    expect(res.status).toBe(200);
    const detail = (await res.json()) as Detail;
    expect(detail.tngoStations?.length).toBe(3);
    expect(detail.tngoStations?.every((s) => s.km <= 2.0)).toBe(true);
  });

  it('returns full place detail for any TNGo station ID', async () => {
    const res = await places(new Request('http://localhost/api/places?id=TNGO-77&lang=vi'));
    expect(res.status).toBe(200);
    const station = (await res.json()) as Detail;
    expect(station.name).toContain('Hàm Nghi');
    expect(station.address).toContain('10 Hàm Nghi');
    expect(station.nearby?.length).toBeGreaterThanOrEqual(1);
    expect(station.tngoStations?.length).toBe(3);
    expect(station.tngoStations?.every((s) => s.id !== 'TNGO-77')).toBe(true);
  });

  it('matches stations by code, name, address, or city accent-insensitively', () => {
    const hamNghi = nearestTngoStations({ lat: 10.770983, lng: 106.705351 }, 1, 0.5)[0];
    expect(hamNghi?.id).toBe('TNGO-77');
    const st = tngoStations.find((s) => s.id === 'TNGO-77')!;
    expect(matchesTngoStation(st, 'ham nghi')).toBe(true);
    expect(matchesTngoStation(st, '001')).toBe(true);
  });
});
