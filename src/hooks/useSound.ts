import { useSyncExternalStore } from 'react';

import { sound, type SoundState } from '@/services/sound';

/** Current app-wide sound state (which sound is active, loading/playing, errors). */
export function useSound(): SoundState {
  return useSyncExternalStore(sound.subscribe, sound.getState, sound.getState);
}

/** State of one specific sound, identified by its key. */
export function useSoundFor(key: string) {
  const s = useSound();
  const active = s.key === key;
  return {
    active,
    loading: active && s.status === 'loading',
    playing: active && s.status === 'playing',
  };
}
