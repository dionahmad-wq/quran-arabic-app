import { describe, expect, it } from '@jest/globals';

import { ALPHABET } from '../alphabet';

describe('alphabet', () => {
  it('has 28 letters with unique ids and characters', () => {
    expect(ALPHABET).toHaveLength(28);
    expect(new Set(ALPHABET.map((l) => l.id)).size).toBe(28);
    expect(new Set(ALPHABET.map((l) => l.char)).size).toBe(28);
  });

  it('marks exactly the six non-connecting letters', () => {
    const nonConnecting = ALPHABET.filter((l) => !l.connectsForward).map((l) => l.char);
    expect(nonConnecting.sort()).toEqual(['ا', 'د', 'ذ', 'ر', 'ز', 'و'].sort());
  });
});
