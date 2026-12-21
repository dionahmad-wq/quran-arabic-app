/** All AsyncStorage keys in one place (versioned for future migrations). */
export const StorageKeys = {
  settings: 'settings:v1',
  bookmarks: 'bookmarks:v1',
  lastRead: 'lastRead:v1',
  cardProgress: 'cardProgress:v1',
  quizStats: 'quizStats:v1',
  course: 'course:v1',
  surahCache: (n: number) => `surahCache:v1:${n}`,
} as const;
