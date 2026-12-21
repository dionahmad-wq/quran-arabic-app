import type { CourseLesson, CourseProgress, LessonResult, StartLevel } from '@/types';

export const EMPTY_PROGRESS: CourseProgress = { level: null, results: {}, skipped: [], activeDays: [] };

/** Unit ids that count as known for each start level. */
const SKIP_UNITS: Record<StartLevel, string[]> = {
  beginner: [],
  letters: ['u0', 'u1'],
  reader: ['u0', 'u1', 'u2', 'u3'],
};

export function localDay(date: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

export const isDone = (p: CourseProgress, lessonId: string) => lessonId in p.results || p.skipped.includes(lessonId);

/** A lesson is open when every earlier lesson is done (strictly sequential path). */
export function lessonStates(lessons: CourseLesson[], p: CourseProgress) {
  let open = true;
  return lessons.map((lesson) => {
    const done = isDone(p, lesson.id);
    const state: 'done' | 'current' | 'locked' = done ? 'done' : open ? 'current' : 'locked';
    if (!done) open = false;
    return { lesson, state };
  });
}

export function nextLesson(lessons: CourseLesson[], p: CourseProgress): CourseLesson | null {
  return lessons.find((l) => !isDone(p, l.id)) ?? null;
}

export function applyLevel(
  p: CourseProgress,
  level: StartLevel,
  units: { id: string; lessons: CourseLesson[] }[],
): CourseProgress {
  const skipped = units.filter((u) => SKIP_UNITS[level].includes(u.id)).flatMap((u) => u.lessons.map((l) => l.id));
  return { ...p, level, skipped };
}

export function recordResult(p: CourseProgress, result: LessonResult, now: Date): CourseProgress {
  const prev = p.results[result.lessonId];
  const better = !prev || result.correct / result.total >= prev.correct / prev.total;
  const day = localDay(now);
  return {
    ...p,
    results: better ? { ...p.results, [result.lessonId]: result } : p.results,
    activeDays: p.activeDays.includes(day) ? p.activeDays : [...p.activeDays, day].slice(-400),
  };
}

/** Consecutive days with practice, ending today or yesterday. */
export function streak(activeDays: string[], today: Date): number {
  const days = new Set(activeDays);
  const d = new Date(today);
  if (!days.has(localDay(d))) d.setDate(d.getDate() - 1);
  let count = 0;
  while (days.has(localDay(d))) {
    count++;
    d.setDate(d.getDate() - 1);
  }
  return count;
}

/** 1–3 stars from the share of first-try correct answers. */
export function stars(correct: number, total: number): number {
  if (total === 0) return 3;
  const r = correct / total;
  return r >= 0.9 ? 3 : r >= 0.6 ? 2 : 1;
}
