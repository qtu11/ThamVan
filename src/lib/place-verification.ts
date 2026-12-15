import type { HcmPlace } from '@/data/hcm-places';
export type PlaceVerificationDecision = {
  id: string;
  name: string;
  status: string;
  address?: string;
  region?: string;
  discardUnverifiedGps?: boolean;
  latitude?: number;
  longitude?: number;
  sources?: { title: string; url: string }[];
  photo?: {
    id: string;
    name: string;
    source: string;
    image: string;
    sha256: string;
    author: string;
    rights: string;
    visualReview: { identity: string; branch: string; subject: string; sha256: string };
  };
};
export function applyPlaceVerification(
  places: HcmPlace[],
  decisions: Record<string, PlaceVerificationDecision>,
) {
  return places.map((p) => {
    const d = decisions[p.id];
    if (!d || d.name !== p.name || d.id !== p.id || d.status !== 'verified_online') return p;
    const photo = d.photo,
      review = photo?.visualReview;
    const file = p.id.toLowerCase() + '-' + photo?.sha256?.slice(0, 12) + '.jpg';
    const pinned =
      photo &&
      photo.id === p.id &&
      photo.name === p.name &&
      photo.image === '/images/verified-places/' + file &&
      /^https:\/\//.test(photo.source) &&
      /^[0-9a-f]{64}$/.test(photo.sha256) &&
      review?.identity === 'approved' &&
      review.branch === 'approved' &&
      review.subject === 'LOCATION_VIEW' &&
      review.sha256 === photo.sha256;
    return {
      ...p,
      region: d.region || p.region,
      address: d.address || p.address,
      sources: d.sources || p.sources,
      referenceUrl: d.sources?.[0]?.url || p.referenceUrl,
      ...(d.discardUnverifiedGps ? { hasGps: false, latitude: null, longitude: null } : {}),
      ...(pinned
        ? {
            image: '/images/' + file,
            hasImage: true,
            image_source: photo.source,
            image_author: photo.author,
            image_license: photo.rights,
          }
        : {}),
    };
  });
}
