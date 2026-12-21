import { useCallback, useEffect, useState } from 'react';

import { getSurah } from '@/services';
import type { Surah } from '@/types';

import { useSettings } from './useSettings';

interface UseSurahResult {
  surah: Surah | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

interface LoadResult {
  key: string;
  surah: Surah | null;
  error: string | null;
}

/**
 * Loads a surah (API → cache → fallback). The loading state is derived from
 * whether the last result belongs to the current request key.
 */
export function useSurah(surahNumber: number): UseSurahResult {
  const { settings } = useSettings();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<LoadResult>({ key: '', surah: null, error: null });
  const key = `${surahNumber}:${settings.offlineMode}:${attempt}`;

  useEffect(() => {
    let active = true;
    getSurah(surahNumber, { offline: settings.offlineMode })
      .then((surah) => active && setResult({ key, surah, error: null }))
      .catch(
        (e: unknown) =>
          active && setResult({ key, surah: null, error: e instanceof Error ? e.message : 'Unbekannter Fehler' }),
      );
    return () => {
      active = false;
    };
  }, [key, surahNumber, settings.offlineMode]);

  const reload = useCallback(() => setAttempt((a) => a + 1), []);
  const current = result.key === key;
  // While reloading, keep showing the previous data of the same surah.
  const surah = current || result.surah?.meta.number === surahNumber ? result.surah : null;
  return { surah, loading: !current, error: current ? result.error : null, reload };
}
