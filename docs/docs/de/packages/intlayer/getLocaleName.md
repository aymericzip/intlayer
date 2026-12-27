---
createdAt: 2024-08-11
updatedAt: 2026-12-25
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

Die Funktion `getLocaleName` gibt den Namen einer Locale (`displayLocale`) in der Sprache von `targetLocale` zurück. Ohne `targetLocale` wird der Name in der Sprache von `displayLocale` selbst geschrieben.

## Parameter

- `displayLocale: Locales`
  - **Beschreibung**: Die Locale, deren Name gesucht ist.
  - **Typ**: Enum oder String, der gültige Locales repräsentiert.

- `targetLocale?: Locales`
  - **Beschreibung**: Die Locale, in deren Sprache der Name geschrieben wird.
  - **Typ**: Optional. Enum oder String, der gültige Locales repräsentiert.

## Rückgabewert

- **Typ**: `string`
- **Beschreibung**: Der Name von `displayLocale` in der Sprache von `targetLocale`, oder in der eigenen Sprache, wenn `targetLocale` fehlt. `"Unknown locale"` wird nur zurückgegeben, wenn die Engine keinen Namen liefert.

## Beispielhafte Verwendung

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, getLocaleName } from "intlayer";

getLocaleName(Locales.ENGLISH); // Ausgabe: "English"
getLocaleName(Locales.ENGLISH, Locales.FRENCH); // Ausgabe: "Anglais"
getLocaleName(Locales.ENGLISH, Locales.SPANISH); // Ausgabe: "Inglés"
getLocaleName(Locales.ENGLISH, Locales.ENGLISH); // Ausgabe: "English"

getLocaleName(Locales.FRENCH); // Ausgabe: "Français"
getLocaleName(Locales.FRENCH, Locales.FRENCH); // Ausgabe: "Français"
getLocaleName(Locales.FRENCH, Locales.SPANISH); // Ausgabe: "Francés"
getLocaleName(Locales.FRENCH, Locales.ENGLISH); // Ausgabe: "French"

getLocaleName(Locales.CHINESE); // Ausgabe: "中文"
getLocaleName(Locales.CHINESE, Locales.FRENCH); // Ausgabe: "Chinois"
getLocaleName(Locales.CHINESE, Locales.SPANISH); // Ausgabe: "Chino"
getLocaleName(Locales.CHINESE, Locales.ENGLISH); // Ausgabe: "Chinese"

getLocaleName("unknown-locale"); // Ausgabe: "unknown-locale" (Bun, Safari), "Unknown (LOCALE)" (Node.js, Chrome)
```

## Randfälle

- **Kein `targetLocale` angegeben:**
  - Die Funktion gibt standardmäßig den eigenen Namen von `displayLocale` zurück.
- **Groß- und Kleinschreibung:**
  - Der Name beginnt immer mit einem Großbuchstaben (`"Русский"`, `"Español"`), nach den Schreibregeln der Locale, in der er geschrieben ist. JavaScript-Engines sind sich hier nicht einig: V8 (Node.js, Chrome) gibt `"русский"` zurück, JavaScriptCore (Bun, Safari) dagegen `"Русский"`. Ein Server und ein Browser mit unterschiedlichen Engines würden unterschiedlichen Text rendern und einen Hydration-Fehler auslösen.
- **Fehlende Übersetzungen:**
  - Die Namen stammen aus den `Intl.DisplayNames`-Daten der Engine. Hat sie für einen Code keinen Namen, gibt sie den Code unverändert zurück.

## Polyfills für React Native und ältere Umgebungen

Die Funktion `getLocaleName` basiert auf der `Intl.DisplayNames` API, die in React Native oder älteren JavaScript-Umgebungen nicht verfügbar ist. Wenn Sie `getLocaleName` in diesen Umgebungen verwenden, müssen Sie Polyfills hinzufügen.

Importieren Sie die Polyfills früh in Ihrer Anwendung, idealerweise in Ihrer Einstiegspunktdatei (z. B. `index.js`, `App.tsx` oder `main.tsx`):

```typescript
import "intl";
import "@formatjs/intl-locale/polyfill";
import "@formatjs/intl-displaynames/polyfill";
```

Weitere Details finden Sie in der [FormatJS Polyfills-Dokumentation](https://formatjs.io/docs/polyfills/intl-displaynames/).
