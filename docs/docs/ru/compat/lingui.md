---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Миграция с Lingui на Intlayer"
description: "Узнайте, как перенести ваше приложение с Lingui на Intlayer, используя адаптер совместимости."
keywords:
  - lingui
  - intlayer
  - миграция
  - compat
slugs:
  - doc
  - compatibility
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Добавлена настройка для Astro"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Инициализация истории"
author: aymericzip
---

# Миграция с Lingui на Intlayer

При переходе с Lingui на Intlayer вы сохраняете рабочий процесс с макросами: макросы остаются, а сообщения предоставляет JSON-компиляция Intlayer.

## Что делать

Чтобы начать, инициализируйте Intlayer в вашем проекте:

```bash
npx intlayer init --interactive
```

Это создает ваш `intlayer.config.ts`. Оставьте `@lingui/babel-plugin-lingui-macro` / `@lingui/swc-plugin` в сборке, чтобы он запускался _перед_ компилятором Intlayer. Затем добавьте `lingui()` из `@intlayer/lingui/plugin` в конфигурацию Vite: он задает псевдонимы `@lingui/core` и `@lingui/react` на `@intlayer/lingui`.

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

### Astro

В Astro используйте интеграцию из `astro-intlayer/compat`. Она заменяет `intlayer()` и Vite-плагин, а импорты `@lingui/*` остаются без изменений:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
  import babel from "@rolldown/plugin-babel";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), lingui()],
    vite: {
      // Compiles the Lingui macros
-     plugins: [lingui(), babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
+     plugins: [babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
    },
  });
```

## Что происходит под капотом

Lingui использует макросы (такие как `` t`Hello ${name}` `` и `<Trans>`), которые компилируются в вызовы runtime, такие как `i18n._(id, values)`.

Под капотом:

- **Макросы:** Они компилируются как раньше, поэтому исходный код не меняется.
- **Перевод runtime:** Подмененный псевдонимом `i18n._()` читает словари Intlayer, которые [правило контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md) строит из ваших каталогов. Используйте явные id сообщений: id, сгенерированные из исходного текста, не разрешаются по каталогам.
- **Возможности ICU:** ICU-парсер Intlayer обрабатывает plural, select и другие варианты ICU с тем же результатом рендеринга.

> Чтобы понять, откуда взялись эти библиотеки, прочитайте историю i18n в JavaScript.

- [История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)

Пошаговая настройка описана в [руководстве по миграции с Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_lingui_to_intlayer.md).

## Часто задаваемые вопросы

<FAQ>

<Question title="Можно ли оставить каталоги Lingui `.po` при использовании Intlayer?">

Да. Объявите [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md) с `format: "lingui"`. Файл вроде `locales/en/messages.po` станет словарём `messages`, а JSON-каталоги из `@lingui/format-json` работают с тем же правилом.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "lingui",
    content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
  },
],
```

</Question>

<Question title="Работает ли `i18n.load()` после перехода на `@intlayer/lingui`?">

Да, как fallback. Сообщения, переданные в `i18n.load()` или `loadAndActivate()`, используются, когда id отсутствует в скомпилированных словарях, а словари имеют приоритет. Эти каталоги всё равно попадают в бандл, и адаптер выводит предупреждение в режиме разработки, поэтому уберите их импорты, когда content rule начнёт их покрывать.

</Question>

<Question title="Почему приложение показывает исходное сообщение вместо перевода?">

Id не найден, поэтому адаптер возвращается к `message`, написанному в коде, а затем к самому id. Обычная причина - id, сгенерированный из исходного текста. Задайте каждому сообщению явный id, совпадающий с каталогом, например `t({ id: "hero.title", message: "Welcome" })` или `<Trans id="hero.title">`.

</Question>

</FAQ>
