import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Thin, typed JSON wrapper around AsyncStorage. Read errors and corrupt
 * values never crash the app – the caller's fallback is returned instead.
 */
export async function readJSON<T>(
  key: string,
  fallback: T,
  isValid?: (value: unknown) => value is T,
): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw == null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (isValid && !isValid(parsed)) return fallback;
    return parsed as T;
  } catch (error) {
    console.warn(`[storage] could not read "${key}"`, error);
    return fallback;
  }
}

export async function writeJSON<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`[storage] could not write "${key}"`, error);
  }
}

export async function removeKeys(keys: string[]): Promise<void> {
  try {
    await AsyncStorage.multiRemove(keys);
  } catch (error) {
    console.warn('[storage] could not remove keys', error);
  }
}

export async function clearAll(): Promise<void> {
  try {
    await AsyncStorage.clear();
  } catch (error) {
    console.warn('[storage] could not clear storage', error);
  }
}
