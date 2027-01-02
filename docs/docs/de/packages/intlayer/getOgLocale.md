---
createdAt: 2027-01-01
updatedAt: 2027-01-01
priority: 5
title: getOgLocale Funktionsdokumentation | intlayer
description: "Mit getOgLocale wandeln Sie ein Locale wie en-GB oder fr in das von Open Graph verlangte og:locale-Format um: en_GB, fr_FR."
keywords:
  - getOgLocale
  - og:locale
  - Open Graph
  - SEO
  - Intlayer
  - intlayer
  - Internationalisierung
  - Dokumentation
  - JavaScript
slugs:
  - doc
  - packages
  - intlayer
  - getOgLocale
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "Initiale Historie"
author: aymericzip
---

# Dokumentation: `getOgLocale` Funktion in `intlayer`

## Beschreibung

Die Funktion `getOgLocale` wandelt ein Locale in den Wert des Meta-Tags `og:locale` um. Open Graph verlangt das Format `language_TERRITORY`: `en_GB` ist gültig, `en-GB` und `en` sind es nicht.

Hat das Locale kein Land, ergänzt die Funktion das wahrscheinlichste Land der Sprache.

## Parameter

- `locale?: LocalesValues`
  - **Beschreibung**: Das umzuwandelnde Locale (z. B. `Locales.ENGLISH_UNITED_KINGDOM`, `"fr"`).
  - **Typ**: `LocalesValues` (optional)

## Rückgabewert

- **Typ**: `string`
- **Beschreibung**: Das Open-Graph-Locale. Fehlt das Locale oder ist es ungültig, wird `en_US` zurückgegeben, der Standardwert von Open Graph.

## Beispielhafte Verwendung

### Locales umwandeln

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, Locales } from "intlayer";

getOgLocale(Locales.ENGLISH_UNITED_KINGDOM); // Output: "en_GB"
getOgLocale(Locales.ENGLISH); // Output: "en_US"
getOgLocale(Locales.FRENCH); // Output: "fr_FR"
getOgLocale(Locales.JAPANESE); // Output: "ja_JP"
```

### Alternative Locales hinzufügen

`og:locale:alternate` listet die anderen Sprachen der Seite im selben Format auf:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, locales, type LocalesValues } from "intlayer";

const getOgLocaleTags = (currentLocale: LocalesValues) => [
  { property: "og:locale", content: getOgLocale(currentLocale) },
  ...locales
    .filter((locale) => locale !== currentLocale)
    .map((locale) => ({
      property: "og:locale:alternate",
      content: getOgLocale(locale),
    })),
];
```

### Next.js-Metadata

```typescript fileName="app/[locale]/layout.tsx" codeFormat="typescript"
import { getOgLocale, locales } from "intlayer";
import type { Metadata } from "next";
import type { LocalPromiseParams } from "next-intlayer";

export const generateMetadata = async ({
  params,
}: LocalPromiseParams): Promise<Metadata> => {
  const { locale } = await params;

  return {
    openGraph: {
      locale: getOgLocale(locale),
      alternateLocale: locales
        .filter((alternateLocale) => alternateLocale !== locale)
        .map((alternateLocale) => getOgLocale(alternateLocale)),
    },
  };
};
```

## Randfälle

- **In mehreren Ländern gesprochene Sprachen:**
  - Eine Sprache ohne Land erhält genau ein Land: `pt` ergibt `pt_BR` und `zh` ergibt `zh_CN`. Für ein anderes Land übergeben Sie das vollständige Locale, etwa `pt-PT`.

- **Open-Graph-spezifische Codes:**
  - `ar` ergibt `ar_AR` und `es-419` ergibt `es_LA`.

- **Locales mit Schriftangabe:**
  - Die Schriftangabe wird aus dem Ergebnis entfernt: `zh-Hant` ergibt `zh_TW`.
