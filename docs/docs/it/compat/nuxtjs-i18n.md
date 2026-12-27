---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/nuxtjs-i18n: adattatore di compatibilità per @nuxtjs/i18n"
description: "Mantieni il tuo codice @nuxtjs/i18n e servilo con Intlayer: installa @intlayer/nuxtjs-i18n, reindirizza gli import e scopri cosa cambia l'adattatore dietro le quinte."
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

# @intlayer/nuxtjs-i18n: adattatore di compatibilità per @nuxtjs/i18n

`@intlayer/nuxtjs-i18n` è un modulo Nuxt che sostituisce `@nuxtjs/i18n` per passare la tua app a Intlayer.

## Cosa fare

Per inizializzare il progetto, esegui:

```bash
npx intlayer init --interactive
```

Questo crea `intlayer.config.ts`. Sostituisci poi `@nuxtjs/i18n` con `@intlayer/nuxtjs-i18n` nell'array `modules` di `nuxt.config.ts`.

```diff fileName="nuxt.config.ts"
  export default defineNuxtConfig({
-   modules: ["@nuxtjs/i18n"],
+   modules: ["@intlayer/nuxtjs-i18n"],
  });
```

## Cosa fa dietro le quinte

`@nuxtjs/i18n` wraps `vue-i18n` while providing Nuxt-specific routing composables (`useLocalePath`, `useSwitchLocalePath`, `<NuxtLinkLocale>`).

- **Translations:** Se ne occupa il composer di `@intlayer/vue-i18n` (formati `vue-i18n`, plurali con pipe, reattività). Il modulo auto-importa `useI18n()` e crea un alias per `#i18n`, ma non per `vue-i18n`: rinomina quegli import in `@intlayer/vue-i18n`.
- **Routing:** Mirrors the routing composables using Intlayer's localized URL helpers.
- **Configuration:** Locale, locale predefinita e routing provengono da `intlayer.config.ts`; una chiave `i18n` rimasta in `nuxt.config.ts` viene ignorata.

> Per capire da dove vengono queste librerie, leggi la storia dell'i18n in JavaScript.

- [La storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)

## Domande frequenti

<FAQ>

<Question title="Come corrispondono le strategie di `@nuxtjs/i18n` alle modalità di routing di Intlayer?">

Imposta `routing.mode` in `intlayer.config.ts` al posto di `strategy`:

| `strategy`              | `routing.mode`      |
| ----------------------- | ------------------- |
| `prefix`                | `prefix-all`        |
| `prefix_except_default` | `prefix-no-default` |
| `no_prefix`             | `no-prefix`         |

Intlayer offre anche la modalità `search-params`, che l'adattatore riporta come `no_prefix`.

</Question>

<Question title="`defineI18nRoute` funziona ancora per i path di pagina localizzati?">

La chiamata compila ma non fa nulla, quindi le pagine esistenti non si rompono. Dichiara i path localizzati nell'impostazione `routing.rewrite` di `intlayer.config.ts`, descritta in [rewrite URL personalizzati](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/custom_url_rewrites.md). Anche `useSetI18nParams()` è un no-op, e i cataloghi di messaggi definiti tramite `i18n.config.ts` non vengono mai caricati.

</Question>

<Question title="Posso mantenere i miei file `locales/*.json` in Nuxt con Intlayer?">

Sì. Dichiara una [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) con `format: "vue-i18n"` e un path come `./locales/${locale}.json`. Intlayer compila i file in dizionari in fase di build e li osserva durante lo sviluppo. Le voci di lazy loading nella chiave `i18n` di `nuxt.config.ts` non vengono più lette, quindi la regola le sostituisce.

</Question>

</FAQ>
