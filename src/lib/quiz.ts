import { ALPHABET, HARAKAT } from '@/data/alphabet';
import { VOCAB_CARDS } from '@/data/vocabulary';
import type { QuizKind, QuizQuestion } from '@/types';

/** Injectable RNG so quiz generation is deterministic in tests. */
export type Random = () => number;

export function shuffle<T>(items: readonly T[], random: Random = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickOptions<T>(
  correct: T,
  pool: readonly T[],
  count: number,
  random: Random,
  key: (item: T) => string,
): { options: T[]; correctIndex: number } {
  const distractors = shuffle(
    pool.filter((p) => key(p) !== key(correct)),
    random,
  )
    .filter((p, i, arr) => arr.findIndex((q) => key(q) === key(p)) === i)
    .slice(0, count - 1);
  const options = shuffle([correct, ...distractors], random);
  return { options, correctIndex: options.findIndex((o) => key(o) === key(correct)) };
}

function letterQuestion(index: number, random: Random): QuizQuestion {
  const letter = ALPHABET[Math.floor(random() * ALPHABET.length)];
  const { options, correctIndex } = pickOptions(letter, ALPHABET, 4, random, (l) => l.id);
  return {
    id: `letters-${index}`,
    kind: 'letters',
    prompt: 'Welcher Buchstabe ist das?',
    arabic: letter.char,
    options: options.map((o) => `${o.nameTransliterated} (${o.transliteration})`),
    correctIndex,
    explanation: letter.pronunciation,
  };
}

const HARAKAT_FOR_QUIZ = HARAKAT.filter((h) => ['fatha', 'kasra', 'damma', 'fathatan', 'kasratan', 'dammatan'].includes(h.id));
/** Letters with a simple one-letter Latin transliteration work best here. */
const SIMPLE_LETTERS = ALPHABET.filter((l) => /^[a-z]$/.test(l.transliteration));

function harakaQuestion(index: number, random: Random): QuizQuestion {
  const letter = SIMPLE_LETTERS[Math.floor(random() * SIMPLE_LETTERS.length)];
  const haraka = HARAKAT_FOR_QUIZ[Math.floor(random() * HARAKAT_FOR_QUIZ.length)];
  const { options, correctIndex } = pickOptions(haraka, HARAKAT_FOR_QUIZ, 4, random, (h) => h.id);
  return {
    id: `harakat-${index}`,
    kind: 'harakat',
    prompt: 'Wie wird das gelesen?',
    arabic: `${letter.char}${haraka.mark}`,
    options: options.map((h) => `${letter.transliteration}${h.sound}`),
    correctIndex,
    explanation: `${haraka.name}: ${haraka.description}`,
  };
}

function wordQuestion(index: number, random: Random): QuizQuestion {
  const card = VOCAB_CARDS[Math.floor(random() * VOCAB_CARDS.length)];
  const { options, correctIndex } = pickOptions(card, VOCAB_CARDS, 4, random, (c) => c.meaningDe);
  return {
    id: `words-${index}`,
    kind: 'words',
    prompt: 'Was bedeutet dieses Wort?',
    arabic: card.arabic,
    options: options.map((c) => c.meaningDe),
    correctIndex,
    explanation: `${card.arabic} – ${card.transliteration}`,
  };
}

const GENERATORS: Record<QuizKind, (index: number, random: Random) => QuizQuestion> = {
  letters: letterQuestion,
  harakat: harakaQuestion,
  words: wordQuestion,
};

export function generateQuiz(kind: QuizKind, count = 10, random: Random = Math.random): QuizQuestion[] {
  return Array.from({ length: count }, (_, i) => GENERATORS[kind](i, random));
}
