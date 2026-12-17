import type { Locale } from './types';
export function copy(lang: Locale, vi: string, en: string, zh: string) {
  return { vi, en, zh }[lang];
}
export type Translate = (vi: string, en: string, zh: string) => string;
export function translator(lang: Locale): Translate {
  return (vi, en, zh) => copy(lang, vi, en, zh);
}
export function brand(lang: Locale) {
  return lang === 'vi' ? 'Thám Văn' : 'SaiGonPass';
}

// Older saves used a single default across locales. Preserve custom nicknames.
export function companionName(name: string, from: Locale, to: Locale) {
  const previous = name.trim();
  return !previous || previous === 'Mây' || previous === brand(from) ? brand(to) : previous;
}
