import { Platform, Share } from 'react-native';

export const APP_URL = 'https://dionahmad-wq.github.io/quran-arabic-app/';

/** Shares the web app link (native share sheet, Web Share API or clipboard). */
export async function shareApp(): Promise<void> {
  const message = 'Arabisch lesen lernen – von null bis zum Koran, kostenlos:';
  if (Platform.OS === 'web') {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      await navigator.share({ title: 'Quran & Arabisch', text: message, url: APP_URL }).catch(() => undefined);
      return;
    }
    await navigator.clipboard?.writeText(APP_URL).catch(() => undefined);
    window.alert(`Link kopiert:\n${APP_URL}`);
    return;
  }
  await Share.share({ message: `${message} ${APP_URL}`, url: APP_URL });
}
