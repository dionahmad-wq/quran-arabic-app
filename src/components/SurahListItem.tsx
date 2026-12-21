import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useAppTheme } from '@/hooks';
import { radius, spacing } from '@/theme';
import type { SurahMeta } from '@/types';

import { AppText } from './AppText';
import { ArabicText } from './ArabicText';

interface SurahListItemProps {
  surah: SurahMeta;
  onPress: (surah: SurahMeta) => void;
  offlineAvailable?: boolean;
}

export const SurahListItem = memo(function SurahListItem({ surah, onPress, offlineAvailable }: SurahListItemProps) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={() => onPress(surah)}
      accessibilityRole="button"
      accessibilityLabel={`Sure ${surah.number}, ${surah.nameTransliterated}, ${surah.ayahCount} Verse`}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: pressed ? colors.surfaceAlt : colors.surface, borderColor: colors.border },
      ]}>
      <View style={[styles.number, { borderColor: colors.primary }]}>
        <AppText variant="small" bold color={colors.primary}>
          {surah.number}
        </AppText>
      </View>
      <View style={styles.info}>
        <AppText bold>{surah.nameTransliterated}</AppText>
        <AppText variant="caption" muted>
          {surah.nameGerman} · {surah.ayahCount} Verse · {surah.revelationType === 'Meccan' ? 'mekkanisch' : 'medinensisch'}
          {offlineAvailable ? ' · offline' : ''}
        </AppText>
      </View>
      <ArabicText size={22} bold>
        {surah.nameArabic}
      </ArabicText>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  number: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1, gap: 2 },
});
