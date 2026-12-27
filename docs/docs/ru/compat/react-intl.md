---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Миграция с React Intl на Intlayer"
description: "Узнайте, как перенести ваше приложение React с react-intl на Intlayer, используя адаптер совместимости."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - миграция
  - compat
slugs:
  - doc
  - compatibility
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Плагин переименован в `reactIntl()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Инициализация истории"
author: aymericzip
---

# Миграция с React Intl на Intlayer

Compat-адаптер поддерживает ICU MessageFormat и все компоненты `Formatted*` из `react-intl` (FormatJS), поэтому React-приложение можно перевести на Intlayer.

## Что делать

Начните с запуска команды инициализации в вашем проекте:

```bash
npx intlayer init --interactive
```

С Vite добавьте `reactIntl()`: при сборке он перенаправляет `react-intl` на `@intlayer/react-intl`. С другим сборщиком, например с Next.js, переименуйте импорты самостоятельно и добавьте плагин Intlayer для вашего сборщика (`withIntlayer` из `next-intlayer/server`).

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

### Astro

В Astro используйте интеграцию из `astro-intlayer/compat`. Она заменяет `intlayer()` и Vite-плагин, а импорты `react-intl` остаются без изменений:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactIntl } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactIntl()],
  });
```

## Что происходит под капотом

Вы сохраняете свой `IntlProvider`, но без пропа `messages`: сборка извлекает ключи, а сообщения берутся из словарей Intlayer во время выполнения. Импорты, оставленные как `react-intl`, сохраняют его типы: импортируйте из `@intlayer/react-intl`, чтобы типизировать id сообщений.

- **ICU MessageFormat:** Intlayer использует resolver `resolveMessage(..., 'icu')`, который полностью поддерживает множественное число ICU, выбор, форматирование дат/чисел и теги rich text изначально.
- **Вызовы методов и JSX:** `intl.formatMessage({ id: 'a.b' })` и `<FormattedMessage id="a.b">` идентифицируются плагинами компилятора Intlayer (`@intlayer/babel` / `@intlayer/swc`), преобразуя плоские точечные ключи, чтобы первый сегмент правильно разрешал на ключ словаря Intlayer.
- **Форматеры:** `<FormattedNumber>`, `<FormattedDate>` и т. д. переходят в встроенные `core/formatters`, используя `Intl`.

> Чтобы понять, откуда взялись эти библиотеки, прочитайте историю i18n в JavaScript.

- [История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)

Пошаговая настройка описана в [руководстве по миграции с react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_react-intl_to_intlayer.md).

## Часто задаваемые вопросы

<FAQ>

<Question title="Можно ли оставить файлы `lang/en.json` от react-intl?">

Да. Объявите [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md) с `format: "react-intl"`, указывающее на файлы вроде `./src/lang/${locale}.json`. Первый сегмент каждого id становится словарём Intlayer, так что `home.title` находится в словаре `home`. Когда Intlayer записывает переводы обратно, файл сохраняет плоскую структуру.

</Question>

<Question title="Работает ли `createIntl` вне React-компонентов с Intlayer?">

Да. `createIntl` из `@intlayer/react-intl` возвращает `IntlShape` на основе скомпилированных словарей, который можно использовать в серверном маршруте или утилите. Аргументы `messages` и `cache` принимаются, но не используются.

```ts
import { createIntl } from "@intlayer/react-intl";

const intl = createIntl({ locale: "fr" });
intl.formatMessage({ id: "home.title" });
```

</Question>

<Question title="Продолжают ли действовать `formats`, `defaultRichTextElements` и `onError`?">

Да. Передавайте их в `IntlProvider` или `createIntl`, как и раньше, вместе с `timeZone`: они применяются ко всем сообщениям и форматтерам. `messages` и `onWarn` принимаются ради совместимости API и ничего не делают, поскольку Intlayer загружает сообщения из своих словарей. Удалите JSON-импорты, которыми вы заполняли `messages`, чтобы они не попадали в бандл.

</Question>

</FAQ>
