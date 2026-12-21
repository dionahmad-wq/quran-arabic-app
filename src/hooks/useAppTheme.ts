import { useColorScheme } from 'react-native';

import { palettes, type ColorTokens, type ThemeName } from '@/theme';

import { useSettings } from './useSettings';

export interface AppTheme {
  name: ThemeName;
  colors: ColorTokens;
  isDark: boolean;
}

/** Resolves the user's theme preference (incl. "system") to concrete tokens. */
export function useAppTheme(): AppTheme {
  const system = useColorScheme();
  const { settings } = useSettings();
  const name: ThemeName =
    settings.theme === 'system' ? (system === 'dark' ? 'dark' : 'light') : settings.theme;
  return { name, colors: palettes[name], isDark: name === 'dark' };
}
