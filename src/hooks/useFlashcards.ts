import { useCallback, useEffect, useMemo, useState } from 'react';

import { getDeckCards } from '@/data/vocabulary';
import { createCardProgress, isDue, reviewCard } from '@/lib/srs';
import { loadCardProgress, saveCardProgress, type CardProgressMap } from '@/storage';
import type { ReviewRating, VocabCard } from '@/types';

export interface DeckStats {
  total: number;
  due: number;
  learned: number;
}

export function deckStats(cards: VocabCard[], progress: CardProgressMap, now = Date.now()): DeckStats {
  return {
    total: cards.length,
    due: cards.filter((c) => isDue(progress[c.id], now)).length,
    learned: cards.filter((c) => (progress[c.id]?.interval ?? 0) >= 1).length,
  };
}

/** Loads all card progress; `review` persists the new SRS state. */
export function useCardProgress() {
  const [progress, setProgress] = useState<CardProgressMap>({});
  const [ready, setReady] = useState(false);

  const reload = useCallback(() => {
    void loadCardProgress().then((p) => {
      setProgress(p);
      setReady(true);
    });
  }, []);

  useEffect(reload, [reload]);

  const review = useCallback((cardId: string, rating: ReviewRating) => {
    setProgress((prev) => {
      const next = { ...prev, [cardId]: reviewCard(prev[cardId] ?? createCardProgress(cardId), rating) };
      void saveCardProgress(next);
      return next;
    });
  }, []);

  const resetDeck = useCallback((deckId: string) => {
    setProgress((prev) => {
      const next = { ...prev };
      for (const c of getDeckCards(deckId)) delete next[c.id];
      void saveCardProgress(next);
      return next;
    });
  }, []);

  return { progress, ready, review, resetDeck, reload };
}

/** Due cards of a deck, most overdue first. */
export function dueQueue(cards: VocabCard[], progress: CardProgressMap, now = Date.now()): string[] {
  return cards
    .filter((c) => isDue(progress[c.id], now))
    .sort((a, b) => (progress[a.id]?.due ?? 0) - (progress[b.id]?.due ?? 0))
    .map((c) => c.id);
}

/** Session queue for one deck: due cards first, "Nochmal" cards return. */
export function useFlashcardSession(deckId: string) {
  const { progress, review } = useCardProgress();
  const cards = useMemo(() => getDeckCards(deckId), [deckId]);
  const [queue, setQueue] = useState<string[] | null>(null);
  const [reviewed, setReviewed] = useState(0);

  // Build the session queue once from the stored progress.
  useEffect(() => {
    let active = true;
    void loadCardProgress().then((p) => active && setQueue(dueQueue(cards, p)));
    return () => {
      active = false;
    };
  }, [cards]);

  const current = queue?.length ? (cards.find((c) => c.id === queue[0]) ?? null) : null;

  const rate = useCallback(
    (rating: ReviewRating) => {
      if (!current) return;
      review(current.id, rating);
      setReviewed((n) => n + 1);
      setQueue((q) => {
        if (!q) return q;
        const rest = q.slice(1);
        // "Nochmal" puts the card back a few positions later in this session.
        return rating === 'again' ? [...rest.slice(0, 3), current.id, ...rest.slice(3)] : rest;
      });
    },
    [current, review],
  );

  const restartWithAll = useCallback(() => {
    setQueue(cards.map((c) => c.id));
    setReviewed(0);
  }, [cards]);

  return {
    ready: queue !== null,
    current,
    remaining: queue?.length ?? 0,
    reviewed,
    progress,
    rate,
    restartWithAll,
  };
}
