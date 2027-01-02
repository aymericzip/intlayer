---
createdAt: 2027-01-01
updatedAt: 2027-01-01
priority: 5
title: Dokumentacja funkcji getOgLocale | intlayer
description: "Użyj getOgLocale, aby przekształcić locale, takie jak en-GB lub fr, w format og:locale wymagany przez Open Graph: en_GB, fr_FR."
keywords:
  - getOgLocale
  - og:locale
  - Open Graph
  - SEO
  - Intlayer
  - intlayer
  - Internacjonalizacja
  - Dokumentacja
  - JavaScript
slugs:
  - doc
  - packages
  - intlayer
  - getOgLocale
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "Inicjalizacja historii"
author: aymericzip
---

# Dokumentacja: funkcja `getOgLocale` w `intlayer`

## Opis

Funkcja `getOgLocale` przekształca locale w wartość meta tagu `og:locale`. Open Graph wymaga formatu `language_TERRITORY`: `en_GB` jest poprawne, a `en-GB` i `en` nie są.

Gdy locale nie zawiera kraju, funkcja dodaje najbardziej prawdopodobny kraj dla danego języka.

## Parametry

- `locale?: LocalesValues`
  - **Opis**: Locale do przekształcenia (np. `Locales.ENGLISH_UNITED_KINGDOM`, `"fr"`).
  - **Typ**: `LocalesValues` (opcjonalny)

## Zwracana wartość

- **Typ**: `string`
- **Opis**: Locale Open Graph. Jeśli locale nie zostanie podane lub jest niepoprawne, zwraca `en_US`, wartość domyślną Open Graph.

## Przykład użycia

### Przekształcanie locale

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, Locales } from "intlayer";

getOgLocale(Locales.ENGLISH_UNITED_KINGDOM); // Output: "en_GB"
getOgLocale(Locales.ENGLISH); // Output: "en_US"
getOgLocale(Locales.FRENCH); // Output: "fr_FR"
getOgLocale(Locales.JAPANESE); // Output: "ja_JP"
```

### Dodawanie alternatywnych locale

`og:locale:alternate` wymienia pozostałe języki strony w tym samym formacie:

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

### Metadata w Next.js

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

## Przypadki brzegowe

- **Języki używane w kilku krajach:**
  - Język bez kraju otrzymuje tylko jeden kraj: `pt` zwraca `pt_BR`, a `zh` zwraca `zh_CN`. Aby wskazać inny kraj, przekaż pełne locale, na przykład `pt-PT`.

- **Kody specyficzne dla Open Graph:**
  - `ar` zwraca `ar_AR`, a `es-419` zwraca `es_LA`.

- **Locale z systemem pisma:**
  - System pisma jest usuwany z wyniku: `zh-Hant` zwraca `zh_TW`.
