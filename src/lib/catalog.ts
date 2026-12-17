import 'server-only';
import { getHcmPlaces, type HcmPlace } from '@/data/hcm-places';
import { guideFor } from '@/data/walk-guides';
import { placeEnrichment } from '@/data/place-enrichment';
import { hoursById } from './hours';
import { findTngoStation, nearestTngoStations, tngoAsPlace } from './tngo';
import decisions from '@/data/place-verification.json';
import { copy } from './locale-copy';
import { distance, type Place, type Topic, type Detail, type PlaceSource } from './journey';
import type { Locale } from './types';

function category(p: HcmPlace): Topic {
  if (p.name.startsWith('Cung văn hóa') || p.categoryGroup.startsWith('Di sản')) return 'culture';
  if (p.categoryGroup.startsWith('Mua sắm') || p.categoryGroup.startsWith('Khách sạn'))
    return 'local';
  if (p.kind === 'food' || p.kind === 'cafe' || p.kind === 'nature') return p.kind;
  if (p.categoryGroup.startsWith('Tín ngưỡng')) return 'faith';
  if (/bảo tàng|nghệ thuật|di tích/i.test(p.name)) return 'culture';
  return p.kind === 'architecture' || /kiến trúc|nhà hát|bưu điện/i.test(p.category + ' ' + p.name)
    ? 'architecture'
    : 'local';
}

export function brief(p: HcmPlace): Place {
  const d = decisions[p.id as keyof typeof decisions];
  const point =
    p.hasGps &&
    p.latitude &&
    p.longitude &&
    p.latitude > 10.3 &&
    p.latitude < 11.2 &&
    p.longitude > 106.2 &&
    p.longitude < 107.1
      ? { lat: p.latitude, lng: p.longitude }
      : null;
  return {
    id: p.id,
    name: p.name,
    area: p.region,
    address: p.address,
    point,
    topic: category(p),
    image: p.image,
    verified: d?.status === 'verified_online' && d.name === p.name,
  };
}

export const catalog = getHcmPlaces()
  .map(brief)
  .sort((a, b) => Number(!!b.image) - Number(!!a.image));

type VerificationEntry = {
  note?: string;
  checkedAt?: string;
  sources?: { title?: string; url?: string; checkedAt?: string }[];
};

type RawSource = {
  title?: string;
  publisher?: string;
  url?: string;
  accessed?: string;
  checkedAt?: string;
};

function collectSources(p: HcmPlace, v?: VerificationEntry): PlaceSource[] {
  const seen = new Set<string>();
  const out: PlaceSource[] = [];
  const list: RawSource[] = [...(p.sources || []), ...(v?.sources || [])];
  if (p.referenceUrl) list.unshift({ title: p.name, url: p.referenceUrl });
  for (const s of list) {
    if (!s.url || !s.url.startsWith('https://') || seen.has(s.url)) continue;
    seen.add(s.url);
    out.push({
      title: s.title?.trim() || p.name,
      ...(s.publisher ? { publisher: s.publisher } : {}),
      url: s.url,
      ...(s.checkedAt || s.accessed ? { checkedAt: s.checkedAt || s.accessed } : {}),
    });
  }
  return out;
}

export function describe(p: HcmPlace, lang: Locale): Detail {
  const base = brief(p);
  const tr = p.translations[lang] || p.translations.vi;
  const rawStory = tr.story && !tr.story.startsWith('Không có tư liệu') ? tr.story.trim() : '';
  const story = rawStory && rawStory !== tr.summary ? rawStory : '';
  const rawHistory =
    lang === 'vi' && p.history && !p.history.startsWith('Không có tư liệu') ? p.history.trim() : '';
  const history =
    rawHistory && rawHistory !== story && rawHistory !== tr.summary ? rawHistory : undefined;

  const guide = guideFor(p.slug, lang);
  const extra = placeEnrichment(p.id, base.topic, lang);
  const v = decisions[p.id as keyof typeof decisions] as VerificationEntry | undefined;
  const rule = hoursById[p.id];
  const aliases = (p.aliases || [])
    .map((a) => a.trim())
    .filter((a) => a && a.toLowerCase() !== p.name.trim().toLowerCase());

  const nearby = base.point
    ? catalog
        .filter((o) => o.id !== p.id && o.point)
        .map((o) => ({ o, km: distance(base.point!, o.point!) }))
        .filter((x) => x.km <= 2.5)
        .sort((a, b) => a.km - b.km || Number(!!b.o.image) - Number(!!a.o.image))
        .slice(0, 4)
        .map(({ o, km }) => ({
          id: o.id,
          name: o.name,
          area: o.area,
          topic: o.topic,
          image: o.image,
          km: Math.round(km * 100) / 100,
        }))
    : [];
  const tngoStations = base.point ? nearestTngoStations(base.point, 3, 2.0) : [];

  return {
    ...base,
    summary: tr.summary,
    story,
    history,
    source: p.referenceUrl,
    author: p.image_author,
    license: p.image_license,
    photoSource: p.image_source,
    prompt: guide.observation,
    reflection: guide.reflection,
    category: p.category,
    categoryGroup: p.categoryGroup,
    ...(aliases.length ? { aliases } : {}),
    visitMinutes: extra.visitMinutes,
    bestTime: extra.bestTime,
    ...(extra.ticketInfo ? { ticketInfo: extra.ticketInfo } : {}),
    hours: rule
      ? {
          windows: rule.windows,
          ...(rule.lastEntry ? { lastEntry: rule.lastEntry } : {}),
          ...(rule.closedDays ? { closedDays: rule.closedDays } : {}),
          url: rule.url,
          ...(extra.hoursNote ? { note: extra.hoursNote } : {}),
        }
      : extra.hoursNote
        ? { windows: [], note: extra.hoursNote }
        : null,
    ...(extra.highlights?.length ? { highlights: extra.highlights } : {}),
    ...(extra.tips.length ? { tips: extra.tips } : {}),
    sources: collectSources(p, v),
    ...(v?.note
      ? {
          verificationNote:
            lang === 'vi'
              ? v.note
              : lang === 'en'
                ? 'See the sources below for verification details.'
                : '请参阅下方来源了解核实信息。',
        }
      : {}),
    ...(v?.checkedAt ? { checkedAt: v.checkedAt } : {}),
    ...(nearby.length ? { nearby } : {}),
    ...(tngoStations.length ? { tngoStations } : {}),
  };
}

export function describeTngoStation(id: string, lang: Locale): Detail | undefined {
  const st = findTngoStation(id);
  if (!st) return undefined;
  const base = tngoAsPlace(st);
  const point = { lat: st.lat, lng: st.lng };
  const nearbyPlaces = catalog
    .filter((o) => o.point)
    .map((o) => ({ o, km: distance(point, o.point!) }))
    .filter((x) => x.km <= 2.5)
    .sort((a, b) => a.km - b.km || Number(!!b.o.image) - Number(!!a.o.image))
    .slice(0, 4)
    .map(({ o, km }) => ({
      id: o.id,
      name: o.name,
      area: o.area,
      topic: o.topic,
      image: o.image,
      km: Math.round(km * 100) / 100,
    }));
  const nearbyStations = nearestTngoStations(point, 3, 2.0, st.id);

  return {
    ...base,
    summary: copy(
      lang,
      `Trạm xe đạp công cộng TNGo ${st.title} tại ${st.address} (${st.city}).`,
      `TNGo public bike-sharing station ${st.title} at ${st.address} (${st.city}).`,
      `TNGo 公共共享单车站点 ${st.title}，位于${st.address}（${st.city}）。`,
    ),
    story: copy(
      lang,
      'Hệ thống xe đạp công cộng TNGo cho phép mở khóa và trả xe qua ứng dụng di động để kết nối các chặng ngắn trong đô thị, công viên, bến metro và điểm tham quan.',
      'TNGo public bike sharing lets riders unlock and return bicycles via mobile app for short urban hops connecting metro stations, parks, and city landmarks.',
      'TNGo 公共单车支持手机扫码开锁与还车，方便串联地铁站、公园与城市景点之间的短途出行。',
    ),
    source: st.sourceUrl,
    author: '',
    license: '',
    photoSource: null,
    prompt: copy(
      lang,
      'Kiểm tra số lượng xe trống, tình trạng phanh/lốp và vị trí khóa trả xe đúng vạch quy định trên ứng dụng TNGo trước khi khởi hành.',
      'Check available bikes, brakes/tires, and designated parking dock zones in the TNGo app before riding.',
      '骑行前请在 TNGo 应用内确认可用车辆数量、刹车轮胎状况及指定还车区域。',
    ),
    categoryGroup: copy(lang, 'Giao thông xanh · TNGo', 'Green Transit · TNGo', '绿色出行 · TNGo'),
    category: copy(lang, 'Trạm xe đạp công cộng', 'Public bike-share station', '公共单车站点'),
    visitMinutes: 5,
    bestTime: copy(
      lang,
      'Hoạt động tự phục vụ 24/7; lý tưởng nhất vào sáng sớm hoặc chiều mát',
      '24/7 self-service; most comfortable in early morning or late afternoon',
      '全天候自助服务；清晨或傍晚骑行最为舒适',
    ),
    ticketInfo: copy(
      lang,
      'Mở khóa qua ứng dụng TNGo (tính phí theo lượt/vé ngày trên app)',
      'Unlock via TNGo app (pay-per-ride or pass inside the app)',
      '通过 TNGo 应用扫码开锁（按次或日卡计费）',
    ),
    hours: {
      windows: [[0, 1440]],
      url: st.sourceUrl,
      note: copy(
        lang,
        'Trạm tự phục vụ qua ứng dụng TNGo · xem tình trạng xe trực tiếp trên app',
        'Self-service via TNGo app · check live bike availability in-app',
        '通过 TNGo 应用自助取还车 · 实时车况请以应用内为准',
      ),
    },
    tips: [
      copy(
        lang,
        'Đội mũ bảo hiểm, đi đúng làn quy định và trả xe tại trạm TNGo bất kỳ cùng khu vực.',
        'Wear a helmet, ride in permitted lanes, and return the bike at any TNGo station in the city.',
        '请佩戴头盔、按规定车道骑行，并在同城任意 TNGo 站点规范还车。',
      ),
    ],
    sources: [
      {
        title: `Danh sách trạm TNGo · ${st.title}`,
        publisher: 'TNGo (tngo.vn)',
        url: st.sourceUrl,
      },
    ],
    ...(nearbyPlaces.length ? { nearby: nearbyPlaces } : {}),
    ...(nearbyStations.length ? { tngoStations: nearbyStations } : {}),
  };
}
