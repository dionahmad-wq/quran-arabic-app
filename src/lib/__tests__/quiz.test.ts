import { describe, expect, it } from '@jest/globals';

import type { QuizKind } from '@/types';

import { generateQuiz, shuffle } from '../quiz';

/** Simple deterministic PRNG (mulberry32). */
function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('shuffle', () => {
  it('keeps all items and does not mutate the input', () => {
    const input = [1, 2, 3, 4, 5];
    const out = shuffle(input, seeded(1));
    expect(out.sort()).toEqual([1, 2, 3, 4, 5]);
    expect(input).toEqual([1, 2, 3, 4, 5]);
  });
});

describe.each<QuizKind>(['letters', 'harakat', 'words'])('generateQuiz(%s)', (kind) => {
  const questions = generateQuiz(kind, 25, seeded(42));

  it('creates the requested number of questions', () => {
    expect(questions).toHaveLength(25);
  });

  it('has 4 unique options with a valid correct index', () => {
    for (const q of questions) {
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(4);
    }
  });
});
