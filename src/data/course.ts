import type { CourseLesson, CourseUnit, CourseWord, InfoSlide } from '@/types';

/**
 * Beginner course "Arabisch lesen lernen – von null an".
 * Order: how the script works → letters in shape families → short vowels →
 * long vowels & signs → first words → reading Al-Fatiha word by word.
 */

/** Consonant transliteration used to spell syllables (same scheme as the word transliterations). */
export const SOUND: Record<string, string> = {
  alif: '', ba: 'b', ta: 't', tha: 'th', jim: 'j', ha: 'ḥ', kha: 'kh', dal: 'd', dhal: 'dh', ra: 'r',
  zay: 'z', sin: 's', shin: 'sh', sad: 'ṣ', dad: 'ḍ', ta2: 'ṭ', za: 'ẓ', ain: 'ʿ', ghain: 'gh', fa: 'f',
  qaf: 'q', kaf: 'k', lam: 'l', mim: 'm', nun: 'n', ha2: 'h', waw: 'w', ya: 'y',
};

/** Memory aids for each letter (shown on the letter card). */
export const LETTER_TIPS: Record<string, string> = {
  alif: 'Ein einfacher senkrechter Strich – wie eine „1“.',
  ba: 'Eine Schale mit einem Punkt darunter – „b“ wie „Boden“: Punkt unten.',
  ta: 'Dieselbe Schale, zwei Punkte oben – wie zwei Augen.',
  tha: 'Dieselbe Schale, drei Punkte oben.',
  jim: 'Haken mit einem Punkt im Bauch.',
  ha: 'Derselbe Haken ganz ohne Punkt.',
  kha: 'Derselbe Haken mit einem Punkt oben.',
  dal: 'Kleiner Winkel, wie ein Knie.',
  dhal: 'Derselbe Winkel mit einem Punkt oben.',
  ra: 'Kleiner Bogen, der unter die Linie rutscht.',
  zay: 'Derselbe Bogen mit einem Punkt oben.',
  sin: 'Drei kleine Zacken – wie Zähne. „s“ zischt durch die Zähne.',
  shin: 'Drei Zacken mit drei Punkten oben.',
  sad: 'Eine liegende Schleife mit kleinem Zacken.',
  dad: 'Dieselbe Schleife mit einem Punkt oben.',
  ta2: 'Schleife mit einem senkrechten Strich – wie ein Henkel.',
  za: 'Derselbe Henkel mit einem Punkt.',
  ain: 'Wie ein offenes „c“ mit einem Bogen darunter.',
  ghain: 'Dieselbe Form mit einem Punkt oben.',
  fa: 'Kleiner Kreis mit einem Punkt oben.',
  qaf: 'Kreis mit zwei Punkten, tiefer Bogen.',
  kaf: 'Hoher Strich mit kleinem „s“-Zeichen innen.',
  lam: 'Hoher Strich mit Bogen unten – wie ein „J“ gespiegelt.',
  mim: 'Kleiner runder Kopf mit Schwanz nach unten.',
  nun: 'Schale mit einem Punkt oben – tiefer als ba.',
  ha2: 'Am Anfang wie ein kleines Gesicht mit zwei Augen.',
  waw: 'Kleiner Kopf mit Bogen nach unten – wie eine „9“.',
  ya: 'Geschwungene Form mit zwei Punkten unten.',
};

const MARK = { a: '\u064E', i: '\u0650', u: '\u064F' } as const;
type ShortVowel = keyof typeof MARK;
export type SyllableVowel = ShortVowel | 'aa' | 'ii' | 'uu';

/** Arabic spelling of a syllable, e.g. ("ba","a") → "بَ", ("ba","aa") → "بَا". */
export function syllableArabic(letterId: string, char: string, vowel: SyllableVowel): string {
  if (letterId === 'alif') {
    return { a: 'أَ', i: 'إِ', u: 'أُ', aa: 'آ', ii: 'إِي', uu: 'أُو' }[vowel];
  }
  switch (vowel) {
    case 'aa':
      return `${char}${MARK.a}ا`;
    case 'ii':
      return `${char}${MARK.i}ي`;
    case 'uu':
      return `${char}${MARK.u}و`;
    default:
      return `${char}${MARK[vowel]}`;
  }
}

/** Latin spelling of a syllable, e.g. "ba", "bī". */
export function syllableLatin(letterId: string, vowel: SyllableVowel): string {
  const long = { aa: 'ā', ii: 'ī', uu: 'ū' } as Record<string, string>;
  return `${SOUND[letterId] ?? ''}${long[vowel] ?? vowel}`;
}

export const clipId = {
  name: (letterId: string) => `name-${letterId}`,
  syllable: (letterId: string, vowel: SyllableVowel) => `syl-${letterId}-${vowel}`,
  example: (letterId: string) => `ex-${letterId}`,
  word: (id: string) => `w-${id}`,
  vocab: (cardId: string) => `vocab-${cardId}`,
};

const word = (id: string, arabic: string, transliteration: string, meaning: string): CourseWord => ({
  id,
  arabic,
  transliteration,
  meaning,
  audio: clipId.word(id),
});

/** Word-by-word recitation (Mishary Alafasy) from the Quran.com CDN. */
export const wbwAudioUrl = (surah: number, ayah: number, position: number) =>
  `https://audio.qurancdn.com/wbw/${String(surah).padStart(3, '0')}_${String(ayah).padStart(3, '0')}_${String(position).padStart(3, '0')}.mp3`;

const fatihaWord = (ayah: number, pos: number, arabic: string, translit: string, meaning: string): CourseWord => ({
  id: `fatiha-${ayah}-${pos}`,
  arabic,
  transliteration: translit,
  meaning,
  audio: wbwAudioUrl(1, ayah, pos),
});

export const FATIHA_WORDS: CourseWord[][] = [
  [
    fatihaWord(1, 1, 'بِسْمِ', 'bismi', 'im Namen'),
    fatihaWord(1, 2, 'ٱللَّهِ', 'llāhi', 'Allahs'),
    fatihaWord(1, 3, 'ٱلرَّحْمَٰنِ', 'r-raḥmāni', 'des Allerbarmers'),
    fatihaWord(1, 4, 'ٱلرَّحِيمِ', 'r-raḥīm', 'des Barmherzigen'),
  ],
  [
    fatihaWord(2, 1, 'ٱلْحَمْدُ', 'al-ḥamdu', 'das Lob'),
    fatihaWord(2, 2, 'لِلَّهِ', 'lillāhi', 'gehört Allah'),
    fatihaWord(2, 3, 'رَبِّ', 'rabbi', 'dem Herrn'),
    fatihaWord(2, 4, 'ٱلْعَٰلَمِينَ', 'l-ʿālamīn', 'der Welten'),
  ],
  [
    fatihaWord(3, 1, 'ٱلرَّحْمَٰنِ', 'ar-raḥmāni', 'dem Allerbarmer'),
    fatihaWord(3, 2, 'ٱلرَّحِيمِ', 'r-raḥīm', 'dem Barmherzigen'),
  ],
  [
    fatihaWord(4, 1, 'مَٰلِكِ', 'māliki', 'dem Herrscher'),
    fatihaWord(4, 2, 'يَوْمِ', 'yawmi', 'des Tages'),
    fatihaWord(4, 3, 'ٱلدِّينِ', 'd-dīn', 'des Gerichts'),
  ],
  [
    fatihaWord(5, 1, 'إِيَّاكَ', 'iyyāka', 'Dir allein'),
    fatihaWord(5, 2, 'نَعْبُدُ', 'naʿbudu', 'dienen wir'),
    fatihaWord(5, 3, 'وَإِيَّاكَ', 'wa-iyyāka', 'und Dich allein'),
    fatihaWord(5, 4, 'نَسْتَعِينُ', 'nastaʿīn', 'bitten wir um Hilfe'),
  ],
  [
    fatihaWord(6, 1, 'ٱهْدِنَا', 'ihdinā', 'leite uns'),
    fatihaWord(6, 2, 'ٱلصِّرَٰطَ', 'ṣ-ṣirāṭa', 'den Weg'),
    fatihaWord(6, 3, 'ٱلْمُسْتَقِيمَ', 'l-mustaqīm', 'den geraden'),
  ],
  [
    fatihaWord(7, 1, 'صِرَٰطَ', 'ṣirāṭa', 'den Weg'),
    fatihaWord(7, 2, 'ٱلَّذِينَ', 'lladhīna', 'derer, die'),
    fatihaWord(7, 3, 'أَنْعَمْتَ', 'anʿamta', 'Du begnadet hast'),
    fatihaWord(7, 4, 'عَلَيْهِمْ', 'ʿalayhim', 'über sie'),
    fatihaWord(7, 5, 'غَيْرِ', 'ghayri', 'nicht (derer)'),
    fatihaWord(7, 6, 'ٱلْمَغْضُوبِ', 'l-maghḍūbi', 'die Zorn erregt haben'),
    fatihaWord(7, 7, 'عَلَيْهِمْ', 'ʿalayhim', 'gegen sie'),
    fatihaWord(7, 8, 'وَلَا', 'wa-lā', 'und nicht'),
    fatihaWord(7, 9, 'ٱلضَّآلِّينَ', 'ḍ-ḍāllīn', 'der Irregehenden'),
  ],
];

const slide = (title: string, body: string, extra: Partial<InfoSlide> = {}): InfoSlide => ({ title, body, ...extra });

const GROUPS: { id: string; title: string; letters: string[]; subtitle: string }[] = [
  { id: 'l1', title: 'Alif und die Schalen', letters: ['alif', 'ba', 'ta', 'tha'], subtitle: 'ا ب ت ث' },
  { id: 'l2', title: 'Die Haken', letters: ['jim', 'ha', 'kha'], subtitle: 'ج ح خ' },
  { id: 'l3', title: 'Winkel und Bögen', letters: ['dal', 'dhal', 'ra', 'zay'], subtitle: 'د ذ ر ز' },
  { id: 'l4', title: 'Zacken und Schleifen', letters: ['sin', 'shin', 'sad', 'dad'], subtitle: 'س ش ص ض' },
  { id: 'l5', title: 'Henkel und Kehllaute', letters: ['ta2', 'za', 'ain', 'ghain'], subtitle: 'ط ظ ع غ' },
  { id: 'l6', title: 'Kreise und hohe Striche', letters: ['fa', 'qaf', 'kaf', 'lam'], subtitle: 'ف ق ك ل' },
  { id: 'l7', title: 'Die letzten fünf', letters: ['mim', 'nun', 'ha2', 'waw', 'ya'], subtitle: 'م ن ه و ي' },
];

const lettersUpTo = (groupIndex: number) => GROUPS.slice(0, groupIndex + 1).flatMap((g) => g.letters);

/** Letters used to practise vowels – common, clearly distinct sounds. */
const VOWEL_LETTERS = ['ba', 'ta', 'dal', 'ra', 'sin', 'kaf', 'lam', 'mim', 'nun', 'fa'];

export const COURSE: CourseUnit[] = [
  {
    id: 'u0',
    title: 'Los geht’s',
    description: 'Wie die arabische Schrift funktioniert – ganz ohne Vorwissen.',
    lessons: [
      {
        id: 'intro',
        title: 'Von rechts nach links',
        subtitle: 'Die 5 wichtigsten Grundregeln',
        spec: {
          kind: 'intro',
          slides: [
            slide('Willkommen!', 'Du lernst hier Schritt für Schritt, Arabisch zu lesen – auch wenn du noch keinen einzigen Buchstaben kennst. Jede Lektion dauert nur 3–5 Minuten.'),
            slide('Rechts beginnen', 'Arabisch liest man von rechts nach links. Das erste Zeichen steht also ganz rechts.', {
              arabic: 'بِسْمِ ٱللَّهِ',
              caption: '← Lesen beginnt rechts',
            }),
            slide('28 Buchstaben', 'Das arabische Alphabet hat 28 Buchstaben. Viele sehen gleich aus und unterscheiden sich nur durch Punkte – darauf achten wir besonders.', {
              arabic: 'ب ت ث',
              caption: 'gleiche Form, andere Punkte',
            }),
            slide('Buchstaben hängen zusammen', 'Wie in deutscher Schreibschrift werden die Buchstaben in einem Wort verbunden. Dabei ändern sie ein wenig ihre Form.', {
              arabic: 'ب + ي + ت = بيت',
              caption: 'b + j + t = bait (Haus)',
            }),
            slide('Vokale sind kleine Zeichen', 'Kurze Vokale (a, i, u) sind kleine Striche über oder unter den Buchstaben. Im Koran stehen sie immer da – das macht das Lesen leichter.', {
              arabic: 'بَ بِ بُ',
              caption: 'ba · bi · bu',
              audio: clipId.syllable('ba', 'a'),
            }),
          ],
          questions: [
            {
              prompt: 'Wo fängt man an, ein arabisches Wort zu lesen?',
              arabic: 'بَيْت',
              options: ['Rechts', 'Links'],
              correctIndex: 0,
              explanation: 'Arabisch liest man immer von rechts nach links.',
            },
            {
              prompt: 'Wodurch unterscheiden sich viele Buchstaben?',
              arabic: 'ب ت ث',
              options: ['Durch die Punkte', 'Durch die Farbe', 'Durch die Größe'],
              correctIndex: 0,
              explanation: 'ب hat einen Punkt unten, ت zwei oben, ث drei oben.',
            },
            {
              prompt: 'Was zeigen die kleinen Striche über und unter den Buchstaben?',
              arabic: 'بَ بِ',
              options: ['Die kurzen Vokale', 'Die Betonung', 'Das Satzende'],
              correctIndex: 0,
              explanation: 'Die Zeichen heißen Harakat und zeigen a, i oder u.',
            },
          ],
        },
      },
    ],
  },
  {
    id: 'u1',
    title: 'Die Buchstaben',
    description: 'Alle 28 Buchstaben in Formfamilien – sehen, hören, wiedererkennen.',
    lessons: GROUPS.flatMap((g, i): CourseLesson[] => {
      const lessons: CourseLesson[] = [
        { id: g.id, title: g.title, subtitle: g.subtitle, spec: { kind: 'letters', letters: g.letters } },
      ];
      if (i === 3 || i === 6) {
        lessons.push({
          id: `review-${g.id}`,
          title: 'Wiederholung',
          subtitle: `${lettersUpTo(i).length} Buchstaben gemischt`,
          spec: { kind: 'review', letters: lettersUpTo(i) },
        });
      }
      return lessons;
    }),
  },
  {
    id: 'u2',
    title: 'Kurze Vokale',
    description: 'Mit Fatḥa, Kasra und Ḍamma liest du deine ersten Silben.',
    lessons: [
      {
        id: 'v-a',
        title: 'Fatḥa – „a“',
        subtitle: 'Strich über dem Buchstaben',
        spec: {
          kind: 'vowels',
          vowel: 'a',
          letters: VOWEL_LETTERS,
          slides: [
            slide('Die Fatḥa', 'Ein kleiner schräger Strich ÜBER dem Buchstaben bedeutet ein kurzes „a“.', {
              arabic: 'بَ',
              caption: 'b + a = ba',
              audio: clipId.syllable('ba', 'a'),
            }),
          ],
        },
      },
      {
        id: 'v-i',
        title: 'Kasra – „i“',
        subtitle: 'Strich unter dem Buchstaben',
        spec: {
          kind: 'vowels',
          vowel: 'i',
          letters: VOWEL_LETTERS,
          slides: [
            slide('Die Kasra', 'Derselbe Strich UNTER dem Buchstaben bedeutet ein kurzes „i“.', {
              arabic: 'بِ',
              caption: 'b + i = bi',
              audio: clipId.syllable('ba', 'i'),
            }),
          ],
        },
      },
      {
        id: 'v-u',
        title: 'Ḍamma – „u“',
        subtitle: 'Kleines Wāw über dem Buchstaben',
        spec: {
          kind: 'vowels',
          vowel: 'u',
          letters: VOWEL_LETTERS,
          slides: [
            slide('Die Ḍamma', 'Ein kleines Häkchen (wie eine Mini-„9“) ÜBER dem Buchstaben bedeutet ein kurzes „u“.', {
              arabic: 'بُ',
              caption: 'b + u = bu',
              audio: clipId.syllable('ba', 'u'),
            }),
          ],
        },
      },
      {
        id: 'v-mix',
        title: 'a, i oder u?',
        subtitle: 'Alle drei gemischt',
        spec: {
          kind: 'vowels',
          vowel: 'mix',
          letters: [...VOWEL_LETTERS, 'jim', 'ha', 'ain', 'qaf', 'waw', 'ya'],
          slides: [
            slide('Kurz wiederholt', 'Strich oben = a, Strich unten = i, Häkchen oben = u. Jetzt üben wir alle drei mit vielen Buchstaben.', {
              arabic: 'بَ بِ بُ',
              caption: 'ba · bi · bu',
            }),
          ],
        },
      },
    ],
  },
  {
    id: 'u3',
    title: 'Lange Vokale & Zeichen',
    description: 'Dehnung, Sukūn, Shadda und Tanwīn – dann kannst du fast alles lesen.',
    lessons: [
      {
        id: 'long',
        title: 'Lange Vokale',
        subtitle: 'ā, ī, ū',
        spec: {
          kind: 'vowels',
          vowel: 'long',
          letters: VOWEL_LETTERS,
          slides: [
            slide('Doppelt so lang', 'Folgt auf einen Vokal einer der Buchstaben ا, ي oder و, wird der Vokal lang gezogen.', {
              arabic: 'بَا بِي بُو',
              caption: 'bā · bī · bū',
              audio: clipId.syllable('ba', 'aa'),
            }),
            slide('Die Regel', 'a + ا = ā\ni + ي = ī\nu + و = ū\nHier hat ا/ي/و keinen eigenen Vokal – es dehnt nur.'),
          ],
        },
      },
      {
        id: 'sukun',
        title: 'Sukūn – kein Vokal',
        subtitle: 'Der kleine Kreis',
        spec: {
          kind: 'words',
          slides: [
            slide('Der Sukūn', 'Ein kleiner Kreis über dem Buchstaben heißt: hier kommt KEIN Vokal. Der Buchstabe schließt die Silbe.', {
              arabic: 'قُلْ',
              caption: 'q-u-l = qul („sag!“)',
              audio: clipId.word('qul'),
            }),
          ],
          words: [
            word('qul', 'قُلْ', 'qul', 'sag!'),
            word('min', 'مِنْ', 'min', 'von'),
            word('lam', 'لَمْ', 'lam', 'nicht (Vergangenheit)'),
            word('abd', 'عَبْد', 'ʿabd', 'Diener'),
          ],
        },
      },
      {
        id: 'shadda',
        title: 'Shadda – doppelt',
        subtitle: 'Das kleine „w“',
        spec: {
          kind: 'words',
          slides: [
            slide('Die Shadda', 'Das Zeichen, das wie ein kleines „w“ aussieht, verdoppelt den Buchstaben. Man spricht ihn betont und etwas länger.', {
              arabic: 'رَبِّ',
              caption: 'rab-bi („mein Herr“)',
              audio: clipId.word('rabbi'),
            }),
          ],
          words: [
            word('rabbi', 'رَبِّ', 'rabbi', 'Herr'),
            word('inna', 'إِنَّ', 'inna', 'wahrlich'),
            word('thumma', 'ثُمَّ', 'thumma', 'dann'),
            word('umm', 'أُمّ', 'umm', 'Mutter'),
          ],
        },
      },
      {
        id: 'tanwin',
        title: 'Tanwīn – „-an, -in, -un“',
        subtitle: 'Doppelte Vokalzeichen',
        spec: {
          kind: 'words',
          slides: [
            slide('Der Tanwīn', 'Steht ein Vokalzeichen doppelt am Wortende, hängt man ein „n“ an: ـًا = -an, ـٍ = -in, ـٌ = -un.', {
              arabic: 'أَحَدٌ',
              caption: 'aḥad-un („einer“)',
              audio: clipId.word('ahadun'),
            }),
          ],
          words: [
            word('ahadun', 'أَحَدٌ', 'aḥadun', 'einer'),
            word('kitaban', 'كِتَابًا', 'kitāban', 'ein Buch'),
            word('baytin', 'بَيْتٍ', 'baytin', 'eines Hauses'),
            word('nurun', 'نُورٌ', 'nūrun', 'ein Licht'),
          ],
        },
      },
    ],
  },
  {
    id: 'u4',
    title: 'Erste Wörter',
    description: 'Buchstaben verbinden und ganze Wörter lesen.',
    lessons: [
      {
        id: 'words-1',
        title: 'Einfache Wörter',
        subtitle: 'Haus, Tür, Stift …',
        spec: {
          kind: 'words',
          askMeaning: true,
          slides: [
            slide('Buchstaben verbinden', 'Im Wort sind die Buchstaben verbunden. Lies Buchstabe für Buchstabe von rechts – mit den Vokalzeichen ergibt sich das ganze Wort.', {
              arabic: 'بَاب',
              caption: 'b-ā-b = bāb (Tür)',
              audio: clipId.word('bab'),
            }),
          ],
          words: [
            word('bab', 'بَاب', 'bāb', 'Tür'),
            word('bayt', 'بَيْت', 'bayt', 'Haus'),
            word('qalam', 'قَلَم', 'qalam', 'Stift'),
            word('kitab', 'كِتَاب', 'kitāb', 'Buch'),
            word('walad', 'وَلَد', 'walad', 'Junge'),
          ],
        },
      },
      {
        id: 'words-2',
        title: 'Noch mehr Wörter',
        subtitle: 'Sonne, Mond, Licht …',
        spec: {
          kind: 'words',
          askMeaning: true,
          slides: [
            slide('Gut gemacht!', 'Du kannst schon Wörter lesen. Achte auf jedes Vokalzeichen – es entscheidet über die Aussprache.'),
          ],
          words: [
            word('shams', 'شَمْس', 'shams', 'Sonne'),
            word('qamar', 'قَمَر', 'qamar', 'Mond'),
            word('nur', 'نُور', 'nūr', 'Licht'),
            word('salam', 'سَلَام', 'salām', 'Frieden'),
            word('ilm', 'عِلْم', 'ʿilm', 'Wissen'),
          ],
        },
      },
      {
        id: 'article',
        title: 'Der Artikel „al-“',
        subtitle: 'Sonnen- und Mondbuchstaben',
        spec: {
          kind: 'words',
          askMeaning: true,
          slides: [
            slide('Der Artikel ٱلْ', '„al-“ bedeutet „der/die/das“ und steht vor dem Wort: qamar = Mond → al-qamar = der Mond.', {
              arabic: 'ٱلْقَمَر',
              caption: 'al-qamar',
              audio: clipId.word('alqamar'),
            }),
            slide('Sonnenbuchstaben', 'Vor manchen Buchstaben (z. B. ش, ن, ر, د) verschmilzt das „l“: der Buchstabe wird verdoppelt. al-shams wird zu ash-shams.', {
              arabic: 'ٱلشَّمْس',
              caption: 'ash-shams (die Sonne)',
              audio: clipId.word('ashshams'),
            }),
            slide('Allah', 'Das Wort Allah schreibt man mit einer besonderen Verbindung aus Alif, zwei Lām und Hā.', {
              arabic: 'ٱللَّه',
              caption: 'Allāh',
              audio: clipId.word('allah'),
            }),
          ],
          words: [
            word('alqamar', 'ٱلْقَمَر', 'al-qamar', 'der Mond'),
            word('alkitab', 'ٱلْكِتَاب', 'al-kitāb', 'das Buch'),
            word('ashshams', 'ٱلشَّمْس', 'ash-shams', 'die Sonne'),
            word('annur', 'ٱلنُّور', 'an-nūr', 'das Licht'),
            word('allah', 'ٱللَّه', 'Allāh', 'Allah (Gott)'),
          ],
        },
      },
    ],
  },
  {
    id: 'u5',
    title: 'Al-Fatiha lesen',
    description: 'Die Eröffnungssure Wort für Wort – mit echter Rezitation.',
    lessons: [
      {
        id: 'fatiha-1',
        title: 'Verse 1–2',
        subtitle: 'Bismillah & Al-Ḥamdu',
        spec: {
          kind: 'words',
          askMeaning: true,
          slides: [
            slide('Al-Fatiha', 'Die erste Sure des Korans. Du hörst jedes Wort einzeln, rezitiert von Mishary Alafasy. Hör zu, lies mit und sprich nach.', {
              arabic: 'سُورَةُ ٱلْفَاتِحَة',
            }),
          ],
          words: [...FATIHA_WORDS[0], ...FATIHA_WORDS[1]],
        },
      },
      {
        id: 'fatiha-2',
        title: 'Verse 3–5',
        subtitle: 'Ar-Raḥmān bis Nastaʿīn',
        spec: { kind: 'words', askMeaning: true, slides: [], words: [...FATIHA_WORDS[2], ...FATIHA_WORDS[3], ...FATIHA_WORDS[4]] },
      },
      {
        id: 'fatiha-3',
        title: 'Verse 6–7',
        subtitle: 'Der gerade Weg',
        spec: {
          kind: 'words',
          askMeaning: true,
          slides: [],
          words: [...FATIHA_WORDS[5], ...FATIHA_WORDS[6].filter((w, i, a) => a.findIndex((x) => x.arabic === w.arabic) === i)],
        },
      },
    ],
  },
];

export const ALL_LESSONS = COURSE.flatMap((u) => u.lessons);

export function getLesson(id: string) {
  return ALL_LESSONS.find((l) => l.id === id);
}

export function getUnitOfLesson(id: string) {
  return COURSE.find((u) => u.lessons.some((l) => l.id === id));
}
