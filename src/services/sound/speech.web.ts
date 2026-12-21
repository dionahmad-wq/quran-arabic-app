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

/** Shown when the device accepted the text but never started speaking. */
const SILENT_MESSAGE =
  'Kein Ton von der Sprachausgabe. iPhone: Stumm-Schalter an der Seite ausschalten (die Sprachausgabe ist sonst stumm) ' +
  'und Lautstärke erhöhen. Dann noch einmal tippen.';

// Keep the utterance referenced: Safari and Chrome drop events of garbage-collected utterances.
let current: SpeechSynthesisUtterance | null = null;
let watchdog: ReturnType<typeof setTimeout> | null = null;

function clearWatchdog() {
  if (watchdog) clearTimeout(watchdog);
  watchdog = null;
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
    clearWatchdog();
    const u = new SpeechSynthesisUtterance(text);
    current = u;
    u.lang = arabicVoice?.lang ?? 'ar-SA';
    if (arabicVoice) u.voice = arabicVoice;
    u.rate = 0.7;
    u.volume = 1;
    u.onstart = () => {
      clearWatchdog();
      if (current === u) onEvent('playing');
    };
    u.onend = () => {
      clearWatchdog();
      if (current === u) onEvent('ended');
    };
    u.onerror = (e) => {
      clearWatchdog();
      if (current !== u || e.error === 'interrupted' || e.error === 'canceled') return;
      // Without an Arabic voice most browsers fail with a generic error – explain how to install one.
      onEvent('error', arabicVoice ? SILENT_MESSAGE : NO_ARABIC_VOICE_MESSAGE);
    };
    onEvent('loading');
    // iOS Safari silently drops an utterance that is queued right after cancel(),
    // so only cancel when something is actually speaking and queue a moment later.
    if (synth.speaking || synth.pending) {
      synth.cancel();
      setTimeout(() => current === u && synth.speak(u), 80);
    } else {
      synth.speak(u);
    }
    // Some devices (muted iPhone, missing voice data) never start and never report an error.
    watchdog = setTimeout(() => {
      if (current === u && !synth.speaking) onEvent('error', SILENT_MESSAGE);
    }, 4000);
  },
  stop() {
    clearWatchdog();
    current = null;
    const synth = globalThis.speechSynthesis;
    if (synth && (synth.speaking || synth.pending)) synth.cancel();
  },
};
