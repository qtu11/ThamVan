import 'server-only';
import { getHcmPlaces, type HcmPlace } from '@/data/hcm-places';
import { guideFor } from '@/data/walk-guides';
import decisions from '@/data/place-verification.json';
import type { Place, Topic, Detail } from './journey';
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
export function describe(p: HcmPlace, lang: Locale): Detail {
  const tr = p.translations[lang] || p.translations.vi;
  const show =
    tr.story &&
    !tr.story.startsWith('Không có tư liệu') &&
    (lang === 'vi' || tr.story !== p.translations.vi.story);
  return {
    ...brief(p),
    summary: tr.summary,
    story: show ? tr.story : '',
    source: p.referenceUrl,
    author: p.image_author,
    license: p.image_license,
    photoSource: p.image_source,
    prompt: guideFor(p.slug, lang).observation,
  };
}
