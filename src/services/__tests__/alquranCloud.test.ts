import { describe, expect, it } from '@jest/globals';

import { EDITIONS, ayahAudioUrl, mapSurahEditions } from '../alquranCloud';

const edition = (identifier: string, texts: string[], offset = 6221) => ({
  number: 112,
  edition: { identifier },
  ayahs: texts.map((text, i) => ({ number: offset + i + 1, numberInSurah: i + 1, text })),
});

describe('mapSurahEditions', () => {
  it('merges editions and strips the basmala from ayah 1', () => {
    const surah = mapSurahEditions(112, [
      edition(EDITIONS.arabic, ['بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ قُلْ هُوَ ٱللَّهُ أَحَدٌ', 'ٱللَّهُ ٱلصَّمَدُ']),
      edition(EDITIONS.de, ['Sag: Er ist Allah, ein Einziger', 'Allah, der Überlegene']),
      edition(EDITIONS.en, ['Say, He is Allah, [who is] One', 'Allah, the Eternal Refuge']),
    ]);
    expect(surah.source).toBe('api');
    expect(surah.meta.nameTransliterated).toBe('Al-Ikhlas');
    expect(surah.ayahs[0].arabic).toBe('قُلْ هُوَ ٱللَّهُ أَحَدٌ');
    expect(surah.ayahs[0].globalNumber).toBe(6222);
    expect(surah.ayahs[1].translationDe).toBe('Allah, der Überlegene');
    expect(surah.ayahs[1].transliteration).toBeUndefined();
  });

  it('keeps the basmala as ayah 1 of Al-Fatiha', () => {
    const basmala = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
    const surah = mapSurahEditions(1, [edition(EDITIONS.arabic, [basmala], 0)]);
    expect(surah.ayahs[0].arabic).toBe(basmala);
  });

  it('throws when the Arabic edition is missing', () => {
    expect(() => mapSurahEditions(112, [edition(EDITIONS.de, ['x'])])).toThrow();
  });
});

describe('ayahAudioUrl', () => {
  it('builds the CDN url from the global ayah number', () => {
    expect(ayahAudioUrl(6222, 'ar.alafasy')).toBe(
      'https://cdn.islamic.network/quran/audio/128/ar.alafasy/6222.mp3',
    );
  });
});
