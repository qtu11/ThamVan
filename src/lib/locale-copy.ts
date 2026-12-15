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
