---
createdAt: 2027-01-01
updatedAt: 2027-01-01
priority: 5
title: Документация функции getOgLocale | intlayer
description: "Используйте getOgLocale, чтобы преобразовать локаль вроде en-GB или fr в формат og:locale, который требует Open Graph: en_GB, fr_FR."
keywords:
  - getOgLocale
  - og:locale
  - Open Graph
  - SEO
  - Intlayer
  - intlayer
  - Интернационализация
  - Документация
  - JavaScript
slugs:
  - doc
  - packages
  - intlayer
  - getOgLocale
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "Инициализация истории"
author: aymericzip
---

# Документация: функция `getOgLocale` в `intlayer`

## Описание

Функция `getOgLocale` преобразует локаль в значение мета-тега `og:locale`. Open Graph требует формат `language_TERRITORY`: `en_GB` допустимо, а `en-GB` и `en` — нет.

Если в локали нет страны, функция добавляет наиболее вероятную страну для этого языка.

## Параметры

- `locale?: LocalesValues`
  - **Описание**: Локаль для преобразования (например, `Locales.ENGLISH_UNITED_KINGDOM`, `"fr"`).
  - **Тип**: `LocalesValues` (необязательно)

## Возвращаемое значение

- **Тип**: `string`
- **Описание**: Локаль Open Graph. Если локаль не указана или некорректна, возвращается `en_US`, значение Open Graph по умолчанию.

## Пример использования

### Преобразование локалей

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, Locales } from "intlayer";

getOgLocale(Locales.ENGLISH_UNITED_KINGDOM); // Output: "en_GB"
getOgLocale(Locales.ENGLISH); // Output: "en_US"
getOgLocale(Locales.FRENCH); // Output: "fr_FR"
getOgLocale(Locales.JAPANESE); // Output: "ja_JP"
```

### Добавление альтернативных локалей

`og:locale:alternate` перечисляет остальные языки страницы в том же формате:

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

### Metadata в Next.js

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

## Особые случаи

- **Языки, на которых говорят в нескольких странах:**
  - Язык без страны получает только одну страну: `pt` возвращает `pt_BR`, а `zh` — `zh_CN`. Чтобы указать другую страну, передайте полную локаль, например `pt-PT`.

- **Коды, специфичные для Open Graph:**
  - `ar` возвращает `ar_AR`, а `es-419` — `es_LA`.

- **Локали с указанием письменности:**
  - Письменность удаляется из результата: `zh-Hant` возвращает `zh_TW`.
