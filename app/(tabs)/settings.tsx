import { StyleSheet, View } from 'react-native';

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
import { router } from 'expo-router';

import { useAppTheme, useCourse, useSettings } from '@/hooks';
import { confirmAction } from '@/lib/confirm';
import { shareApp } from '@/lib/share';
import { sound } from '@/services/sound';
import { RECITERS } from '@/services';
import { clearAll } from '@/storage';
import { arabicFontSize, spacing } from '@/theme';
import type { ArabicFontFamily, ThemePreference, TranslationLanguage } from '@/types';

const SAMPLE = 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ';

export default function SettingsScreen() {
  const { settings, updateSettings, resetSettings } = useSettings();
  const { colors } = useAppTheme();
  const { reset: resetCourse } = useCourse();

  const setSize = (size: number) =>
    updateSettings({ arabicFontSize: Math.min(arabicFontSize.max, Math.max(arabicFontSize.min, size)) });

  const confirmReset = () =>
    confirmAction(
      'Alle Daten löschen?',
      'Lesezeichen, Lernfortschritt, Cache und Einstellungen werden entfernt.',
      'Löschen',
      () =>
        void clearAll().then(() => {
          resetSettings();
          resetCourse();
          router.replace('/welcome');
        }),
    );

  const confirmCourseReset = () =>
    confirmAction('Kurs neu beginnen?', 'Dein Fortschritt im Lernpfad wird gelöscht.', 'Neu beginnen', () => {
      resetCourse();
      router.replace('/welcome');
    });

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

      <Card style={styles.card}>
        <SettingRow title="Ton testen" description="Du solltest „ba“ hören. Wenn nicht: Lautstärke prüfen, Stumm-Schalter am iPhone aus.">
          <Button label="Test" icon="volume-high-outline" variant="secondary" onPress={() => sound.play('syl-ba-a', { fallbackText: 'بَ' })} />
        </SettingRow>
      </Card>

      <SectionTitle>Lernkurs</SectionTitle>
      <Card style={styles.card}>
        <Button label="Kurs neu beginnen" icon="refresh-outline" variant="ghost" onPress={confirmCourseReset} style={styles.left} />
        <Button label="App mit anderen teilen" icon="share-social-outline" variant="ghost" onPress={() => void shareApp()} style={styles.left} />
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
        Koran-Text, Übersetzungen und Audio: AlQuran Cloud (api.alquran.cloud) / Islamic Network CDN. Wort-für-Wort-Audio:
        Quran.com. Buchstaben-Aussprache: Sprachausgabe deines Geräts.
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
