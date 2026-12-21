import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus, type AudioStatus } from 'expo-audio';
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

  const clearLoadTimer = useCallback(() => {
    if (loadTimer.current) clearTimeout(loadTimer.current);
    loadTimer.current = null;
  }, []);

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
    [ayahs, player, settings.offlineMode, settings.reciter, clearLoadTimer],
  );

  // Latest values for the native status listener below.
  const latest = useRef({ currentIndex, continuous, count: ayahs.length, playAyah });
  useEffect(() => {
    latest.current = { currentIndex, continuous, count: ayahs.length, playAyah };
  }, [currentIndex, continuous, ayahs.length, playAyah]);

  // React to native playback events: clear the load timeout, auto-advance.
  useEffect(() => {
    const subscription = player.addListener('playbackStatusUpdate', (s: AudioStatus) => {
      if (s.isLoaded && s.playing) clearLoadTimer();
      if (!s.didJustFinish) return;
      const { currentIndex: index, continuous: cont, count, playAyah: play } = latest.current;
      if (index !== null && cont && index + 1 < count) {
        play(index + 1, true);
      } else {
        setRequested(false);
        setContinuous(false);
      }
    });
    return () => subscription.remove();
  }, [player, clearLoadTimer]);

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
  }, [player, clearLoadTimer]);

  useEffect(() => clearLoadTimer, [clearLoadTimer]);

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
