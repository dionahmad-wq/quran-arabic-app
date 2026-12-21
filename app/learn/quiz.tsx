import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, ArabicText, Button, Card, Screen, SectionTitle } from '@/components';
import { useAppTheme } from '@/hooks';
import { generateQuiz } from '@/lib/quiz';
import { loadQuizStats, saveQuizStats, type QuizStats } from '@/storage';
import { radius, spacing } from '@/theme';
import type { QuizKind, QuizQuestion } from '@/types';

const QUIZ_LENGTH = 10;

const KINDS: { kind: QuizKind; title: string; description: string; sample: string }[] = [
  { kind: 'letters', title: 'Buchstaben', description: 'Welcher Buchstabe ist das?', sample: 'ج' },
  { kind: 'harakat', title: 'Harakat', description: 'Wie wird die Silbe gelesen?', sample: 'بُ' },
  { kind: 'words', title: 'Koranwörter', description: 'Was bedeutet das Wort?', sample: 'رَحْمَة' },
];

export default function QuizScreen() {
  const [kind, setKind] = useState<QuizKind | null>(null);
  const [stats, setStats] = useState<QuizStats>({ played: 0, bestScore: {} });

  useEffect(() => {
    void loadQuizStats().then(setStats);
  }, []);

  const finish = (k: QuizKind, score: number) => {
    setStats((prev) => {
      const next = {
        played: prev.played + 1,
        bestScore: { ...prev.bestScore, [k]: Math.max(prev.bestScore[k] ?? 0, score) },
      };
      void saveQuizStats(next);
      return next;
    });
  };

  if (kind) return <QuizRun kind={kind} onFinish={(s) => finish(kind, s)} onExit={() => setKind(null)} />;

  return (
    <Screen scroll>
      <SectionTitle>Quiz wählen</SectionTitle>
      {KINDS.map((k) => (
        <Card key={k.kind} onPress={() => setKind(k.kind)} accessibilityLabel={`Quiz ${k.title}`}>
          <View style={styles.row}>
            <View style={styles.flex}>
              <AppText bold>{k.title}</AppText>
              <AppText variant="caption" muted>
                {k.description} · Bestwert: {stats.bestScore[k.kind] ?? 0}/{QUIZ_LENGTH}
              </AppText>
            </View>
            <ArabicText size={30}>{k.sample}</ArabicText>
          </View>
        </Card>
      ))}
      <AppText variant="caption" muted>
        Gespielt: {stats.played}
      </AppText>
    </Screen>
  );
}

function QuizRun({ kind, onFinish, onExit }: { kind: QuizKind; onFinish: (score: number) => void; onExit: () => void }) {
  const { colors } = useAppTheme();
  const [questions, setQuestions] = useState<QuizQuestion[]>(() => generateQuiz(kind, QUIZ_LENGTH));
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const done = index >= questions.length;

  useEffect(() => {
    if (done) onFinish(score);
    // Only report once when the quiz ends.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const restart = () => {
    setQuestions(generateQuiz(kind, QUIZ_LENGTH));
    setIndex(0);
    setSelected(null);
    setScore(0);
  };

  if (done) {
    return (
      <Screen>
        <View style={styles.result}>
          <AppText variant="hero">
            {score} / {questions.length}
          </AppText>
          <AppText muted>{score >= 8 ? 'Ausgezeichnet!' : score >= 5 ? 'Gut gemacht – weiter üben!' : 'Übung macht den Meister.'}</AppText>
          <Button label="Nochmal spielen" icon="refresh" onPress={restart} />
          <Button label="Anderes Quiz" variant="ghost" onPress={onExit} />
        </View>
      </Screen>
    );
  }

  const q = questions[index];
  const answered = selected !== null;

  const choose = (i: number) => {
    if (answered) return;
    setSelected(i);
    if (i === q.correctIndex) setScore((s) => s + 1);
  };

  return (
    <Screen scroll>
      <View style={[styles.progressTrack, { backgroundColor: colors.surfaceAlt }]}>
        <View
          style={[styles.progressFill, { backgroundColor: colors.primary, width: `${(index / questions.length) * 100}%` }]}
        />
      </View>
      <AppText variant="caption" muted>
        Frage {index + 1} von {questions.length} · Punkte: {score}
      </AppText>
      <AppText variant="subtitle">{q.prompt}</AppText>
      {q.arabic && (
        <Card style={styles.prompt}>
          <ArabicText size={72} align="center">
            {q.arabic}
          </ArabicText>
        </Card>
      )}
      {q.options.map((option, i) => {
        const isCorrect = i === q.correctIndex;
        const isChosen = i === selected;
        const bg = !answered ? colors.surface : isCorrect ? colors.success : isChosen ? colors.danger : colors.surface;
        const fg = answered && (isCorrect || isChosen) ? colors.onPrimary : colors.text;
        return (
          <Pressable
            key={option}
            onPress={() => choose(i)}
            accessibilityRole="button"
            accessibilityState={{ selected: isChosen }}
            style={[styles.option, { backgroundColor: bg, borderColor: colors.border }]}>
            <AppText color={fg} bold={answered && isCorrect}>
              {option}
            </AppText>
          </Pressable>
        );
      })}
      {answered && (
        <>
          {q.explanation && (
            <AppText variant="small" muted>
              {q.explanation}
            </AppText>
          )}
          <Button
            label={index + 1 < questions.length ? 'Weiter' : 'Ergebnis'}
            icon="arrow-forward"
            onPress={() => {
              setSelected(null);
              setIndex((n) => n + 1);
            }}
          />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1, gap: 2 },
  prompt: { alignItems: 'center' },
  option: { borderWidth: 1, borderRadius: radius.md, padding: spacing.lg },
  result: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
  progressTrack: { height: 6, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: 6 },
});
