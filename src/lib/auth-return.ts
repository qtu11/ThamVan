import type { Locale } from './types';

export const authReturnCookie = 'tv-auth-return';

export function authLocale(value: unknown): Locale {
  return value === 'en' || value === 'zh' ? value : 'vi';
}

export function authDestination(lang: Locale, value: unknown) {
  const page =
    typeof value === 'string'
      ? /^\/(?:vi|en|zh)\/(dashboard|admin|explore|journey|lens|quest|profile|passes|group|places\/[\w-]{1,120})\/?$/.exec(
          value,
        )?.[1]
      : undefined;
  return `/${lang}/${page ?? 'explore'}`;
}
