import type { Surah } from '@/types';

import { getSurahMeta, globalAyahNumber } from './surahs';

/**
 * Offline fallback / mock data for a few short surahs.
 * Arabic: Uthmani script (Tanzil, public text).
 * Translations: simple working translations written for this app (not an
 * official translation) – used only when the API is unreachable.
 */
type RawAyah = [arabic: string, de: string, en: string, transliteration: string];

const RAW: Record<number, RawAyah[]> = {
  1: [
    [
      'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
      'Im Namen Allahs, des Allerbarmers, des Barmherzigen.',
      'In the name of Allah, the Most Gracious, the Most Merciful.',
      'Bismillāhi r-raḥmāni r-raḥīm',
    ],
    [
      'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ',
      'Alles Lob gebührt Allah, dem Herrn der Welten,',
      'All praise is for Allah, Lord of all worlds,',
      'Al-ḥamdu lillāhi rabbi l-ʿālamīn',
    ],
    [
      'ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
      'dem Allerbarmer, dem Barmherzigen,',
      'the Most Gracious, the Most Merciful,',
      'Ar-raḥmāni r-raḥīm',
    ],
    [
      'مَٰلِكِ يَوْمِ ٱلدِّينِ',
      'dem Herrscher am Tag des Gerichts.',
      'Master of the Day of Judgement.',
      'Māliki yawmi d-dīn',
    ],
    [
      'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ',
      'Dir allein dienen wir, und Dich allein bitten wir um Hilfe.',
      'You alone we worship, and You alone we ask for help.',
      'Iyyāka naʿbudu wa-iyyāka nastaʿīn',
    ],
    [
      'ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ',
      'Leite uns den geraden Weg,',
      'Guide us along the straight path,',
      'Ihdinā ṣ-ṣirāṭa l-mustaqīm',
    ],
    [
      'صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ',
      'den Weg derer, denen Du Gnade erwiesen hast, nicht derer, die Deinen Zorn erregt haben, und nicht derer, die irregehen.',
      'the path of those You have blessed – not of those who earned Your anger, nor of those who went astray.',
      'Ṣirāṭa lladhīna anʿamta ʿalayhim ghayri l-maghḍūbi ʿalayhim wa-lā ḍ-ḍāllīn',
    ],
  ],
  103: [
    ['وَٱلْعَصْرِ', 'Bei der Zeit!', 'By time!', 'Wa-l-ʿaṣr'],
    [
      'إِنَّ ٱلْإِنسَٰنَ لَفِى خُسْرٍ',
      'Der Mensch ist wahrlich im Verlust,',
      'Surely humanity is in loss,',
      'Inna l-insāna la-fī khusr',
    ],
    [
      'إِلَّا ٱلَّذِينَ ءَامَنُوا۟ وَعَمِلُوا۟ ٱلصَّٰلِحَٰتِ وَتَوَاصَوْا۟ بِٱلْحَقِّ وَتَوَاصَوْا۟ بِٱلصَّبْرِ',
      'außer denen, die glauben und gute Werke tun und einander die Wahrheit und die Geduld ans Herz legen.',
      'except those who believe, do good deeds, and urge one another to the truth and to patience.',
      'Illā lladhīna āmanū wa-ʿamilū ṣ-ṣāliḥāti wa-tawāṣaw bi-l-ḥaqqi wa-tawāṣaw bi-ṣ-ṣabr',
    ],
  ],
  108: [
    [
      'إِنَّآ أَعْطَيْنَٰكَ ٱلْكَوْثَرَ',
      'Wir haben dir wahrlich die Fülle gegeben.',
      'Indeed, We have granted you abundance.',
      'Innā aʿṭaynāka l-kawthar',
    ],
    [
      'فَصَلِّ لِرَبِّكَ وَٱنْحَرْ',
      'So bete zu deinem Herrn und opfere.',
      'So pray to your Lord and sacrifice.',
      'Fa-ṣalli li-rabbika wa-nḥar',
    ],
    [
      'إِنَّ شَانِئَكَ هُوَ ٱلْأَبْتَرُ',
      'Wer dich hasst, der ist es, der abgeschnitten ist.',
      'It is your enemy who is cut off.',
      'Inna shāniʾaka huwa l-abtar',
    ],
  ],
  112: [
    [
      'قُلْ هُوَ ٱللَّهُ أَحَدٌ',
      'Sag: Er ist Allah, der Eine,',
      'Say: He is Allah, the One,',
      'Qul huwa llāhu aḥad',
    ],
    ['ٱللَّهُ ٱلصَّمَدُ', 'Allah, der Unabhängige, auf den alle angewiesen sind.', 'Allah, the Eternal Refuge.', 'Allāhu ṣ-ṣamad'],
    [
      'لَمْ يَلِدْ وَلَمْ يُولَدْ',
      'Er hat nicht gezeugt und ist nicht gezeugt worden,',
      'He neither begets nor is born,',
      'Lam yalid wa-lam yūlad',
    ],
    [
      'وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ',
      'und niemand ist Ihm gleich.',
      'and there is none comparable to Him.',
      'Wa-lam yakun lahū kufuwan aḥad',
    ],
  ],
  113: [
    [
      'قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ',
      'Sag: Ich suche Zuflucht beim Herrn des Frühlichts',
      'Say: I seek refuge in the Lord of daybreak',
      'Qul aʿūdhu bi-rabbi l-falaq',
    ],
    ['مِن شَرِّ مَا خَلَقَ', 'vor dem Übel dessen, was Er erschaffen hat,', 'from the evil of what He has created,', 'Min sharri mā khalaq'],
    [
      'وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ',
      'und vor dem Übel der Finsternis, wenn sie hereinbricht,',
      'and from the evil of the darkness when it settles,',
      'Wa-min sharri ghāsiqin idhā waqab',
    ],
    [
      'وَمِن شَرِّ ٱلنَّفَّٰثَٰتِ فِى ٱلْعُقَدِ',
      'und vor dem Übel derer, die auf Knoten blasen,',
      'and from the evil of those who blow on knots,',
      'Wa-min sharri n-naffāthāti fi l-ʿuqad',
    ],
    [
      'وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ',
      'und vor dem Übel eines Neiders, wenn er neidet.',
      'and from the evil of an envier when he envies.',
      'Wa-min sharri ḥāsidin idhā ḥasad',
    ],
  ],
  114: [
    [
      'قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ',
      'Sag: Ich suche Zuflucht beim Herrn der Menschen,',
      'Say: I seek refuge in the Lord of mankind,',
      'Qul aʿūdhu bi-rabbi n-nās',
    ],
    ['مَلِكِ ٱلنَّاسِ', 'dem König der Menschen,', 'the King of mankind,', 'Maliki n-nās'],
    ['إِلَٰهِ ٱلنَّاسِ', 'dem Gott der Menschen,', 'the God of mankind,', 'Ilāhi n-nās'],
    [
      'مِن شَرِّ ٱلْوَسْوَاسِ ٱلْخَنَّاسِ',
      'vor dem Übel des Einflüsterers, der sich zurückzieht,',
      'from the evil of the whisperer who withdraws,',
      'Min sharri l-waswāsi l-khannās',
    ],
    [
      'ٱلَّذِى يُوَسْوِسُ فِى صُدُورِ ٱلنَّاسِ',
      'der in die Brust der Menschen einflüstert,',
      'who whispers into the hearts of mankind,',
      'Alladhī yuwaswisu fī ṣudūri n-nās',
    ],
    ['مِنَ ٱلْجِنَّةِ وَٱلنَّاسِ', 'unter den Dschinn und den Menschen.', 'from among jinn and mankind.', 'Mina l-jinnati wa-n-nās'],
  ],
};

export const FALLBACK_SURAH_NUMBERS: number[] = Object.keys(RAW).map(Number);

export function getFallbackSurah(number: number): Surah | undefined {
  const rows = RAW[number];
  const meta = getSurahMeta(number);
  if (!rows || !meta) return undefined;
  return {
    meta,
    source: 'fallback',
    ayahs: rows.map(([arabic, de, en, translit], i) => ({
      numberInSurah: i + 1,
      globalNumber: globalAyahNumber(number, i + 1),
      arabic,
      translationDe: de,
      translationEn: en,
      transliteration: translit,
    })),
  };
}
