import { AppText } from './AppText';

export function SectionTitle({ children }: { children: string }) {
  return (
    <AppText variant="caption" muted bold style={{ textTransform: 'uppercase', letterSpacing: 0.8 }}>
      {children}
    </AppText>
  );
}
