import { Text, type TextProps } from 'react-native';

import { useAppTheme } from '@/hooks';
import { fontSize } from '@/theme';

type Variant = 'hero' | 'title' | 'subtitle' | 'body' | 'small' | 'caption';

interface AppTextProps extends TextProps {
  variant?: Variant;
  muted?: boolean;
  bold?: boolean;
  color?: string;
}

const SIZES: Record<Variant, number> = {
  hero: fontSize.hero,
  title: fontSize.title,
  subtitle: fontSize.subtitle,
  body: fontSize.body,
  small: fontSize.small,
  caption: fontSize.caption,
};

/** Themed text for the (German/English, LTR) UI. */
export function AppText({ variant = 'body', muted, bold, color, style, ...rest }: AppTextProps) {
  const { colors } = useAppTheme();
  const size = SIZES[variant];
  const heading = variant === 'hero' || variant === 'title' || variant === 'subtitle';
  return (
    <Text
      {...rest}
      style={[
        {
          fontSize: size,
          lineHeight: Math.round(size * 1.4),
          color: color ?? (muted ? colors.textMuted : colors.text),
          fontWeight: bold || heading ? '700' : '400',
          // UI text is German: keep LTR even if a sentence starts with an Arabic letter.
          writingDirection: 'ltr',
        },
        style,
      ]}
    />
  );
}
