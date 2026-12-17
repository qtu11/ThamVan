import { describe, it, expect, vi } from 'vitest';
import { plan, defaults, timetable, profileSchema, themeTopics, centre } from '@/lib/journey';
import { visitWindow } from '@/lib/hours';
import { derive } from '@/data/discovery';
import { catalog } from '@/lib/catalog';
import { translator } from '@/lib/locale-copy';
import {
  themeBanner,
  estimateBudgetVnd,
  mascotSummary,
  spotlightLegs,
  buildGoodToKnow,
  buildStorySteps,
} from '@/lib/journey-editorial';
vi.mock('server-only', () => ({}));
const user = defaults('vi');
const stop = (id: string) => catalog.find((p) => p.id === id)!;

describe('Winter planner', () => {
  it('accepts old profiles and rejects reversed visit times', () => {
    const old = { ...user, slots: undefined, theme: undefined, startMinute: undefined };
    expect(profileSchema.parse(old)).toEqual(user);
    expect(profileSchema.safeParse({ ...user, slots: { 'HCM-0041': [720, 660] } }).success).toBe(
      false,
    );
  });
  it('waits at lunch and respects last admission', () => {
    expect(visitWindow('HCM-0036', 680, 55)).toEqual({ begin: 780, conflict: false });
    expect(visitWindow('HCM-0035', 1025, 10).conflict).toBe(true);
  });
  it('keeps pinned times and explains a late arrival', () => {
    const rows = [stop('HCM-0041'), stop('HCM-0049')];
    const days = timetable(
      rows,
      { ...user, slots: { 'HCM-0041': [660, 720], 'HCM-0049': [1020, 1080] } },
      centre,
    );
    expect(days.map((x) => [x.begin, x.finish])).toEqual([
      [660, 720],
      [1020, 1080],
    ]);
    expect(timetable(rows, { ...user, slots: { 'HCM-0049': [540, 600] } }, centre)[1].delayed).toBe(
      true,
    );
  });
  it('keeps a short museum visit separate from the full trip duration', () => {
    const answers = { f06: ['f06-a'] };
    expect(derive(answers).hours).toBeUndefined();
    expect(timetable([stop('HCM-0041')], { ...user, answers })[0].length).toBe(10);
  });
  it('uses selected landmarks and the time of day', () => {
    expect(derive({ m06: ['m06-e'] })).toMatchObject({ startMinute: 1020 });
    expect(plan(catalog, { ...user, answers: { f02: ['f02-b'] } })[0]).toBe('HCM-0051');
  });
  it('respects a requested dish and allergy exceptions even with AI priorities', () => {
    const r = {
      ...user,
      theme: 'taste' as const,
      topics: themeTopics.taste,
      answers: { t01: ['t01-f'], t07: ['t07-a'] },
    };
    const ids = plan(catalog, r);
    expect(ids.some((id) => /bánh xèo/i.test(stop(id).name))).toBe(true);
    const guarded = plan(catalog, { ...r, answers: { ...r.answers, t07: ['t07-b'] } }, centre, ids);
    expect(guarded.every((id) => !['food', 'cafe'].includes(stop(id).topic))).toBe(true);
  });
  it('avoids closed museums and duplicate coordinates on the evening route', () => {
    const r = {
      ...user,
      theme: 'night' as const,
      topics: themeTopics.night,
      transport: 1,
      startMinute: 1020,
      hours: 5,
    };
    const stops = plan(catalog, r).map(stop);
    expect(stops[0].topic).toBe('food');
    const gps = stops.filter((p) => p.point).map((p) => JSON.stringify(p.point));
    expect(new Set(gps).size).toBe(gps.length);
    expect(timetable(stops, r, centre).every((x) => !x.conflict && x.finish <= 1320)).toBe(true);
  });
  it('defaults to ending at 21:00 and schedules both lunch and dinner food stops across a full day', () => {
    expect(user.startMinute).toBe(540);
    expect(user.startMinute + user.hours * 60).toBe(1260);
    const r = { ...user, theme: 'footprints' as const, topics: themeTopics.footprints };
    const stops = plan(catalog, r).map(stop);
    expect(stops.length).toBeGreaterThanOrEqual(9);
    const rows = timetable(stops, r, centre);
    expect(rows.some((x) => x.p.topic === 'food' && x.begin >= 655 && x.begin < 780)).toBe(true);
    expect(rows.some((x) => x.p.topic === 'food' && x.begin >= 1015 && x.begin < 1140)).toBe(true);
  });
  it('accepts up to 20 route stops in profileSchema and builds editorial postcard data', () => {
    const twenty = catalog.slice(0, 20).map((p) => p.id);
    expect(profileSchema.safeParse({ ...user, route: twenty }).success).toBe(true);
    expect(
      profileSchema.safeParse({ ...user, route: [...twenty, catalog[20].id] }).success,
    ).toBe(false);

    const tVi = translator('vi');
    const tEn = translator('en');
    const footprints = themeBanner('footprints', 10, tVi);
    expect(footprints.pageNum).toBe('01/05');
    expect(footprints.title).toContain('DẤU CHÂN SÀI THÀNH');
    expect(themeBanner(null, 5, tEn).pageNum).toBe('05/05');
    expect(themeBanner('history', 8, tEn).pageNum).toBe('01/05');

    const r = { ...user, theme: 'night' as const, topics: themeTopics.night, hours: 6 };
    const stops = plan(catalog, r).map(stop);
    const schedule = timetable(stops, r, centre);
    expect(estimateBudgetVnd(r, stops)).toBeGreaterThanOrEqual(80);
    expect(estimateBudgetVnd(r, [])).toBe(80);
    expect(mascotSummary(r, stops, tVi)).toContain(String(stops.length));
    expect(mascotSummary(r, [], tEn).length).toBeGreaterThan(10);

    const legs = spotlightLegs(stops, schedule, r, {}, tVi);
    expect(legs.length).toBeLessThanOrEqual(2);
    expect(legs.length).toBe(Math.min(2, Math.max(0, stops.length - 1)));
    expect(spotlightLegs([], [], r, {}, tVi)).toEqual([]);

    const tips = buildGoodToKnow(stops, schedule, r, tVi);
    expect(tips.length).toBeGreaterThanOrEqual(1);
    expect(tips.length).toBeLessThanOrEqual(4);

    const stories = buildStorySteps(stops, schedule, tVi);
    expect(stories.length).toBe(Math.max(0, stops.length - 1));
    expect(buildStorySteps([], [], tVi)).toEqual([]);
  });
});
