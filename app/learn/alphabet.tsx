import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, useWindowDimensions } from 'react-native';

import { AppText, ArabicText } from '@/components';
import { ALPHABET } from '@/data/alphabet';
import { useAppTheme } from '@/hooks';
import { radius, spacing } from '@/theme';

export default function AlphabetScreen() {
  const { colors } = useAppTheme();
  const { width } = useWindowDimensions();
  const columns = width > 600 ? 6 : 4;

  return (
    <FlatList
      data={ALPHABET}
      key={columns}
      numColumns={columns}
      keyExtractor={(l) => l.id}
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.list}
      columnWrapperStyle={styles.gap}
      ListHeaderComponent={
        <AppText muted style={styles.intro}>
          Arabisch wird von rechts nach links geschrieben. Tippe auf einen Buchstaben, um seine vier Formen und die
          Aussprache zu sehen.
        </AppText>
      }
      renderItem={({ item }) => (
        <Pressable
          onPress={() => router.push({ pathname: '/learn/letter/[id]', params: { id: item.id } })}
          accessibilityRole="button"
          accessibilityLabel={`${item.nameTransliterated}, ${item.transliteration}`}
          style={({ pressed }) => [
            styles.cell,
            { backgroundColor: pressed ? colors.highlight : colors.surface, borderColor: colors.border },
          ]}>
          <ArabicText size={36} align="center">
            {item.char}
          </ArabicText>
          <AppText variant="caption" bold>
            {item.nameTransliterated}
          </AppText>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, gap: spacing.sm },
  gap: { gap: spacing.sm },
  intro: { marginBottom: spacing.sm },
  cell: {
    flex: 1,
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: spacing.sm,
  },
});
