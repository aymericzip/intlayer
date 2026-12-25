---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Документация функции validatePrefix | intlayer
description: "Используйте validatePrefix, чтобы проверить, является ли сегмент URL допустимым префиксом локали по вашей конфигурации Intlayer."
keywords:
  - validatePrefix
  - перевод
  - Intlayer
  - intlayer
  - интернационализация
  - документация
slugs:
  - doc
  - packages
  - intlayer
  - validatePrefix
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Инициализация документации"
author: aymericzip
---

# Документация функции validatePrefix

Функция `validatePrefix` проверяет, является ли сегмент URL допустимым префиксом локали согласно конфигурации.

## Использование

```ts
import { validatePrefix } from "intlayer";

validatePrefix("fr");
// Вывод: { isValid: true, localePrefix: "fr" }

validatePrefix("de");
// Вывод: { isValid: false, localePrefix: undefined }
```

## Параметры

| Параметр | Тип      | Описание                                                                                                                    |
| -------- | -------- | --------------------------------------------------------------------------------------------------------------------------- |
| `locale` | `string` | Проверяемый сегмент без слешей (`'fr'`). Необязательный второй аргумент переопределяет `locales`, `defaultLocale` и `mode`. |

## Возвращаемое значение

Объект `{ isValid, localePrefix }`. `isValid` всегда равен `true` в режимах `no-prefix` и `search-params`, а также для сегментов, не похожих на код локали.
