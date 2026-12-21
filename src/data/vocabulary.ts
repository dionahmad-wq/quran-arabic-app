import type { VocabCard, VocabDeck } from '@/types';

export const DECKS: VocabDeck[] = [
  {
    id: 'quran-frequent',
    title: 'Häufige Koranwörter',
    description: 'Wörter, die im Koran besonders oft vorkommen.',
  },
  {
    id: 'fatiha',
    title: 'Wörter der Al-Fatiha',
    description: 'Den Wortschatz der Eröffnungssure verstehen.',
  },
  {
    id: 'basics',
    title: 'Grundwortschatz',
    description: 'Alltagswörter für den Einstieg.',
  },
];

type Row = [arabic: string, translit: string, de: string, en: string];

const RAW: Record<string, Row[]> = {
  'quran-frequent': [
    ['ٱللَّه', 'Allāh', 'Allah, Gott', 'Allah, God'],
    ['رَبّ', 'rabb', 'Herr', 'Lord'],
    ['قَالَ', 'qāla', 'er sagte', 'he said'],
    ['كَانَ', 'kāna', 'er war', 'he was'],
    ['أَرْض', 'arḍ', 'Erde', 'earth'],
    ['سَمَاء', 'samāʾ', 'Himmel', 'sky, heaven'],
    ['يَوْم', 'yawm', 'Tag', 'day'],
    ['نَاس', 'nās', 'Menschen', 'people'],
    ['قَوْم', 'qawm', 'Volk', 'people, nation'],
    ['عِلْم', 'ʿilm', 'Wissen', 'knowledge'],
    ['كِتَاب', 'kitāb', 'Buch, Schrift', 'book, scripture'],
    ['آيَة', 'āya', 'Zeichen, Vers', 'sign, verse'],
    ['حَقّ', 'ḥaqq', 'Wahrheit', 'truth'],
    ['قَلْب', 'qalb', 'Herz', 'heart'],
    ['نُور', 'nūr', 'Licht', 'light'],
    ['رَحْمَة', 'raḥma', 'Barmherzigkeit', 'mercy'],
    ['آمَنَ', 'āmana', 'er glaubte', 'he believed'],
    ['جَنَّة', 'janna', 'Garten, Paradies', 'garden, paradise'],
    ['صَبْر', 'ṣabr', 'Geduld', 'patience'],
    ['دُنْيَا', 'dunyā', 'diesseitige Welt', 'worldly life'],
  ],
  fatiha: [
    ['بِسْم', 'bism', 'im Namen', 'in the name'],
    ['ٱلرَّحْمَٰن', 'ar-raḥmān', 'der Allerbarmer', 'the Most Gracious'],
    ['ٱلرَّحِيم', 'ar-raḥīm', 'der Barmherzige', 'the Most Merciful'],
    ['ٱلْحَمْد', 'al-ḥamd', 'das Lob', 'the praise'],
    ['ٱلْعَٰلَمِين', 'al-ʿālamīn', 'die Welten', 'the worlds'],
    ['مَٰلِك', 'mālik', 'Herrscher, Besitzer', 'master, owner'],
    ['ٱلدِّين', 'ad-dīn', 'das Gericht, die Religion', 'the judgement, religion'],
    ['نَعْبُدُ', 'naʿbudu', 'wir dienen', 'we worship'],
    ['نَسْتَعِينُ', 'nastaʿīnu', 'wir bitten um Hilfe', 'we seek help'],
    ['ٱهْدِنَا', 'ihdinā', 'leite uns', 'guide us'],
    ['ٱلصِّرَٰط', 'aṣ-ṣirāṭ', 'der Weg', 'the path'],
    ['ٱلْمُسْتَقِيم', 'al-mustaqīm', 'der gerade', 'the straight'],
  ],
  basics: [
    ['بَيْت', 'bayt', 'Haus', 'house'],
    ['مَاء', 'māʾ', 'Wasser', 'water'],
    ['أُمّ', 'umm', 'Mutter', 'mother'],
    ['أَب', 'ab', 'Vater', 'father'],
    ['شَمْس', 'shams', 'Sonne', 'sun'],
    ['قَمَر', 'qamar', 'Mond', 'moon'],
    ['بَاب', 'bāb', 'Tür', 'door'],
    ['قَلَم', 'qalam', 'Stift', 'pen'],
    ['سَلَام', 'salām', 'Frieden', 'peace'],
    ['شُكْرًا', 'shukran', 'danke', 'thank you'],
  ],
};

export const VOCAB_CARDS: VocabCard[] = Object.entries(RAW).flatMap(([deckId, rows]) =>
  rows.map(([arabic, transliteration, meaningDe, meaningEn], i) => ({
    id: `${deckId}-${i + 1}`,
    deckId,
    arabic,
    transliteration,
    meaningDe,
    meaningEn,
  })),
);

export function getDeckCards(deckId: string): VocabCard[] {
  return VOCAB_CARDS.filter((c) => c.deckId === deckId);
}
