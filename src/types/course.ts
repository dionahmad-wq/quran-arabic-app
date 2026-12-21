/**
 * Audio reference: either the id of a bundled clip (see src/data/audioClips.ts)
 * or a full https URL (e.g. word-by-word Quran recitation).
 */
export type AudioRef = string;

export interface CourseWord {
  /** ASCII id, used for the clip file name (`w-<id>`). */
  id: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  audio: AudioRef;
}

export interface InfoSlide {
  title: string;
  body: string;
  arabic?: string;
  caption?: string;
  audio?: AudioRef;
}

export type LessonSpec =
  | { kind: 'intro'; slides: InfoSlide[]; questions: ChoiceQuestionSpec[] }
  | { kind: 'letters'; letters: string[] }
  | { kind: 'review'; letters: string[] }
  | { kind: 'vowels'; vowel: 'a' | 'i' | 'u' | 'mix' | 'long'; letters: string[]; slides: InfoSlide[] }
  | { kind: 'words'; slides: InfoSlide[]; words: CourseWord[]; askMeaning?: boolean };

/** Hand-written multiple-choice question for intro lessons. */
export interface ChoiceQuestionSpec {
  prompt: string;
  arabic?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CourseLesson {
  id: string;
  title: string;
  subtitle: string;
  spec: LessonSpec;
}

export interface CourseUnit {
  id: string;
  title: string;
  description: string;
  lessons: CourseLesson[];
}

/** One screen of a running lesson. */
export type LessonStep =
  | ({ type: 'info' } & InfoSlide)
  | { type: 'letter'; letterId: string }
  | { type: 'word'; word: CourseWord; note?: string }
  | {
      type: 'choice';
      id: string;
      /** "listen": audio first, options are Arabic. "read": Arabic shown, options are Latin. */
      mode: 'listen' | 'read' | 'plain';
      prompt: string;
      arabic?: string;
      audio?: AudioRef;
      options: string[];
      optionsAreArabic: boolean;
      correctIndex: number;
      explanation?: string;
    };

export interface LessonResult {
  lessonId: string;
  completedAt: number;
  correct: number;
  total: number;
}
