import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect, router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, ArabicText, Button, Card, LoadingView, ProgressBar, Screen } from '@/components';
import { getLetter } from '@/data/alphabet';
import { ALL_LESSONS, COURSE } from '@/data/course';
import { useAppTheme, useCourse } from '@/hooks';
import { lessonStates, nextLesson, stars } from '@/lib/progress';
import { radius, spacing } from '@/theme';
import type { CourseLesson } from '@/types';

const openLesson = (id: string) => router.push({ pathname: '/lesson/[id]', params: { id } });

/** Start tab: the guided course from zero to reading Al-Fatiha. */
export default function PathScreen() {
  const { colors } = useAppTheme();
  const { ready, progress, streakDays, doneCount, totalCount } = useCourse();
  if (!ready) return <LoadingView />;
  if (progress.level === null) return <Redirect href="/welcome" />;

  const next = nextLesson(ALL_LESSONS, progress);
  const states = new Map(lessonStates(ALL_LESSONS, progress).map((s) => [s.lesson.id, s.state]));

  return (
    <Screen scroll>
      <Card style={[styles.hero, { backgroundColor: colors.primary, borderColor: colors.primary }]}>
        <View style={styles.heroTop}>
          <View style={styles.flex}>
            <AppText variant="caption" color={colors.onPrimary} style={styles.dim}>
              Dein Lernpfad
            </AppText>
            <AppText variant="title" color={colors.onPrimary}>
              {next ? next.title : 'Alles geschafft!'}
            </AppText>
            <AppText variant="small" color={colors.onPrimary} style={styles.dim}>
              {next ? next.subtitle : 'Du kannst jetzt im Koran-Tab selbst lesen.'}
            </AppText>
          </View>
          <View style={styles.streak} accessibilityLabel={`${streakDays} Tage in Folge gelernt`}>
            <Ionicons name="flame" size={26} color={streakDays > 0 ? '#FFB74D' : colors.onPrimary} />
            <AppText bold color={colors.onPrimary}>
              {streakDays}
            </AppText>
          </View>
        </View>
        <ProgressBar value={doneCount / totalCount} color="#FFFFFF" trackColor="rgba(255,255,255,0.25)" style={styles.heroBar} />
        <AppText variant="caption" color={colors.onPrimary} style={styles.dim}>
          {doneCount} von {totalCount} Lektionen
        </AppText>
        {next ? (
          <Button
            label={doneCount === 0 ? 'Jetzt starten' : 'Weiterlernen'}
            icon="play"
            variant="secondary"
            onPress={() => openLesson(next.id)}
          />
        ) : (
          <Button label="Zum Koran" icon="book" variant="secondary" onPress={() => router.push('/quran')} />
        )}
      </Card>

      {COURSE.map((unit, ui) => (
        <View key={unit.id} style={styles.unit}>
          <View>
            <AppText variant="caption" muted>
              TEIL {ui + 1}
            </AppText>
            <AppText variant="subtitle">{unit.title}</AppText>
            <AppText variant="small" muted>
              {unit.description}
            </AppText>
          </View>
          {unit.lessons.map((lesson) => (
            <LessonRow
              key={lesson.id}
              lesson={lesson}
              state={states.get(lesson.id) ?? 'locked'}
              stars={progress.results[lesson.id] ? stars(progress.results[lesson.id].correct, progress.results[lesson.id].total) : 0}
            />
          ))}
        </View>
      ))}
    </Screen>
  );
}

function LessonRow({ lesson, state, stars: n }: { lesson: CourseLesson; state: 'done' | 'current' | 'locked'; stars: number }) {
  const { colors } = useAppTheme();
  const locked = state === 'locked';
  const current = state === 'current';
  const preview = lesson.spec.kind === 'letters' ? lesson.spec.letters.map((id) => letterChar(id)).join(' ') : null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: locked }}
      accessibilityLabel={`${lesson.title}${locked ? ', gesperrt' : state === 'done' ? ', erledigt' : ''}`}
      onPress={() => (locked ? undefined : openLesson(lesson.id))}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: current ? colors.highlight : colors.surface,
          borderColor: current ? colors.primary : colors.border,
          opacity: locked ? 0.55 : pressed ? 0.8 : 1,
        },
      ]}>
      <View
        style={[
          styles.node,
          { backgroundColor: state === 'done' ? colors.success : current ? colors.primary : colors.surfaceAlt },
        ]}>
        <Ionicons
          name={state === 'done' ? 'checkmark' : current ? 'play' : 'lock-closed'}
          size={20}
          color={locked ? colors.textMuted : colors.onPrimary}
        />
      </View>
      <View style={styles.flex}>
        <AppText bold>{lesson.title}</AppText>
        <AppText variant="caption" muted numberOfLines={2}>
          {lesson.subtitle}
        </AppText>
        {n > 0 && (
          <View style={styles.stars}>
            {[1, 2, 3].map((i) => (
              <Ionicons key={i} name={i <= n ? 'star' : 'star-outline'} size={12} color={colors.accent} />
            ))}
          </View>
        )}
      </View>
      {preview && (
        <ArabicText size={22} color={locked ? colors.textMuted : colors.primary}>
          {preview}
        </ArabicText>
      )}
    </Pressable>
  );
}

const letterChar = (id: string) => getLetter(id)?.char ?? '';

const styles = StyleSheet.create({
  flex: { flex: 1 },
  dim: { opacity: 0.85 },
  hero: { gap: spacing.sm },
  heroTop: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  heroBar: { marginTop: spacing.sm },
  streak: { alignItems: 'center' },
  unit: { gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  node: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  stars: { flexDirection: 'row', gap: 2, marginTop: 2 },
});
