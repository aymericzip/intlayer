---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/nuxtjs-i18n: адаптер совместимости для @nuxtjs/i18n"
description: "Сохраните код на @nuxtjs/i18n и обслуживайте его через Intlayer: установите @intlayer/nuxtjs-i18n, настройте алиасы импортов и узнайте, что адаптер меняет под капотом."
keywords:
  - nuxtjs-i18n
  - nuxt
  - vue
  - intlayer
  - миграция
  - compat
slugs:
  - doc
  - compatibility
  - nuxtjs-i18n
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "Инициализация истории"
author: aymericzip
---

# @intlayer/nuxtjs-i18n: адаптер совместимости для @nuxtjs/i18n

`@intlayer/nuxtjs-i18n` это модуль Nuxt, который заменяет `@nuxtjs/i18n` и переводит приложение на Intlayer.

## Что делать

Чтобы инициализировать проект, запустите:

```bash
npx intlayer init --interactive
```

Это создаст `intlayer.config.ts`. Затем замените `@nuxtjs/i18n` на `@intlayer/nuxtjs-i18n` в массиве `modules` в `nuxt.config.ts`.

```diff fileName="nuxt.config.ts"
  export default defineNuxtConfig({
-   modules: ["@nuxtjs/i18n"],
+   modules: ["@intlayer/nuxtjs-i18n"],
  });
```

## Что происходит под капотом

`@nuxtjs/i18n` оборачивает `vue-i18n` при этом предоставляя composables, специфичные для Nuxt (`useLocalePath`, `useSwitchLocalePath`, `<NuxtLinkLocale>`).

- **Переводы:** Их обрабатывает composer из `@intlayer/vue-i18n` (форматы `vue-i18n`, множественные формы через pipe, реактивность). Модуль авто-импортирует `useI18n()` и создаёт alias `#i18n`, но не `vue-i18n`: переименуйте такие импорты в `@intlayer/vue-i18n`.
- **Маршрутизация:** Отражает composables маршрутизации, используя помощников локализованного URL Intlayer.
- **Конфигурация:** Локали, локаль по умолчанию и маршрутизация берутся из `intlayer.config.ts`; оставшийся ключ `i18n` в `nuxt.config.ts` игнорируется.

> Чтобы понять, откуда взялись эти библиотеки, прочитайте историю i18n в JavaScript.

- [История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)

## Часто задаваемые вопросы

<FAQ>

<Question title="Как стратегии `@nuxtjs/i18n` соотносятся с режимами маршрутизации Intlayer?">

Вместо `strategy` задайте `routing.mode` в `intlayer.config.ts`:

| `strategy`              | `routing.mode`      |
| ----------------------- | ------------------- |
| `prefix`                | `prefix-all`        |
| `prefix_except_default` | `prefix-no-default` |
| `no_prefix`             | `no-prefix`         |

В Intlayer есть ещё режим `search-params`, который адаптер сообщает как `no_prefix`.

</Question>

<Question title="Работает ли `defineI18nRoute` для локализованных путей страниц?">

Вызов компилируется, но ничего не делает, поэтому существующие страницы не ломаются. Объявляйте локализованные пути в настройке `routing.rewrite` файла `intlayer.config.ts`, описанной в разделе [пользовательские переписывания URL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/custom_url_rewrites.md). `useSetI18nParams()` тоже ничего не делает, а каталоги сообщений, заданные через `i18n.config.ts`, никогда не загружаются.

</Question>

<Question title="Можно ли оставить файлы `locales/*.json` в Nuxt при использовании Intlayer?">

Да. Объявите [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md) с `format: "vue-i18n"` и путём вроде `./locales/${locale}.json`. Intlayer компилирует файлы в словари во время сборки и следит за ними в режиме разработки. Записи lazy loading в ключе `i18n` файла `nuxt.config.ts` больше не читаются, так что правило их заменяет.

</Question>

</FAQ>
