import type { TranslationLanguage } from './quran';

export type ThemePreference = 'system' | 'light' | 'dark' | 'sepia';
export type ArabicFontFamily = 'amiri' | 'scheherazade';
export type ReciterId = 'ar.alafasy' | 'ar.husary' | 'ar.minshawi';

export interface Settings {
  theme: ThemePreference;
  arabicFontSize: number;
  arabicFont: ArabicFontFamily;
  showTashkeel: boolean;
  translation: TranslationLanguage;
  showTransliteration: boolean;
  reciter: ReciterId;
  /** Forces local fallback data (no network) – useful for offline tests. */
  offlineMode: boolean;
}
