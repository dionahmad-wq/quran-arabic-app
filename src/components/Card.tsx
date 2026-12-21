import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useAppTheme } from '@/hooks';
import { radius, spacing } from '@/theme';

interface CardProps {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  highlighted?: boolean;
  accessibilityLabel?: string;
}

export function Card({ children, onPress, style, highlighted, accessibilityLabel }: CardProps) {
  const { colors } = useAppTheme();
  const base = [
    styles.card,
    {
      backgroundColor: highlighted ? colors.highlight : colors.surface,
      borderColor: highlighted ? colors.primary : colors.border,
    },
    style,
  ];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [base, pressed && styles.pressed]}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.lg,
  },
  pressed: { opacity: 0.75 },
});
