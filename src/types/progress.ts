import type { LessonResult } from './course';

/** Self-assessment chosen on the welcome screen. */
export type StartLevel = 'beginner' | 'letters' | 'reader';

export interface CourseProgress {
  /** Set once the welcome screen was completed. */
  level: StartLevel | null;
  /** Best result per lesson id. */
  results: Record<string, LessonResult>;
  /** Lessons unlocked through the placement choice (treated as done). */
  skipped: string[];
  /** Local dates (YYYY-MM-DD) with at least one finished lesson. */
  activeDays: string[];
}
