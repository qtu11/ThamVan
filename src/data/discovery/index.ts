import {brand} from '@/lib/locale-copy';
import type { Profile, Topic } from '@/lib/journey';
import { say, type L10n, type Question, type Theme } from './types';
import { footprints } from './footprints';
import { taste } from './taste';
import { architecture } from './architecture';
import { soul } from './soul';
import { thousand } from './thousand';

export { say };
export type { L10n, Option, Question, Theme } from './types';

export const themes: Theme[] = [footprints, taste, architecture, soul, thousand];
export const questions: Question[] = themes.flatMap((theme) => theme.questions);

/** Replace the script placeholders with what the user has set up so far. */
export function fill(line: string, r: Profile) {
  return line.replaceAll('{name}', r.name || brand(r.lang)).replaceAll('{you}', r.address || 'bạn');
}

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length % 2
    ? sorted[(sorted.length - 1) / 2]
    : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;
};

const mode = <T>(values: T[]) => {
  const count = new Map<T, number>();
  for (const value of values) count.set(value, (count.get(value) ?? 0) + 1);
  let best: T | undefined;
  let top = 0;
  for (const [value, n] of count)
    if (n > top) {
      best = value;
      top = n;
    }
  return best;
};

/**
 * Fold the selected theme’s answers into the profile fields the planner reads.
 * Nothing here overrides a field the user never hinted at.
 */
export function derive(answers: Record<string, string[]>): Partial<Profile> {
  const likes = new Map<Topic, number>();
  const hours: number[] = [];
  const pace: number[] = [],
    budget: number[] = [],
    party: number[] = [],
    style: number[] = [];
  for (const question of questions) {
    for (const id of answers[question.id] ?? []) {
      const option = question.options?.find((o) => o.id === id);
      if (!option) continue;
      for (const tag of option.like ?? []) likes.set(tag, (likes.get(tag) ?? 0) + 1);
      // Only day-length hints are meaningful here; per-stop minutes are ignored.
      if (question.id === 'm08' && option.hours && option.hours <= 12) hours.push(option.hours);
      if (option.pace !== undefined) pace.push(option.pace);
      if (option.budget !== undefined) budget.push(option.budget);
      if (option.party !== undefined) party.push(option.party);
      if (option.style !== undefined) style.push(option.style);
    }
  }
  const ranked = [...likes.entries()].sort((a, b) => b[1] - a[1]);
  const strong = ranked.filter(([, n]) => n >= 2).map(([tag]) => tag);
  const topics = (strong.length ? strong : ranked.slice(0, 3).map(([tag]) => tag)).slice(0, 7);
  const patch: Partial<Profile> = {};
  if (topics.length) patch.topics = topics;
  const starts: Record<string, number> = {
    'm06-a': 390,
    'm06-b': 540,
    'm06-c': 690,
    'm06-d': 840,
    'm06-e': 1020,
    'm06-f': 480,
  };
  const start = starts[answers.m06?.[0]];
  if (typeof start === 'number') patch.startMinute = start;
  if (hours.length) patch.hours = Math.min(12, Math.max(1, Math.round(median(hours))));
  const fields = { pace, budget, party, style } as const;
  for (const [key, votes] of Object.entries(fields)) {
    const value = mode(votes as number[]);
    if (value !== undefined) (patch as Record<string, number>)[key] = value;
  }
  return patch;
}
