import { arabicFontSize } from '@/theme/tokens';
import type { Bookmark, CardProgress, CourseProgress, LastRead, Settings, Surah } from '@/types';

import { StorageKeys } from './keys';
import { readJSON, writeJSON } from './storage';

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  arabicFontSize: arabicFontSize.default,
  arabicFont: 'amiri',
  showTashkeel: true,
  translation: 'de',
  showTransliteration: false,
  reciter: 'ar.alafasy',
  offlineMode: false,
};

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const isArray = (v: unknown): v is unknown[] => Array.isArray(v);

// ── Settings ────────────────────────────────────────────────────────────────
export async function loadSettings(): Promise<Settings> {
  const stored = await readJSON<Partial<Settings>>(StorageKeys.settings, {}, (v): v is Partial<Settings> => isObject(v));
  // Merge so newly added settings get their defaults.
  return { ...DEFAULT_SETTINGS, ...stored };
}

export const saveSettings = (settings: Settings) => writeJSON(StorageKeys.settings, settings);

// ── Bookmarks & last read ───────────────────────────────────────────────────
export const loadBookmarks = () =>
  readJSON<Bookmark[]>(StorageKeys.bookmarks, [], (v): v is Bookmark[] => isArray(v));
export const saveBookmarks = (bookmarks: Bookmark[]) => writeJSON(StorageKeys.bookmarks, bookmarks);

export const loadLastRead = () =>
  readJSON<LastRead | null>(StorageKeys.lastRead, null, (v): v is LastRead | null => v === null || isObject(v));
export const saveLastRead = (lastRead: LastRead) => writeJSON(StorageKeys.lastRead, lastRead);

// ── Flashcard progress ──────────────────────────────────────────────────────
export type CardProgressMap = Record<string, CardProgress>;

export const loadCardProgress = () =>
  readJSON<CardProgressMap>(StorageKeys.cardProgress, {}, (v): v is CardProgressMap => isObject(v));
export const saveCardProgress = (map: CardProgressMap) => writeJSON(StorageKeys.cardProgress, map);

// ── Quiz statistics ─────────────────────────────────────────────────────────
export interface QuizStats {
  played: number;
  bestScore: Record<string, number>;
}

export const loadQuizStats = () =>
  readJSON<QuizStats>(StorageKeys.quizStats, { played: 0, bestScore: {} }, (v): v is QuizStats => isObject(v));
export const saveQuizStats = (stats: QuizStats) => writeJSON(StorageKeys.quizStats, stats);

// ── Surah cache (API responses for offline reading) ─────────────────────────
export const loadCachedSurah = (n: number) =>
  readJSON<Surah | null>(StorageKeys.surahCache(n), null, (v): v is Surah | null => v === null || isObject(v));
export const saveCachedSurah = (surah: Surah) => writeJSON(StorageKeys.surahCache(surah.meta.number), surah);

// ── Beginner course ─────────────────────────────────────────────────────────
export async function loadCourseProgress(fallback: CourseProgress): Promise<CourseProgress> {
  const stored = await readJSON<Partial<CourseProgress>>(StorageKeys.course, {}, (v): v is Partial<CourseProgress> =>
    isObject(v),
  );
  return { ...fallback, ...stored };
}
export const saveCourseProgress = (p: CourseProgress) => writeJSON(StorageKeys.course, p);
