import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, ArabicText, Button, LoadingView, MessageView, Screen } from '@/components';
import { DECKS } from '@/data/vocabulary';
import { useAppTheme, useFlashcardSession, useSettings } from '@/hooks';
import { radius, spacing } from '@/theme';
import type { ReviewRating } from '@/types';

const RATINGS: { rating: ReviewRating; label: string; hint: string; tone: 'danger' | 'accent' | 'primary' | 'success' }[] = [
  { rating: 'again', label: 'Nochmal', hint: '< 1 Min.', tone: 'danger' },
  { rating: 'hard', label: 'Schwer', hint: 'kürzer', tone: 'accent' },
  { rating: 'good', label: 'Gut', hint: 'normal', tone: 'primary' },
  { rating: 'easy', label: 'Leicht', hint: 'länger', tone: 'success' },
];

export default function FlashcardScreen() {
  const { deck: deckId } = useLocalSearchParams<{ deck: string }>();
  const deck = DECKS.find((d) => d.id === deckId);
  const { colors } = useAppTheme();
  const { settings } = useSettings();
  const session = useFlashcardSession(deckId);
  const [revealed, setRevealed] = useState(false);

  const rate = (rating: ReviewRating) => {
    setRevealed(false);
    session.rate(rating);
  };
  const restart = () => {
    setRevealed(false);
    session.restartWithAll();
  };

  if (!deck) return <MessageView icon="alert-circle-outline" title="Deck nicht gefunden" />;
  if (!session.ready) return <LoadingView />;

  if (!session.current) {
    return (
      <Screen>
        <Stack.Screen options={{ title: deck.title }} />
        <MessageView
          icon="checkmark-circle-outline"
          title={session.reviewed ? 'Geschafft!' : 'Nichts fällig'}
          message={
            session.reviewed
              ? `Du hast ${session.reviewed} Karten wiederholt. Die nächsten werden nach dem Lernplan fällig.`
              : 'Alle Karten dieses Decks sind für heute erledigt.'
          }
          actionLabel="Alle Karten trotzdem üben"
          onAction={restart}
        />
        <Button label="Zurück zur Übersicht" variant="ghost" onPress={() => router.back()} />
      </Screen>
    );
  }

  const card = session.current;
  const meaning = settings.translation === 'en' ? card.meaningEn : card.meaningDe;

  return (
    <Screen>
      <Stack.Screen options={{ title: deck.title }} />
      <AppText variant="caption" muted style={styles.center}>
        Noch {session.remaining} Karten · {session.reviewed} wiederholt
      </AppText>

      <Pressable
        onPress={() => setRevealed(true)}
        accessibilityRole="button"
        accessibilityHint="Antwort anzeigen"
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <ArabicText size={52} align="center">
          {card.arabic}
        </ArabicText>
        {revealed ? (
          <View style={styles.answer}>
            <AppText variant="subtitle" color={colors.primary} style={styles.center}>
              {card.transliteration}
            </AppText>
            <AppText variant="title" style={styles.center}>
              {meaning}
            </AppText>
          </View>
        ) : (
          <AppText muted style={styles.center}>
            Tippen, um die Bedeutung zu sehen
          </AppText>
        )}
      </Pressable>

      {revealed ? (
        <View style={styles.ratings}>
          {RATINGS.map((r) => (
            <Pressable
              key={r.rating}
              onPress={() => rate(r.rating)}
              accessibilityRole="button"
              accessibilityLabel={r.label}
              style={({ pressed }) => [
                styles.rating,
                { backgroundColor: colors[r.tone], opacity: pressed ? 0.8 : 1 },
              ]}>
              <AppText bold color={colors.onPrimary}>
                {r.label}
              </AppText>
              <AppText variant="caption" color={colors.onPrimary}>
                {r.hint}
              </AppText>
            </Pressable>
          ))}
        </View>
      ) : (
        <Button label="Antwort zeigen" onPress={() => setRevealed(true)} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  card: {
    flex: 1,
    marginVertical: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.lg,
  },
  answer: { gap: spacing.sm },
  ratings: { flexDirection: 'row', gap: spacing.sm },
  rating: { flex: 1, alignItems: 'center', paddingVertical: spacing.md, borderRadius: radius.md },
});
