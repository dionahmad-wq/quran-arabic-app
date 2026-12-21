# Quran & Arabisch

Mobile-App (iOS & Android) zum **Koranlesen** und **Arabischlernen** – gebaut mit Expo (SDK 58), React Native, TypeScript und Expo Router.

## Funktionen

**Lernpfad – Arabisch lesen von null an**
- Willkommens-Screen mit Einstufung („Ich kann noch gar nicht lesen“ / „Ich kenne die Buchstaben“ / „Ich kann schon etwas lesen“)
- 24 kurze Lektionen (3–5 Minuten) in 6 Teilen: Grundregeln der Schrift → alle 28 Buchstaben in Formfamilien → kurze Vokale → lange Vokale, Sukūn, Shadda, Tanwīn → erste Wörter → Al-Fatiha Wort für Wort
- Jede Lektion: Erklärung, Buchstaben-/Wortkarte mit Merkhilfe und Ton, danach Hör- und Leseübungen; Fehler kommen am Ende noch einmal
- Lektionen werden nacheinander freigeschaltet, Sterne pro Lektion, Lernserie (Tage in Folge)
- Al-Fatiha-Wörter mit echter Rezitation (Wort-für-Wort-Audio von Quran.com)

**Koran-Reader**
- Alle 114 Suren (Metadaten offline), Verse mit Amiri- oder Scheherazade-New-Schrift, Versnummern im arabischen Versmarker
- Harakat/Tashkeel ein- und ausblendbar (Filter zur Laufzeit, Originaltext bleibt unverändert)
- Übersetzung Deutsch (Bubenheim) / Englisch (Sahih International) / aus, optionale Transliteration
- Audio pro Vers oder fortlaufend für die ganze Sure (Alafasy, Husary, Minshawi), aktueller Vers wird hervorgehoben
- Lesezeichen und „Weiterlesen“ (zuletzt gelesene Stelle), lokal gespeichert
- Suche nach Surennummer, Namen (arabisch/lateinisch/deutsch) und Begriffen in den Versen

**Arabisch lernen**
- Interaktives Alphabet: 28 Buchstaben mit isolierter, Anfangs-, Mittel- und Endform, Aussprachehinweisen, Beispielwort und Sprachausgabe
- Harakat-Übersicht (Fatḥa, Kasra, Ḍamma, Sukūn, Tanwīn, Shadda)
- Vokabelkarten mit Spaced Repetition (vereinfachtes SM-2: „Nochmal / Schwer / Gut / Leicht“)
- Quiz: Buchstaben, Harakat und Koranwörter erkennen

**UI/UX**
- Tabs: Lernen (Lernpfad) · Koran · Üben · Lesezeichen · Einstellungen
- „App mit anderen teilen“ und „Ton testen“ in den Einstellungen
- Hell, Dunkel, System oder Sepia (augenschonender Lesemodus), einstellbare arabische Schriftgröße
- Offline-Modus mit Mock-Daten

## Web-App fürs Handy

**https://dionahmad-wq.github.io/quran-arabic-app/**

Im Handy-Browser öffnen und zum Home-Bildschirm hinzufügen – dann startet sie wie eine normale App (Vollbild, eigenes Icon):

- **iPhone (Safari):** Teilen-Symbol → „Zum Home-Bildschirm“
- **Android (Chrome):** Menü ⋮ → „App installieren“ bzw. „Zum Startbildschirm hinzufügen“

Jeder Push auf `main` baut die Web-App neu und veröffentlicht sie automatisch (GitHub Actions → Branch `gh-pages`). Lokal bauen: `npm run build:web` (Ergebnis in `dist/`).

## Schnellstart

Voraussetzung: Node.js 20+ und npm.

```bash
npm install
npx expo start
```

Danach:
- **Smartphone:** App „Expo Go“ installieren (iOS/Android) und den QR-Code im Terminal scannen.
- **iOS-Simulator** (macOS mit Xcode): im Terminal `i` drücken.
- **Android-Emulator** (Android Studio): im Terminal `a` drücken.
- **Web** (zum schnellen Ausprobieren): im Terminal `w` drücken.

Alle verwendeten Pakete sind in Expo Go enthalten – ein Development-Build ist nicht nötig.

## Skripte

| Befehl | Zweck |
| --- | --- |
| `npx expo start` | Entwicklungsserver |
| `npm run typecheck` | TypeScript-Prüfung (`tsc --noEmit`) |
| `npm run lint` | ESLint (`expo lint`) |
| `npm test` | Unit-Tests (Jest, `jest-expo`) |
| `npm run check` | Typecheck + Lint + Tests |
| `npm run build:web` | Web-Build für GitHub Pages nach `dist/` |
| `npm run audio:generate` | Aussprache-Clips mit ElevenLabs erzeugen (optional, siehe unten) |

Neue Pakete immer mit `npx expo install <paket>` hinzufügen, damit die Version zur Expo-SDK passt.

## Projektstruktur

```
app/                    Routen (Expo Router)
  (tabs)/               Lernpfad, Koran, Üben, Lesezeichen, Einstellungen
  welcome.tsx           Erster Start mit Einstufung
  lesson/[id].tsx       Lektions-Player
  surah/[id].tsx        Reader
  learn/                Alphabet, Buchstabe, Harakat, Vokabelkarten, Quiz
src/
  components/           UI-Komponenten (z. B. ArabicText, AyahItem, AudioBar)
  services/             API-Client (AlQuran Cloud) + Fallback-Kette, sound/ (App-weites Audio)
  data/                 Suren-Metadaten, Offline-Suren, Alphabet, Vokabeln
  storage/              AsyncStorage-Persistenz
  hooks/                Settings, Theme, Lesezeichen, Audio, Flashcards
  lib/                  Reine Logik: Arabisch-Helfer, SRS, Quiz (mit Tests)
  theme/                Farben (hell/dunkel/sepia), Spacing, Schriftgrößen
  types/                Zentrale TypeScript-Typen
```

## Daten, Offline & Fallbacks

- Text, Übersetzungen und Transliteration: [AlQuran Cloud API](https://alquran.cloud/api) (`quran-uthmani`, `de.bubenheim`, `en.sahih`, `en.transliteration`)
- Audio: Islamic Network CDN (`cdn.islamic.network`)
- Ladereihenfolge im Reader: **API → lokaler Cache → mitgelieferte Offline-Suren**. Einmal geladene Suren bleiben offline lesbar.
- Offline enthalten (Mock-Daten): Suren 1, 103, 108, 112, 113, 114 – mit einfachen eigenen Arbeitsübersetzungen.
- Der **Offline-Modus** (Einstellungen) erzwingt lokale Daten – praktisch für Tests ohne Netz.

## Audio

- Es spielt immer genau **ein** Ton. Im Web wird dafür ein einziges `<audio>`-Element wiederverwendet – nur so spielt Safari auf dem iPhone eine ganze Sure Vers für Vers ab.
- Rezitation (Verse) und Al-Fatiha-Wörter sind echte Aufnahmen aus dem Netz.
- Buchstaben, Silben und Lernwörter spricht die **arabische Stimme des Geräts**. Fehlt sie, zeigt die App eine Anleitung (iPhone: Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Arabisch; Android: Google-Sprachausgabe → Sprachdaten → Arabisch).
- Optional bessere Aufnahmen: `ELEVENLABS_API_KEY=… npm run audio:generate` erzeugt alle Clips aus `assets/audio/clips.json` als MP3; die App nutzt sie dann automatisch statt der Gerätestimme.

## Arabisch & RTL

Die App-Oberfläche ist Deutsch und bleibt LTR (`I18nManager.allowRTL(false)`). Arabischer Text wird ausschließlich über `<ArabicText>` mit `writingDirection: 'rtl'`, geladenen Schriften und großzügiger Zeilenhöhe gerendert, damit Harakat nicht abgeschnitten werden. Details und Konventionen: siehe [`CLAUDE.md`](./CLAUDE.md).
