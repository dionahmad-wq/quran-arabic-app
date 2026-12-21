import Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useAppTheme, useSoundFor } from '@/hooks';
import { sound } from '@/services/sound';
import type { AudioRef } from '@/types';

import { AppText } from './AppText';

interface SoundButtonProps {
  audio: AudioRef;
  /** Spoken with the device voice if no recording exists. */
  fallbackText?: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
}

const SIZES = { sm: 36, md: 48, lg: 76 };

/** Round "listen" button that shows the loading/playing state of its own sound. */
export function SoundButton({ audio, fallbackText, label, size = 'md', style }: SoundButtonProps) {
  const { colors } = useAppTheme();
  const { loading, playing } = useSoundFor(audio);
  const d = SIZES[size];
  const onPress = () => (playing ? sound.stop() : sound.play(audio, { fallbackText }));
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label ?? 'Anhören'}
      hitSlop={6}
      style={({ pressed }) => [styles.row, style, pressed && styles.pressed]}>
      <View style={[styles.circle, { width: d, height: d, borderRadius: d / 2, backgroundColor: colors.primary }]}>
        {loading ? (
          <ActivityIndicator color={colors.onPrimary} />
        ) : (
          <Ionicons name={playing ? 'stop' : 'volume-high'} size={Math.round(d * 0.46)} color={colors.onPrimary} />
        )}
      </View>
      {label ? (
        <AppText bold color={colors.primary}>
          {label}
        </AppText>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'center' },
  circle: { alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
});
