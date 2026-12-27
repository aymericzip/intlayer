---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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
  - version: 10.0.0
    date: 2026-12-27
    changes: "Плагин переименован в `createNextIntl()`"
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

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
- import createNextIntlPlugin from "next-intl/plugin";
+ import { createNextIntl } from "@intlayer/next-intl/plugin";

- const withNextIntl = createNextIntlPlugin();
+ const withIntlayer = createNextIntl();

  const nextConfig: NextConfig = {};

- export default withNextIntl(nextConfig);
+ export default withIntlayer(nextConfig);
```

## Что происходит под капотом

Обертка bundler перенаправляет `next-intl`, `/server`, `/routing`, `/navigation` и `/middleware` на `@intlayer/next-intl`, поэтому `Link`, `redirect` и `usePathname` тоже берутся из адаптера. Импорты, оставленные как `next-intl`, сохраняют его типы: переименуйте их в `@intlayer/next-intl`, чтобы типизировать ключи по вашим словарям.

- **ICU runtime:** Множественные формы (`=0`, `one`, `other`), select/selectordinal, `#` и форматируемые аргументы (`{ts, date, long}`) работают: правило контента преобразует их при сборке, а адаптер вычисляет.
- **`useTranslations()` & `getTranslations()`:** Без namespace первый сегмент ключа задаёт словарь. Вложенный namespace (`about.counter`) разделяется на словарь и префикс ключа.
- **Форматирование Rich:** `t.rich()` возвращает узлы React, а `t.markup()` строку, в обоих случаях из разметки `<tag>chunks</tag>`.
- **`useFormatter`:** `relativeTime`, `list`, `dateTimeRange` и остальные форматтеры используют нативный `Intl`. Именованные форматы берутся из `formats`, переданных в `createFormatter`, а не из конфигурации next-intl.

> Чтобы понять, откуда взялись эти библиотеки, прочитайте историю i18n в JavaScript.

- [История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)

## Часто задаваемые вопросы

<FAQ>

<Question title="Работает ли middleware next-intl вместе с Intlayer?">

Да. `createMiddleware` из адаптера запускает proxy Intlayer и также записывает cookie `NEXT_LOCALE`. Аргумент `routing` принимается, но игнорируется: локали, локаль по умолчанию и режим URL берутся из `intlayer.config.ts`, поэтому объявляйте их там. Если вы задали собственный `routing.storage`, он заменяет значение плагина по умолчанию `NEXT_LOCALE`.

</Question>

<Question title="Можно ли оставить файлы `messages/en.json` от next-intl?">

Да. Объявите [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md) с `format: "next-intl"`, которое разбирает ICU-плейсхолдеры вроде `{count, plural, one {# item} other {# items}}`. При одном файле на локаль каждый ключ верхнего уровня является namespace.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "next-intl",
    content: ({ locale }) => `./messages/${locale}.json`,
  },
],
```

</Question>

<Question title="Почему ключи `useTranslations` не проверяются по типам после миграции с next-intl?">

Плагин подменяет `next-intl` на `@intlayer/next-intl` алиасом только во время сборки, а TypeScript не следует алиасам бандлера. Файл, который всё ещё импортирует из `next-intl`, сохраняет исходные типы. Замените импорт на `@intlayer/next-intl` (или `@intlayer/next-intl/server`), чтобы namespaces и ключи проверялись по вашим словарям Intlayer.

</Question>

</FAQ>
