import { ALPHABET, getLetter } from '@/data/alphabet';
import { clipId, syllableArabic, syllableLatin, type SyllableVowel } from '@/data/course';
import type { CourseLesson, CourseWord, LessonStep } from '@/types';

import { shuffle, type Random } from './quiz';

type ChoiceStep = Extract<LessonStep, { type: 'choice' }>;

/** Builds options: the correct answer plus up to n-1 unique distractors, shuffled. */
function options(correct: string, pool: string[], n: number, random: Random) {
  const distractors = shuffle(
    [...new Set(pool)].filter((p) => p !== correct),
    random,
  ).slice(0, n - 1);
  const all = shuffle([correct, ...distractors], random);
  return { options: all, correctIndex: all.indexOf(correct) };
}

const letterLabel = (id: string) => {
  const l = getLetter(id);
  return l ? `${l.nameTransliterated} (${l.transliteration})` : id;
};

function letterSteps(letterIds: string[], random: Random, withIntro: boolean): LessonStep[] {
  const steps: LessonStep[] = withIntro ? letterIds.map((letterId) => ({ type: 'letter' as const, letterId })) : [];
  // Distractors: other letters of the lesson first (similar shapes!), then any.
  const pool = [...letterIds, ...shuffle(ALPHABET.map((l) => l.id), random)];
  const exercises: ChoiceStep[] = [];
  for (const id of letterIds) {
    const letter = getLetter(id);
    if (!letter) continue;
    const near = pool.filter((p) => p !== id).slice(0, 6);
    const listen = options(letter.char, near.map((p) => getLetter(p)?.char ?? ''), 4, random);
    exercises.push({
      type: 'choice',
      id: `listen-${id}`,
      mode: 'listen',
      prompt: 'Hör zu: Welcher Buchstabe ist das?',
      audio: clipId.name(id),
      ...listen,
      optionsAreArabic: true,
      explanation: `${letter.char} heißt ${letter.nameTransliterated}.`,
    });
    const read = options(letterLabel(id), near.map(letterLabel), 4, random);
    exercises.push({
      type: 'choice',
      id: `read-${id}`,
      mode: 'read',
      prompt: 'Wie heißt dieser Buchstabe?',
      arabic: letter.char,
      audio: clipId.name(id),
      ...read,
      optionsAreArabic: false,
      explanation: letter.pronunciation,
    });
  }
  return [...steps, ...shuffle(exercises, random)];
}

const VOWEL_NAMES: Record<SyllableVowel, string> = {
  a: 'Fatḥa (a)',
  i: 'Kasra (i)',
  u: 'Ḍamma (u)',
  aa: 'langes ā',
  ii: 'langes ī',
  uu: 'langes ū',
};

function syllableWord(letterId: string, vowel: SyllableVowel): CourseWord {
  const l = getLetter(letterId)!;
  return {
    id: `${letterId}-${vowel}`,
    arabic: syllableArabic(letterId, l.char, vowel),
    transliteration: syllableLatin(letterId, vowel),
    meaning: VOWEL_NAMES[vowel],
    audio: clipId.syllable(letterId, vowel),
  };
}

function vowelSteps(
  vowel: 'a' | 'i' | 'u' | 'mix' | 'long',
  letters: string[],
  random: Random,
): LessonStep[] {
  const vowelsFor: SyllableVowel[] =
    vowel === 'mix' ? ['a', 'i', 'u'] : vowel === 'long' ? ['aa', 'ii', 'uu'] : [vowel];
  const picked = shuffle(letters, random).slice(0, 6);
  const steps: LessonStep[] = picked.slice(0, 3).flatMap((id) =>
    vowelsFor.map((v) => ({ type: 'word' as const, word: syllableWord(id, v) })),
  );
  const exercises: ChoiceStep[] = [];
  picked.forEach((id, i) => {
    const v = vowelsFor[i % vowelsFor.length];
    const target = syllableWord(id, v);
    // Single-vowel lessons: distinguish letters. Mixed/long: distinguish vowels.
    const variants: CourseWord[] =
      vowel === 'mix'
        ? (['a', 'i', 'u'] as SyllableVowel[]).map((x) => syllableWord(id, x))
        : vowel === 'long'
          ? (['a', 'i', 'u', 'aa', 'ii', 'uu'] as SyllableVowel[]).map((x) => syllableWord(id, x))
          : letters.filter((x) => x !== id).map((x) => syllableWord(x, v));
    const read = options(target.transliteration, variants.map((w) => w.transliteration), 4, random);
    exercises.push({
      type: 'choice',
      id: `read-${target.id}`,
      mode: 'read',
      prompt: 'Wie liest man diese Silbe?',
      arabic: target.arabic,
      audio: target.audio,
      ...read,
      optionsAreArabic: false,
      explanation: `${target.arabic} = ${target.transliteration}`,
    });
    const listen = options(target.arabic, variants.map((w) => w.arabic), 4, random);
    exercises.push({
      type: 'choice',
      id: `listen-${target.id}`,
      mode: 'listen',
      prompt: 'Hör zu: Welche Silbe hörst du?',
      audio: target.audio,
      ...listen,
      optionsAreArabic: true,
      explanation: `Du hörst „${target.transliteration}“.`,
    });
  });
  return [...steps, ...shuffle(exercises, random).slice(0, 10)];
}

function wordSteps(words: CourseWord[], askMeaning: boolean, random: Random): LessonStep[] {
  const steps: LessonStep[] = words.map((word) => ({ type: 'word' as const, word }));
  const exercises: ChoiceStep[] = [];
  for (const w of words) {
    const others = words.filter((o) => o.arabic !== w.arabic);
    exercises.push({
      type: 'choice',
      id: `read-${w.id}`,
      mode: 'read',
      prompt: 'Wie liest man dieses Wort?',
      arabic: w.arabic,
      audio: w.audio,
      ...options(w.transliteration, others.map((o) => o.transliteration), 4, random),
      optionsAreArabic: false,
      explanation: `${w.transliteration} – ${w.meaning}`,
    });
    exercises.push({
      type: 'choice',
      id: `listen-${w.id}`,
      mode: 'listen',
      prompt: 'Hör zu: Welches Wort hörst du?',
      audio: w.audio,
      ...options(w.arabic, others.map((o) => o.arabic), 4, random),
      optionsAreArabic: true,
      explanation: `${w.arabic} = ${w.transliteration}`,
    });
    if (askMeaning) {
      exercises.push({
        type: 'choice',
        id: `meaning-${w.id}`,
        mode: 'read',
        prompt: 'Was bedeutet das?',
        arabic: w.arabic,
        audio: w.audio,
        ...options(w.meaning, others.map((o) => o.meaning), 4, random),
        optionsAreArabic: false,
        explanation: `${w.transliteration} = ${w.meaning}`,
      });
    }
  }
  return [...steps, ...shuffle(exercises, random).slice(0, 12)];
}

/** Creates the screens of a lesson (explanations, cards and exercises). */
export function buildLessonSteps(lesson: CourseLesson, random: Random = Math.random): LessonStep[] {
  const { spec } = lesson;
  switch (spec.kind) {
    case 'intro':
      return [
        ...spec.slides.map((s) => ({ type: 'info' as const, ...s })),
        ...spec.questions.map(
          (q, i): ChoiceStep => ({
            type: 'choice',
            id: `q-${i}`,
            mode: 'plain',
            prompt: q.prompt,
            arabic: q.arabic,
            options: q.options,
            correctIndex: q.correctIndex,
            optionsAreArabic: false,
            explanation: q.explanation,
          }),
        ),
      ];
    case 'letters':
      return letterSteps(spec.letters, random, true);
    case 'review':
      return letterSteps(shuffle(spec.letters, random).slice(0, 6), random, false);
    case 'vowels':
      return [...spec.slides.map((s) => ({ type: 'info' as const, ...s })), ...vowelSteps(spec.vowel, spec.letters, random)];
    case 'words':
      return [...spec.slides.map((s) => ({ type: 'info' as const, ...s })), ...wordSteps(spec.words, !!spec.askMeaning, random)];
  }
}
