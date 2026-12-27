---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: getTranslation Funktionsdokumentation | intlayer
description: "Verwenden Sie getTranslation, um den Inhalt einer Locale aus einer Übersetzungs-Map zu wählen, mit optionaler Fallback-Locale."
keywords:
  - getTranslation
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
  - getTranslation
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Veraltete Exporte entfernt"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historie initialisiert"
author: aymericzip
---

# Dokumentation: `getTranslation` Funktion in `intlayer`

## Beschreibung

Die Funktion `getTranslation` (das Laufzeit-Gegenstück zu `t`) ruft den Inhalt einer bestimmten Locale aus anpassbaren Sprachinhalten ab. Wird die Locale nicht gefunden, gibt sie den Inhalt der `fallback`-Locale zurück, oder `undefined`, wenn keine übergeben wurde.

Für weitere Details zur Deklaration von Übersetzungen siehe die [Translation-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/translation.md).

- [Translation-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/translation.md)

## Parameter

- `languageContent: CustomizableLanguageContent<Content>`
  - **Beschreibung**: Ein Objekt, das Übersetzungen für verschiedene Locales enthält. Jeder Schlüssel repräsentiert eine Locale, und sein Wert ist der entsprechende Inhalt.
  - **Typ**: `CustomizableLanguageContent<Content>`
    - `Content` kann ein beliebiger Typ sein, standardmäßig `string`.

- `locale: Locales`
  - **Beschreibung**: Die Locale, für die der Inhalt abgerufen werden soll.
  - **Typ**: `Locales`

- `fallback?: Locales`
  - **Beschreibung**: Die Locale, die verwendet wird, wenn `locale` keinen Inhalt hat.
  - **Typ**: `Locales`

## Rückgabewert

- **Typ**: `Content`
- **Beschreibung**: Der Inhalt der angegebenen Locale, sonst der der `fallback`-Locale.

## Beispielhafte Verwendung

### Grundlegende Verwendung

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.FRENCH
);

console.log(content); // Ausgabe: "Bonjour"
```

### Fehlende Locale:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.SPANISH,
  Locales.ENGLISH
);

console.log(content); // Ausgabe: "Hello" (Inhalt der Fallback-Locale)
```

### Verwendung benutzerdefinierter Inhaltstypen:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const customContent = getTranslation<Record<string, string>>(
  {
    en: { greeting: "Hello" },
    fr: { greeting: "Bonjour" },
  },
  Locales.FRENCH
);

console.log(customContent.greeting); // Ausgabe: "Bonjour"
```

## Randfälle

- **Locale nicht gefunden:**
  - Wird die `locale` (samt Basissprache, `fr` für `fr-CA`) nicht in `languageContent` gefunden, gibt die Funktion den Inhalt der `fallback`-Locale zurück.
- **Unvollständiger Sprachinhalt:**
  - Unvollständige Objekte werden per Deep Merge mit der Basissprache und der `fallback`-Locale zusammengeführt.
- **TypeScript Durchsetzung:**
  - Wenn die Locales in `languageContent` nicht mit der Projektkonfiguration übereinstimmen, erzwingt TypeScript, dass alle erforderlichen Locales definiert sind, um sicherzustellen, dass der Inhalt vollständig und typensicher ist.
