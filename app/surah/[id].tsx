import { Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View, type ListViewToken } from 'react-native';

import {
  AppText,
  AudioBar,
  AyahItem,
  IconButton,
  LoadingView,
  MessageView,
  SurahHeader,
} from '@/components';
import { getSurahMeta } from '@/data/surahs';
import { useAppTheme, useAyahAudio, useLibrary, useSettings, useSurah } from '@/hooks';
import { arabicFontSize, radius, spacing } from '@/theme';
import type { Ayah, TranslationLanguage } from '@/types';

const TRANSLATION_CYCLE: TranslationLanguage[] = ['de', 'en', 'none'];
const TRANSLATION_LABEL: Record<TranslationLanguage, string> = { de: 'DE', en: 'EN', none: 'Aus' };

export default function SurahScreen() {
  const params = useLocalSearchParams<{ id: string; ayah?: string }>();
  const surahNumber = Number(params.id);
  const targetAyah = params.ayah ? Number(params.ayah) : undefined;
  const meta = getSurahMeta(surahNumber);

  const { settings } = useSettings();
  const { surah, loading, error, reload } = useSurah(surahNumber);
  const { isBookmarked, toggleBookmark, updateLastRead } = useLibrary();
  const ayahs = surah?.ayahs ?? [];
  const audio = useAyahAudio(ayahs);
  const listRef = useRef<FlatList<Ayah>>(null);

  // Jump to the requested ayah (from search, bookmarks or "continue reading").
  useEffect(() => {
    if (!surah || !targetAyah) return;
    const index = surah.ayahs.findIndex((a) => a.numberInSurah === targetAyah);
    if (index < 0) return;
    const t = setTimeout(() => listRef.current?.scrollToIndex({ index, animated: true, viewPosition: 0.1 }), 300);
    return () => clearTimeout(t);
  }, [surah, targetAyah]);

  // Follow the recitation in continuous mode.
  useEffect(() => {
    if (audio.continuous && audio.currentIndex !== null) {
      listRef.current?.scrollToIndex({ index: audio.currentIndex, animated: true, viewPosition: 0.2 });
    }
  }, [audio.continuous, audio.currentIndex]);

  // Persist the last read position from the first visible ayah.
  const updateLastRef = useRef(updateLastRead);
  useEffect(() => {
    updateLastRef.current = updateLastRead;
  }, [updateLastRead]);
  // FlatList does not allow changing this callback, so it is created once.
  const [onViewableItemsChanged] = useState(
    () =>
      ({ viewableItems }: { viewableItems: ListViewToken[] }) => {
        const first = viewableItems.find((v) => v.isViewable && v.item != null);
        const ayah = first?.item as Ayah | undefined;
        if (ayah) updateLastRef.current({ surah: surahNumber, ayah: ayah.numberInSurah });
      },
  );

  const onToggleBookmark = useCallback(
    (ayah: Ayah) => toggleBookmark({ surah: surahNumber, ayah: ayah.numberInSurah }),
    [toggleBookmark, surahNumber],
  );

  const onPlay = useCallback(
    (index: number) => {
      if (audio.currentIndex === index && (audio.isPlaying || audio.isLoading)) audio.togglePause();
      else audio.playAyah(index, false);
    },
    [audio],
  );

  const title = meta ? `${meta.number}. ${meta.nameTransliterated}` : 'Sure';

  if (!meta) {
    return <MessageView icon="alert-circle-outline" title="Diese Sure gibt es nicht" />;
  }

  return (
    <View style={styles.fill}>
      <Stack.Screen options={{ title }} />
      <ReaderToolbar />
      {loading && !surah ? (
        <LoadingView label={`${meta.nameTransliterated} wird geladen …`} />
      ) : error || !surah ? (
        <MessageView
          icon="cloud-offline-outline"
          title="Sure konnte nicht geladen werden"
          message={error ?? undefined}
          actionLabel="Erneut versuchen"
          onAction={reload}
        />
      ) : (
        <>
          <FlatList
            ref={listRef}
            data={surah.ayahs}
            keyExtractor={(a) => String(a.numberInSurah)}
            ListHeaderComponent={<SurahHeader surah={surah} />}
            renderItem={({ item, index }) => (
              <AyahItem
                ayah={item}
                index={index}
                translation={settings.translation}
                showTransliteration={settings.showTransliteration}
                bookmarked={isBookmarked({ surah: surahNumber, ayah: item.numberInSurah })}
                active={audio.currentIndex === index}
                playing={audio.isPlaying}
                loading={audio.isLoading}
                onToggleBookmark={onToggleBookmark}
                onPlay={onPlay}
              />
            )}
            onViewableItemsChanged={onViewableItemsChanged}
            viewabilityConfig={{ itemVisiblePercentThreshold: 60, minimumViewTime: 800 }}
            onScrollToIndexFailed={({ index, averageItemLength }) => {
              listRef.current?.scrollToOffset({ offset: index * averageItemLength, animated: false });
              setTimeout(() => listRef.current?.scrollToIndex({ index, animated: true }), 200);
            }}
            initialNumToRender={12}
            windowSize={11}
            contentContainerStyle={styles.listContent}
          />
          <AudioBar
            audio={audio}
            ayahNumber={audio.currentIndex !== null ? (surah.ayahs[audio.currentIndex]?.numberInSurah ?? null) : null}
            onPlaySurah={() => audio.playAyah(0, true)}
          />
        </>
      )}
    </View>
  );
}

/** Quick reader options: harakat, translation, transliteration, font size. */
function ReaderToolbar() {
  const { settings, updateSettings } = useSettings();
  const { colors } = useAppTheme();
  const nextTranslation =
    TRANSLATION_CYCLE[(TRANSLATION_CYCLE.indexOf(settings.translation) + 1) % TRANSLATION_CYCLE.length];
  const changeSize = (delta: number) =>
    updateSettings({
      arabicFontSize: Math.min(arabicFontSize.max, Math.max(arabicFontSize.min, settings.arabicFontSize + delta)),
    });

  return (
    <View style={[styles.toolbar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Chip
        label="Harakat"
        active={settings.showTashkeel}
        onPress={() => updateSettings({ showTashkeel: !settings.showTashkeel })}
      />
      <Chip
        label={`Übers.: ${TRANSLATION_LABEL[settings.translation]}`}
        active={settings.translation !== 'none'}
        onPress={() => updateSettings({ translation: nextTranslation })}
      />
      <Chip
        label="Translit."
        active={settings.showTransliteration}
        onPress={() => updateSettings({ showTransliteration: !settings.showTransliteration })}
      />
      <View style={styles.spacer} />
      <IconButton icon="remove-circle-outline" onPress={() => changeSize(-arabicFontSize.step)} accessibilityLabel="Schrift kleiner" />
      <IconButton icon="add-circle-outline" onPress={() => changeSize(arabicFontSize.step)} accessibilityLabel="Schrift größer" />
    </View>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="switch"
      accessibilityState={{ checked: active }}
      style={[
        styles.chip,
        { backgroundColor: active ? colors.highlight : 'transparent', borderColor: active ? colors.primary : colors.border },
      ]}>
      <AppText variant="caption" bold color={active ? colors.primary : colors.textMuted}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  listContent: { paddingBottom: spacing.xl },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  chip: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: 4 },
  spacer: { flex: 1 },
});
