import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { ALL_LESSONS, COURSE } from '@/data/course';
import { applyLevel, EMPTY_PROGRESS, recordResult, streak } from '@/lib/progress';
import { loadCourseProgress, saveCourseProgress } from '@/storage';
import type { CourseProgress, LessonResult, StartLevel } from '@/types';

interface CourseContextValue {
  ready: boolean;
  progress: CourseProgress;
  streakDays: number;
  doneCount: number;
  totalCount: number;
  chooseLevel: (level: StartLevel) => void;
  completeLesson: (result: LessonResult) => void;
  reset: () => void;
}

const CourseContext = createContext<CourseContextValue | null>(null);

/** Progress of the beginner course (Lernpfad), persisted in AsyncStorage. */
export function CourseProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<CourseProgress>(EMPTY_PROGRESS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void loadCourseProgress(EMPTY_PROGRESS).then((p) => {
      setProgress(p);
      setReady(true);
    });
  }, []);

  const update = useCallback((fn: (p: CourseProgress) => CourseProgress) => {
    setProgress((prev) => {
      const next = fn(prev);
      void saveCourseProgress(next);
      return next;
    });
  }, []);

  const chooseLevel = useCallback((level: StartLevel) => update((p) => applyLevel(p, level, COURSE)), [update]);
  const completeLesson = useCallback((r: LessonResult) => update((p) => recordResult(p, r, new Date())), [update]);
  const reset = useCallback(() => update(() => EMPTY_PROGRESS), [update]);

  const value = useMemo<CourseContextValue>(() => {
    const doneCount = ALL_LESSONS.filter((l) => l.id in progress.results || progress.skipped.includes(l.id)).length;
    return {
      ready,
      progress,
      streakDays: streak(progress.activeDays, new Date()),
      doneCount,
      totalCount: ALL_LESSONS.length,
      chooseLevel,
      completeLesson,
      reset,
    };
  }, [ready, progress, chooseLevel, completeLesson, reset]);

  return <CourseContext.Provider value={value}>{children}</CourseContext.Provider>;
}

export function useCourse(): CourseContextValue {
  const ctx = useContext(CourseContext);
  if (!ctx) throw new Error('useCourse must be used inside <CourseProvider>');
  return ctx;
}
