import { createAudioPlayer, setAudioModeAsync, type AudioPlayer, type AudioStatus } from 'expo-audio';

import type { SoundBackend, SoundStatus } from './types';

/** Native backend (iOS/Android) with one long-lived expo-audio player. */
let player: AudioPlayer | null = null;
let listener: ((status: SoundStatus, error?: string) => void) | null = null;
let loadTimer: ReturnType<typeof setTimeout> | null = null;

function clearTimer() {
  if (loadTimer) clearTimeout(loadTimer);
  loadTimer = null;
}

function getPlayer(): AudioPlayer {
  if (player) return player;
  void setAudioModeAsync({ playsInSilentMode: true }).catch(() => undefined);
  const p = createAudioPlayer(null);
  p.addListener('playbackStatusUpdate', (s: AudioStatus) => {
    if (s.didJustFinish) {
      clearTimer();
      listener?.('ended');
    } else if (s.playing) {
      clearTimer();
      listener?.('playing');
    } else if (s.isBuffering) {
      listener?.('loading');
    }
  });
  player = p;
  return p;
}

export const backend: SoundBackend = {
  play(uri, onEvent) {
    const p = getPlayer();
    listener = onEvent;
    onEvent('loading');
    p.replace({ uri });
    p.play();
    clearTimer();
    loadTimer = setTimeout(() => {
      p.pause();
      onEvent('error', 'Audio konnte nicht geladen werden. Bitte Internetverbindung prüfen.');
    }, 15_000);
  },
  pause() {
    player?.pause();
    listener?.('paused');
  },
  resume() {
    player?.play();
  },
  stop() {
    clearTimer();
    player?.pause();
  },
};
