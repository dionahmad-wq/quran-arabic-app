import { describe, expect, it } from '@jest/globals';

import {
  hasTashkeel,
  isArabic,
  letterForms,
  normalizeArabic,
  removeLeadingBismillah,
  stripTashkeel,
  toArabicIndicDigits,
} from '../arabic';

describe('stripTashkeel', () => {
  it('removes fatha, kasra, damma, sukun and shadda', () => {
    expect(stripTashkeel('بِسْمِ')).toBe('بسم');
    expect(stripTashkeel('رَبِّ')).toBe('رب');
    expect(stripTashkeel('قُلْ')).toBe('قل');
  });

  it('removes tanween', () => {
    expect(stripTashkeel('أَحَدٌ')).toBe('أحد');
    expect(stripTashkeel('كِتَابًا')).toBe('كتابا');
    expect(stripTashkeel('بَيْتٍ')).toBe('بيت');
  });

  it('handles Uthmani script (alef wasla, dagger alef, waqf marks)', () => {
    expect(stripTashkeel('ٱلرَّحْمَٰنِ')).toBe('الرحمن');
    expect(stripTashkeel('ٱلْعَٰلَمِينَ')).toBe('العلمين');
    expect(stripTashkeel('رَيْبَ ۛ فِيهِ ۛ')).toBe('ريب فيه');
  });

  it('removes tatweel', () => {
    expect(stripTashkeel('اللـــه')).toBe('الله');
  });

  it('keeps hamza carriers and base letters', () => {
    expect(stripTashkeel('سَأَلَ')).toBe('سأل');
    expect(stripTashkeel('مُؤْمِن')).toBe('مؤمن');
    expect(stripTashkeel('شَيْءٍ')).toBe('شيء');
  });

  it('leaves text without tashkeel unchanged', () => {
    expect(stripTashkeel('كتاب')).toBe('كتاب');
    expect(stripTashkeel('Hello 123')).toBe('Hello 123');
  });

  it('does not mutate the input', () => {
    const original = 'ٱلْحَمْدُ لِلَّهِ';
    const copy = original.slice();
    stripTashkeel(original);
    expect(original).toBe(copy);
  });
});

describe('hasTashkeel', () => {
  it('detects vocalised text', () => {
    expect(hasTashkeel('بَ')).toBe(true);
    expect(hasTashkeel('ب')).toBe(false);
    // calling twice must not be affected by a stateful global regex
    expect(hasTashkeel('بَ')).toBe(true);
  });
});

describe('normalizeArabic', () => {
  it('unifies alef, ya and ta marbuta variants', () => {
    expect(normalizeArabic('إِيمَان')).toBe('ايمان');
    expect(normalizeArabic('هُدًى')).toBe('هدي');
    expect(normalizeArabic('رَحْمَة')).toBe('رحمه');
  });

  it('lets plain search terms match Uthmani text', () => {
    expect(normalizeArabic('ٱلرَّحْمَٰنِ')).toBe(normalizeArabic('الرحمن'));
  });
});

describe('isArabic', () => {
  it('recognises Arabic script', () => {
    expect(isArabic('الله')).toBe(true);
    expect(isArabic('Allah')).toBe(false);
  });
});

describe('toArabicIndicDigits', () => {
  it('converts western digits', () => {
    expect(toArabicIndicDigits(7)).toBe('٧');
    expect(toArabicIndicDigits(114)).toBe('١١٤');
  });
});

describe('removeLeadingBismillah', () => {
  it('removes a leading basmala from Uthmani ayah text', () => {
    const text = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ قُلْ هُوَ ٱللَّهُ أَحَدٌ';
    expect(removeLeadingBismillah(text)).toBe('قُلْ هُوَ ٱللَّهُ أَحَدٌ');
  });

  it('keeps text without basmala', () => {
    expect(removeLeadingBismillah('قُلْ هُوَ ٱللَّهُ أَحَدٌ')).toBe('قُلْ هُوَ ٱللَّهُ أَحَدٌ');
  });

  it('keeps the basmala when it is the whole ayah (Al-Fatiha 1:1)', () => {
    const basmala = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
    expect(removeLeadingBismillah(basmala)).toBe(basmala);
  });
});

describe('letterForms', () => {
  it('builds joined forms for connecting letters', () => {
    const forms = letterForms('ب', true);
    expect(forms.initial).toBe('ب\u200D');
    expect(forms.medial).toBe('\u200Dب\u200D');
    expect(forms.final).toBe('\u200Dب');
  });

  it('has no forward join for non-connecting letters', () => {
    const forms = letterForms('د', false);
    expect(forms.initial).toBe('د');
    expect(forms.medial).toBe('\u200Dد');
  });
});
