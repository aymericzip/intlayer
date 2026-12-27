---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-i18next: адаптер совместимости для next-i18next"
description: "Сохраните код на next-i18next и обслуживайте его через Intlayer: установите @intlayer/next-i18next, настройте алиасы импортов и узнайте, что адаптер меняет под капотом."
keywords:
  - next-i18next
  - nextjs
  - intlayer
  - миграция
  - compat
slugs:
  - doc
  - compatibility
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Плагин переименован в `createNextI18n()`"
  - version: 9.13.0
    date: 2026-12-22
    changes: "Описано определение языка в `getT` на Next.js 14 и 15, а также build-callers для `getT`, `useT` и `<Trans>`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Инициализация истории"
author: aymericzip
---

# @intlayer/next-i18next: адаптер совместимости для next-i18next

Для полного и подробного пошагового учебника см. наше полное [руководство по миграции next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_next-i18next_to_intlayer.md).

- [руководство по миграции next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_next-i18next_to_intlayer.md)

Адаптер охватывает и Pages Router, и App Router, а ваш код `next-i18next` остаётся без изменений.

## Что делать

Чтобы начать, запустите:

```bash
npx intlayer init --interactive
```

Это создает требуемый файл настройки Intlayer. Чтобы переключиться на Intlayer за кулисами, обновите ваш `next.config.ts`:

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
+ import { createNextI18n } from "@intlayer/next-i18next/plugin";

+ const withIntlayer = createNextI18n();
+
  const nextConfig: NextConfig = {}; // Pages Router: { i18n }

- export default nextConfig;
+ export default withIntlayer(nextConfig);
```

## Что происходит под капотом

`createNextI18n` компонует встроенное поведение Next.js вместе с основным плагином `next-intlayer`, вводя все необходимые псевдонимы Webpack/Turbopack для `next-i18next`, `react-i18next` и `i18next`.

- **`serverSideTranslations` & `appWithTranslation`:** `appWithTranslation` оборачивает ваш `App` в `IntlayerProvider`. `serverSideTranslations` не загружает JSON в props страницы, так как словари компилируются при сборке: он только возвращает структуру `_nextI18Next`, которую ожидают ваши страницы.
- **Клиентские хуки:** Немедленно делегирует на `@intlayer/react-i18next`, сохраняя все возможности форматирования, множественного числа и вложенных пространств имён.
- **`getT` (App Router):** язык берётся из опции `lng`, затем из root param `localeParamName`, заголовка `headerName`, cookie `cookieName`, локали, которую определяет `next-intlayer` (заголовок `x-intlayer-locale`, cookie локали, `Accept-Language`), и в конце из `fallbackLng`. Плагин включает root params только там, где Next.js предоставляет `next/root-params`: в Next.js 16 или в Next.js 15 с `experimental.rootParams` / `cacheComponents`. В Next.js 14, а также в 15 без этого флага, `getT` никогда не импортирует этот модуль, поэтому сборке не нужны обходные пути: передайте `lng` или позвольте proxy установить заголовок локали.
- **Оптимизация сборки:** сборка знает `getT`, `useT` и `<Trans>` из `next-i18next/server` и `next-i18next/client` и сохраняет и сокращает их словари так же, как для `useIntlayer`.

> Чтобы понять, откуда взялись эти библиотеки, прочитайте историю i18n в JavaScript.

- [История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)

## Часто задаваемые вопросы

<FAQ>

<Question title="Нужны ли ещё `public/locales` и `next-i18next.config.js` при использовании Intlayer?">

Можно оставить и то и другое. [Content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md) с `format: "i18next"` читает JSON-файлы из `public/locales` во время сборки. Плагин считывает `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` и `interpolation.escapeValue` из `next-i18next.config.js` и встраивает их, так что страницы сохраняют эти настройки.

</Question>

<Question title="Как сменить язык в App Router с `@intlayer/next-i18next`?">

Как и раньше, используйте `useChangeLanguage` из `next-i18next/client`. Он записывает cookie языка (по умолчанию `i18next`), переключает язык на клиенте и вызывает `router.refresh()`, чтобы Server Components отрендерились заново. URL не меняется.

```tsx
const changeLanguage = useChangeLanguage();

<button onClick={() => changeLanguage("de")}>Deutsch</button>;
```

</Question>

<Question title="Работает ли адаптер `next-i18next` с Turbopack и webpack?">

Да. `createNextI18n()` прописывает алиасы для `next-i18next`, `react-i18next` и `i18next` и в `turbopack.resolveAlias`, и в webpack `resolve.alias`, а также добавляет эти пакеты в `transpilePackages`. Последний шаг нужен Pages Router, иначе Node загрузил бы на сервере оригинальную библиотеку. Ваша функция `webpack` по-прежнему выполняется.

</Question>

</FAQ>
