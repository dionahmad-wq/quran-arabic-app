export type RevelationType = 'Meccan' | 'Medinan';

/** Metadata of a surah – available offline for all 114 surahs. */
export interface SurahMeta {
  number: number;
  /** Arabic name, e.g. "الفاتحة" */
  nameArabic: string;
  /** Transliterated name, e.g. "Al-Fatiha" */
  nameTransliterated: string;
  /** German meaning of the name */
  nameGerman: string;
  /** English meaning of the name */
  nameEnglish: string;
  ayahCount: number;
  revelationType: RevelationType;
}

export interface Ayah {
  /** Ayah number inside the surah (1-based). */
  numberInSurah: number;
  /** Global ayah number (1–6236), used for audio URLs. */
  globalNumber: number;
  /** Arabic text including harakat/tashkeel. Never mutate – filter at render time. */
  arabic: string;
  translationDe?: string;
  translationEn?: string;
  transliteration?: string;
}

export interface Surah {
  meta: SurahMeta;
  ayahs: Ayah[];
  /** Where the data came from – lets the UI show an offline hint. */
  source: 'api' | 'fallback';
}

export type TranslationLanguage = 'de' | 'en' | 'none';

export interface AyahRef {
  surah: number;
  ayah: number;
}

export interface Bookmark extends AyahRef {
  createdAt: number;
}

export interface LastRead extends AyahRef {
  updatedAt: number;
}

export interface SearchResult extends AyahRef {
  text: string;
  surahName: string;
}
