/**
 * Client for the free AlQuran Cloud API – https://alquran.cloud/api
 * Only raw HTTP + mapping lives here; offline fallback is in quranService.ts.
 */
import { getSurahMeta } from '@/data/surahs';
import { removeLeadingBismillah } from '@/lib/arabic';
import type { Ayah, ReciterId, SearchResult, Surah } from '@/types';

import { ApiError, fetchJSON } from './http';

export const API_BASE = 'https://api.alquran.cloud/v1';
export const AUDIO_CDN = 'https://cdn.islamic.network/quran';

export const EDITIONS = {
  arabic: 'quran-uthmani',
  de: 'de.bubenheim',
  en: 'en.sahih',
  transliteration: 'en.transliteration',
} as const;

interface ApiEnvelope<T> {
  code: number;
  status: string;
  data: T;
}

interface ApiAyah {
  number: number;
  numberInSurah: number;
  text: string;
}

interface ApiSurahEdition {
  number: number;
  edition: { identifier: string };
  ayahs: ApiAyah[];
}

interface ApiSearchMatch {
  numberInSurah: number;
  text: string;
  surah: { number: number; englishName: string };
}

/** Maps the multi-edition response to our domain model. Exported for tests. */
export function mapSurahEditions(surahNumber: number, editions: ApiSurahEdition[]): Surah {
  const meta = getSurahMeta(surahNumber);
  if (!meta) throw new ApiError(`Unbekannte Sure ${surahNumber}`, 'parse');

  const byId = new Map(editions.map((e) => [e.edition.identifier, e.ayahs]));
  const arabic = byId.get(EDITIONS.arabic);
  if (!arabic?.length) throw new ApiError('Arabischer Text fehlt in der Antwort', 'parse');

  const de = byId.get(EDITIONS.de);
  const en = byId.get(EDITIONS.en);
  const tr = byId.get(EDITIONS.transliteration);
  // Surah 1 counts the basmala as ayah 1, surah 9 has none.
  const stripBasmala = surahNumber !== 1 && surahNumber !== 9;

  const ayahs: Ayah[] = arabic.map((a, i) => ({
    numberInSurah: a.numberInSurah,
    globalNumber: a.number,
    arabic: stripBasmala && i === 0 ? removeLeadingBismillah(a.text) : a.text,
    translationDe: de?.[i]?.text,
    translationEn: en?.[i]?.text,
    transliteration: tr?.[i]?.text,
  }));

  return { meta, ayahs, source: 'api' };
}

export async function fetchSurah(surahNumber: number): Promise<Surah> {
  const editions = Object.values(EDITIONS).join(',');
  const res = await fetchJSON<ApiEnvelope<ApiSurahEdition[]>>(
    `${API_BASE}/surah/${surahNumber}/editions/${editions}`,
  );
  return mapSurahEditions(surahNumber, res.data);
}

/** Full-text search in a translation edition (Latin script queries). */
export async function searchTranslation(query: string, language: 'de' | 'en'): Promise<SearchResult[]> {
  try {
    const res = await fetchJSON<ApiEnvelope<{ count: number; matches: ApiSearchMatch[] }>>(
      `${API_BASE}/search/${encodeURIComponent(query)}/all/${EDITIONS[language]}`,
    );
    return res.data.matches.map((m) => ({
      surah: m.surah.number,
      ayah: m.numberInSurah,
      text: m.text,
      surahName: getSurahMeta(m.surah.number)?.nameTransliterated ?? m.surah.englishName,
    }));
  } catch (error) {
    // The API answers "no results" with 404.
    if (error instanceof ApiError && error.status === 404) return [];
    throw error;
  }
}

export function ayahAudioUrl(globalAyahNumber: number, reciter: ReciterId): string {
  return `${AUDIO_CDN}/audio/128/${reciter}/${globalAyahNumber}.mp3`;
}

export const RECITERS: { id: ReciterId; name: string }[] = [
  { id: 'ar.alafasy', name: 'Mishary Rashid Alafasy' },
  { id: 'ar.husary', name: 'Mahmoud Khalil Al-Husary' },
  { id: 'ar.minshawi', name: 'Mohamed Siddiq Al-Minshawi' },
];
