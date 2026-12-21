import { ALPHABET } from './alphabet';
import { COURSE, clipId, syllableArabic, type SyllableVowel } from './course';
import { VOCAB_CARDS } from './vocabulary';

const VOWELS: SyllableVowel[] = ['a', 'i', 'u', 'aa', 'ii', 'uu'];

/**
 * Every bundled audio clip the app needs: clip id → Arabic text to speak.
 * `assets/audio/clips.json` mirrors this (checked by a unit test) and is the
 * input of `scripts/generate-audio.js`, which creates the mp3 files.
 */
export function requiredClips(): Record<string, string> {
  const clips: Record<string, string> = {};
  for (const l of ALPHABET) {
    clips[clipId.name(l.id)] = l.nameArabic;
    clips[clipId.example(l.id)] = l.exampleWord.arabic;
    for (const v of VOWELS) clips[clipId.syllable(l.id, v)] = syllableArabic(l.id, l.char, v);
  }
  for (const card of VOCAB_CARDS) clips[clipId.vocab(card.id)] = card.arabic;
  for (const unit of COURSE) {
    for (const lesson of unit.lessons) {
      if (lesson.spec.kind !== 'words') continue;
      for (const w of lesson.spec.words) {
        if (!w.audio.includes('://')) clips[w.audio] = w.arabic;
      }
    }
  }
  return clips;
}
