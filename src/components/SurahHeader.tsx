import { StyleSheet, View } from 'react-native';

import { useAppTheme } from '@/hooks';
import { radius, spacing } from '@/theme';
import type { Surah } from '@/types';

import { AppText } from './AppText';
import { ArabicText } from './ArabicText';

const BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';

export function SurahHeader({ surah }: { surah: Surah }) {
  const { colors } = useAppTheme();
  const { meta } = surah;
  // Al-Fatiha has the basmala as ayah 1, At-Tawba has none.
  const showBasmala = meta.number !== 1 && meta.number !== 9;
  return (
    <View style={styles.wrapper}>
      <View style={[styles.box, { borderColor: colors.accent, backgroundColor: colors.surface }]}>
        <ArabicText size={34} align="center" bold color={colors.primary}>
          {`سورة ${meta.nameArabic}`}
        </ArabicText>
        <AppText variant="small" muted style={styles.center}>
          {meta.nameTransliterated} · {meta.nameGerman} · {meta.ayahCount} Verse
        </AppText>
      </View>
      {showBasmala && (
        <ArabicText align="center" respectTashkeelSetting>
          {BASMALA}
        </ArabicText>
      )}
      {surah.source === 'fallback' && (
        <View style={[styles.note, { backgroundColor: colors.surfaceAlt }]}>
          <AppText variant="caption" muted style={styles.center}>
            Offline-Daten: vereinfachte Arbeitsübersetzung, keine offizielle Übersetzung.
          </AppText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { padding: spacing.lg, gap: spacing.md },
  box: { borderWidth: 1.5, borderRadius: radius.lg, padding: spacing.md, gap: spacing.xs },
  center: { textAlign: 'center' },
  note: { borderRadius: radius.sm, padding: spacing.sm },
});
