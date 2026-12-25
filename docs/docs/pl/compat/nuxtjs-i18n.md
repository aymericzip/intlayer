---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/nuxtjs-i18n: adapter zgodności dla @nuxtjs/i18n"
description: "Zachowaj kod @nuxtjs/i18n i serwuj go przez Intlayer: zainstaluj @intlayer/nuxtjs-i18n, ustaw aliasy importów i zobacz, co adapter zmienia pod spodem."
keywords:
  - nuxtjs-i18n
  - nuxt
  - vue
  - intlayer
  - migracja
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

# @intlayer/nuxtjs-i18n: adapter zgodności dla @nuxtjs/i18n

`@intlayer/nuxtjs-i18n` to moduł Nuxt, który zastępuje `@nuxtjs/i18n`, aby przenieść aplikację na Intlayer.

## Co zrobić

Aby zainicjować projekt, uruchom:

```bash
npx intlayer init --interactive
```

To tworzy `intlayer.config.ts`. Następnie zastąp `@nuxtjs/i18n` przez `@intlayer/nuxtjs-i18n` w tablicy `modules` w `nuxt.config.ts`.

## Co się dzieje za kulisami

`@nuxtjs/i18n` opakuje `vue-i18n` przy jednoczesnym zapewnieniu composables specyficznych dla Nuxt (`useLocalePath`, `useSwitchLocalePath`, `<NuxtLinkLocale>`).

- **Tłumaczenia:** Obsługuje je composer z `@intlayer/vue-i18n` (formaty `vue-i18n`, liczby mnogie z pipe, reaktywność). Moduł auto-importuje `useI18n()` i tworzy alias `#i18n`, ale nie dla `vue-i18n`: zmień te importy na `@intlayer/vue-i18n`.
- **Routing:** Odzwierciedla composables routingu używając pomocników URL zlokalizowanych przez Intlayer.
- **Konfiguracja:** Locale, locale domyślne i routing pochodzą z `intlayer.config.ts`; pozostały klucz `i18n` w `nuxt.config.ts` jest ignorowany.

> Aby zrozumieć, skąd wzięły się te biblioteki, przeczytaj historię i18n w JavaScript.

- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)
