import * as Speech from 'expo-speech';

import { NO_ARABIC_VOICE_MESSAGE, type SpeechBackend } from './speechTypes';

/** Native speech via expo-speech (uses the device's text-to-speech engine). */
let arabicLanguage: string | null = 'ar';
let checked = false;

export const speech: SpeechBackend = {
  init() {
    Speech.getAvailableVoicesAsync()
      .then((voices) => {
        checked = voices.length > 0;
        const ar = voices.find((v) => v.language.toLowerCase().startsWith('ar'));
        arabicLanguage = ar ? ar.language : checked ? null : 'ar';
      })
      .catch(() => undefined);
  },
  speak(text, onEvent) {
    if (!arabicLanguage) {
      onEvent('error', NO_ARABIC_VOICE_MESSAGE);
      return;
    }
    void Speech.stop();
    onEvent('loading');
    Speech.speak(text, {
      language: arabicLanguage,
      rate: 0.75,
      onStart: () => onEvent('playing'),
      onDone: () => onEvent('ended'),
      onStopped: () => undefined,
      onError: () => onEvent('error', NO_ARABIC_VOICE_MESSAGE),
    });
  },
  stop() {
    void Speech.stop();
  },
};
