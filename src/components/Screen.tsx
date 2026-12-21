import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';

import { useAppTheme } from '@/hooks';
import { spacing } from '@/theme';

interface ScreenProps {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  contentStyle?: ViewStyle;
}

/** Screen container with themed background. Headers handle the safe area. */
export function Screen({ children, scroll = false, padded = true, contentStyle }: ScreenProps) {
  const { colors } = useAppTheme();
  const inner = [padded && styles.padded, contentStyle];
  if (scroll) {
    return (
      <ScrollView
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={[inner, styles.scrollContent]}
        keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    );
  }
  return <View style={[styles.fill, { backgroundColor: colors.background }, inner]}>{children}</View>;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  padded: { padding: spacing.lg },
  scrollContent: { gap: spacing.lg, paddingBottom: spacing.xxl },
});
