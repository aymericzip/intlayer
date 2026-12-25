---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Документация функции getLocale | intlayer
description: "Используйте getLocale, чтобы определить локаль запроса по cookie или заголовкам, с откатом к локали по умолчанию."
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

# Документация функции getLocale

Функция `getLocale` определяет локаль запроса. Она читает сохранённую локаль (cookie или заголовок), затем `Accept-Language`, и в крайнем случае берёт локаль по умолчанию. Чтобы получить локаль из URL или пути, используйте [`getLocaleFromPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/intlayer/exports.md).

## Использование

```ts
import { getLocale } from "intlayer";

const locale = await getLocale({
  getHeader: (name) => request.headers.get(name),
});

// Output: 'fr'
```

## Параметры

| Параметр    | Тип                                             | Описание                                          |
| ----------- | ----------------------------------------------- | ------------------------------------------------- |
| `getHeader` | `(name: string) => string \| null \| undefined` | Читает заголовок запроса по имени. Необязательно. |
| `getCookie` | `(name: string) => string \| null \| undefined` | Читает cookie запроса по имени. Необязательно.    |

## Возвращаемое значение

`Promise` с определённой локалью или локалью по умолчанию.
