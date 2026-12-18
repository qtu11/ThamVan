import { visitWindow } from './hours';
import { z } from '@/lib/validation';
import { appearance, originalLook } from './wardrobe';
import type { Locale } from './types';
import { brand, type Translate } from './locale-copy';
export const languages = [
  ['vi', 'Tiếng Việt', 'VN'],
  ['en', 'English', 'GB'],
  ['zh', '中文', 'CN'],
] as const;
export const topics = [
  'culture',
  'architecture',
  'food',
  'cafe',
  'faith',
  'nature',
  'local',
] as const;
export type Topic = (typeof topics)[number];
export function labels(t: Translate) {
  return {
    culture: t('Lịch sử & nghệ thuật', 'History & art', '历史与艺术'),
    architecture: t('Kiến trúc', 'Architecture', '建筑'),
    food: t('Ẩm thực', 'Food', '美食'),
    cafe: t('Cà phê', 'Cafés', '咖啡'),
    faith: t('Tín ngưỡng', 'Spirituality', '信仰'),
    nature: t('Thiên nhiên', 'Nature', '自然'),
    local: t('Đời sống', 'Local life', '本地生活'),
  };
}
export const itineraryThemes = [
  'footprints',
  'taste',
  'architecture',
  'soul',
  'thousand',
  'history',
  'night',
] as const;
export type ItineraryTheme = (typeof itineraryThemes)[number];
export const themeTopics: Record<ItineraryTheme, Topic[]> = {
  footprints: ['culture', 'architecture'],
  taste: ['food', 'cafe'],
  architecture: ['architecture', 'faith'],
  soul: ['local', 'faith', 'culture'],
  thousand: ['nature', 'architecture', 'food', 'local'],
  history: ['culture', 'architecture'],
  night: ['food', 'cafe', 'local', 'architecture'],
};
const ids = z.array(z.string().regex(/^HCM-[A-Za-z0-9-]{2,24}$/)).max(160);
const idx = z.number().int().min(0).max(3);
export const profileSchema = z.object({
  lang: z.enum(['vi', 'en', 'zh']),
  name: z.string().trim().min(1).max(24),
  country: z.string().regex(/^[A-Z]{2}$/),
  age: idx,
  address: z.string().trim().min(1).max(24),
  ...appearance,
  topics: z.array(z.enum(topics)).max(7),
  hours: z.number().min(1).max(16).multipleOf(0.25),
  startMinute: z.number().int().min(0).max(1380).default(540),
  theme: z.enum(itineraryThemes).nullable().default(null),
  slots: z
    .record(
      z.string().regex(/^HCM-[A-Za-z0-9-]{2,24}$/),
      z
        .tuple([z.number().int().min(0).max(1439), z.number().int().min(1).max(1440)])
        .refine(([a, b]) => b > a),
    )
    .default({}),
  budget: idx,
  transport: idx,
  style: idx,
  party: idx,
  pace: idx,
  saved: ids,
  route: ids.max(20).refine((route) => new Set(route).size === route.length),
  mapView: z.enum(['all', 'suggested']).default('all'),
  routeSource: z.enum(['manual', 'ai', 'edited']).optional(),
  done: ids,
  complete: z.boolean(),
  quiz: z.array(z.string().max(32)).max(30),
  answers: z.record(z.string().max(8), z.array(z.string().max(80)).max(12)).default({}),
  changes: z.number().int().min(0).max(3),
});
export type Profile = z.infer<typeof profileSchema>;
export const greet = (lang: Locale) => ({ vi: 'bạn', en: 'friend', zh: '朋友' })[lang];
export const defaults = (lang: Locale): Profile => ({
  lang,
  name: brand(lang),
  country: 'VN',
  age: 1,
  address: greet(lang),
  ...originalLook,
  motion: 'lively',
  size: 'medium',
  topics: ['culture', 'food'],
  hours: 12,
  startMinute: 540,
  theme: null,
  slots: {},
  budget: 1,
  transport: 0,
  style: 0,
  party: 0,
  pace: 1,
  saved: [],
  route: [],
  mapView: 'all',
  routeSource: 'manual',
  done: [],
  complete: false,
  quiz: [],
  answers: {},
  changes: 0,
});
export type Point = { lat: number; lng: number };
export type Place = {
  id: string;
  name: string;
  address: string;
  area: string;
  topic: Topic;
  image: string | null;
  point: Point | null;
  verified: boolean;
};
export type PlaceSource = {
  title: string;
  publisher?: string;
  url: string;
  checkedAt?: string;
};
export type NearbyPlace = {
  id: string;
  name: string;
  area: string;
  topic: Topic;
  image: string | null;
  km: number;
};
export type PlaceHours = {
  windows: [number, number][];
  lastEntry?: number;
  closedDays?: number[];
  url?: string;
  note?: string;
};
export type NearbyTngoStation = {
  id: string;
  code: string;
  name: string;
  title: string;
  address: string;
  city: string;
  lat: number;
  lng: number;
  km: number;
};
export type Detail = Place & {
  summary: string;
  story: string;
  history?: string;
  source: string;
  author: string;
  license: string;
  photoSource: string | null;
  prompt: string;
  reflection?: string;
  category?: string;
  categoryGroup?: string;
  aliases?: string[];
  visitMinutes?: number;
  bestTime?: string;
  ticketInfo?: string;
  hours?: PlaceHours | null;
  highlights?: string[];
  tips?: string[];
  sources?: PlaceSource[];
  verificationNote?: string;
  checkedAt?: string;
  nearby?: NearbyPlace[];
  tngoStations?: NearbyTngoStation[];
};
export const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replaceAll('đ', 'd')
    .trim();
export const matches = (p: Place, q: string) =>
  fold(p.name + ' ' + p.address + ' ' + p.area).includes(fold(q));
export const toggle = <T>(a: T[], v: T) => (a.includes(v) ? a.filter((x) => x !== v) : [...a, v]);
export const modes = (t: Translate) => [
  t('Đi bộ', 'Walk', '步行'),
  t('Xe máy', 'Motorbike', '摩托车'),
  t('Taxi', 'Taxi', '出租车'),
  t('Công cộng', 'Transit', '公交'),
];
export const pickers = (t: Translate) =>
  [
    ['transport', t('Di chuyển', 'Getting around', '交通'), modes(t)],
    [
      'pace',
      t('Nhịp độ', 'Pace', '节奏'),
      [
        t('Thong thả', 'Slow', '慢游'),
        t('Vừa phải', 'Steady', '适中'),
        t('Sôi nổi', 'Active', '紧凑'),
      ],
    ],
    [
      'budget',
      t('Ngân sách', 'Budget', '预算'),
      [
        t('Tiết kiệm', 'Budget', '节省'),
        t('Vừa túi', 'Moderate', '适中'),
        t('Cao cấp', 'Premium', '高端'),
      ],
    ],
    [
      'style',
      t('Phong cách', 'Style', '方式'),
      [t('Tự do', 'Flexible', '自由'), t('Theo lịch', 'Scheduled', '按计划')],
    ],
    [
      'party',
      t('Đi cùng', 'Company', '同行'),
      [
        t('Một mình', 'Solo', '独自'),
        t('Bạn bè', 'Friends', '朋友'),
        t('Gia đình', 'Family', '家人'),
        t('Theo nhóm', 'Group', '团体'),
      ],
    ],
  ] as const;
export function distance(a: Point, b: Point) {
  const d = Math.PI / 180;
  const h =
    Math.sin(((a.lat - b.lat) * d) / 2) ** 2 +
    Math.cos(a.lat * d) * Math.cos(b.lat * d) * Math.sin(((a.lng - b.lng) * d) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
export function travel(km: number, mode: number) {
  return Math.max(2, Math.ceil((km * 1.28 * 60) / [4.5, 19, 17, 14][mode] + [0, 4, 6, 10][mode]));
}
const historyMinutes: Record<string, number> = {
  'f06-a': 10,
  'f06-b': 25,
  'f06-c': 50,
  'f06-d': 75,
};
export const stay = (p: Place, r: Profile) => {
  const visit = historyMinutes[r.answers.f06?.[0]];
  if (p.topic === 'culture' && typeof visit === 'number') return visit;
  return (
    Math.round(
      {
        food: 40,
        cafe: 30,
        culture: 55,
        architecture: 25,
        local: 25,
        faith: 25,
        nature: 35,
      }[p.topic] * ([1.35, 1, 0.72][r.pace] || 1),
    ) + (r.party === 2 ? 5 : 0)
  );
};
export const centre = { lat: 10.7721, lng: 106.6983 };
export function timetable(
  rows: Place[],
  r: Profile,
  from?: Point,
  legs: Record<number, import('./street-route').RoadLeg> = {},
) {
  let last: Point | null = from || null,
    total = 0;
  return rows.map((p, i) => {
    const km = legs[i]?.km ?? (p.point && last ? distance(last, p.point) : null);
    const minutes =
      legs[i]?.minutes ?? (km === null ? (i || from ? 15 : 0) : travel(km, r.transport));
    const arrival = r.startMinute + total + minutes;
    const slot = r.slots[p.id];
    const length = slot ? slot[1] - slot[0] : stay(p, r);
    const desired = slot ? Math.max(slot[0], arrival) : arrival;
    const { begin, conflict } = visitWindow(p.id, desired, length);
    const finish = begin + length;
    total = finish - r.startMinute;
    last = p.point;
    return {
      p,
      at: begin - r.startMinute,
      km,
      minutes,
      total,
      begin,
      finish,
      length,
      wait: begin - arrival,
      conflict: conflict || finish > 1440,
      delayed: !!slot && begin !== slot[0],
    };
  });
}

export const avoidMeals = (r: Profile) =>
  !!r.answers.t07?.length && !(r.answers.t07.length === 1 && r.answers.t07[0] === 't07-a');
// Only use known choices. Free-form notes never become search patterns.
const signs: Record<string, RegExp> = {
  'f02-a': /dinh độc lập/i,
  'f02-b': /bưu điện trung tâm/i,
  'f02-c': /nhà thờ đức bà/i,
  'f02-d': /bảo tàng chứng tích/i,
  'f02-e': /bảo tàng thành phố hồ chí minh/i,
  'f04-c': /^chợ /i,
  'a01-a': /bưu điện|nhà hát thành phố|nhà thờ đức bà/i,
  'a01-b': /biệt thự|nhà cổ/i,
  'a01-c': /^đình |^chùa |^miếu /i,
  'a01-d': /chung cư/i,
  'a01-e': /landmark|bitexco/i,
  's02-a': /^chợ /i,
  's02-b': /chợ lớn|hội quán/i,
  's02-c': /^đình |^chùa |^miếu /i,
  's02-d': /mỹ thuật|nghệ thuật|nhà hát/i,
  'm05-f': /^bảo tàng/i,
};
const dishes: Record<string, RegExp> = {
  't01-a': /^phở /i,
  't01-b': /bánh mì/i,
  't01-c': /cơm tấm/i,
  't01-d': /bún thịt nướng/i,
  't01-e': /hủ tiếu/i,
  't01-f': /bánh xèo/i,
};
const dislikes: Record<string, RegExp> = {
  't06-a': /hải sản|tôm|cua|ốc |sushi/i,
  't06-b': /lòng |phá lấu/i,
  't06-c': /sushi|sashimi/i,
  't06-d': /thịt bò|bò |phở bò/i,
  't06-e': /thịt heo|thịt nướng|sườn/i,
  't06-f': /gà /i,
  't06-g': /cay/i,
};
export function recommendationPool(catalog: Place[], r: Profile, start: Point = centre) {
  const primary = r.theme ? themeTopics[r.theme] : r.topics;
  const interests = new Set([...primary, ...r.topics]);
  const end = r.startMinute + r.hours * 60;
  const spansMeal = (r.startMinute < 750 && end > 690) || (r.startMinute < 1110 && end > 1050);
  return catalog.filter((p) =>
    p.point &&
    distance(p.point, start) < 20 &&
    (!avoidMeals(r) || !['food', 'cafe'].includes(p.topic)) &&
    (!interests.size || interests.has(p.topic) || (p.topic === 'food' && spansMeal)),
  );
}
export function planRecommendation(catalog: Place[], r: Profile, start: Point = centre, priority: string[] = []) {
  return plan(recommendationPool(catalog, r, start), r, start, priority, true);
}
export function plan(catalog: Place[], r: Profile, start: Point = centre, priority: string[] = [], mappedOnly = false) {
  const choices = Object.values(r.answers).flat();
  const requested = choices.flatMap((id) => (signs[id] instanceof RegExp ? [signs[id]] : []));
  const exclusions = choices.flatMap((id) =>
    dislikes[id] instanceof RegExp ? [dislikes[id]] : [],
  );
  const dish = dishes[r.answers.t01?.[0]];
  const favorite = (p: Place) => p.topic === 'food' && dish instanceof RegExp && dish.test(p.name);
  const named = fold(r.answers.a10?.[0] || r.answers.f10?.[0] || r.answers.m10?.[0] || '');
  const wanted = (p: Place) => named.length >= 4 && fold(p.name).includes(named);
  const usable = (p: Place) => mappedOnly || !!p.image || favorite(p) || wanted(p) || priority.includes(p.id);
  const near = catalog.filter(
    (p) => p.point && usable(p) && distance(p.point, start) < (r.transport === 0 ? 4 : 15),
  );
  const primary = mappedOnly && r.theme ? themeTopics[r.theme] : undefined;
  const feasibleFirst = (p: Place) => {
    if (!primary?.includes(p.topic) || !p.point ||
        (p.topic === 'food' && exclusions.some((re) => re.test(p.name)))) return false;
    const duration = stay(p, r);
    const { begin, conflict } = visitWindow(p.id, r.startMinute + travel(distance(start, p.point), r.transport), duration);
    return !conflict && begin + duration <= Math.min(1440, r.startMinute + r.hours * 60);
  };
  const pool =
    near.length >= 3 && (!primary || near.some(feasibleFirst))
      ? near
      : catalog.filter((p) => p.point && usable(p) && distance(p.point, start) < 20);
  const route: Place[] = [],
    seen = new Map<Topic, number>();
  const local = mappedOnly ? [] : catalog.filter(
    (p) => !p.point && p.verified && p.image && ['food', 'cafe'].includes(p.topic),
  );
  const interest = (p: Place) =>
    r.topics.includes(p.topic) ? Math.max(5, 10 - r.topics.indexOf(p.topic) * 2) : 0;
  let last = start,
    total = 0;
  const meals = new Set<number>();
  const limit = choices.includes('m08-a')
    ? 4
    : choices.includes('m08-b')
      ? 7
      : choices.includes('m08-c')
        ? 11
        : Math.min(18, Math.max(9, Math.round(r.hours * 1.25)));
  while (route.length < limit) {
    const previous = route.at(-1);
    const minute = r.startMinute + total;
    const options = previous?.point
      ? [...pool, ...local.filter((p) => p.area === previous.area)]
      : pool;
    let best: Place | undefined,
      bestMeal = 0,
      high = -Infinity,
      end = 0;
    for (const p of options) {
      // Secondary interests enrich the route; the first stop must fit the theme.
      if (!route.length && primary && !primary.includes(p.topic)) continue;
      if (
        route.some(
          (stop) =>
            stop.id === p.id || (p.point && stop.point && distance(p.point, stop.point) < 0.015),
        ) ||
        (p.topic === 'food' && exclusions.some((re) => re.test(p.name))) ||
        (avoidMeals(r) && ['food', 'cafe'].includes(p.topic))
      )
        continue;
      const dist = p.point ? distance(last, p.point) : 0.9;
      const duration = stay(p, r);
      const arrive =
        minute + (p.point && (!previous || previous.point) ? travel(dist, r.transport) : 15);
      const { begin, conflict } = visitWindow(p.id, arrive, duration);
      const finish = begin + duration;
      if (conflict || finish > 1440 || finish - r.startMinute > r.hours * 60) continue;
      const selection = priority.indexOf(p.id);
      const food = p.topic === 'food';
      const candidateMeal = begin >= 655 && begin < 780 ? 1 : begin >= 1015 && begin < 1140 ? 2 : 0;
      const primeMeal =
        (candidateMeal === 1 && begin >= 660 && begin <= 735) ||
        (candidateMeal === 2 && begin >= 1020 && begin <= 1095);
      const mealFit = food && candidateMeal > 0 && !meals.has(candidateMeal) && !avoidMeals(r);
      if (mappedOnly && food && !r.topics.includes('food') && !mealFit &&
          !(r.theme && themeTopics[r.theme].includes('food'))) continue;
      const night = r.theme === 'night';
      const highlight =
        night && ['HCM-0057', 'HCM-0052', 'HCM-0066', 'HCM-NEW-0201'].includes(p.id);
      const historic =
        (r.theme === 'history' || r.theme === 'footprints') &&
        /bảo tàng|dinh độc lập|di tích/i.test(p.name);
      const specific = wanted(p) || requested.some((re) => re.test(p.name)) || favorite(p);
      if (
        !specific &&
        selection < 0 &&
        !r.saved.includes(p.id) &&
        /hotel|khách sạn|khối cao ốc/i.test(p.name)
      )
        continue;
      const heritage =
        (r.theme === 'history' || r.theme === 'footprints') &&
        ['HCM-0041', 'HCM-0051', 'HCM-0025', 'HCM-0066', 'HCM-0035'].includes(p.id);
      const score =
        interest(p) +
        (primary?.includes(p.topic) ? 26 : 0) +
        (heritage ? 8 : 0) +
        (specific ? 27 : 0) +
        (p.image ? 4 : 0) +
        (p.point ? 2 : 0) -
        (p.topic === 'cafe' && choices.includes('t04-f') ? 16 : 0) +
        (p.verified ? 2 : 0) +
        (r.saved.includes(p.id) ? 5 : 0) +
        (selection >= 0 ? Math.max(7, (mappedOnly ? 35 : 18) - selection) : 0) +
        (mealFit ? (primeMeal ? 48 : 38) : 0) +
        (historic ? 6 : 0) +
        (highlight ? 14 : 0) +
        (r.pace === 0 && p.topic === 'nature' ? 3 : 0) +
        (r.budget === 0 && ['local', 'nature', 'faith'].includes(p.topic) ? 2 : 0) -
        (food && !mealFit && r.theme !== 'taste' ? (r.topics.includes('food') ? 5 : 9) : 0) -
        Math.min(12, (seen.get(p.topic) ?? 0) * 3) -
        (previous?.topic === p.topic ? 5 : 0) -
        dist * (r.transport === 0 ? 3 : 1.3) -
        (begin - arrive) / 8;
      if (score > high) {
        high = score;
        best = p;
        bestMeal = mealFit ? candidateMeal : 0;
        end = finish;
      }
    }
    if (!best || (route.length >= 4 && high < -25)) break;
    route.push(best);
    total = end - r.startMinute;
    last = best.point ?? last;
    seen.set(best.topic, (seen.get(best.topic) ?? 0) + 1);
    if (bestMeal) meals.add(bestMeal);
  }
  return route.map((p) => p.id);
}
export function commonGround(ballots: string[][], catalog: Place[]) {
  const valid = new Set(catalog.map((p) => p.id));
  const votes = (id: string) => ballots.filter((b) => b.includes(id)).length;
  const ranked = [...new Set(ballots.flat().filter((id) => valid.has(id)))].sort(
    (a, b) => votes(b) - votes(a),
  );
  const best = ballots
    .map((b) => ranked.find((id) => b.includes(id)))
    .filter((id): id is string => !!id);
  return [...new Set([...best.sort((a, b) => votes(b) - votes(a)), ...ranked])];
}
export function resolveCode(text: string, places: Place[]) {
  const value = text.trim();
  const path = value
    .toLowerCase()
    .match(/^(?:https:\/\/[\w.-]+(?::\d+)?\/(?:vi|en|zh)\/places\/|thamvan:)?(hcm-[a-z0-9-]+)\/?$/);
  return path && places.find((p) => p.id.toLowerCase() === path[1]);
}
