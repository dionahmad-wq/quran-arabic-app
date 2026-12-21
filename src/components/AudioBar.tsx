import { StyleSheet, View } from 'react-native';

import { useAppTheme, type AyahAudioControls } from '@/hooks';
import { spacing } from '@/theme';

import { AppText } from './AppText';
import { Button, IconButton } from './Button';

interface AudioBarProps {
  audio: AyahAudioControls;
  ayahNumber: number | null;
  onPlaySurah: () => void;
}

/** Sticky bar at the bottom of the reader. */
export function AudioBar({ audio, ayahNumber, onPlaySurah }: AudioBarProps) {
  const { colors } = useAppTheme();
  const active = audio.currentIndex !== null;
  return (
    <View style={[styles.bar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {audio.error ? (
        <AppText variant="small" color={colors.danger} style={styles.flex} numberOfLines={2}>
          {audio.error}
        </AppText>
      ) : active ? (
        <AppText variant="small" style={styles.flex}>
          {audio.isLoading ? 'Lädt' : audio.isPlaying ? 'Spielt' : 'Pausiert'} · Vers {ayahNumber}
          {audio.continuous ? ' · ganze Sure' : ''}
        </AppText>
      ) : (
        <AppText variant="small" muted style={styles.flex}>
          Rezitation pro Vers oder für die ganze Sure
        </AppText>
      )}
      {active ? (
        <View style={styles.row}>
          <IconButton
            icon={audio.isPlaying ? 'pause' : 'play'}
            color={colors.primary}
            onPress={audio.togglePause}
            accessibilityLabel={audio.isPlaying ? 'Pause' : 'Fortsetzen'}
          />
          <IconButton icon="stop" color={colors.primary} onPress={audio.stop} accessibilityLabel="Stopp" />
        </View>
      ) : (
        <Button label="Sure abspielen" icon="play" variant="secondary" onPress={onPlaySurah} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: spacing.sm },
});
