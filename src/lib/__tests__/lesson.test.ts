import { describe, expect, it } from '@jest/globals';

import { ALL_LESSONS, syllableArabic, syllableLatin } from '@/data/course';

import { buildLessonSteps } from '../lesson';

function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('syllables', () => {
  it('spells short and long syllables', () => {
    expect(syllableArabic('ba', 'ب', 'a')).toBe('بَ');
    expect(syllableArabic('ba', 'ب', 'ii')).toBe('بِي');
    expect(syllableArabic('alif', 'ا', 'u')).toBe('أُ');
    expect(syllableLatin('ba', 'uu')).toBe('bū');
    expect(syllableLatin('alif', 'a')).toBe('a');
  });
});

describe.each(ALL_LESSONS.map((l) => [l.id, l] as const))('lesson %s', (_id, lesson) => {
  const steps = buildLessonSteps(lesson, seeded(7));

  it('has content and at least 3 exercises', () => {
    expect(steps.length).toBeGreaterThan(3);
    expect(steps.filter((s) => s.type === 'choice').length).toBeGreaterThanOrEqual(3);
  });

  it('has valid, unique answer options', () => {
    for (const s of steps) {
      if (s.type !== 'choice') continue;
      expect(s.options.length).toBeGreaterThanOrEqual(2);
      expect(new Set(s.options).size).toBe(s.options.length);
      expect(s.options[s.correctIndex]).toBeDefined();
    }
  });

  it('has unique exercise ids', () => {
    const ids = steps.filter((s) => s.type === 'choice').map((s) => (s.type === 'choice' ? s.id : ''));
    expect(new Set(ids).size).toBe(ids.length);
  });
});
