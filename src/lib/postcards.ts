import type { ThemeId } from '@/data/discovery/types';
import { avoidMeals, themeTopics, type Place, type Profile } from './journey';

// Suggested visits, in local minutes. The directory owns all photos and coordinates.
// The schedule can push a visit later when travel or opening times require it.
type Visit = [string, number, number];
const cards: Record<ThemeId, Visit[]> = {
  footprints: [
    ['0041', 510, 600],
    ['0035', 630, 690],
    ['LOCAL-0001', 730, 805],
    ['0051', 840, 905],
    ['0038', 935, 1005],
    ['0049', 1040, 1135],
  ],
  taste: [
    ['1482', 900, 945],
    ['0064', 975, 1020],
    ['0049', 1050, 1080],
    ['LOCAL-0001', 1095, 1155],
    ['OPEN-66ae14d3576cf229', 1200, 1260],
  ],
  architecture: [
    ['0028', 480, 540],
    ['0009', 565, 615],
    ['0051', 660, 720],
    ['0002', 810, 870],
    ['0050', 900, 975],
    ['LOCAL-0006', 1080, 1170],
  ],
  soul: [
    ['0061', 390, 450],
    ['0055', 480, 520],
    ['VR-0073', 560, 630],
    ['LOCAL-0001', 700, 775],
    ['0048', 830, 930],
    ['0066', 1110, 1155],
  ],
  thousand: [
    ['0057', 960, 1000],
    ['NEW-0201', 1020, 1090],
    ['0068', 1110, 1140],
    ['OPEN-66ae14d3576cf229', 1160, 1230],
    ['OPEN-41ab56dac6627168', 1270, 1320],
  ],
};
export function postcard(id: ThemeId, catalog: Place[], profile: Profile) {
  const places = new Map(catalog.map((p) => [p.id, p]));
  const slots: Profile['slots'] = {};
  const stops: Place[] = [];
  for (const [key, start, end] of cards[id]) {
    const place = places.get('HCM-' + key);
    if (!place?.point || (avoidMeals(profile) && ['food', 'cafe'].includes(place.topic))) continue;
    slots[place.id] = [start, end];
    stops.push(place);
  }
  const startMinute = cards[id][0][1];
  const hours = Math.ceil((cards[id].at(-1)![2] - startMinute) / 15) / 4;
  const patch: Partial<Profile> = {
    theme: id,
    topics: themeTopics[id],
    slots,
    startMinute,
    hours,
    answers: profile.answers.t07 ? { t07: profile.answers.t07 } : {},
    transport: id === 'architecture' ? 2 : 0,
  };
  return { stops, patch };
}
