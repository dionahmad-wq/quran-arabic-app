import { describe, expect, it, jest } from '@jest/globals';

import { SurahUnavailableError, getSurah, searchAyahs, searchSurahs } from '../quranService';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

describe('searchSurahs', () => {
  it('finds by number', () => {
    expect(searchSurahs('36')[0].nameTransliterated).toBe('Ya-Sin');
  });

  it('finds by transliterated name ignoring dashes and case', () => {
    expect(searchSurahs('fatiha')[0].number).toBe(1);
    expect(searchSurahs('alkahf')[0].number).toBe(18);
  });

  it('finds by German meaning', () => {
    expect(searchSurahs('Kuh')[0].number).toBe(2);
  });

  it('finds by Arabic name without harakat', () => {
    expect(searchSurahs('الملك')[0].number).toBe(67);
  });
});

describe('offline mode', () => {
  it('returns bundled data for fallback surahs', async () => {
    const surah = await getSurah(1, { offline: true });
    expect(surah.source).toBe('fallback');
    expect(surah.ayahs).toHaveLength(7);
  });

  it('throws a clear error for surahs without offline data', async () => {
    await expect(getSurah(2, { offline: true })).rejects.toBeInstanceOf(SurahUnavailableError);
  });

  it('searches Arabic terms locally without harakat', async () => {
    const { results, source } = await searchAyahs('الناس', { offline: true, language: 'de' });
    expect(source).toBe('local');
    expect(results.some((r) => r.surah === 114)).toBe(true);
  });

  it('searches translations locally when offline', async () => {
    const { results } = await searchAyahs('Zuflucht', { offline: true, language: 'de' });
    expect(results.map((r) => r.surah)).toEqual(expect.arrayContaining([113, 114]));
  });
});
