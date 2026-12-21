import { FlatList, StyleSheet, View } from 'react-native';

import { AppText, ArabicText, Card, IconButton, MessageView, SectionTitle } from '@/components';
import { getSurahMeta } from '@/data/surahs';
import { useAppTheme, useLibrary } from '@/hooks';
import { openSurah } from '@/lib/navigation';
import { spacing } from '@/theme';

const formatDate = (ms: number) =>
  new Date(ms).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });

export default function BookmarksScreen() {
  const { bookmarks, lastRead, removeBookmark } = useLibrary();
  const { colors } = useAppTheme();
  const lastMeta = lastRead ? getSurahMeta(lastRead.surah) : undefined;

  return (
    <FlatList
      data={bookmarks}
      keyExtractor={(b) => `${b.surah}:${b.ayah}`}
      contentContainerStyle={styles.list}
      style={{ backgroundColor: colors.background }}
      ListHeaderComponent={
        <View style={styles.header}>
          <SectionTitle>Zuletzt gelesen</SectionTitle>
          {lastRead && lastMeta ? (
            <Card highlighted onPress={() => openSurah(lastRead.surah, lastRead.ayah)}>
              <View style={styles.row}>
                <View style={styles.flex}>
                  <AppText bold>
                    {lastMeta.nameTransliterated} · Vers {lastRead.ayah}
                  </AppText>
                  <AppText variant="caption" muted>
                    {formatDate(lastRead.updatedAt)}
                  </AppText>
                </View>
                <ArabicText size={22}>{lastMeta.nameArabic}</ArabicText>
              </View>
            </Card>
          ) : (
            <AppText muted>Noch nichts gelesen.</AppText>
          )}
          <SectionTitle>{`Lesezeichen (${bookmarks.length})`}</SectionTitle>
        </View>
      }
      ListEmptyComponent={
        <MessageView
          icon="bookmark-outline"
          title="Keine Lesezeichen"
          message="Tippe im Reader auf das Lesezeichen-Symbol neben einem Vers."
        />
      }
      renderItem={({ item }) => {
        const meta = getSurahMeta(item.surah);
        return (
          <Card onPress={() => openSurah(item.surah, item.ayah)}>
            <View style={styles.row}>
              <View style={styles.flex}>
                <AppText bold>
                  {meta?.nameTransliterated ?? `Sure ${item.surah}`} {item.surah}:{item.ayah}
                </AppText>
                <AppText variant="caption" muted>
                  gespeichert am {formatDate(item.createdAt)}
                </AppText>
              </View>
              <IconButton
                icon="trash-outline"
                color={colors.danger}
                onPress={() => removeBookmark(item)}
                accessibilityLabel="Lesezeichen löschen"
              />
            </View>
          </Card>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, gap: spacing.sm, paddingBottom: spacing.xxl },
  header: { gap: spacing.md, marginBottom: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1, gap: 2 },
});
