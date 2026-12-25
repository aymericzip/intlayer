---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Документація функції validatePrefix | intlayer
description: "Використовуйте validatePrefix, щоб перевірити, чи є сегмент URL коректним префіксом локалі згідно з конфігурацією Intlayer."
keywords:
  - validatePrefix
  - translation
  - Intlayer
  - intlayer
  - Internationalization
  - Documentation
slugs:
  - doc
  - packages
  - intlayer
  - validatePrefix
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Init doc"
author: aymericzip
---

# Документація функції validatePrefix

Функція `validatePrefix` перевіряє, чи є сегмент URL коректним префіксом локалі згідно з конфігурацією.

## Використання

```ts
import { validatePrefix } from "intlayer";

validatePrefix("fr");
// Output: { isValid: true, localePrefix: "fr" }

validatePrefix("de");
// Output: { isValid: false, localePrefix: undefined }
```

## Параметри

| Параметр | Тип      | Опис                                                                                                                                |
| -------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `locale` | `string` | Сегмент для перевірки, без скісних рисок (`'fr'`). Необов'язковий другий аргумент перевизначає `locales`, `defaultLocale` і `mode`. |

## Повертає

Об'єкт `{ isValid, localePrefix }`. `isValid` завжди `true` у режимах `no-prefix` і `search-params`, а також для сегментів, не схожих на код локалі.
