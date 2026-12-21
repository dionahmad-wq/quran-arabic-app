import { Asset } from 'expo-asset';

import clipTexts from '../../../assets/audio/clips.json';
import { AUDIO_CLIPS } from '@/data/audioClips';
import type { AudioRef } from '@/types';

import { backend } from './backend';
import { speech } from './speech';
import type { SoundState, SoundStatus } from './types';

export type { SoundState, SoundStatus } from './types';

const CLIP_TEXTS: Record<string, string> = clipTexts;

/**
 * App-wide audio: exactly one sound at a time (recitation, clip or speech).
 * Components subscribe via useSound(); errors are shown by <SoundErrorBanner>.
 */
let state: SoundState = { status: 'idle', key: null, error: null };
const listeners = new Set<(s: SoundState) => void>();
let onEnded: (() => void) | null = null;
let activeKind: 'audio' | 'speech' | null = null;
let generation = 0;
const dismissed = new Set<string>();

function setState(patch: Partial<SoundState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l(state));
}

function handler(gen: number) {
  return (status: SoundStatus, error?: string) => {
    if (gen !== generation) return; // event of a sound that was replaced
    if (status === 'error') {
      const message = error ?? 'Audiofehler';
      // A hint the learner already closed (e.g. "no Arabic voice") is not repeated on every tap.
      setState({ status, error: dismissed.has(message) ? null : message });
      onEnded = null;
      return;
    }
    setState({ status, error: null });
    if (status === 'ended') {
      const next = onEnded;
      onEnded = null;
      next?.();
    }
  };
}

function stopActive() {
  if (activeKind === 'audio') backend.stop();
  if (activeKind === 'speech') speech.stop();
  activeKind = null;
}

function resolveUri(ref: AudioRef): string | null {
  if (ref.includes('://')) return ref;
  const mod = AUDIO_CLIPS[ref];
  return mod != null ? Asset.fromModule(mod).uri : null;
}

export const sound = {
  init() {
    speech.init();
  },
  getState: () => state,
  subscribe(listener: (s: SoundState) => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  /**
   * Plays a URL, a bundled clip id, or – if the clip file is missing – speaks
   * the clip's Arabic text with the device voice. `fallbackText` is spoken
   * when nothing else is known about `ref`.
   */
  play(ref: AudioRef, options: { key?: string; fallbackText?: string; onEnded?: () => void } = {}) {
    stopActive();
    const gen = ++generation;
    onEnded = options.onEnded ?? null;
    setState({ key: options.key ?? ref, status: 'loading', error: null });
    const uri = resolveUri(ref);
    if (uri) {
      activeKind = 'audio';
      backend.play(uri, handler(gen));
      return;
    }
    const text = CLIP_TEXTS[ref] ?? options.fallbackText;
    if (text) {
      activeKind = 'speech';
      speech.speak(text, handler(gen));
      return;
    }
    setState({ status: 'error', error: 'Für dieses Element gibt es kein Audio.' });
  },
  /** Speaks arbitrary Arabic text with the device voice. */
  speak(text: string, key = text) {
    stopActive();
    const gen = ++generation;
    onEnded = null;
    setState({ key, status: 'loading', error: null });
    activeKind = 'speech';
    speech.speak(text, handler(gen));
  },
  pause() {
    if (activeKind === 'audio') backend.pause();
  },
  resume() {
    if (activeKind === 'audio') backend.resume();
  },
  stop() {
    generation++;
    onEnded = null;
    stopActive();
    setState({ status: 'idle', key: null });
  },
  clearError() {
    if (state.error) dismissed.add(state.error);
    setState({ error: null, status: state.status === 'error' ? 'idle' : state.status });
  },
};
