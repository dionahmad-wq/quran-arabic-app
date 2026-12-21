import { useCallback, useEffect, useRef, useState } from 'react';

import { ayahAudioUrl } from '@/services';
import { sound } from '@/services/sound';
import type { Ayah, ReciterId } from '@/types';

import { useSettings } from './useSettings';
import { useSound } from './useSound';

export interface AyahAudioControls {
  /** Index (in the ayahs array) of the ayah currently loaded, or null. */
  currentIndex: number | null;
  isPlaying: boolean;
  isLoading: boolean;
  /** Continuous mode plays the rest of the surah ayah by ayah. */
  continuous: boolean;
  error: string | null;
  playAyah: (index: number, continuous?: boolean) => void;
  togglePause: () => void;
  stop: () => void;
}

const keyFor = (ayah: Ayah) => `ayah:${ayah.globalNumber}`;

/** Plays ayah `index`; in continuous mode the next ayah starts when it ends. */
function startAyah(
  list: { current: Ayah[] },
  index: number,
  reciter: ReciterId,
  continuous: boolean,
  onStop: () => void,
) {
  const ayah = list.current[index];
  if (!ayah) return onStop();
  sound.play(ayahAudioUrl(ayah.globalNumber, reciter), {
    key: keyFor(ayah),
    onEnded: () => {
      if (continuous && index + 1 < list.current.length) startAyah(list, index + 1, reciter, true, onStop);
      else onStop();
    },
  });
}

/**
 * Recitation per ayah on top of the app-wide sound service. Whole-surah
 * playback chains ayahs via the "ended" callback, re-using the same audio
 * element, which also works on iPhones.
 */
export function useAyahAudio(ayahs: Ayah[]): AyahAudioControls {
  const { settings } = useSettings();
  const state = useSound();
  const [continuous, setContinuous] = useState(false);
  const [offlineError, setOfflineError] = useState<string | null>(null);
  const ayahsRef = useRef(ayahs);
  useEffect(() => {
    ayahsRef.current = ayahs;
  }, [ayahs]);

  const currentIndex = state.key?.startsWith('ayah:')
    ? ayahs.findIndex((a) => keyFor(a) === state.key)
    : -1;
  const active = currentIndex >= 0 && state.status !== 'idle' && state.status !== 'ended';

  const playAyah = useCallback(
    (index: number, playContinuous = false) => {
      if (!ayahsRef.current[index]) return;
      if (settings.offlineMode) {
        setOfflineError('Audio ist im Offline-Modus deaktiviert. Offline-Modus in den Einstellungen ausschalten.');
        return;
      }
      setOfflineError(null);
      setContinuous(playContinuous);
      startAyah(ayahsRef, index, settings.reciter, playContinuous, () => setContinuous(false));
    },
    [settings.offlineMode, settings.reciter],
  );

  const togglePause = useCallback(() => {
    if (state.status === 'playing') sound.pause();
    else if (state.status === 'paused') sound.resume();
  }, [state.status]);

  const stop = useCallback(() => {
    setContinuous(false);
    sound.stop();
  }, []);

  // Leaving the reader stops the recitation.
  useEffect(() => () => {
    if (sound.getState().key?.startsWith('ayah:')) sound.stop();
  }, []);

  return {
    currentIndex: active ? currentIndex : null,
    isPlaying: active && state.status === 'playing',
    isLoading: active && state.status === 'loading',
    continuous: active && continuous,
    error: offlineError ?? (currentIndex >= 0 && state.status === 'error' ? state.error : null),
    playAyah,
    togglePause,
    stop,
  };
}
