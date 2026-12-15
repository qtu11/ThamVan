// Daily visiting windows, minutes in HCMC local time. No inference for unlisted places.
export type VenueHours = {
  windows: [number, number][];
  lastEntry?: number;
  closedDays?: number[];
  url: string;
};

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
  'HCM-0038': {
    windows: [
      [450, 690],
      [810, 1020],
    ],
    closedDays: [1],
    url: 'https://bennharong.vn/',
  },
  'HCM-0041': { windows: [[420, 1080]], url: 'https://dinhdoclap.gov.vn/gio-tham-quan/' },
  'HCM-0048': { windows: [[480, 1020]], url: 'https://www.baotangmythuattphcm.com.vn/' },
  'HCM-0049': {
    windows: [[420, 1140]],
    url: 'https://hello.hochiminhcity.gov.vn/vi/discover/cho-ben-thanh',
  },
  'HCM-0050': {
    windows: [[360, 1140]],
    url: 'https://bandodulich.vn/dia-diem/cho-binh-tay',
  },
  'HCM-0051': {
    windows: [[420, 1140]],
    url: 'https://hello.hochiminhcity.gov.vn/vi/discover/buu-dien-thanh-pho',
  },
  'HCM-0061': {
    windows: [[300, 1320]],
    url: 'https://bandodulich.vn/dia-diem/cong-vien-tao-dan',
  },
  'HCM-0002': {
    windows: [[360, 1050]],
    url: 'https://bandodulich.vn/dia-diem/chua-ba-thien-hau-hoi-quan-tue-thanh',
  },
  'HCM-0009': {
    windows: [[420, 1050]],
    url: 'https://bandodulich.vn/dia-diem/chua-ngoc-hoang',
  },
  'HCM-0010': {
    windows: [[360, 1260]],
    url: 'https://bandodulich.vn/dia-diem/chua-vinh-nghiem',
  },
  'HCM-0011': {
    windows: [
      [360, 690],
      [840, 1260],
    ],
    url: 'https://chuaxaloi.vn/',
  },
  'HCM-NEW-0201': {
    windows: [[570, 1290]],
    lastEntry: 1245,
    url: 'https://hello.hochiminhcity.gov.vn/vi/discover/saigon-skydeck-bitexco-financial-tower',
  },
  'HCM-NEW-0227': {
    windows: [[480, 1260]],
    url: 'https://hello.hochiminhcity.gov.vn/',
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

const WEEKDAY_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export function hcmcNow(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Ho_Chi_Minh',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const hour = Number(map.hour) % 24;
  const minute = Number(map.minute);
  return {
    weekday: WEEKDAY_INDEX[map.weekday] ?? now.getDay(),
    minute: hour * 60 + minute,
  };
}

export function isOpenNow(
  rule: Pick<VenueHours, 'windows' | 'lastEntry' | 'closedDays'>,
  now = new Date(),
): 'open' | 'closingSoon' | 'closed' {
  const { weekday, minute } = hcmcNow(now);
  if (rule.closedDays?.includes(weekday)) return 'closed';
  for (const [open, close] of rule.windows) {
    const effectiveClose = rule.lastEntry ?? close;
    if (minute >= open && minute < close) {
      return effectiveClose - minute <= 45 ? 'closingSoon' : 'open';
    }
  }
  return 'closed';
}
