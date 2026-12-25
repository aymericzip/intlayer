---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/nuxtjs-i18n : adaptateur de compatibilité pour @nuxtjs/i18n"
description: "Conservez votre code @nuxtjs/i18n et servez-le avec Intlayer : installez @intlayer/nuxtjs-i18n, redirigez les imports et découvrez ce que l'adaptateur change en coulisses."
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

# @intlayer/nuxtjs-i18n : adaptateur de compatibilité pour @nuxtjs/i18n

`@intlayer/nuxtjs-i18n` est un module Nuxt qui remplace `@nuxtjs/i18n` pour passer votre application à Intlayer.

## À faire

Pour initialiser le projet, exécutez :

```bash
npx intlayer init --interactive
```

Cela crée `intlayer.config.ts`. Remplacez ensuite `@nuxtjs/i18n` par `@intlayer/nuxtjs-i18n` dans le tableau `modules` de `nuxt.config.ts`.

## Ce qu'il fait sous le capot

`@nuxtjs/i18n` wraps `vue-i18n` tout en fournissant des composables de routage spécifiques à Nuxt (`useLocalePath`, `useSwitchLocalePath`, `<NuxtLinkLocale>`).

- **Translations :** Le composer de `@intlayer/vue-i18n` les gère (formats `vue-i18n`, pluriels avec pipe, réactivité). Le module auto-importe `useI18n()` et crée un alias pour `#i18n`, mais pas pour `vue-i18n` : renommez ces imports en `@intlayer/vue-i18n`.
- **Routing :** Reproduit les composables de routage en utilisant les helpers d'URL localisées d'Intlayer.
- **Configuration :** Les locales, la locale par défaut et le routage viennent de `intlayer.config.ts` ; une clé `i18n` restante dans `nuxt.config.ts` est ignorée.

> Pour comprendre d'où viennent ces bibliothèques, lisez l'histoire de l'i18n en JavaScript.

- [L'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)
