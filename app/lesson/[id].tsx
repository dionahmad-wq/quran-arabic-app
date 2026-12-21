import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AppText,
  Button,
  ChoiceView,
  InfoView,
  LetterView,
  MessageView,
  ProgressBar,
  WordView,
} from '@/components';
import { getLetter } from '@/data/alphabet';
import { ALL_LESSONS, clipId, getLesson } from '@/data/course';
import { useAppTheme, useCourse } from '@/hooks';
import { buildLessonSteps } from '@/lib/lesson';
import { nextLesson, stars } from '@/lib/progress';
import { sound } from '@/services/sound';
import { radius, spacing } from '@/theme';
import type { CourseLesson, LessonStep } from '@/types';

const PRAISE = ['Richtig!', 'Super!', 'Genau!', 'Sehr gut!', 'Klasse!'];

/** Starts the sound that belongs to a step (inside a tap, so iPhones allow it). */
function autoPlay(step: LessonStep | undefined) {
  if (!step) return;
  if (step.type === 'letter') {
    const l = getLetter(step.letterId);
    sound.play(clipId.name(step.letterId), { fallbackText: l?.nameArabic });
  } else if (step.type === 'word') {
    sound.play(step.word.audio, { fallbackText: step.word.arabic });
  } else if (step.type === 'choice' && step.mode === 'listen' && step.audio) {
    sound.play(step.audio);
  }
}

export default function LessonRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const lesson = getLesson(id);
  if (!lesson) return <MessageView icon="alert-circle-outline" title="Lektion nicht gefunden" />;
  // key: a new lesson id starts a fresh session.
  return <LessonSession key={lesson.id} lesson={lesson} />;
}

function LessonSession({ lesson }: { lesson: CourseLesson }) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { progress, completeLesson } = useCourse();
  const [queue, setQueue] = useState<LessonStep[]>(() => buildLessonSteps(lesson));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [firstTry, setFirstTry] = useState({ correct: 0, total: 0, seen: new Set<string>() });
  const [finished, setFinished] = useState(false);

  const step = queue[index];
  const exercises = queue.filter((s) => s.type === 'choice').length;

  const close = () => {
    sound.stop();
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const pick = (i: number) => {
    if (step?.type !== 'choice' || picked !== null) return;
    setPicked(i);
    const ok = i === step.correctIndex;
    if (!firstTry.seen.has(step.id)) {
      setFirstTry((f) => ({ correct: f.correct + (ok ? 1 : 0), total: f.total + 1, seen: new Set(f.seen).add(step.id) }));
    }
    // Practise mistakes again at the end of the lesson.
    if (!ok) setQueue((q) => [...q, step]);
    if (step.mode === 'read' && step.audio) sound.play(step.audio, { fallbackText: step.arabic });
  };

  const next = () => {
    setPicked(null);
    if (index + 1 >= queue.length) {
      sound.stop();
      completeLesson({ lessonId: lesson.id, completedAt: Date.now(), correct: firstTry.correct, total: firstTry.total });
      setFinished(true);
      return;
    }
    setIndex(index + 1);
    autoPlay(queue[index + 1]);
  };

  if (finished) return <Finished lesson={lesson} correct={firstTry.correct} total={firstTry.total} doneIds={progress} onClose={close} />;
  if (!step) return null;

  const answered = picked !== null;
  const correct = step.type === 'choice' && picked === step.correctIndex;
  const canContinue = step.type !== 'choice' || answered;

  return (
    <View style={[styles.fill, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.top}>
        <Pressable onPress={close} accessibilityLabel="Lektion schließen" hitSlop={10}>
          <Ionicons name="close" size={28} color={colors.textMuted} />
        </Pressable>
        <ProgressBar value={index / queue.length} style={styles.flex} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {step.type === 'info' && <InfoView slide={step} />}
        {step.type === 'letter' && <LetterView letterId={step.letterId} />}
        {step.type === 'word' && <WordView word={step.word} note={step.note} />}
        {step.type === 'choice' && <ChoiceView step={step} picked={picked} onPick={pick} />}
      </ScrollView>
      <View
        style={[
          styles.footer,
          {
            paddingBottom: insets.bottom + spacing.lg,
            borderTopColor: colors.border,
            backgroundColor: !answered ? colors.surface : correct ? `${colors.success}1F` : `${colors.danger}1F`,
          },
        ]}>
        {answered && step.type === 'choice' && (
          <View style={styles.feedback} accessibilityLiveRegion="polite">
            <AppText variant="subtitle" color={correct ? colors.success : colors.danger}>
              {correct ? PRAISE[index % PRAISE.length] : `Nicht ganz – richtig ist: ${step.options[step.correctIndex]}`}
            </AppText>
            {step.explanation && <AppText variant="small">{step.explanation}</AppText>}
            {!correct && (
              <AppText variant="caption" muted>
                Kein Problem – diese Aufgabe kommt am Ende noch einmal.
              </AppText>
            )}
          </View>
        )}
        <Button
          label={step.type === 'choice' && !answered ? 'Antwort wählen' : 'Weiter'}
          icon={canContinue ? 'arrow-forward' : undefined}
          disabled={!canContinue}
          color={answered && !correct ? colors.danger : undefined}
          onPress={next}
        />
        {exercises > 0 && step.type !== 'choice' && index === 0 && (
          <AppText variant="caption" muted style={styles.textCenter}>
            {exercises} kurze Übungen in dieser Lektion
          </AppText>
        )}
      </View>
    </View>
  );
}

function Finished({
  lesson,
  correct,
  total,
  doneIds,
  onClose,
}: {
  lesson: CourseLesson;
  correct: number;
  total: number;
  doneIds: ReturnType<typeof useCourse>['progress'];
  onClose: () => void;
}) {
  const { colors } = useAppTheme();
  const n = stars(correct, total);
  const upcoming = nextLesson(ALL_LESSONS, doneIds);
  return (
    <View style={[styles.fill, styles.done, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <Ionicons name="trophy" size={72} color={colors.accent} />
      <AppText variant="hero" style={styles.textCenter}>
        Lektion geschafft!
      </AppText>
      <AppText muted style={styles.textCenter}>
        {lesson.title}
      </AppText>
      <View style={styles.stars}>
        {[1, 2, 3].map((i) => (
          <Ionicons key={i} name={i <= n ? 'star' : 'star-outline'} size={40} color={colors.accent} />
        ))}
      </View>
      {total > 0 && (
        <AppText style={styles.textCenter}>
          {correct} von {total} Aufgaben auf Anhieb richtig
        </AppText>
      )}
      <View style={[styles.doneButtons]}>
        {upcoming && upcoming.id !== lesson.id && (
          <Button
            label={`Weiter: ${upcoming.title}`}
            icon="arrow-forward"
            onPress={() => router.replace({ pathname: '/lesson/[id]', params: { id: upcoming.id } })}
          />
        )}
        <Button label="Zum Lernpfad" variant="secondary" onPress={onClose} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  flex: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  content: { padding: spacing.lg, paddingTop: 0, gap: spacing.lg, maxWidth: 640, width: '100%', alignSelf: 'center' },
  footer: { borderTopWidth: StyleSheet.hairlineWidth, padding: spacing.lg, gap: spacing.sm },
  feedback: { gap: spacing.xs, maxWidth: 640, width: '100%', alignSelf: 'center' },
  textCenter: { textAlign: 'center' },
  done: { alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl },
  stars: { flexDirection: 'row', gap: spacing.sm },
  doneButtons: { gap: spacing.sm, width: '100%', maxWidth: 420, marginTop: spacing.lg, borderRadius: radius.md },
});
