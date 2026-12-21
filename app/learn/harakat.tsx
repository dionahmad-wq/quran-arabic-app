import { StyleSheet, View } from 'react-native';

import { AppText, ArabicText, Card, Screen } from '@/components';
import { HARAKAT } from '@/data/alphabet';
import { useAppTheme } from '@/hooks';
import { spacing } from '@/theme';

const BASE = 'ب';

export default function HarakatScreen() {
  const { colors } = useAppTheme();
  return (
    <Screen scroll>
      <AppText muted>
        Harakat (Vokalzeichen) stehen über oder unter dem Konsonanten. Im Alltag werden sie oft weggelassen – im Koran
        sind sie immer gesetzt, damit jedes Wort richtig gelesen wird.
      </AppText>
      {HARAKAT.map((h) => (
        <Card key={h.id}>
          <View style={styles.row}>
            <View style={styles.flex}>
              <AppText bold>{h.name}</AppText>
              <AppText variant="small" muted>
                {h.description}
              </AppText>
              <AppText variant="small" color={colors.primary}>
                {BASE} + {h.name} = {h.id === 'shadda' ? 'bb' : `b${h.sound}`}
              </AppText>
            </View>
            <ArabicText size={52} color={colors.primary}>
              {`${BASE}${h.mark}`}
            </ArabicText>
          </View>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  flex: { flex: 1, gap: 4 },
});
