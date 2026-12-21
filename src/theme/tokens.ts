export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 20,
  pill: 999,
} as const;

export const fontSize = {
  caption: 12,
  small: 14,
  body: 16,
  subtitle: 18,
  title: 22,
  hero: 30,
} as const;

/** Arabic font size range for the reader (adjustable in settings). */
export const arabicFontSize = {
  min: 20,
  max: 48,
  step: 2,
  default: 28,
} as const;

/**
 * Line-height factor for Arabic text. Harakat sit above and below the
 * base line, so Arabic needs considerably more room than Latin text.
 */
export const ARABIC_LINE_HEIGHT_FACTOR = 1.9;

export const fontFamily = {
  amiri: 'Amiri_400Regular',
  amiriBold: 'Amiri_700Bold',
  scheherazade: 'ScheherazadeNew_400Regular',
  scheherazadeBold: 'ScheherazadeNew_700Bold',
} as const;
