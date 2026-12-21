import type { CardProgress, ReviewRating } from '@/types';

export const DAY_MS = 24 * 60 * 60 * 1000;
/** A card rated "Nochmal" comes back after this delay within the session. */
export const RELEARN_DELAY_MS = 60 * 1000;
export const MIN_EASE = 1.3;
export const DEFAULT_EASE = 2.5;

export function createCardProgress(cardId: string, now: number = Date.now()): CardProgress {
  return { cardId, interval: 0, ease: DEFAULT_EASE, repetitions: 0, lapses: 0, due: now };
}

/**
 * Simplified SM-2 scheduling for the four buttons
 * „Nochmal / Schwer / Gut / Leicht“. Returns a new object.
 */
export function reviewCard(
  progress: CardProgress,
  rating: ReviewRating,
  now: number = Date.now(),
): CardProgress {
  const { interval, ease, repetitions, lapses } = progress;

  switch (rating) {
    case 'again':
      return {
        ...progress,
        interval: 0,
        repetitions: 0,
        lapses: lapses + 1,
        ease: Math.max(MIN_EASE, ease - 0.2),
        due: now + RELEARN_DELAY_MS,
        lastReviewed: now,
      };
    case 'hard': {
      const next = Math.max(1, Math.round(interval * 1.2));
      return {
        ...progress,
        interval: next,
        repetitions: repetitions + 1,
        ease: Math.max(MIN_EASE, ease - 0.15),
        due: now + next * DAY_MS,
        lastReviewed: now,
      };
    }
    case 'good': {
      const next =
        repetitions === 0 ? 1 : repetitions === 1 ? 3 : Math.max(interval + 1, Math.round(interval * ease));
      return {
        ...progress,
        interval: next,
        repetitions: repetitions + 1,
        due: now + next * DAY_MS,
        lastReviewed: now,
      };
    }
    case 'easy': {
      const next =
        repetitions === 0 ? 4 : Math.max(interval + 2, Math.round(interval * ease * 1.3));
      return {
        ...progress,
        interval: next,
        repetitions: repetitions + 1,
        ease: ease + 0.15,
        due: now + next * DAY_MS,
        lastReviewed: now,
      };
    }
  }
}

export function isDue(progress: CardProgress | undefined, now: number = Date.now()): boolean {
  return !progress || progress.due <= now;
}

/** Human-readable preview of the next interval, e.g. "1 Min.", "3 T." */
export function formatInterval(progress: CardProgress, now: number = Date.now()): string {
  const diff = Math.max(0, progress.due - now);
  if (diff < 60 * 60 * 1000) return `${Math.max(1, Math.round(diff / 60000))} Min.`;
  if (diff < DAY_MS) return `${Math.round(diff / 3_600_000)} Std.`;
  return `${Math.round(diff / DAY_MS)} T.`;
}
