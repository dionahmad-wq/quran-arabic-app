import { describe, expect, it } from '@jest/globals';

import { createCardProgress, DAY_MS, isDue, MIN_EASE, reviewCard, RELEARN_DELAY_MS } from '../srs';

const NOW = 1_700_000_000_000;

describe('reviewCard', () => {
  it('schedules a new card rated "good" for tomorrow', () => {
    const next = reviewCard(createCardProgress('c1', NOW), 'good', NOW);
    expect(next.interval).toBe(1);
    expect(next.repetitions).toBe(1);
    expect(next.due).toBe(NOW + DAY_MS);
  });

  it('grows intervals with repeated "good" ratings', () => {
    let p = createCardProgress('c1', NOW);
    p = reviewCard(p, 'good', NOW);
    p = reviewCard(p, 'good', NOW);
    expect(p.interval).toBe(3);
    p = reviewCard(p, 'good', NOW);
    expect(p.interval).toBe(Math.round(3 * 2.5));
  });

  it('"easy" gives a longer interval than "good" and raises ease', () => {
    const base = createCardProgress('c1', NOW);
    const good = reviewCard(base, 'good', NOW);
    const easy = reviewCard(base, 'easy', NOW);
    expect(easy.interval).toBeGreaterThan(good.interval);
    expect(easy.ease).toBeGreaterThan(base.ease);
  });

  it('"again" resets the card and counts a lapse', () => {
    let p = createCardProgress('c1', NOW);
    p = reviewCard(p, 'good', NOW);
    p = reviewCard(p, 'good', NOW);
    p = reviewCard(p, 'again', NOW);
    expect(p.interval).toBe(0);
    expect(p.repetitions).toBe(0);
    expect(p.lapses).toBe(1);
    expect(p.due).toBe(NOW + RELEARN_DELAY_MS);
  });

  it('never lets ease drop below the minimum', () => {
    let p = createCardProgress('c1', NOW);
    for (let i = 0; i < 20; i++) p = reviewCard(p, 'again', NOW);
    expect(p.ease).toBe(MIN_EASE);
  });

  it('does not mutate the input', () => {
    const p = createCardProgress('c1', NOW);
    const snapshot = { ...p };
    reviewCard(p, 'easy', NOW);
    expect(p).toEqual(snapshot);
  });
});

describe('isDue', () => {
  it('treats unseen cards as due', () => {
    expect(isDue(undefined, NOW)).toBe(true);
  });

  it('compares against the due date', () => {
    const p = reviewCard(createCardProgress('c1', NOW), 'good', NOW);
    expect(isDue(p, NOW)).toBe(false);
    expect(isDue(p, NOW + DAY_MS)).toBe(true);
  });
});
