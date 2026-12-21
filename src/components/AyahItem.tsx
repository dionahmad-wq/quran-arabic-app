import { memo } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useAppTheme } from '@/hooks';
import { toArabicIndicDigits } from '@/lib/arabic';
import { radius, spacing } from '@/theme';
import type { Ayah, TranslationLanguage } from '@/types';

import { AppText } from './AppText';
import { ArabicText } from './ArabicText';
import { IconButton } from './Button';

interface AyahItemProps {
  ayah: Ayah;
  index: number;
  translation: TranslationLanguage;
  showTransliteration: boolean;
  bookmarked: boolean;
  active: boolean;
  playing: boolean;
  loading: boolean;
  onToggleBookmark: (ayah: Ayah) => void;
  onPlay: (index: number) => void;
}

export const AyahItem = memo(function AyahItem({
  ayah,
  index,
  translation,
  showTransliteration,
  bookmarked,
  active,
  playing,
  loading,
  onToggleBookmark,
  onPlay,
}: AyahItemProps) {
  const { colors } = useAppTheme();
  const translated = translation === 'de' ? ayah.translationDe : translation === 'en' ? ayah.translationEn : undefined;

  return (
    <View
      style={[
        styles.container,
        { borderColor: colors.border, backgroundColor: active ? colors.highlight : 'transparent' },
      ]}>
      <View style={styles.toolbar}>
        <View style={[styles.badge, { backgroundColor: colors.surfaceAlt }]}>
          <AppText variant="caption" bold color={colors.ayahMarker}>
            {ayah.numberInSurah}
          </AppText>
        </View>
        <View style={styles.actions}>
          {active && loading ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <IconButton
              icon={active && playing ? 'pause-circle' : 'play-circle-outline'}
              color={colors.primary}
              onPress={() => onPlay(index)}
              accessibilityLabel={`Vers ${ayah.numberInSurah} abspielen`}
            />
          )}
          <IconButton
            icon={bookmarked ? 'bookmark' : 'bookmark-outline'}
            color={bookmarked ? colors.accent : undefined}
            onPress={() => onToggleBookmark(ayah)}
            accessibilityLabel={bookmarked ? 'Lesezeichen entfernen' : 'Lesezeichen setzen'}
          />
        </View>
      </View>

      <ArabicText respectTashkeelSetting selectable>
        {`${ayah.arabic} \u06DD${toArabicIndicDigits(ayah.numberInSurah)}`}
      </ArabicText>

      {showTransliteration && ayah.transliteration ? (
        <AppText variant="small" color={colors.primary} style={styles.translit}>
          {ayah.transliteration}
        </AppText>
      ) : null}

      {translated ? (
        <AppText variant="body" style={styles.translation}>
          {translated}
        </AppText>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
  },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: { borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: 2, minWidth: 28, alignItems: 'center' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  translit: { fontStyle: 'italic' },
  translation: { lineHeight: 24 },
});
