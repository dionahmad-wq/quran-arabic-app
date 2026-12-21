import { router } from 'expo-router';

/** Opens the reader, optionally scrolled to a specific ayah. */
export function openSurah(surah: number, ayah?: number): void {
  router.push({
    pathname: '/surah/[id]',
    params: { id: String(surah), ...(ayah ? { ayah: String(ayah) } : {}) },
  });
}
