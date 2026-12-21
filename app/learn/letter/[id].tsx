import { Stack, router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, ArabicText, Button, Card, MessageView, Screen, SectionTitle, SoundButton } from '@/components';
import { clipId } from '@/data/course';
import { sound } from '@/services/sound';
import { ALPHABET, getLetter, getLetterForms } from '@/data/alphabet';
import { useAppTheme } from '@/hooks';
import { radius, spacing } from '@/theme';
import type { LetterForms } from '@/types';

const FORM_LABELS: { key: keyof LetterForms; label: string }[] = [
  { key: 'isolated', label: 'Isoliert' },
  { key: 'initial', label: 'Anfang' },
  { key: 'medial', label: 'Mitte' },
  { key: 'final', label: 'Ende' },
];

export default function LetterScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const letter = getLetter(id);
  if (!letter) return <MessageView icon="alert-circle-outline" title="Buchstabe nicht gefunden" />;

  const forms = getLetterForms(letter);
  const index = ALPHABET.indexOf(letter);
  const prev = ALPHABET[index - 1];
  const next = ALPHABET[index + 1];
  const go = (target: string) => router.replace({ pathname: '/learn/letter/[id]', params: { id: target } });

  return (
    <Screen scroll>
      <Stack.Screen options={{ title: `${letter.nameTransliterated} (${index + 1}/28)` }} />
      <Card style={styles.hero}>
        <ArabicText size={96} align="center" color={colors.primary}>
          {letter.char}
        </ArabicText>
        <ArabicText size={28} align="center">
          {letter.nameArabic}
        </ArabicText>
        <AppText variant="subtitle" style={styles.center}>
          {letter.nameTransliterated} · Laut: {letter.transliteration}
        </AppText>
        <SoundButton audio={clipId.name(letter.id)} fallbackText={letter.nameArabic} size="lg" label="Anhören" />
      </Card>

      <SectionTitle>Formen (von rechts nach links gelesen)</SectionTitle>
      <View style={styles.forms}>
        {FORM_LABELS.map(({ key, label }) => (
          <View key={key} style={[styles.form, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <ArabicText size={44} align="center">
              {forms[key]}
            </ArabicText>
            <AppText variant="caption" muted>
              {label}
            </AppText>
          </View>
        ))}
      </View>
      {!letter.connectsForward && (
        <AppText variant="small" muted>
          {letter.nameTransliterated} verbindet sich nicht mit dem folgenden Buchstaben – deshalb sind Anfangs- und
          Mittelform gleich der isolierten bzw. Endform.
        </AppText>
      )}

      <SectionTitle>Aussprache</SectionTitle>
      <Card>
        <AppText>{letter.pronunciation}</AppText>
      </Card>

      <SectionTitle>Beispielwort</SectionTitle>
      <Card onPress={() => sound.play(clipId.example(letter.id), { fallbackText: letter.exampleWord.arabic })} accessibilityLabel="Beispielwort anhören">
        <ArabicText size={36} align="center">
          {letter.exampleWord.arabic}
        </ArabicText>
        <AppText style={styles.center}>
          {letter.exampleWord.transliteration} – {letter.exampleWord.meaning}
        </AppText>
      </Card>

      <View style={styles.nav}>
        <Button label="Zurück" icon="chevron-back" variant="ghost" disabled={!prev} onPress={() => prev && go(prev.id)} />
        <Button label="Weiter" icon="chevron-forward" variant="ghost" disabled={!next} onPress={() => next && go(next.id)} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: spacing.sm },
  center: { textAlign: 'center' },
  forms: { flexDirection: 'row', gap: spacing.sm },
  form: {
    flex: 1,
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: spacing.sm,
  },
  nav: { flexDirection: 'row', justifyContent: 'space-between' },
});
