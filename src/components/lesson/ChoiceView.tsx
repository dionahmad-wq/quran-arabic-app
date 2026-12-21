import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { useAppTheme } from '@/hooks';
import { radius, spacing } from '@/theme';
import type { LessonStep } from '@/types';

import { AppText } from '../AppText';
import { ArabicText } from '../ArabicText';
import { SoundButton } from '../SoundButton';

type ChoiceStep = Extract<LessonStep, { type: 'choice' }>;

interface ChoiceViewProps {
  step: ChoiceStep;
  /** Index the learner picked, or null while unanswered. */
  picked: number | null;
  onPick: (index: number) => void;
}

export function ChoiceView({ step, picked, onPick }: ChoiceViewProps) {
  const { colors } = useAppTheme();
  const answered = picked !== null;
  // In "read" mode the sound would give the answer away – offer it afterwards.
  const showSound = step.audio && (step.mode === 'listen' || answered);
  return (
    <View style={styles.gap}>
      <AppText variant="subtitle">{step.prompt}</AppText>
      {step.mode === 'listen' && step.audio && (
        <View style={styles.center}>
          <SoundButton audio={step.audio} size="lg" label="Noch einmal anhören" />
          <AppText variant="caption" muted>
            Tippe, um es noch einmal zu hören
          </AppText>
        </View>
      )}
      {step.arabic && (
        <View style={[styles.prompt, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <ArabicText size={64} align="center" color={colors.primary}>
            {step.arabic}
          </ArabicText>
          {step.mode !== 'listen' && showSound && step.audio && <SoundButton audio={step.audio} size="sm" />}
        </View>
      )}
      <View style={step.optionsAreArabic ? styles.grid : styles.list}>
        {step.options.map((opt, i) => {
          const isCorrect = i === step.correctIndex;
          const isPicked = i === picked;
          const border = answered && isCorrect ? colors.success : answered && isPicked ? colors.danger : colors.border;
          const bg = answered && isCorrect ? `${colors.success}22` : answered && isPicked ? `${colors.danger}22` : colors.surface;
          return (
            <Pressable
              key={`${opt}-${i}`}
              accessibilityRole="button"
              accessibilityState={{ disabled: answered, selected: isPicked }}
              disabled={answered}
              onPress={() => onPick(i)}
              style={({ pressed }) => [
                step.optionsAreArabic ? styles.tile : styles.option,
                { borderColor: border, backgroundColor: bg, opacity: pressed ? 0.75 : 1 },
              ]}>
              {step.optionsAreArabic ? (
                <ArabicText size={44} align="center">
                  {opt}
                </ArabicText>
              ) : (
                <AppText bold style={styles.flex}>
                  {opt}
                </AppText>
              )}
              {answered && (isCorrect || isPicked) && (
                <Ionicons
                  name={isCorrect ? 'checkmark-circle' : 'close-circle'}
                  size={22}
                  color={isCorrect ? colors.success : colors.danger}
                  style={step.optionsAreArabic ? styles.badge : undefined}
                />
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.lg },
  flex: { flex: 1 },
  center: { alignItems: 'center', gap: spacing.xs },
  prompt: {
    alignItems: 'center',
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  list: { gap: spacing.sm },
  tile: {
    flexBasis: '46%',
    flexGrow: 1,
    minHeight: 96,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.lg,
    borderWidth: 2,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 56,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 2,
  },
  badge: { position: 'absolute', top: 8, right: 8 },
});
