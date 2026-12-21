export interface ArabicLetter {
  id: string;
  /** Isolated base character, e.g. "ب" */
  char: string;
  nameArabic: string;
  nameTransliterated: string;
  /** Latin transliteration of the sound, e.g. "b" */
  transliteration: string;
  /** German pronunciation hint */
  pronunciation: string;
  /** Whether the letter connects to the following letter. */
  connectsForward: boolean;
  exampleWord: { arabic: string; transliteration: string; meaning: string };
}

export interface LetterForms {
  isolated: string;
  initial: string;
  medial: string;
  final: string;
}

export interface VocabCard {
  id: string;
  deckId: string;
  arabic: string;
  transliteration: string;
  meaningDe: string;
  meaningEn: string;
}

export interface VocabDeck {
  id: string;
  title: string;
  description: string;
}

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

/** Spaced-repetition state of a single card (simplified SM-2). */
export interface CardProgress {
  cardId: string;
  /** Interval in days. 0 = in learning (due again soon). */
  interval: number;
  ease: number;
  repetitions: number;
  lapses: number;
  /** Unix ms timestamp at which the card is due. */
  due: number;
  lastReviewed?: number;
}

export type QuizKind = 'letters' | 'harakat' | 'words';

export interface QuizQuestion {
  id: string;
  kind: QuizKind;
  prompt: string;
  /** Arabic content shown large, if any. */
  arabic?: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}
