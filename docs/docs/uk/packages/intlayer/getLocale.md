---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Документація функції getLocale | intlayer
description: "Використовуйте getLocale, щоб визначити локаль запиту за cookie або заголовками, з поверненням до локалі за замовчуванням."
keywords:
  - getLocale
  - translation
  - Intlayer
  - intlayer
  - Internationalization
  - Documentation
slugs:
  - doc
  - packages
  - intlayer
  - getLocale
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Init doc"
author: aymericzip
---

# Документація функції getLocale

Функція `getLocale` визначає локаль запиту. Вона читає збережену локаль (cookie або заголовок), потім `Accept-Language`, а інакше бере локаль за замовчуванням. Щоб отримати локаль з URL або шляху, використовуйте [`getLocaleFromPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/intlayer/exports.md).

## Використання

```ts
import { getLocale } from "intlayer";

const locale = await getLocale({
  getHeader: (name) => request.headers.get(name),
});

// Output: 'fr'
```

## Параметри

| Параметр    | Тип                                             | Опис                                             |
| ----------- | ----------------------------------------------- | ------------------------------------------------ |
| `getHeader` | `(name: string) => string \| null \| undefined` | Читає заголовок запиту за назвою. Необов'язково. |
| `getCookie` | `(name: string) => string \| null \| undefined` | Читає cookie запиту за назвою. Необов'язково.    |

## Повертає

`Promise` з визначеною локаллю або локаллю за замовчуванням.
