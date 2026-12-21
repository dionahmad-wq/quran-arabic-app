import type { SoundStatus } from './types';

export interface SpeechBackend {
  init(): void;
  speak(text: string, onEvent: (status: SoundStatus, error?: string) => void): void;
  stop(): void;
}

export const NO_ARABIC_VOICE_MESSAGE =
  'Auf diesem Gerät ist keine arabische Stimme installiert. ' +
  'iPhone: Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Arabisch laden. ' +
  'Android: Einstellungen → Sprachausgabe → Google-Sprachausgabe → Sprachdaten → Arabisch installieren.';
