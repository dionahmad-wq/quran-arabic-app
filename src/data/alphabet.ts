import { letterForms } from '@/lib/arabic';
import type { ArabicLetter, LetterForms } from '@/types';

type Row = [
  id: string,
  char: string,
  nameArabic: string,
  name: string,
  translit: string,
  connects: boolean,
  hint: string,
  example: [arabic: string, translit: string, meaning: string],
];

const ROWS: Row[] = [
  ['alif', 'ا', 'أَلِف', 'Alif', 'ā / ʾ', false, 'Träger für langes „a“ oder für Hamza. Verbindet sich nicht nach links.', ['أَب', 'ab', 'Vater']],
  ['ba', 'ب', 'بَاء', 'Bā', 'b', true, 'Wie deutsches „b“ in „Ball“.', ['بَيْت', 'bayt', 'Haus']],
  ['ta', 'ت', 'تَاء', 'Tā', 't', true, 'Wie deutsches „t“, aber ohne Behauchung, Zunge an den oberen Schneidezähnen.', ['تُفَّاح', 'tuffāḥ', 'Äpfel']],
  ['tha', 'ث', 'ثَاء', 'Thā', 'th', true, 'Wie englisches „th“ in „think“ – Zungenspitze zwischen den Zähnen.', ['ثَلَاثَة', 'thalātha', 'drei']],
  ['jim', 'ج', 'جِيم', 'Jīm', 'dsch', true, 'Wie „dsch“ in „Dschungel“.', ['جَمَل', 'jamal', 'Kamel']],
  ['ha', 'ح', 'حَاء', 'Ḥā', 'ḥ', true, 'Stark gehauchtes „h“ aus der Kehle, ohne Kratzen – wie beim Anhauchen einer Brille.', ['حُبّ', 'ḥubb', 'Liebe']],
  ['kha', 'خ', 'خَاء', 'Khā', 'kh', true, 'Wie „ch“ in „Bach“.', ['خُبْز', 'khubz', 'Brot']],
  ['dal', 'د', 'دَال', 'Dāl', 'd', false, 'Wie deutsches „d“. Verbindet sich nicht nach links.', ['دَرْس', 'dars', 'Lektion']],
  ['dhal', 'ذ', 'ذَال', 'Dhāl', 'dh', false, 'Wie englisches „th“ in „this“ (stimmhaft). Verbindet sich nicht nach links.', ['ذَهَب', 'dhahab', 'Gold']],
  ['ra', 'ر', 'رَاء', 'Rā', 'r', false, 'Gerolltes Zungenspitzen-„r“. Verbindet sich nicht nach links.', ['رَجُل', 'rajul', 'Mann']],
  ['zay', 'ز', 'زَاي', 'Zāy', 'z', false, 'Stimmhaftes „s“ wie in „Sonne“. Verbindet sich nicht nach links.', ['زَيْت', 'zayt', 'Öl']],
  ['sin', 'س', 'سِين', 'Sīn', 's', true, 'Stimmloses „s“ wie in „Bus“.', ['سَلَام', 'salām', 'Frieden']],
  ['shin', 'ش', 'شِين', 'Shīn', 'sch', true, 'Wie „sch“ in „Schule“.', ['شَمْس', 'shams', 'Sonne']],
  ['sad', 'ص', 'صَاد', 'Ṣād', 'ṣ', true, 'Emphatisches, „dunkles“ s – Zungenrücken angehoben, Vokale klingen dumpfer.', ['صَبْر', 'ṣabr', 'Geduld']],
  ['dad', 'ض', 'ضَاد', 'Ḍād', 'ḍ', true, 'Emphatisches, dunkles d. Typischer Laut des Arabischen („Sprache des Ḍād“).', ['ضَوْء', 'ḍawʾ', 'Licht']],
  ['ta2', 'ط', 'طَاء', 'Ṭā', 'ṭ', true, 'Emphatisches, dunkles t.', ['طَعَام', 'ṭaʿām', 'Essen']],
  ['za', 'ظ', 'ظَاء', 'Ẓā', 'ẓ', true, 'Emphatisches „th“ wie in „this“, mit angehobenem Zungenrücken.', ['ظِلّ', 'ẓill', 'Schatten']],
  ['ain', 'ع', 'عَيْن', 'ʿAyn', 'ʿ', true, 'Gepresster Kehllaut aus der Rachenmitte – im Deutschen kein Gegenstück. Viel hören und nachsprechen!', ['عِلْم', 'ʿilm', 'Wissen']],
  ['ghain', 'غ', 'غَيْن', 'Ghayn', 'gh', true, 'Wie ein gerolltes Rachen-„r“ im Deutschen („Rabe“).', ['غُرْفَة', 'ghurfa', 'Zimmer']],
  ['fa', 'ف', 'فَاء', 'Fā', 'f', true, 'Wie deutsches „f“.', ['فِيل', 'fīl', 'Elefant']],
  ['qaf', 'ق', 'قَاف', 'Qāf', 'q', true, 'Tiefes „k“ ganz hinten am Zäpfchen gebildet.', ['قَلَم', 'qalam', 'Stift']],
  ['kaf', 'ك', 'كَاف', 'Kāf', 'k', true, 'Wie deutsches „k“.', ['كِتَاب', 'kitāb', 'Buch']],
  ['lam', 'ل', 'لَام', 'Lām', 'l', true, 'Wie deutsches „l“. Im Wort „Allah“ dunkel ausgesprochen.', ['لَيْل', 'layl', 'Nacht']],
  ['mim', 'م', 'مِيم', 'Mīm', 'm', true, 'Wie deutsches „m“.', ['مَاء', 'māʾ', 'Wasser']],
  ['nun', 'ن', 'نُون', 'Nūn', 'n', true, 'Wie deutsches „n“.', ['نُور', 'nūr', 'Licht']],
  ['ha2', 'ه', 'هَاء', 'Hā', 'h', true, 'Wie deutsches „h“ in „Haus“ – auch am Wortende hörbar.', ['هِلَال', 'hilāl', 'Mondsichel']],
  ['waw', 'و', 'وَاو', 'Wāw', 'w / ū', false, 'Wie englisches „w“ in „water“ oder langes „u“. Verbindet sich nicht nach links.', ['وَلَد', 'walad', 'Junge']],
  ['ya', 'ي', 'يَاء', 'Yā', 'y / ī', true, 'Wie deutsches „j“ in „Jahr“ oder langes „i“.', ['يَد', 'yad', 'Hand']],
];

export const ALPHABET: ArabicLetter[] = ROWS.map(
  ([id, char, nameArabic, name, translit, connects, hint, [arabic, exTr, meaning]]) => ({
    id,
    char,
    nameArabic,
    nameTransliterated: name,
    transliteration: translit,
    pronunciation: hint,
    connectsForward: connects,
    exampleWord: { arabic, transliteration: exTr, meaning },
  }),
);

export function getLetter(id: string): ArabicLetter | undefined {
  return ALPHABET.find((l) => l.id === id);
}

export function getLetterForms(letter: ArabicLetter): LetterForms {
  return letterForms(letter.char, letter.connectsForward);
}

/** Short vowels and other diacritics for the harakat quiz/lesson. */
export interface Haraka {
  id: string;
  mark: string;
  name: string;
  /** Sound added after the consonant, e.g. "a" for fatha */
  sound: string;
  description: string;
}

export const HARAKAT: Haraka[] = [
  { id: 'fatha', mark: '\u064E', name: 'Fatḥa', sound: 'a', description: 'Strich über dem Buchstaben – kurzes „a“.' },
  { id: 'kasra', mark: '\u0650', name: 'Kasra', sound: 'i', description: 'Strich unter dem Buchstaben – kurzes „i“.' },
  { id: 'damma', mark: '\u064F', name: 'Ḍamma', sound: 'u', description: 'Kleines Wāw über dem Buchstaben – kurzes „u“.' },
  { id: 'sukun', mark: '\u0652', name: 'Sukūn', sound: '', description: 'Kleiner Kreis – kein Vokal, der Konsonant wird „stumm“ gesprochen.' },
  { id: 'fathatan', mark: '\u064B', name: 'Fatḥatān', sound: 'an', description: 'Doppelte Fatḥa – „-an“ (Tanwīn).' },
  { id: 'kasratan', mark: '\u064D', name: 'Kasratān', sound: 'in', description: 'Doppelte Kasra – „-in“ (Tanwīn).' },
  { id: 'dammatan', mark: '\u064C', name: 'Ḍammatān', sound: 'un', description: 'Doppelte Ḍamma – „-un“ (Tanwīn).' },
  { id: 'shadda', mark: '\u0651', name: 'Shadda', sound: '(doppelt)', description: 'Kleines „w“-Zeichen – der Konsonant wird verdoppelt.' },
];
