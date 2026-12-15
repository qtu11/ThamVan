import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { GET as places } from '@/app/api/places/route';
import { isOpenNow } from '@/lib/hours';
import type { Detail } from '@/lib/journey';

describe('enriched place detail & opening hours', () => {
  it('returns rich structured metadata, hours, highlights, tips, sources and nearby places for HCM-0049', async () => {
    const resVi = await places(new Request('http://localhost/api/places?id=HCM-0049&lang=vi'));
    expect(resVi.status).toBe(200);
    const viDetail = (await resVi.json()) as Detail;
    expect(viDetail.address).toContain('Lê Lợi');
    expect(viDetail.categoryGroup).toBe('Mua sắm & Thương mại');
    expect(viDetail.category).toBe('Văn hóa - chợ truyền thống');
    expect(viDetail.hours?.windows).toEqual([[420, 1140]]);
    expect(viDetail.hours?.note).toBeTruthy();
    expect(viDetail.visitMinutes).toBe(50);
    expect(viDetail.bestTime).toBeTruthy();
    expect(viDetail.ticketInfo).toBe('Vào cửa tự do');
    expect(viDetail.highlights?.length).toBeGreaterThanOrEqual(3);
    expect(viDetail.tips?.length).toBeGreaterThanOrEqual(2);
    expect(viDetail.reflection).toBeTruthy();
    expect(viDetail.sources?.length).toBeGreaterThanOrEqual(1);
    expect(viDetail.nearby?.length).toBeGreaterThanOrEqual(1);
    expect(viDetail.nearby?.every((n) => n.id !== 'HCM-0049' && n.km <= 2.5)).toBe(true);

    const resEn = await places(new Request('http://localhost/api/places?id=HCM-0049&lang=en'));
    expect(resEn.status).toBe(200);
    const enDetail = (await resEn.json()) as Detail;
    expect(enDetail.summary).not.toMatch(/located in Quận 1, Ho Chi Minh City\.?$/i);
    expect(enDetail.story).toContain('1914');
    expect(enDetail.highlights?.length).toBeGreaterThanOrEqual(3);
  });

  it('evaluates HCMC local open/closingSoon/closed status including closedDays', () => {
    // Monday 09:00 HCMC (02:00 UTC on 2026-12-14 is Monday 09:00 GMT+7)
    const mondayMorning = new Date('2026-12-14T02:00:00Z');
    // Tuesday 09:00 HCMC
    const tuesdayMorning = new Date('2026-12-15T02:00:00Z');
    // Tuesday 11:00 HCMC (30 min before 11:30 close)
    const tuesdayClosingSoon = new Date('2026-12-15T04:00:00Z');
    // Tuesday 12:15 HCMC (midday break)
    const tuesdayLunch = new Date('2026-12-15T05:15:00Z');

    const museumRule = {
      windows: [
        [450, 690],
        [810, 1020],
      ] as [number, number][],
      closedDays: [1],
    };

    expect(isOpenNow(museumRule, mondayMorning)).toBe('closed');
    expect(isOpenNow(museumRule, tuesdayMorning)).toBe('open');
    expect(isOpenNow(museumRule, tuesdayClosingSoon)).toBe('closingSoon');
    expect(isOpenNow(museumRule, tuesdayLunch)).toBe('closed');
  });
});
