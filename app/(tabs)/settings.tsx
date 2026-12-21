import { Alert, StyleSheet, View } from 'react-native';

import {
  AppText,
  ArabicText,
  Button,
  Card,
  IconButton,
  Screen,
  SectionTitle,
  SegmentedControl,
  SettingRow,
  SettingSwitch,
} from '@/components';
import { useAppTheme, useSettings } from '@/hooks';
import { RECITERS } from '@/services';
import { clearAll } from '@/storage';
import { arabicFontSize, spacing } from '@/theme';
import type { ArabicFontFamily, ThemePreference, TranslationLanguage } from '@/types';

const SAMPLE = 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ';

export default function SettingsScreen() {
  const { settings, updateSettings, resetSettings } = useSettings();
  const { colors } = useAppTheme();

  const setSize = (size: number) =>
    updateSettings({ arabicFontSize: Math.min(arabicFontSize.max, Math.max(arabicFontSize.min, size)) });

  const confirmReset = () =>
    Alert.alert('Alle Daten löschen?', 'Lesezeichen, Lernfortschritt, Cache und Einstellungen werden entfernt.', [
      { text: 'Abbrechen', style: 'cancel' },
      {
        text: 'Löschen',
        style: 'destructive',
        onPress: () => {
          void clearAll().then(resetSettings);
        },
      },
    ]);

  return (
    <Screen scroll>
      <SectionTitle>Darstellung</SectionTitle>
      <Card style={styles.card}>
        <AppText bold>Farbschema</AppText>
        <SegmentedControl<ThemePreference>
          value={settings.theme}
          onChange={(theme) => updateSettings({ theme })}
          options={[
            { value: 'system', label: 'System' },
            { value: 'light', label: 'Hell' },
            { value: 'dark', label: 'Dunkel' },
            { value: 'sepia', label: 'Sepia' },
          ]}
        />
        <AppText variant="caption" muted>
          „Sepia“ ist ein warmer, augenschonender Lesemodus.
        </AppText>
      </Card>

      <SectionTitle>Arabischer Text</SectionTitle>
      <Card style={styles.card}>
        <View style={[styles.preview, { backgroundColor: colors.surfaceAlt }]}>
          <ArabicText respectTashkeelSetting align="center">
            {SAMPLE}
          </ArabicText>
        </View>
        <SettingRow title="Schriftgröße" description={`${settings.arabicFontSize} pt`}>
          <IconButton
            icon="remove-circle-outline"
            size={28}
            onPress={() => setSize(settings.arabicFontSize - arabicFontSize.step)}
            accessibilityLabel="Schrift kleiner"
          />
          <IconButton
            icon="add-circle-outline"
            size={28}
            onPress={() => setSize(settings.arabicFontSize + arabicFontSize.step)}
            accessibilityLabel="Schrift größer"
          />
        </SettingRow>
        <AppText bold>Schriftart</AppText>
        <SegmentedControl<ArabicFontFamily>
          value={settings.arabicFont}
          onChange={(arabicFont) => updateSettings({ arabicFont })}
          options={[
            { value: 'amiri', label: 'Amiri' },
            { value: 'scheherazade', label: 'Scheherazade New' },
          ]}
        />
        <SettingRow title="Harakat anzeigen" description="Vokalzeichen (Tashkeel) im Koran-Text">
          <SettingSwitch
            label="Harakat anzeigen"
            value={settings.showTashkeel}
            onValueChange={(showTashkeel) => updateSettings({ showTashkeel })}
          />
        </SettingRow>
      </Card>

      <SectionTitle>Übersetzung</SectionTitle>
      <Card style={styles.card}>
        <SegmentedControl<TranslationLanguage>
          value={settings.translation}
          onChange={(translation) => updateSettings({ translation })}
          options={[
            { value: 'de', label: 'Deutsch' },
            { value: 'en', label: 'English' },
            { value: 'none', label: 'Aus' },
          ]}
        />
        <SettingRow title="Transliteration" description="Lateinische Umschrift unter jedem Vers">
          <SettingSwitch
            label="Transliteration"
            value={settings.showTransliteration}
            onValueChange={(showTransliteration) => updateSettings({ showTransliteration })}
          />
        </SettingRow>
      </Card>

      <SectionTitle>Audio</SectionTitle>
      <Card style={styles.card}>
        <AppText bold>Rezitator</AppText>
        {RECITERS.map((r) => (
          <Button
            key={r.id}
            label={r.name}
            icon={settings.reciter === r.id ? 'radio-button-on' : 'radio-button-off'}
            variant={settings.reciter === r.id ? 'secondary' : 'ghost'}
            onPress={() => updateSettings({ reciter: r.id })}
            style={styles.left}
          />
        ))}
      </Card>

      <SectionTitle>Daten</SectionTitle>
      <Card style={styles.card}>
        <SettingRow
          title="Offline-Modus"
          description="Nur lokale Daten nutzen (Cache + Beispiel-Suren 1, 103, 108, 112–114). Audio ist deaktiviert."
        >
          <SettingSwitch
            label="Offline-Modus"
            value={settings.offlineMode}
            onValueChange={(offlineMode) => updateSettings({ offlineMode })}
          />
        </SettingRow>
        <Button label="Alle Daten zurücksetzen" icon="trash-outline" variant="ghost" color={colors.danger} onPress={confirmReset} />
      </Card>

      <AppText variant="caption" muted style={styles.footer}>
        Koran-Text, Übersetzungen und Audio: AlQuran Cloud (api.alquran.cloud) / Islamic Network CDN.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  preview: { borderRadius: 12, padding: spacing.md },
  left: { justifyContent: 'flex-start' },
  footer: { textAlign: 'center' },
});
