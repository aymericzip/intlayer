---
createdAt: 2027-01-01
updatedAt: 2027-01-01
priority: 5
title: Документація функції getOgLocale | intlayer
description: "Використовуйте getOgLocale, щоб перетворити локаль на кшталт en-GB або fr у формат og:locale, якого вимагає Open Graph: en_GB, fr_FR."
keywords:
  - getOgLocale
  - og:locale
  - Open Graph
  - SEO
  - Intlayer
  - intlayer
  - інтернаціоналізація
  - документація
  - JavaScript
slugs:
  - doc
  - packages
  - intlayer
  - getOgLocale
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "Ініціалізація історії"
author: aymericzip
---

# Документація: функція `getOgLocale` у `intlayer`

## Опис

Функція `getOgLocale` перетворює локаль на значення мета-тегу `og:locale`. Open Graph вимагає формат `language_TERRITORY`: `en_GB` є коректним, а `en-GB` та `en` — ні.

Якщо в локалі немає країни, функція додає найімовірнішу країну для цієї мови.

## Параметри

- `locale?: LocalesValues`
  - **Опис**: Локаль для перетворення (наприклад, `Locales.ENGLISH_UNITED_KINGDOM`, `"fr"`).
  - **Тип**: `LocalesValues` (необов'язково)

## Повертає

- **Тип**: `string`
- **Опис**: Локаль Open Graph. Якщо локаль не вказана або некоректна, повертається `en_US`, типове значення Open Graph.

## Приклад використання

### Перетворення локалей

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, Locales } from "intlayer";

getOgLocale(Locales.ENGLISH_UNITED_KINGDOM); // Output: "en_GB"
getOgLocale(Locales.ENGLISH); // Output: "en_US"
getOgLocale(Locales.FRENCH); // Output: "fr_FR"
getOgLocale(Locales.JAPANESE); // Output: "ja_JP"
```

### Додавання альтернативних локалей

`og:locale:alternate` перелічує інші мови сторінки в тому самому форматі:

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

### Metadata у Next.js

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

## Крайові випадки

- **Мови, якими розмовляють у кількох країнах:**
  - Мова без країни отримує лише одну країну: `pt` повертає `pt_BR`, а `zh` — `zh_CN`. Щоб указати іншу країну, передайте повну локаль, наприклад `pt-PT`.

- **Коди, специфічні для Open Graph:**
  - `ar` повертає `ar_AR`, а `es-419` — `es_LA`.

- **Локалі із зазначеною писемністю:**
  - Писемність вилучається з результату: `zh-Hant` повертає `zh_TW`.
