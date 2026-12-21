import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppTheme, useSound } from '@/hooks';
import { sound } from '@/services/sound';
import { radius, spacing } from '@/theme';

import { AppText } from './AppText';

/** App-wide, dismissible hint when audio or speech fails (e.g. no Arabic voice). */
export function SoundErrorBanner() {
  const { error } = useSound();
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  if (!error) return null;
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { top: insets.top + spacing.sm }]}>
      <View style={[styles.banner, { backgroundColor: colors.surface, borderColor: colors.danger }]} accessibilityRole="alert">
        <Ionicons name="volume-mute-outline" size={22} color={colors.danger} />
        <AppText variant="small" style={styles.text}>
          {error}
        </AppText>
        <Pressable onPress={sound.clearError} accessibilityLabel="Hinweis schließen" hitSlop={10}>
          <Ionicons name="close" size={22} color={colors.textMuted} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: spacing.md, right: spacing.md, zIndex: 100 },
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    maxWidth: 640,
    alignSelf: 'center',
    width: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  text: { flex: 1 },
});
