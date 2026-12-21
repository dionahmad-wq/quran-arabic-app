import { useMemo } from 'react';
import { StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';

import { useAppTheme, useSettings } from '@/hooks';
import { stripTashkeel } from '@/lib/arabic';
import { ARABIC_LINE_HEIGHT_FACTOR, fontFamily } from '@/theme';

interface ArabicTextProps {
  children: string;
  /** Font size in px. Defaults to the reader size from the settings. */
  size?: number;
  /** Apply the global "show harakat" setting (Quran reader). Default: false = always vocalised. */
  respectTashkeelSetting?: boolean;
  align?: 'right' | 'center';
  bold?: boolean;
  color?: string;
  style?: StyleProp<TextStyle>;
  selectable?: boolean;
}

/**
 * The only component that renders Arabic script. It always sets
 * `writingDirection: 'rtl'`, uses the fonts loaded via expo-font and a
 * generous line height so harakat are never clipped. Filtering harakat
 * happens at render time – the original text is never mutated.
 */
export function ArabicText({
  children,
  size,
  respectTashkeelSetting = false,
  align = 'right',
  bold = false,
  color,
  style,
  selectable,
}: ArabicTextProps) {
  const { settings } = useSettings();
  const { colors } = useAppTheme();
  const fontSize = size ?? settings.arabicFontSize;
  const hide = respectTashkeelSetting && !settings.showTashkeel;
  const text = useMemo(() => (hide ? stripTashkeel(children) : children), [children, hide]);

  const family =
    settings.arabicFont === 'scheherazade'
      ? bold
        ? fontFamily.scheherazadeBold
        : fontFamily.scheherazade
      : bold
        ? fontFamily.amiriBold
        : fontFamily.amiri;

  return (
    <Text
      selectable={selectable}
      style={[
        styles.base,
        {
          fontFamily: family,
          fontSize,
          lineHeight: Math.round(fontSize * ARABIC_LINE_HEIGHT_FACTOR),
          textAlign: align,
          color: color ?? colors.arabic,
        },
        style,
      ]}>
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    writingDirection: 'rtl',
    // Extra vertical room for marks above/below the line (Android clips otherwise).
    paddingVertical: 2,
    includeFontPadding: true,
  },
});
