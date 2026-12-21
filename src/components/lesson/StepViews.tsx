import { StyleSheet, View } from 'react-native';

import { getLetter, getLetterForms } from '@/data/alphabet';
import { clipId, LETTER_TIPS } from '@/data/course';
import { useAppTheme } from '@/hooks';
import { sound } from '@/services/sound';
import { radius, spacing } from '@/theme';
import type { CourseWord, InfoSlide, LetterForms } from '@/types';

import { AppText } from '../AppText';
import { ArabicText } from '../ArabicText';
import { Card } from '../Card';
import { SoundButton } from '../SoundButton';

const FORM_LABELS: { key: keyof LetterForms; label: string }[] = [
  { key: 'final', label: 'Ende' },
  { key: 'medial', label: 'Mitte' },
  { key: 'initial', label: 'Anfang' },
  { key: 'isolated', label: 'Allein' },
];

export function InfoView({ slide }: { slide: InfoSlide }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.gap}>
      <AppText variant="title">{slide.title}</AppText>
      <AppText style={styles.body}>{slide.body}</AppText>
      {slide.arabic && (
        <Card style={styles.center}>
          <ArabicText size={44} align="center" color={colors.primary}>
            {slide.arabic}
          </ArabicText>
          {slide.caption && (
            <AppText variant="small" muted style={styles.textCenter}>
              {slide.caption}
            </AppText>
          )}
          {slide.audio && <SoundButton audio={slide.audio} fallbackText={slide.arabic} />}
        </Card>
      )}
    </View>
  );
}

export function LetterView({ letterId }: { letterId: string }) {
  const { colors } = useAppTheme();
  const letter = getLetter(letterId);
  if (!letter) return null;
  const forms = getLetterForms(letter);
  return (
    <View style={styles.gap}>
      <AppText variant="caption" muted>
        NEUER BUCHSTABE
      </AppText>
      <Card style={styles.center}>
        <ArabicText size={110} align="center" color={colors.primary}>
          {letter.char}
        </ArabicText>
        <AppText variant="title" style={styles.textCenter}>
          {letter.nameTransliterated}
        </AppText>
        <AppText muted style={styles.textCenter}>
          Laut: „{letter.transliteration}“
        </AppText>
        <SoundButton audio={clipId.name(letter.id)} fallbackText={letter.nameArabic} size="lg" label="Namen anhören" />
      </Card>
      <AppText>
        <AppText bold>So erkennst du ihn: </AppText>
        {LETTER_TIPS[letter.id]}
      </AppText>
      <AppText variant="small" muted>
        {letter.pronunciation}
      </AppText>
      <View style={styles.forms}>
        {FORM_LABELS.map(({ key, label }) => (
          <View key={key} style={[styles.form, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <ArabicText size={32} align="center">
              {forms[key]}
            </ArabicText>
            <AppText variant="caption" muted>
              {label}
            </AppText>
          </View>
        ))}
      </View>
      <Card
        onPress={() => sound.play(clipId.example(letter.id), { fallbackText: letter.exampleWord.arabic })}
        accessibilityLabel="Beispielwort anhören"
        style={styles.example}>
        <View style={styles.flex}>
          <AppText variant="caption" muted>
            Beispiel
          </AppText>
          <AppText>
            {letter.exampleWord.transliteration} – {letter.exampleWord.meaning}
          </AppText>
        </View>
        <ArabicText size={30}>{letter.exampleWord.arabic}</ArabicText>
      </Card>
    </View>
  );
}

export function WordView({ word, note }: { word: CourseWord; note?: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.gap}>
      <AppText variant="caption" muted>
        NEU – ANHÖREN & NACHSPRECHEN
      </AppText>
      <Card style={styles.center}>
        <ArabicText size={72} align="center" color={colors.primary}>
          {word.arabic}
        </ArabicText>
        <AppText variant="title" style={styles.textCenter}>
          {word.transliteration}
        </AppText>
        <AppText muted style={styles.textCenter}>
          {word.meaning}
        </AppText>
        <SoundButton audio={word.audio} fallbackText={word.arabic} size="lg" label="Anhören" />
      </Card>
      {note && <AppText muted>{note}</AppText>}
    </View>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.lg },
  flex: { flex: 1 },
  body: { lineHeight: 24 },
  center: { alignItems: 'center', gap: spacing.sm },
  textCenter: { textAlign: 'center' },
  forms: { flexDirection: 'row', gap: spacing.sm },
  form: {
    flex: 1,
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: spacing.sm,
  },
  example: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
