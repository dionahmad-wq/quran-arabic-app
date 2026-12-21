import { describe, expect, it } from '@jest/globals';

import { FALLBACK_SURAH_NUMBERS, getFallbackSurah } from '../fallbackSurahs';
import { SURAHS, TOTAL_AYAHS, globalAyahNumber } from '../surahs';

describe('surah metadata', () => {
  it('contains all 114 surahs', () => {
    expect(SURAHS).toHaveLength(114);
  });

  it('sums up to 6236 ayahs', () => {
    expect(SURAHS.reduce((sum, s) => sum + s.ayahCount, 0)).toBe(TOTAL_AYAHS);
  });

  it('computes global ayah numbers', () => {
    expect(globalAyahNumber(1, 1)).toBe(1);
    expect(globalAyahNumber(2, 1)).toBe(8);
    expect(globalAyahNumber(112, 1)).toBe(6222);
    expect(globalAyahNumber(114, 6)).toBe(TOTAL_AYAHS);
  });
});

describe('fallback surahs', () => {
  it.each(FALLBACK_SURAH_NUMBERS)('surah %i has the full ayah count', (n) => {
    const surah = getFallbackSurah(n);
    expect(surah?.ayahs).toHaveLength(surah?.meta.ayahCount ?? -1);
  });
});
