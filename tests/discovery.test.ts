import { describe, expect, it } from 'vitest';
import { derive, questions, themes } from '@/data/discovery';

describe('companion discovery', () => {
  it('covers five themes of ten questions', () => {
    expect(themes).toHaveLength(5);
    for (const theme of themes) expect(theme.questions).toHaveLength(10);
    expect(questions).toHaveLength(50);
  });
  it('uses unique ids and complete translations', () => {
    const asked = new Set<string>();
    const offered = new Set<string>();
    for (const q of questions) {
      expect(asked.has(q.id), q.id).toBe(false);
      asked.add(q.id);
      for (const line of [q.ask, ...(q.scene ? [q.scene] : []), ...(q.reply ? [q.reply] : [])])
        expect(line.every((value) => value.trim().length > 0), q.id).toBe(true);
      for (const option of q.options ?? []) {
        expect(offered.has(option.id), option.id).toBe(false);
        offered.add(option.id);
        expect(option.label.every((value) => value.trim().length > 0), option.id).toBe(true);
      }
    }
  });
  it('folds answers into valid preferences', () => {
    const answers: Record<string, string[]> = {};
    for (const q of questions)
      if (q.options?.length) answers[q.id] = q.options.map((o) => o.id).slice(0, 2);
    const patch = derive(answers);
    expect(patch.topics?.length).toBeGreaterThan(0);
    expect(patch.topics!.length).toBeLessThanOrEqual(7);
    if (patch.hours) {
      expect(patch.hours).toBeGreaterThanOrEqual(1);
      expect(patch.hours).toBeLessThanOrEqual(12);
    }
  });
  it('keeps the profile untouched when nothing was answered', () => {
    expect(derive({})).toEqual({});
  });
});
