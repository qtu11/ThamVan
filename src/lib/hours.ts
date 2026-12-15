// Daily visiting windows, minutes in HCMC local time. No inference for unlisted places.
type VenueHours = { windows: [number, number][]; lastEntry?: number; url: string };
export const hoursById: Record<string, VenueHours> = {
  'HCM-0035': {
    windows: [[450, 1050]],
    lastEntry: 1020,
    url: 'https://www.baotangchungtichchientranh.vn/vi/tham-quan',
  },
  'HCM-0036': {
    windows: [
      [480, 690],
      [780, 1020],
    ],
    url: 'https://www.baotanglichsutphcm.com.vn/',
  },
  'HCM-0037': { windows: [[480, 1020]], url: 'https://hcmc-museum.edu.vn/' },
  'HCM-0041': { windows: [[420, 1080]], url: 'https://dinhdoclap.gov.vn/gio-tham-quan/' },
  'HCM-0048': { windows: [[480, 1020]], url: 'https://www.baotangmythuattphcm.com.vn/' },
  'HCM-0049': {
    windows: [[420, 1200]],
    url: 'https://hello.hochiminhcity.gov.vn/vi/discover/cho-ben-thanh',
  },
  'HCM-0051': {
    windows: [[420, 1140]],
    url: 'https://hello.hochiminhcity.gov.vn/vi/discover/buu-dien-thanh-pho',
  },
  'HCM-NEW-0201': {
    windows: [[570, 1290]],
    lastEntry: 1245,
    url: 'https://hello.hochiminhcity.gov.vn/vi/discover/saigon-skydeck-bitexco-financial-tower',
  },
  'HCM-0067': { windows: [[420, 1080]], url: 'https://ticket.saigonzoo.net/' },
};
export const clock = (minute: number) =>
  [Math.floor(minute / 60) % 24, minute % 60].map((v) => String(v).padStart(2, '0')).join(':');
export function fromClock(text: string) {
  const [h, m] = text.split(':').map(Number);
  return h * 60 + m;
}
export function visitWindow(id: string, arrival: number, length: number) {
  const rule = hoursById[id];
  if (!rule) return { begin: arrival, conflict: false };
  for (const [open, close] of rule.windows) {
    const begin = Math.max(open, arrival);
    if (begin + length <= close && begin < (rule.lastEntry ?? close))
      return { begin, conflict: false };
  }
  return { begin: arrival, conflict: true };
}
