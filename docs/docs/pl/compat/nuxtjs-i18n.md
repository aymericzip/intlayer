---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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

```diff fileName="nuxt.config.ts"
  export default defineNuxtConfig({
-   modules: ["@nuxtjs/i18n"],
+   modules: ["@intlayer/nuxtjs-i18n"],
  });
```

## Co się dzieje za kulisami

`@nuxtjs/i18n` opakuje `vue-i18n` przy jednoczesnym zapewnieniu composables specyficznych dla Nuxt (`useLocalePath`, `useSwitchLocalePath`, `<NuxtLinkLocale>`).

- **Tłumaczenia:** Obsługuje je composer z `@intlayer/vue-i18n` (formaty `vue-i18n`, liczby mnogie z pipe, reaktywność). Moduł auto-importuje `useI18n()` i tworzy alias `#i18n`, ale nie dla `vue-i18n`: zmień te importy na `@intlayer/vue-i18n`.
- **Routing:** Odzwierciedla composables routingu używając pomocników URL zlokalizowanych przez Intlayer.
- **Konfiguracja:** Locale, locale domyślne i routing pochodzą z `intlayer.config.ts`; pozostały klucz `i18n` w `nuxt.config.ts` jest ignorowany.

> Aby zrozumieć, skąd wzięły się te biblioteki, przeczytaj historię i18n w JavaScript.

- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)

## Często Zadawane Pytania

<FAQ>

<Question title="Jak strategie `@nuxtjs/i18n` odpowiadają trybom routingu Intlayer?">

Ustaw `routing.mode` w `intlayer.config.ts` zamiast `strategy`:

| `strategy`              | `routing.mode`      |
| ----------------------- | ------------------- |
| `prefix`                | `prefix-all`        |
| `prefix_except_default` | `prefix-no-default` |
| `no_prefix`             | `no-prefix`         |

Intlayer oferuje też tryb `search-params`, który adapter raportuje jako `no_prefix`.

</Question>

<Question title="Czy `defineI18nRoute` nadal działa dla zlokalizowanych ścieżek stron?">

Wywołanie się kompiluje, ale nic nie robi, więc istniejące strony się nie psują. Zlokalizowane ścieżki zadeklaruj w ustawieniu `routing.rewrite` w `intlayer.config.ts`, opisanym w [niestandardowych przepisaniach URL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/custom_url_rewrites.md). `useSetI18nParams()` też nic nie robi, a katalogi komunikatów zdefiniowane przez `i18n.config.ts` nigdy nie są ładowane.

</Question>

<Question title="Czy mogę zachować pliki `locales/*.json` w Nuxt z Intlayer?">

Tak. Zadeklaruj [regułę treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) z `format: "vue-i18n"` i ścieżką taką jak `./locales/${locale}.json`. Intlayer kompiluje pliki do słowników w czasie budowania i obserwuje je w trybie developerskim. Wpisy lazy loading w kluczu `i18n` w `nuxt.config.ts` nie są już czytane, więc reguła je zastępuje.

</Question>

</FAQ>
