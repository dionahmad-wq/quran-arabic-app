/**
 * Data access for the reader with a clear fallback chain:
 *   1. API (unless offline mode)  →  cached for later offline use
 *   2. Local cache of previously loaded surahs
 *   3. Bundled fallback / mock data (a few short surahs)
 */
import { FALLBACK_SURAH_NUMBERS, getFallbackSurah } from '@/data/fallbackSurahs';
import { SURAHS, getSurahMeta } from '@/data/surahs';
import { isArabic, normalizeArabic } from '@/lib/arabic';
import { loadCachedSurah, saveCachedSurah } from '@/storage';
import type { SearchResult, Surah, SurahMeta, TranslationLanguage } from '@/types';

import { fetchSurah, searchTranslation } from './alquranCloud';
import { ApiError } from './http';

export class SurahUnavailableError extends Error {
  constructor(readonly surahNumber: number) {
    super(
      `Sure ${surahNumber} ist offline nicht verfügbar. Offline enthalten sind: ${FALLBACK_SURAH_NUMBERS.join(', ')}.`,
    );
    this.name = 'SurahUnavailableError';
  }
}

export async function getSurah(n: number, options: { offline: boolean }): Promise<Surah> {
  if (!options.offline) {
    try {
      const surah = await fetchSurah(n);
      void saveCachedSurah(surah);
      return surah;
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      console.warn(`[quranService] API failed for surah ${n}, using fallback`, error.message);
    }
  }
  const cached = await loadCachedSurah(n);
  if (cached) return cached;
  const fallback = getFallbackSurah(n);
  if (fallback) return fallback;
  throw new SurahUnavailableError(n);
}

/** Search surah metadata by number, Arabic, transliterated or German/English name. */
export function searchSurahs(query: string): SurahMeta[] {
  const q = query.trim();
  if (!q) return SURAHS;
  if (/^\d+$/.test(q)) {
    const meta = getSurahMeta(Number(q));
    return meta ? [meta] : [];
  }
  if (isArabic(q)) {
    const nq = normalizeArabic(q);
    return SURAHS.filter((s) => normalizeArabic(s.nameArabic).includes(nq));
  }
  const simplify = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f'ʿʾ-]/g, '');
  const lq = simplify(q);
  return SURAHS.filter((s) =>
    [s.nameTransliterated, s.nameGerman, s.nameEnglish].some((field) => simplify(field).includes(lq)),
  );
}

/** Search in locally available texts (fallback surahs + cache). */
async function searchLocal(query: string, language: TranslationLanguage): Promise<SearchResult[]> {
  const arabicQuery = isArabic(query);
  const nq = arabicQuery ? normalizeArabic(query) : query.toLowerCase();
  const surahs: Surah[] = [];
  for (const meta of SURAHS) {
    const s = (await loadCachedSurah(meta.number)) ?? getFallbackSurah(meta.number);
    if (s) surahs.push(s);
  }
  return surahs.flatMap((s) =>
    s.ayahs
      .filter((a) => {
        if (arabicQuery) return normalizeArabic(a.arabic).includes(nq);
        const text = language === 'en' ? a.translationEn : a.translationDe;
        return text?.toLowerCase().includes(nq);
      })
      .map((a) => ({
        surah: s.meta.number,
        ayah: a.numberInSurah,
        text: arabicQuery ? a.arabic : ((language === 'en' ? a.translationEn : a.translationDe) ?? ''),
        surahName: s.meta.nameTransliterated,
      })),
  );
}

/**
 * Term search. Arabic queries are matched locally (normalised, without
 * harakat); Latin queries use the API translation search, with local fallback.
 */
export async function searchAyahs(
  query: string,
  options: { offline: boolean; language: TranslationLanguage },
): Promise<{ results: SearchResult[]; source: 'api' | 'local' }> {
  const q = query.trim();
  if (q.length < 2) return { results: [], source: 'local' };
  const language = options.language === 'en' ? 'en' : 'de';
  if (!options.offline && !isArabic(q)) {
    try {
      return { results: await searchTranslation(q, language), source: 'api' };
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
    }
  }
  return { results: await searchLocal(q, language), source: 'local' };
}
