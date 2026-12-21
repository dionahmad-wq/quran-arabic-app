/**
 * Helpers for Arabic text. All functions are pure and return new strings –
 * the original (vocalised) data is never mutated.
 */

/**
 * Harakat / tashkeel and Quranic annotation marks:
 * - U+0610–U+061A  Quranic honorifics & small high letters
 * - U+064B–U+065F  fathatan … wavy hamza below (core harakat incl. shadda, sukun)
 * - U+0670         superscript (dagger) alef
 * - U+06D6–U+06DC  small high ligatures / waqf signs
 * - U+06DF–U+06E4, U+06E7–U+06E8  small high/low marks
 *   (small waw/ya U+06E5/U+06E6 are handled separately in stripTashkeel)
 * - U+06EA–U+06ED  empty centre stops, small low meem
 * - U+08D3–U+08FF  extended Arabic marks
 */
const TASHKEEL_REGEX =
  /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED\u08D3-\u08E1\u08E3-\u08FF]/g;

/** Tatweel / kashida (U+0640) – purely decorative elongation. */
const TATWEEL_REGEX = /\u0640/g;

/** Removes harakat and Quranic marks, keeps the base letters. */
export function stripTashkeel(text: string): string {
  return text
    .replace(TASHKEEL_REGEX, '')
    .replace(TATWEEL_REGEX, '')
    .replace(/\u0671/g, '\u0627') // alef wasla → plain alef
    .replace(/[\u06E5\u06E6]/g, '') // small waw / small ya (Uthmani annotations)
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/** True if the text contains at least one haraka / Quranic mark. */
export function hasTashkeel(text: string): boolean {
  return new RegExp(TASHKEEL_REGEX.source).test(text);
}

/**
 * Normalises Arabic for search: strips tashkeel and unifies alef/ya/ta-marbuta
 * variants so that e.g. "الرحمن" finds "ٱلرَّحْمَٰنِ".
 */
export function normalizeArabic(text: string): string {
  return stripTashkeel(text)
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627') // آ أ إ ٱ → ا
    .replace(/\u0649/g, '\u064A') // ى → ي
    .replace(/\u0629/g, '\u0647') // ة → ه
    .toLowerCase();
}

/** True if the string contains Arabic letters. */
export function isArabic(text: string): boolean {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(text);
}

const ARABIC_INDIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

/** 12 → "١٢" */
export function toArabicIndicDigits(value: number): string {
  return String(value)
    .split('')
    .map((d) => (d >= '0' && d <= '9' ? ARABIC_INDIC_DIGITS[Number(d)] : d))
    .join('');
}

const BISMILLAH_NORMALIZED = normalizeArabic('بسم الله الرحمن الرحيم');

/**
 * The AlQuran Cloud Uthmani edition prefixes ayah 1 of every surah (except
 * 1 and 9) with the basmala. We show the basmala as a header instead, so it
 * is removed from the ayah text here.
 */
export function removeLeadingBismillah(text: string): string {
  const words = text.trim().split(/\s+/);
  if (words.length <= 4) return text;
  const head = normalizeArabic(words.slice(0, 4).join(' '));
  return head === BISMILLAH_NORMALIZED ? words.slice(4).join(' ') : text;
}

const ZWJ = '\u200D';

/**
 * Builds contextual letter forms using the zero-width joiner, so the font
 * renders the initial / medial / final glyph of a single letter.
 * Non-connecting letters (ا د ذ ر ز و) only have isolated and final forms.
 */
export function letterForms(
  char: string,
  connectsForward: boolean,
): { isolated: string; initial: string; medial: string; final: string } {
  return {
    isolated: char,
    initial: connectsForward ? `${char}${ZWJ}` : char,
    medial: connectsForward ? `${ZWJ}${char}${ZWJ}` : `${ZWJ}${char}`,
    final: `${ZWJ}${char}`,
  };
}
