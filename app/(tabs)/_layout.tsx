import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';

import { useAppTheme } from '@/hooks';

type IconName = ComponentProps<typeof Ionicons>['name'];

const TABS: { name: string; title: string; icon: IconName; iconActive: IconName }[] = [
  { name: 'index', title: 'Lernen', icon: 'school-outline', iconActive: 'school' },
  { name: 'quran', title: 'Koran', icon: 'book-outline', iconActive: 'book' },
  { name: 'learn', title: 'Üben', icon: 'barbell-outline', iconActive: 'barbell' },
  { name: 'bookmarks', title: 'Lesezeichen', icon: 'bookmark-outline', iconActive: 'bookmark' },
  { name: 'settings', title: 'Einstellungen', icon: 'settings-outline', iconActive: 'settings' },
];

export default function TabLayout() {
  const { colors } = useAppTheme();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
      }}>
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.title,
            tabBarIcon: ({ size, focused }) => (
              <Ionicons name={focused ? t.iconActive : t.icon} size={size} color={focused ? colors.primary : colors.textMuted} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
