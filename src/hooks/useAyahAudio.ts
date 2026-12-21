import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useCallback, useEffect, useRef, useState } from 'react';

import { ayahAudioUrl } from '@/services';
import type { Ayah } from '@/types';

import { useSettings } from './useSettings';

const LOAD_TIMEOUT_MS = 12_000;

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

/**
 * Per-ayah recitation via expo-audio. Whole-surah playback is implemented as
 * continuous per-ayah playback so the current verse can be highlighted.
 */
export function useAyahAudio(ayahs: Ayah[]): AyahAudioControls {
  const { settings } = useSettings();
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const [continuous, setContinuous] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requested, setRequested] = useState(false);
  const loadTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    void setAudioModeAsync({ playsInSilentMode: true }).catch(() => undefined);
  }, []);

  const clearLoadTimer = () => {
    if (loadTimer.current) clearTimeout(loadTimer.current);
    loadTimer.current = null;
  };

  const playAyah = useCallback(
    (index: number, playContinuous = false) => {
      const ayah = ayahs[index];
      if (!ayah) return;
      setError(null);
      setContinuous(playContinuous);
      if (settings.offlineMode) {
        setCurrentIndex(null);
        setError('Audio ist im Offline-Modus deaktiviert. Offline-Modus in den Einstellungen ausschalten.');
        return;
      }
      setCurrentIndex(index);
      setRequested(true);
      player.replace({ uri: ayahAudioUrl(ayah.globalNumber, settings.reciter) });
      player.play();
      clearLoadTimer();
      loadTimer.current = setTimeout(() => {
        setError('Audio konnte nicht geladen werden. Bitte Internetverbindung prüfen.');
        setRequested(false);
        player.pause();
      }, LOAD_TIMEOUT_MS);
    },
    [ayahs, player, settings.offlineMode, settings.reciter],
  );

  // Clear the load timeout once audio actually plays.
  useEffect(() => {
    if (status.isLoaded && status.playing) clearLoadTimer();
  }, [status.isLoaded, status.playing]);

  // Auto-advance in continuous mode.
  useEffect(() => {
    if (!status.didJustFinish || currentIndex === null) return;
    if (continuous && currentIndex + 1 < ayahs.length) {
      playAyah(currentIndex + 1, true);
    } else {
      setRequested(false);
      setContinuous(false);
    }
  }, [status.didJustFinish, currentIndex, continuous, ayahs.length, playAyah]);

  const togglePause = useCallback(() => {
    if (status.playing) {
      player.pause();
    } else if (currentIndex !== null) {
      player.play();
    }
  }, [player, status.playing, currentIndex]);

  const stop = useCallback(() => {
    clearLoadTimer();
    player.pause();
    setRequested(false);
    setContinuous(false);
    setCurrentIndex(null);
  }, [player]);

  useEffect(() => clearLoadTimer, []);

  return {
    currentIndex,
    isPlaying: status.playing,
    isLoading: requested && !status.playing && (!status.isLoaded || status.isBuffering),
    continuous,
    error,
    playAyah,
    togglePause,
    stop,
  };
}
