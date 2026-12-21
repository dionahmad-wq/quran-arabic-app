export type SoundStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'error';

export interface SoundState {
  status: SoundStatus;
  /** Key of the sound that is (or was last) active – lets buttons show their own state. */
  key: string | null;
  error: string | null;
}

/** Platform audio backend: plays one URL / bundled asset at a time. */
export interface SoundBackend {
  play(uri: string, onEvent: (status: SoundStatus, error?: string) => void): void;
  pause(): void;
  resume(): void;
  stop(): void;
}
