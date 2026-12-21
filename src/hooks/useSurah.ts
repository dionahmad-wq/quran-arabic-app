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

export function useSurah(surahNumber: number): UseSurahResult {
  const { settings } = useSettings();
  const [surah, setSurah] = useState<Surah | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    getSurah(surahNumber, { offline: settings.offlineMode })
      .then((s) => active && setSurah(s))
      .catch((e: unknown) => active && setError(e instanceof Error ? e.message : 'Unbekannter Fehler'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [surahNumber, settings.offlineMode, attempt]);

  const reload = useCallback(() => setAttempt((a) => a + 1), []);
  return { surah, loading, error, reload };
}
