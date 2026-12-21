import { Alert, Platform } from 'react-native';

/**
 * Cross-platform confirmation dialog. `Alert.alert` with buttons is a no-op
 * in react-native-web, so the browser's native confirm() is used on web.
 */
export function confirmAction(title: string, message: string, confirmLabel: string, onConfirm: () => void): void {
  if (Platform.OS === 'web') {
    if (globalThis.confirm?.(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Abbrechen', style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
}
