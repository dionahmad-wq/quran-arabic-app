import type { ReactNode } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { useAppTheme } from '@/hooks';
import { spacing } from '@/theme';

import { AppText } from './AppText';

interface SettingRowProps {
  title: string;
  description?: string;
  children?: ReactNode;
}

export function SettingRow({ title, description, children }: SettingRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <AppText bold>{title}</AppText>
        {description && (
          <AppText variant="caption" muted>
            {description}
          </AppText>
        )}
      </View>
      {children}
    </View>
  );
}

export function SettingSwitch({
  value,
  onValueChange,
  label,
}: {
  value: boolean;
  onValueChange: (v: boolean) => void;
  label: string;
}) {
  const { colors } = useAppTheme();
  return (
    <Switch
      value={value}
      onValueChange={onValueChange}
      accessibilityLabel={label}
      trackColor={{ true: colors.primary, false: colors.border }}
    />
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  text: { flex: 1, gap: 2 },
});
