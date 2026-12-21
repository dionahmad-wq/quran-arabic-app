import { Amiri_400Regular, Amiri_700Bold } from '@expo-google-fonts/amiri';
import { ScheherazadeNew_400Regular, ScheherazadeNew_700Bold } from '@expo-google-fonts/scheherazade-new';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo } from 'react';

import { SoundErrorBanner } from '@/components';
import { CourseProvider, LibraryProvider, SettingsProvider, useAppTheme, useSettings } from '@/hooks';
import { configureLayoutDirection } from '@/lib/rtl';
import { sound } from '@/services/sound';

configureLayoutDirection();
sound.init();
void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <SettingsProvider>
      <LibraryProvider>
        <CourseProvider>
          <ThemedApp />
        </CourseProvider>
      </LibraryProvider>
    </SettingsProvider>
  );
}

function ThemedApp() {
  const { ready } = useSettings();
  const { colors, isDark } = useAppTheme();
  const [fontsLoaded, fontError] = useFonts({
    Amiri_400Regular,
    Amiri_700Bold,
    ScheherazadeNew_400Regular,
    ScheherazadeNew_700Bold,
  });
  const appReady = ready && (fontsLoaded || fontError != null);

  useEffect(() => {
    if (fontError) console.warn('[fonts] Arabic fonts could not be loaded', fontError);
    if (appReady) void SplashScreen.hideAsync();
  }, [appReady, fontError]);

  const navTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
      },
    };
  }, [colors, isDark]);

  if (!appReady) return null;

  return (
    <ThemeProvider value={navTheme}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerTintColor: colors.primary, headerBackButtonDisplayMode: 'minimal' }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="welcome" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="lesson/[id]" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="surah/[id]" options={{ title: '' }} />
        <Stack.Screen name="learn/alphabet" options={{ title: 'Alphabet' }} />
        <Stack.Screen name="learn/letter/[id]" options={{ title: 'Buchstabe' }} />
        <Stack.Screen name="learn/harakat" options={{ title: 'Harakat' }} />
        <Stack.Screen name="learn/flashcards/[deck]" options={{ title: 'Vokabeln' }} />
        <Stack.Screen name="learn/quiz" options={{ title: 'Quiz' }} />
      </Stack>
      <SoundErrorBanner />
    </ThemeProvider>
  );
}
