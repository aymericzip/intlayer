---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/next-intl: адаптер совместимости для next-intl"
description: "Сохраните код на next-intl и обслуживайте его через Intlayer: установите @intlayer/next-intl, настройте алиасы импортов и узнайте, что адаптер меняет под капотом."
keywords:
  - next-intl
  - nextjs
  - intlayer
  - миграция
  - compat
slugs:
  - doc
  - compatibility
  - next-intl
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "Инициализация истории"
author: aymericzip
---

# @intlayer/next-intl: адаптер совместимости для next-intl

Для полного и подробного пошагового учебника см. наше полное [руководство по миграции next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_next-intl_to_intlayer.md).

- [руководство по миграции next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_next-intl_to_intlayer.md)

При переходе с `next-intl` на Intlayer маршрутизация и синтаксис приложения сохраняются.

## Что делать

Выполните следующую команду в вашем репозитории:

```bash
npx intlayer init --interactive
```

Это создаст `intlayer.config.ts`. В вашем `next.config.ts`, используйте обертку плагина для беспрепятственного впрыскивания псевдонимов `next-intl` в `@intlayer/next-intl`.

```typescript fileName="next.config.ts"
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {};

export default withIntlayer(nextConfig);
```

## Что происходит под капотом

Обертка bundler перенаправляет `next-intl`, `/server`, `/routing`, `/navigation` и `/middleware` на `@intlayer/next-intl`, поэтому `Link`, `redirect` и `usePathname` тоже берутся из адаптера. Импорты, оставленные как `next-intl`, сохраняют его типы: переименуйте их в `@intlayer/next-intl`, чтобы типизировать ключи по вашим словарям.

- **ICU runtime:** Множественные формы (`=0`, `one`, `other`), select/selectordinal, `#` и форматируемые аргументы (`{ts, date, long}`) работают: правило контента преобразует их при сборке, а адаптер вычисляет.
- **`useTranslations()` & `getTranslations()`:** Без namespace первый сегмент ключа задаёт словарь. Вложенный namespace (`about.counter`) разделяется на словарь и префикс ключа.
- **Форматирование Rich:** `t.rich()` возвращает узлы React, а `t.markup()` строку, в обоих случаях из разметки `<tag>chunks</tag>`.
- **`useFormatter`:** `relativeTime`, `list`, `dateTimeRange` и остальные форматтеры используют нативный `Intl`. Именованные форматы берутся из `formats`, переданных в `createFormatter`, а не из конфигурации next-intl.

> Чтобы понять, откуда взялись эти библиотеки, прочитайте историю i18n в JavaScript.

- [История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)
