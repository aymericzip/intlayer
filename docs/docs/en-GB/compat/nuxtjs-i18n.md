---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/nuxtjs-i18n: Compat Adapter for @nuxtjs/i18n"
description: "Keep your @nuxtjs/i18n code and serve it from Intlayer: install @intlayer/nuxtjs-i18n, alias the imports, and see what the adapter changes under the hood."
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

# @intlayer/nuxtjs-i18n: Compat Adapter for @nuxtjs/i18n

`@intlayer/nuxtjs-i18n` is a Nuxt module that replaces `@nuxtjs/i18n` to move your app to Intlayer.

## What to do

To initialise the project, run:

```bash
npx intlayer init --interactive
```

This creates `intlayer.config.ts`. Then replace `@nuxtjs/i18n` with `@intlayer/nuxtjs-i18n` in the `modules` array of `nuxt.config.ts`.

## What it does under the hood

`@nuxtjs/i18n` wraps `vue-i18n` whilst providing Nuxt-specific routing composables (`useLocalePath`, `useSwitchLocalePath`, `<NuxtLinkLocale>`).

- **Translations:** The `@intlayer/vue-i18n` composer handles them (`vue-i18n` formats, pipe plurals, reactivity). The module auto-imports `useI18n()` and aliases `#i18n`, but not `vue-i18n`: rename those imports to `@intlayer/vue-i18n`.
- **Routing:** Mirrors the routing composables using Intlayer's localised URL helpers.
- **Configuration:** Locales, default locale and routing come from `intlayer.config.ts`; a remaining `i18n` key in `nuxt.config.ts` is ignored.

> To understand where these libraries come from, read the history of JavaScript i18n.

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/history_of_i18n.md)
