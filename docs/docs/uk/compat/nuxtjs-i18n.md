---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/nuxtjs-i18n: адаптер сумісності для @nuxtjs/i18n"
description: "Збережіть код на @nuxtjs/i18n і обслуговуйте його через Intlayer: встановіть @intlayer/nuxtjs-i18n, налаштуйте аліаси імпортів і дізнайтеся, що адаптер змінює під капотом."
keywords:
  - nuxtjs-i18n
  - nuxt
  - vue
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - nuxtjs-i18n
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/nuxtjs-i18n: адаптер сумісності для @nuxtjs/i18n

`@intlayer/nuxtjs-i18n` це модуль Nuxt, який замінює `@nuxtjs/i18n` і переводить вашу програму на Intlayer.

## Що робити

Щоб ініціалізувати проект, запустіть:

```bash
npx intlayer init --interactive
```

Це створить `intlayer.config.ts`. Потім замініть `@nuxtjs/i18n` на `@intlayer/nuxtjs-i18n` у масиві `modules` у `nuxt.config.ts`.

## Що він робить під капотом

`@nuxtjs/i18n` обгортає `vue-i18n`, надаючи Nuxt-специфічні routing composables (`useLocalePath`, `useSwitchLocalePath`, `<NuxtLinkLocale>`).

- **Translations:** Їх обробляє composer з `@intlayer/vue-i18n` (формати `vue-i18n`, множина через pipe, реактивність). Модуль авто-імпортує `useI18n()` та створює alias `#i18n`, але не `vue-i18n`: перейменуйте такі імпорти на `@intlayer/vue-i18n`.
- **Routing:** Відзеркалює routing composables, використовуючи Intlayer's localized URL helpers.
- **Configuration:** Локалі, локаль за замовчуванням і маршрутизація беруться з `intlayer.config.ts`; ключ `i18n`, що залишився в `nuxt.config.ts`, ігнорується.

> Щоб зрозуміти, звідки взялися ці бібліотеки, прочитайте історію i18n у JavaScript.

- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)
