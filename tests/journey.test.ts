import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { hcmPlaces } from '@/data/hcm-places';
import decisions from '@/data/place-verification.json';
import {
  defaults,
  commonGround,
  plan,
  planRecommendation,
  themeTopics,
  timetable,
  fold,
  profileSchema,
  type Place,
  resolveCode,
  distance,
} from '@/lib/journey';
import { brand } from '@/lib/locale-copy';
import { isPublicPath } from '@/lib/access-policy';
const sample = ['food', 'nature', 'culture', 'faith', 'food', 'cafe', 'nature'].map((topic, i) => ({
  id: 'HCM-000' + i,
  topic,
  point: { lat: 10.772 + i * 0.001, lng: 106.6983 },
  image: 'a',
})) as Place[];
describe('catalog integrity', () => {
  it('keeps 1500 unique entries and 543 covers', () => {
    expect(hcmPlaces.length).toBe(1500);
    expect(new Set(hcmPlaces.map((p) => p.id)).size).toBe(1500);
    expect(hcmPlaces.filter((p) => p.image)).toHaveLength(543);
  });
  it('keeps all reviewed images pinned', () => {
    let count = 0;
    for (const p of hcmPlaces) {
      const decision = decisions[p.id as keyof typeof decisions];
      if ('photo' in decision && decision.photo) {
        count++;
        expect(
          createHash('sha256')
            .update(readFileSync('public' + p.image))
            .digest('hex'),
        ).toBe(decision.photo.sha256);
      }
      if (!p.hasGps) expect(p.latitude).toBeNull();
    }
    expect(count).toBe(298);
  });
  it('uses corrected food venue, avoids unverified map pins', () => {
    const p = hcmPlaces.find((p) => p.id === 'HCM-NEW-0172')!;
    expect([p.kind, p.region, p.latitude]).toEqual(['food', 'Quận 1', null]);
    expect(fold(p.name)).toBe('banh xeo 46a');
  });
});
describe('onboarding, routing and guide', () => {
  it('starts themed recommendations with a relevant stop even if AI prioritizes secondary interests', () => {
    const r = { ...defaults('vi'), theme: 'footprints' as const, topics: ['food', 'culture'] as const, hours: 3 };
    const profile = { ...r, topics: [...r.topics] };
    const ids = planRecommendation(sample, profile, undefined, ['HCM-0000', 'HCM-0004']);
    expect(ids.length).toBeGreaterThan(0);
    expect(themeTopics.footprints).toContain(sample.find((p) => p.id === ids[0])!.topic);
    expect(planRecommendation(sample.filter((p) => p.topic === 'food'), profile)).toEqual([]);
  });
  it('uses exact localized branding', () => {
    expect(brand('en')).toBe('SaiGonPass');
    expect(brand('vi')).toBe('Thám Văn');
  });
  it('limits public entry paths', () => {
    expect(isPublicPath('/')).toBe(true);
    expect(isPublicPath('/en/welcome')).toBe(true);
    expect(isPublicPath('/vi/admin')).toBe(false);
  });
  it('rejects empty names and malformed preferences', () => {
    expect(profileSchema.safeParse({ ...defaults('en'), name: ' ' }).success).toBe(false);
    expect(profileSchema.safeParse(defaults('zh')).success).toBe(true);
  });
  it('restores legacy trips with the full map and preserves explicit AI map mode', () => {
    const { mapView: _mapView, ...legacy } = defaults('vi');
    const old = { ...legacy, route: ['HCM-0041'] };
    expect(profileSchema.parse(old).mapView).toBe('all');
    expect(profileSchema.parse({ ...old, mapView: 'suggested' }).mapView).toBe('suggested');
  });
  it('keeps the trip within budget and free from duplicates', () => {
    for (const hours of [1, 2, 4, 8]) {
      const r = { ...defaults('vi'), hours };
      const ids = plan(sample, r);
      expect(ids.length).toBeGreaterThan(0);
      expect(new Set(ids).size).toBe(ids.length);
      expect(
        timetable(
          ids.map((id) => sample.find((p) => p.id === id)!),
          r,
        ).at(-1)!.total,
      ).toBeLessThanOrEqual(hours * 60);
    }
  });
  it('saves every valid catalog ID, including lowercase source hashes', () => {
    for (const p of hcmPlaces) {
      const user = { ...defaults('vi'), route: [p.id], saved: [p.id], done: [p.id] };
      expect(profileSchema.safeParse(user).success).toBe(true);
      expect(resolveCode(p.id, [{ ...sample[0], id: p.id }])?.id).toBe(p.id);
    }
  });
  it('handles unknown coordinates', () => {
    expect(timetable([sample[0], { ...sample[1], point: null }], defaults('vi'))[1].km).toBeNull();
    expect(distance(sample[0].point!, sample[0].point!)).toBe(0);
  });
  it('counts distinct voters and rejects unknown IDs', () => {
    expect(commonGround([['junk', 'HCM-0001', 'HCM-0000'], ['HCM-0000']], sample)).toEqual([
      'HCM-0000',
      'HCM-0001',
    ]);
  });
  it('maps QR codes only to local objects', () => {
    expect(resolveCode('thamvan:HCM-0000', sample)).toBe(sample[0]);
    expect(resolveCode('javascript:alert(1)', sample)).toBeFalsy();
    expect(resolveCode('https://example.org/any', sample)).toBeFalsy();
  });
});
