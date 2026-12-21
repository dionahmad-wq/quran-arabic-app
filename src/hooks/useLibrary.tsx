import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { loadBookmarks, loadLastRead, saveBookmarks, saveLastRead } from '@/storage';
import type { AyahRef, Bookmark, LastRead } from '@/types';

interface LibraryContextValue {
  bookmarks: Bookmark[];
  lastRead: LastRead | null;
  isBookmarked: (ref: AyahRef) => boolean;
  toggleBookmark: (ref: AyahRef) => void;
  removeBookmark: (ref: AyahRef) => void;
  updateLastRead: (ref: AyahRef) => void;
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

const sameRef = (a: AyahRef, b: AyahRef) => a.surah === b.surah && a.ayah === b.ayah;

/** Bookmarks and the last read position, persisted in AsyncStorage. */
export function LibraryProvider({ children }: { children: ReactNode }) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [lastRead, setLastRead] = useState<LastRead | null>(null);

  useEffect(() => {
    void loadBookmarks().then(setBookmarks);
    void loadLastRead().then(setLastRead);
  }, []);

  const persist = useCallback((updater: (prev: Bookmark[]) => Bookmark[]) => {
    setBookmarks((prev) => {
      const next = updater(prev);
      void saveBookmarks(next);
      return next;
    });
  }, []);

  const toggleBookmark = useCallback(
    (ref: AyahRef) =>
      persist((prev) =>
        prev.some((b) => sameRef(b, ref))
          ? prev.filter((b) => !sameRef(b, ref))
          : [{ surah: ref.surah, ayah: ref.ayah, createdAt: Date.now() }, ...prev],
      ),
    [persist],
  );

  const removeBookmark = useCallback(
    (ref: AyahRef) => persist((prev) => prev.filter((b) => !sameRef(b, ref))),
    [persist],
  );

  const isBookmarked = useCallback((ref: AyahRef) => bookmarks.some((b) => sameRef(b, ref)), [bookmarks]);

  const updateLastRead = useCallback((ref: AyahRef) => {
    setLastRead((prev) => {
      if (prev && sameRef(prev, ref)) return prev;
      const next = { surah: ref.surah, ayah: ref.ayah, updatedAt: Date.now() };
      void saveLastRead(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ bookmarks, lastRead, isBookmarked, toggleBookmark, removeBookmark, updateLastRead }),
    [bookmarks, lastRead, isBookmarked, toggleBookmark, removeBookmark, updateLastRead],
  );
  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary(): LibraryContextValue {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be used inside <LibraryProvider>');
  return ctx;
}
