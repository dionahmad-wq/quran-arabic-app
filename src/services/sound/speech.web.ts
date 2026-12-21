import { NO_ARABIC_VOICE_MESSAGE, type SpeechBackend } from './speechTypes';

/**
 * Browser speech synthesis. The Arabic voice is looked up at start-up, so
 * speak() can run synchronously inside the tap handler – iOS Safari ignores
 * speech that is started after an await.
 */
let arabicVoice: SpeechSynthesisVoice | null = null;
let voicesLoaded = false;

function pickVoice() {
  const synth = globalThis.speechSynthesis;
  if (!synth) return;
  const voices = synth.getVoices();
  if (!voices.length) return;
  voicesLoaded = true;
  const ar = voices.filter((v) => v.lang.toLowerCase().startsWith('ar'));
  arabicVoice = ar.find((v) => v.lang === 'ar-SA') ?? ar.find((v) => v.localService) ?? ar[0] ?? null;
}

export const speech: SpeechBackend = {
  init() {
    const synth = globalThis.speechSynthesis;
    if (!synth) return;
    pickVoice();
    synth.addEventListener?.('voiceschanged', pickVoice);
  },
  speak(text, onEvent) {
    const synth = globalThis.speechSynthesis;
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
      onEvent('error', 'Dieser Browser unterstützt keine Sprachausgabe.');
      return;
    }
    if (!arabicVoice) pickVoice();
    if (voicesLoaded && !arabicVoice) {
      onEvent('error', NO_ARABIC_VOICE_MESSAGE);
      return;
    }
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = arabicVoice?.lang ?? 'ar-SA';
    if (arabicVoice) u.voice = arabicVoice;
    u.rate = 0.7;
    u.onstart = () => onEvent('playing');
    u.onend = () => onEvent('ended');
    u.onerror = (e) => {
      if (e.error === 'interrupted' || e.error === 'canceled') return;
      // Without an Arabic voice most browsers fail with a generic error – explain how to install one.
      onEvent('error', arabicVoice ? 'Sprachausgabe fehlgeschlagen. Bitte noch einmal tippen.' : NO_ARABIC_VOICE_MESSAGE);
    };
    onEvent('loading');
    synth.speak(u);
  },
  stop() {
    globalThis.speechSynthesis?.cancel();
  },
};
