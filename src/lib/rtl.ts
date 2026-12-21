import { I18nManager } from 'react-native';

/**
 * The app UI is German/English (LTR). We therefore keep the global layout
 * LTR even on devices set to an RTL language, and render Arabic text
 * explicitly with `writingDirection: 'rtl'` (see <ArabicText>).
 * Never call `I18nManager.forceRTL(true)` – it would mirror the whole UI.
 */
export function configureLayoutDirection(): void {
  I18nManager.allowRTL(false);
  if (I18nManager.isRTL) {
    // Takes effect after the next app reload.
    I18nManager.forceRTL(false);
  }
}
