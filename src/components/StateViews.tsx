import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useAppTheme } from '@/hooks';
import { spacing } from '@/theme';

import { AppText } from './AppText';
import { Button } from './Button';

export function LoadingView({ label = 'Wird geladen …' }: { label?: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.primary} />
      <AppText muted>{label}</AppText>
    </View>
  );
}

interface MessageViewProps {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function MessageView({ icon, title, message, actionLabel, onAction }: MessageViewProps) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.center}>
      <Ionicons name={icon} size={40} color={colors.textMuted} />
      <AppText variant="subtitle" style={styles.text}>
        {title}
      </AppText>
      {message && (
        <AppText muted style={styles.text}>
          {message}
        </AppText>
      )}
      {actionLabel && onAction && <Button label={actionLabel} onPress={onAction} />}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl },
  text: { textAlign: 'center' },
});
