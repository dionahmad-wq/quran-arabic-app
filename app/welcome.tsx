import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, ArabicText, Screen } from '@/components';
import { useAppTheme, useCourse } from '@/hooks';
import { sound } from '@/services/sound';
import { radius, spacing } from '@/theme';
import type { StartLevel } from '@/types';

type IconName = ComponentProps<typeof Ionicons>['name'];

const LEVELS: { level: StartLevel; icon: IconName; title: string; text: string }[] = [
  {
    level: 'beginner',
    icon: 'leaf-outline',
    title: 'Ich kann noch gar nicht lesen',
    text: 'Wir starten ganz am Anfang – mit dem ersten Buchstaben.',
  },
  {
    level: 'letters',
    icon: 'text-outline',
    title: 'Ich kenne die Buchstaben',
    text: 'Weiter mit den Vokalzeichen (a, i, u).',
  },
  {
    level: 'reader',
    icon: 'book-outline',
    title: 'Ich kann schon etwas lesen',
    text: 'Direkt zu ersten Wörtern und Al-Fatiha.',
  },
];

/** First launch: short introduction and placement. */
export default function WelcomeScreen() {
  const { colors } = useAppTheme();
  const { chooseLevel } = useCourse();

  const choose = (level: StartLevel) => {
    // Plays a short syllable inside the tap – this also unlocks audio on iPhones.
    sound.play('syl-ba-a', { fallbackText: 'بَ' });
    chooseLevel(level);
    router.replace('/');
  };

  return (
    <Screen scroll contentStyle={styles.content}>
      <View style={styles.head}>
        <ArabicText size={64} align="center" color={colors.primary}>
          اقْرَأْ
        </ArabicText>
        <AppText variant="hero" style={styles.center}>
          Arabisch lesen lernen
        </AppText>
        <AppText muted style={styles.center}>
          Schritt für Schritt bis zum Koran – auch wenn du heute noch keinen einzigen Buchstaben kennst. Kostenlos, ohne
          Anmeldung, in kurzen Lektionen von 3–5 Minuten.
        </AppText>
      </View>

      <View style={[styles.tip, { backgroundColor: colors.surfaceAlt }]}>
        <Ionicons name="volume-high-outline" size={22} color={colors.primary} />
        <AppText variant="small" style={styles.flex}>
          Schalte den Ton ein: Du hörst jeden Buchstaben und jedes Wort. Beim iPhone den Stumm-Schalter an der Seite
          ausschalten.
        </AppText>
      </View>

      <AppText variant="subtitle">Wie gut kannst du schon lesen?</AppText>
      {LEVELS.map((l) => (
        <Pressable
          key={l.level}
          accessibilityRole="button"
          onPress={() => choose(l.level)}
          style={({ pressed }) => [
            styles.option,
            { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
          ]}>
          <View style={[styles.icon, { backgroundColor: colors.highlight }]}>
            <Ionicons name={l.icon} size={24} color={colors.primary} />
          </View>
          <View style={styles.flex}>
            <AppText bold>{l.title}</AppText>
            <AppText variant="small" muted>
              {l.text}
            </AppText>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </Pressable>
      ))}
      <AppText variant="caption" muted style={styles.center}>
        Du kannst jederzeit jede Lektion wiederholen – und in den Einstellungen neu beginnen.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { maxWidth: 640, width: '100%', alignSelf: 'center' },
  head: { gap: spacing.sm, alignItems: 'center', paddingTop: spacing.xl },
  center: { textAlign: 'center' },
  flex: { flex: 1 },
  tip: { flexDirection: 'row', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, alignItems: 'center' },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  icon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
});
