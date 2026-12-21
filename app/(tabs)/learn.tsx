import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, type ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, ArabicText, Card, Screen, SectionTitle } from '@/components';
import { DECKS, getDeckCards } from '@/data/vocabulary';
import { deckStats, useAppTheme, useCardProgress } from '@/hooks';
import { spacing } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

export default function LearnScreen() {
  const { colors } = useAppTheme();
  const { progress, reload } = useCardProgress();
  // Refresh due counts when returning from a flashcard session.
  useFocusEffect(useCallback(() => reload(), [reload]));

  return (
    <Screen scroll>
      <SectionTitle>Grundlagen</SectionTitle>
      <HubCard
        icon="text-outline"
        title="Alphabet"
        subtitle="28 Buchstaben mit allen Formen und Aussprache"
        arabic="أ ب ت"
        onPress={() => router.push('/learn/alphabet')}
      />
      <HubCard
        icon="ellipsis-horizontal-circle-outline"
        title="Harakat"
        subtitle="Kurzvokale, Tanwīn, Sukūn und Shadda"
        arabic="بَ بِ بُ"
        onPress={() => router.push('/learn/harakat')}
      />
      <HubCard
        icon="help-circle-outline"
        title="Quiz"
        subtitle="Buchstaben, Harakat und Koranwörter erkennen"
        onPress={() => router.push('/learn/quiz')}
      />

      <SectionTitle>Vokabelkarten</SectionTitle>
      {DECKS.map((deck) => {
        const stats = deckStats(getDeckCards(deck.id), progress);
        return (
          <Card
            key={deck.id}
            onPress={() => router.push({ pathname: '/learn/flashcards/[deck]', params: { deck: deck.id } })}
            style={styles.card}>
            <View style={styles.row}>
              <View style={styles.flex}>
                <AppText bold>{deck.title}</AppText>
                <AppText variant="caption" muted>
                  {deck.description}
                </AppText>
              </View>
              <View style={[styles.badge, { backgroundColor: stats.due ? colors.primary : colors.surfaceAlt }]}>
                <AppText variant="caption" bold color={stats.due ? colors.onPrimary : colors.textMuted}>
                  {stats.due} fällig
                </AppText>
              </View>
            </View>
            <View style={[styles.progressTrack, { backgroundColor: colors.surfaceAlt }]}>
              <View
                style={[
                  styles.progressFill,
                  { backgroundColor: colors.success, width: `${(stats.learned / stats.total) * 100}%` },
                ]}
              />
            </View>
            <AppText variant="caption" muted>
              {stats.learned} von {stats.total} gelernt
            </AppText>
          </Card>
        );
      })}
    </Screen>
  );
}

function HubCard(props: { icon: IconName; title: string; subtitle: string; arabic?: string; onPress: () => void }) {
  const { colors } = useAppTheme();
  return (
    <Card onPress={props.onPress} accessibilityLabel={props.title}>
      <View style={styles.row}>
        <Ionicons name={props.icon} size={28} color={colors.primary} />
        <View style={styles.flex}>
          <AppText bold>{props.title}</AppText>
          <AppText variant="caption" muted>
            {props.subtitle}
          </AppText>
        </View>
        {props.arabic && <ArabicText size={22}>{props.arabic}</ArabicText>}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1, gap: 2 },
  badge: { borderRadius: 999, paddingHorizontal: spacing.sm, paddingVertical: 2 },
  progressTrack: { height: 6, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: 6, borderRadius: 3 },
});
