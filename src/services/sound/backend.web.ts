import type { SoundBackend, SoundStatus } from './types';

/**
 * Web backend with ONE reused <audio> element. iOS Safari only allows
 * playback that starts from a tap; once an element was started by a tap,
 * later play() calls on the SAME element (e.g. the next ayah) are allowed.
 * Creating a new element per ayah – what expo-audio does on web – gets
 * blocked on iPhones after the first verse.
 */
let element: HTMLAudioElement | null = null;
let listener: ((status: SoundStatus, error?: string) => void) | null = null;

function getElement(): HTMLAudioElement {
  if (element) return element;
  const el = new Audio();
  el.preload = 'auto';
  el.setAttribute('playsinline', 'true');
  el.addEventListener('waiting', () => listener?.('loading'));
  el.addEventListener('playing', () => listener?.('playing'));
  el.addEventListener('pause', () => {
    if (!el.ended) listener?.('paused');
  });
  el.addEventListener('ended', () => listener?.('ended'));
  el.addEventListener('error', () => {
    if (!el.getAttribute('src')) return;
    listener?.('error', 'Audio konnte nicht geladen werden. Bitte Internetverbindung prüfen.');
  });
  element = el;
  return el;
}

export const backend: SoundBackend = {
  play(uri, onEvent) {
    const el = getElement();
    listener = onEvent;
    onEvent('loading');
    el.src = uri;
    el.play().catch((e: unknown) => {
      const name = e instanceof Error ? e.name : '';
      if (name === 'AbortError') return; // replaced by a newer play() call
      onEvent(
        'error',
        name === 'NotAllowedError'
          ? 'Der Browser hat den Ton blockiert. Bitte noch einmal auf Abspielen tippen.'
          : 'Audio konnte nicht abgespielt werden.',
      );
    });
  },
  pause() {
    element?.pause();
  },
  resume() {
    void element?.play().catch(() => listener?.('error', 'Bitte noch einmal auf Abspielen tippen.'));
  },
  stop() {
    if (!element) return;
    element.pause();
    element.removeAttribute('src');
    element.load();
  },
};
