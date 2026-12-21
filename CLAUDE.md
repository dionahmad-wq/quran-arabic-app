# CLAUDE.md – Quran & Arabic Learning App

## Projektüberblick
Mobile-App (iOS & Android) zum Arabischlernen und Koranlesen mit **Expo**, **React Native**, **TypeScript** und **Expo Router**.

## Wichtige Befehle
- `npx expo start` – Entwicklungsserver starten (Expo Go / Simulator)
- `npx expo install <paket>` – Expo-kompatible Pakete installieren (statt `npm install`)
- `npx tsc --noEmit` – TypeScript-Prüfung (vor jedem Commit ausführen)
- `npx eslint .` – Linting prüfen (falls konfiguriert)

## Architektur & Ordnerstruktur
- `app/` – Routen & Screens (Expo Router, Tab-Navigation: Koran, Lernen, Lesezeichen, Einstellungen)
- `src/components/` – Wiederverwendbare UI-Komponenten (klein & fokussiert halten)
- `src/services/` – API-Clients (Quran.com / AlQuran Cloud) inkl. Fehlerbehandlung & Offline-Fallbacks
- `src/data/` – Lokale Statikdaten (arabisches Alphabet, Buchstabenformen, Fallback-Suren, Vokabelkarten)
- `src/storage/` – Persistenz-Layer (`AsyncStorage` / `expo-sqlite`) für Lesezeichen, Fortschritt & Einstellungen
- `src/hooks/` – Custom Hooks (z. B. Audio-Playback, Settings, Spaced Repetition)
- `src/types/` – Zentrale TypeScript-Typen
- `src/theme/` – Farben, Spacing, Dark-Mode-Tokens & Schriftgrößen

## Arabisch, RTL & Fonts
- **RTL-Texte:** Arabische Text-Komponenten immer explizit mit `writingDirection: 'rtl'` (und bei Bedarf `textAlign: 'right'`) rendern – kein globales `I18nManager.forceRTL(true)` erzwingen, da die App-UI auf Deutsch/Englisch bleibt.
- **Schriftarten:** Arabische Verse und Buchstaben nur mit den über `expo-font` geladenen Schriften rendern (z. B. Amiri / Scheherazade New). Genug `lineHeight` einplanen, damit Harakat/Tashkeel nicht abgeschnitten werden.
- **Harakat-Filter:** Vokalisation nur über eine sauber geteste Hilfsfunktion (Regex) ausblenden, niemals die Originaldaten mutieren.
- **Audio & Expo Go:** Nur Pakete nutzen, die mit der installierten Expo-SDK-Version kompatibel sind.

## Code- & Commit-Regeln
- Strikte TypeScript-Typisierung (`any` vermeiden).
- Nach Änderungen an Logik, Typen oder UI `npx tsc --noEmit` ausführen und Fehler beheben.
- Kleine, logische Git-Commits mit klarem Präfix (`feat:`, `fix:`, `chore:`, `docs:`), z. B.:
  - `feat: add surah reader with harakat toggle`
  - `fix: adjust line height for arabic diacritics`
- Keine Secrets, API-Keys oder Build-Artefakte committen.
