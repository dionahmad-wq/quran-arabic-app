export interface ColorTokens {
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  accent: string;
  danger: string;
  success: string;
  /** Colour of the Arabic Quran text. */
  arabic: string;
  ayahMarker: string;
  highlight: string;
}

export type ThemeName = 'light' | 'dark' | 'sepia';

export const palettes: Record<ThemeName, ColorTokens> = {
  light: {
    background: '#F7F7F4',
    surface: '#FFFFFF',
    surfaceAlt: '#EEF2EE',
    border: '#DDE3DD',
    text: '#1B1F1C',
    textMuted: '#5E6A62',
    primary: '#0F5132',
    onPrimary: '#FFFFFF',
    accent: '#B8860B',
    danger: '#B3261E',
    success: '#2E7D32',
    arabic: '#111611',
    ayahMarker: '#0F5132',
    highlight: '#E3F1E6',
  },
  dark: {
    background: '#0E1210',
    surface: '#171C19',
    surfaceAlt: '#1F2622',
    border: '#2B342F',
    text: '#E6ECE8',
    textMuted: '#9AA79F',
    primary: '#5CC08B',
    onPrimary: '#0B1A12',
    accent: '#E0B54A',
    danger: '#F2766B',
    success: '#7BD88F',
    arabic: '#F1F5F2',
    ayahMarker: '#5CC08B',
    highlight: '#1E3328',
  },
  /** Warm, low-contrast "reading mode" that is easy on the eyes. */
  sepia: {
    background: '#F4ECD8',
    surface: '#FBF5E6',
    surfaceAlt: '#EDE2C8',
    border: '#DCCDAA',
    text: '#3B2F20',
    textMuted: '#6F5E45',
    primary: '#7A4E1D',
    onPrimary: '#FFF8EA',
    accent: '#9C6B12',
    danger: '#9E2A1F',
    success: '#4E6B1F',
    arabic: '#2E2215',
    ayahMarker: '#7A4E1D',
    highlight: '#EADBB8',
  },
};
