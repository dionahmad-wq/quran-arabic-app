import { describe, expect, it } from '@jest/globals';

import { ALL_LESSONS, COURSE } from '@/data/course';

import { applyLevel, EMPTY_PROGRESS, lessonStates, nextLesson, recordResult, stars, streak } from '../progress';

const result = (lessonId: string, correct = 5, total = 5) => ({ lessonId, correct, total, completedAt: 0 });

describe('course progress', () => {
  it('opens only the first lesson for beginners', () => {
    const states = lessonStates(ALL_LESSONS, EMPTY_PROGRESS);
    expect(states[0].state).toBe('current');
    expect(states.slice(1).every((s) => s.state === 'locked')).toBe(true);
  });

  it('unlocks the next lesson after a result', () => {
    const p = recordResult(EMPTY_PROGRESS, result(ALL_LESSONS[0].id), new Date(2026, 0, 1));
    expect(nextLesson(ALL_LESSONS, p)?.id).toBe(ALL_LESSONS[1].id);
    expect(p.activeDays).toEqual(['2026-01-01']);
  });

  it('skips known units by level', () => {
    const p = applyLevel(EMPTY_PROGRESS, 'letters', COURSE);
    expect(nextLesson(ALL_LESSONS, p)?.id).toBe(COURSE[2].lessons[0].id);
    const r = applyLevel(EMPTY_PROGRESS, 'reader', COURSE);
    expect(nextLesson(ALL_LESSONS, r)?.id).toBe(COURSE[4].lessons[0].id);
  });

  it('keeps the best result', () => {
    let p = recordResult(EMPTY_PROGRESS, result('x', 5, 5), new Date());
    p = recordResult(p, result('x', 1, 5), new Date());
    expect(p.results.x.correct).toBe(5);
  });

  it('counts streaks', () => {
    const today = new Date(2026, 4, 10);
    expect(streak(['2026-05-08', '2026-05-09', '2026-05-10'], today)).toBe(3);
    expect(streak(['2026-05-08', '2026-05-09'], today)).toBe(2);
    expect(streak(['2026-05-07'], today)).toBe(0);
  });

  it('gives stars', () => {
    expect(stars(10, 10)).toBe(3);
    expect(stars(7, 10)).toBe(2);
    expect(stars(2, 10)).toBe(1);
  });
});
