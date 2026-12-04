---
createdAt: 2024-08-11
updatedAt: 2026-12-01
priority: 5
title: getLocaleName Funktionsdokumentation | intlayer
description: "Nutzen Sie getLocaleName, um den Namen einer Locale in einer anderen Sprache zu erhalten, etwa „French“ oder „Français“, für einen Sprachumschalter."
keywords:
  - getLocaleName
  - Übersetzung
  - Intlayer
  - intlayer
  - Internationalisierung
  - Dokumentation
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getLocaleName
history:
  - version: 9.10.0
    date: 2026-12-01
    changes: "Der Name beginnt immer mit einem Großbuchstaben, damit Server und Browser denselben Text rendern"
  - version: 7.5.0
    date: 2025-12-18
    changes: "Polyfills für React Native und ältere Umgebungen hinzufügen"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Initialer Verlauf"
author: aymericzip
---

# Dokumentation: `getLocaleName` Funktion in `intlayer`

## Beschreibung

Die Funktion `getLocaleName` gibt den lokalisierten Namen einer gegebenen Locale (`targetLocale`) in der Anzeigelocale (`displayLocale`) zurück. Wenn keine `targetLocale` angegeben ist, gibt sie den Namen der `displayLocale` in deren eigener Sprache zurück.

## Parameter

- `displayLocale: Locales`
  - **Beschreibung**: Die Locale, in der der Name der Ziel-Locale angezeigt wird.
  - **Typ**: Enum oder String, der gültige Locales repräsentiert.

- `targetLocale?: Locales`
  - **Beschreibung**: Die Locale, deren Name lokalisiert werden soll.
  - **Typ**: Optional. Enum oder String, der gültige Locales repräsentiert.

## Rückgabewert

- **Typ**: `string`
- **Beschreibung**: Der lokalisierte Name der `targetLocale` in der `displayLocale` oder der eigene Name der `displayLocale`, wenn keine `targetLocale` angegeben ist. Wenn keine Übersetzung gefunden wird, gibt sie `"Unbekannte Locale"` zurück.

## Beispielhafte Verwendung

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, getLocaleName } from "intlayer";

getLocaleName(Locales.ENGLISH); // Ausgabe: "English"
getLocaleName(Locales.ENGLISH, Locales.FRENCH); // Ausgabe: "Anglais"
getLocaleName(Locales.ENGLISH, Locales.ESPANOL); // Ausgabe: "Inglés"
getLocaleName(Locales.ENGLISH, Locales.ENGLISH); // Ausgabe: "English"

getLocaleName(Locales.FRENCH); // Ausgabe: "Français"
getLocaleName(Locales.FRENCH, Locales.FRENCH); // Ausgabe: "Français"
getLocaleName(Locales.FRENCH, Locales.ESPANOL); // Ausgabe: "Francés"
getLocaleName(Locales.FRENCH, Locales.ENGLISH); // Ausgabe: "French"

getLocaleName(Locales.CHINESE); // Ausgabe: "中文"
getLocaleName(Locales.CHINESE, Locales.FRENCH); // Ausgabe: "Chinois"
getLocaleName(Locales.CHINESE, Locales.ESPANOL); // Ausgabe: "Chino"
getLocaleName(Locales.CHINESE, Locales.ENGLISH); // Ausgabe: "Chinese"

getLocaleName("unknown-locale"); // Ausgabe: "Unbekannte Locale"
```

## Randfälle

- **Kein `targetLocale` angegeben:**
  - Die Funktion gibt standardmäßig den eigenen Namen von `displayLocale` zurück.
- **Groß- und Kleinschreibung:**
  - Der Name beginnt immer mit einem Großbuchstaben (`"Русский"`, `"Español"`), nach den Schreibregeln der Locale, in der er geschrieben ist. JavaScript-Engines sind sich hier nicht einig: V8 (Node.js, Chrome) gibt `"русский"` zurück, JavaScriptCore (Bun, Safari) dagegen `"Русский"`. Ein Server und ein Browser mit unterschiedlichen Engines würden unterschiedlichen Text rendern und einen Hydration-Fehler auslösen.
- **Fehlende Übersetzungen:**
  - Wenn `localeNameTranslations` keinen Eintrag für das `targetLocale` oder das spezifische `displayLocale` enthält, greift die Funktion auf den `ownLocalesName` zurück oder gibt `"Unbekannte Sprache"` zurück.

## Polyfills für React Native und ältere Umgebungen

Die Funktion `getLocaleName` basiert auf der `Intl.DisplayNames` API, die in React Native oder älteren JavaScript-Umgebungen nicht verfügbar ist. Wenn Sie `getLocaleName` in diesen Umgebungen verwenden, müssen Sie Polyfills hinzufügen.

Importieren Sie die Polyfills früh in Ihrer Anwendung, idealerweise in Ihrer Einstiegspunktdatei (z. B. `index.js`, `App.tsx` oder `main.tsx`):

```typescript
import "intl";
import "@formatjs/intl-locale/polyfill";
import "@formatjs/intl-displaynames/polyfill";
```

Weitere Details finden Sie in der [FormatJS Polyfills-Dokumentation](https://formatjs.io/docs/polyfills/intl-displaynames/).
