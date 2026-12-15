import type { Topic } from '@/lib/journey';

/** One string per locale, in the order the app uses everywhere: [vi, en, zh]. */
export type L10n = readonly [vi: string, en: string, zh: string];

export type ThemeId = 'footprints' | 'taste' | 'architecture' | 'soul' | 'thousand';

/**
 * What an answer tells the Smart Journey planner. Every field is optional:
 * an option only carries the signals it actually implies.
 */
export type Effects = {
  like?: Topic[];
  /** Suggested hours for the day when this answer applies. */
  hours?: number;
  pace?: 0 | 1 | 2;
  budget?: 0 | 1 | 2;
  party?: 0 | 1 | 2 | 3;
  style?: 0 | 1;
};

export type Option = Effects & {
  id: string;
  label: L10n;
  /** Conditional feedback shown only when this option is chosen. */
  reply?: L10n;
};

export type Question = {
  id: string;
  kind: 'one' | 'many' | 'text' | 'scale';
  /** Short stage direction: what the mascot is doing. */
  scene?: L10n;
  ask: L10n;
  hint?: L10n;
  /** Fallback feedback when no chosen option has its own reply. */
  reply?: L10n;
  /** Required questions (e.g. food allergies) cannot be skipped. */
  required?: boolean;
  options?: readonly Option[];
};

export type Theme = {
  id: ThemeId;
  name: L10n;
  intro: L10n;
  questions: readonly Question[];
};

export function say(line: L10n, lang: string) {
  return lang === 'en' ? line[1] : lang === 'zh' ? line[2] : line[0];
}
