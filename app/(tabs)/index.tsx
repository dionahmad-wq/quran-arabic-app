import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import {
  AppText,
  ArabicText,
  Card,
  LoadingView,
  MessageView,
  SearchBar,
  SegmentedControl,
  SurahListItem,
} from '@/components';
import { FALLBACK_SURAH_NUMBERS } from '@/data/fallbackSurahs';
import { getSurahMeta } from '@/data/surahs';
import { useAppTheme, useLibrary, useSettings } from '@/hooks';
import { isArabic } from '@/lib/arabic';
import { openSurah } from '@/lib/navigation';
import { searchAyahs, searchSurahs } from '@/services';
import { spacing } from '@/theme';
import type { SearchResult, SurahMeta } from '@/types';

type Mode = 'surahs' | 'ayahs';

export default function QuranScreen() {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<Mode>('surahs');
  const surahs = useMemo(() => searchSurahs(query), [query]);
  const onSurahPress = useCallback((s: SurahMeta) => openSurah(s.number), []);

  return (
    <View style={styles.fill}>
      <View style={styles.header}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder={mode === 'surahs' ? 'Sure: Nummer, Name, Bedeutung …' : 'Begriff (Deutsch/Englisch/Arabisch) …'}
        />
        <SegmentedControl<Mode>
          value={mode}
          onChange={setMode}
          options={[
            { value: 'surahs', label: 'Suren' },
            { value: 'ayahs', label: 'Verssuche' },
          ]}
        />
      </View>
      {mode === 'surahs' ? (
        <FlatList
          data={surahs}
          keyExtractor={(s) => String(s.number)}
          contentContainerStyle={styles.list}
          ListHeaderComponent={query ? undefined : <ContinueReading />}
          ListEmptyComponent={<MessageView icon="search" title="Keine Sure gefunden" />}
          renderItem={({ item }) => (
            <SurahListItem
              surah={item}
              onPress={onSurahPress}
              offlineAvailable={FALLBACK_SURAH_NUMBERS.includes(item.number)}
            />
          )}
          keyboardShouldPersistTaps="handled"
        />
      ) : (
        <AyahSearch query={query} />
      )}
    </View>
  );
}

function ContinueReading() {
  const { lastRead } = useLibrary();
  const { colors } = useAppTheme();
  if (!lastRead) return null;
  const meta = getSurahMeta(lastRead.surah);
  if (!meta) return null;
  return (
    <Card highlighted onPress={() => openSurah(lastRead.surah, lastRead.ayah)} style={styles.continue}>
      <AppText variant="caption" bold color={colors.primary}>
        WEITERLESEN
      </AppText>
      <View style={styles.continueRow}>
        <AppText variant="subtitle">
          {meta.nameTransliterated} · Vers {lastRead.ayah}
        </AppText>
        <ArabicText size={22}>{meta.nameArabic}</ArabicText>
      </View>
    </Card>
  );
}

function AyahSearch({ query }: { query: string }) {
  const { settings } = useSettings();
  const [results, setResults] = useState<SearchResult[]>([]);
  const [source, setSource] = useState<'api' | 'local'>('api');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      return;
    }
    let active = true;
    // Debounce typing.
    const timer = setTimeout(() => {
      setLoading(true);
      setError(null);
      searchAyahs(q, { offline: settings.offlineMode, language: settings.translation })
        .then((r) => {
          if (!active) return;
          setResults(r.results);
          setSource(r.source);
        })
        .catch((e: unknown) => active && setError(e instanceof Error ? e.message : 'Suche fehlgeschlagen'))
        .finally(() => active && setLoading(false));
    }, 400);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, settings.offlineMode, settings.translation]);

  if (query.trim().length < 2) {
    return (
      <MessageView
        icon="search"
        title="Verse durchsuchen"
        message="Suche nach Begriffen in der Übersetzung (z. B. „Geduld“) oder nach arabischen Wörtern – auch ohne Harakat."
      />
    );
  }
  if (loading) return <LoadingView label="Suche …" />;
  if (error) return <MessageView icon="alert-circle-outline" title="Fehler bei der Suche" message={error} />;

  return (
    <FlatList
      data={results}
      keyExtractor={(r) => `${r.surah}:${r.ayah}`}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <AppText variant="caption" muted>
          {results.length} Treffer{source === 'local' ? ' (lokale Daten)' : ''}
        </AppText>
      }
      ListEmptyComponent={
        <MessageView
          icon="search"
          title="Keine Treffer"
          message={source === 'local' ? 'Offline werden nur lokal gespeicherte Suren durchsucht.' : undefined}
        />
      }
      renderItem={({ item }) => (
        <Card onPress={() => openSurah(item.surah, item.ayah)} style={styles.result}>
          <AppText variant="small" bold>
            {item.surahName} {item.surah}:{item.ayah}
          </AppText>
          {isArabic(item.text) ? (
            <ArabicText size={22}>{item.text}</ArabicText>
          ) : (
            <AppText variant="small" numberOfLines={3}>
              {item.text}
            </AppText>
          )}
        </Card>
      )}
    />
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.sm },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.sm },
  continue: { marginBottom: spacing.sm, gap: spacing.xs },
  continueRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  result: { gap: spacing.xs },
});
