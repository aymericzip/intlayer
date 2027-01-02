---
createdAt: 2027-01-01
updatedAt: 2027-01-01
priority: 5
title: getOgLocale Function Documentation | intlayer
description: "Use getOgLocale to convert a locale such as en-GB or fr into the og:locale format that Open Graph requires: en_GB, fr_FR."
keywords:
  - getOgLocale
  - og:locale
  - Open Graph
  - SEO
  - Intlayer
  - intlayer
  - Internationalisation
  - Documentation
  - JavaScript
slugs:
  - doc
  - packages
  - intlayer
  - getOgLocale
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "Initial history"
author: aymericzip
---

# Documentation: `getOgLocale` Function in `intlayer`

## Description

The `getOgLocale` function converts a locale into the value of the `og:locale` meta tag. Open Graph requires the `language_TERRITORY` format: `en_GB` is valid, `en-GB` and `en` are not.

When the locale has no country, the function adds the most likely country of the language.

## Parameters

- `locale?: LocalesValues`
  - **Description**: The locale to convert (e.g., `Locales.ENGLISH_UNITED_KINGDOM`, `"fr"`).
  - **Type**: `LocalesValues` (optional)

## Returns

- **Type**: `string`
- **Description**: The Open Graph locale. If the locale is missing or invalid, it returns `en_US`, the Open Graph default.

## Example Usage

### Converting Locales

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, Locales } from "intlayer";

getOgLocale(Locales.ENGLISH_UNITED_KINGDOM); // Output: "en_GB"
getOgLocale(Locales.ENGLISH); // Output: "en_US"
getOgLocale(Locales.FRENCH); // Output: "fr_FR"
getOgLocale(Locales.JAPANESE); // Output: "ja_JP"
```

### Adding the Alternate Locales

`og:locale:alternate` lists the other languages of the page, in the same format:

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

### Next.js Metadata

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

## Edge Cases

- **Languages spoken in several countries:**
  - A bare language gets a single country: `pt` returns `pt_BR` and `zh` returns `zh_CN`. To target another country, pass the full locale, such as `pt-PT`.

- **Codes specific to Open Graph:**
  - `ar` returns `ar_AR` and `es-419` returns `es_LA`.

- **Locales with a script:**
  - The script is removed from the result: `zh-Hant` returns `zh_TW`.
