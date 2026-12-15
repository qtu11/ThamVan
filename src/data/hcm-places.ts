import type { Heritage } from '@/lib/types';
import rawPlaces from './hcm-places.json' with { type: 'json' };
import additions from './discovery-additions.json' with { type: 'json' };
import expansion from './discovery-expansion.json' with { type: 'json' };
import replacements from './verified-replacements.json' with { type: 'json' };
import decisions from './place-verification.json' with { type: 'json' };
import { discoveryKind, isDiscoveryPlace } from '@/lib/discovery-policy';
import { applyPlaceVerification, type PlaceVerificationDecision } from '@/lib/place-verification';

export type HcmPlace = Heritage & {
  category: string;
  categoryGroup: string;
  address: string;
  aliases: string[];
  hasGps: boolean;
  hasImage: boolean;
  history: string;
  referenceUrl: string;
};

/** Vùng ngoài ranh giới hành chính TP.HCM — loại khỏi danh bạ runtime. */
const OUTSIDE_HCM_REGIONS = new Set(['Bình Dương', 'Vũng Tàu', 'Côn Đảo', 'Hồ Tràm']);

const additionsById = new Map(additions.map((place) => [place.id, place]));
export const hcmPlaces: HcmPlace[] = applyPlaceVerification(
  [
    ...additions,
    ...rawPlaces.filter((place) => !additionsById.has(place.id)),
    ...expansion,
    ...replacements,
  ]
    .filter((p) => !OUTSIDE_HCM_REGIONS.has(p.region) && isDiscoveryPlace(p))
    .map((p) => ({
      ...p,
      kind: discoveryKind(p as HcmPlace),
      ...(!p.hasGps ? { latitude: null, longitude: null } : {}),
    })) as HcmPlace[],
  decisions as Record<string, PlaceVerificationDecision>,
);

export function getHcmPlaces(): HcmPlace[] {
  return hcmPlaces;
}

export function getHcmPlaceBySlug(slug: string): HcmPlace | undefined {
  const s = slug.toLowerCase();
  return hcmPlaces.find((p) => p.slug === s || p.id.toLowerCase() === s);
}

export const hcmCategoryGroups = [
  'Tất cả',
  'Tín ngưỡng & Tâm linh',
  'Di sản & Bảo tàng',
  'Ẩm thực & Nhà hàng',
  'Cà phê & Check-in',
  'Bar, Pub & Rooftop',
  'Mua sắm & Thương mại',
  'Đô thị & Cao ốc',
  'Cảnh quan & Thiên nhiên',
  'Khách sạn & Nghỉ dưỡng',
  'Điểm đến & Tiện ích khác',
] as const;
