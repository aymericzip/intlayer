---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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

```diff fileName="nuxt.config.ts"
  export default defineNuxtConfig({
-   modules: ["@nuxtjs/i18n"],
+   modules: ["@intlayer/nuxtjs-i18n"],
  });
```

## Ce qu'il fait sous le capot

`@nuxtjs/i18n` wraps `vue-i18n` tout en fournissant des composables de routage spécifiques à Nuxt (`useLocalePath`, `useSwitchLocalePath`, `<NuxtLinkLocale>`).

- **Translations :** Le composer de `@intlayer/vue-i18n` les gère (formats `vue-i18n`, pluriels avec pipe, réactivité). Le module auto-importe `useI18n()` et crée un alias pour `#i18n`, mais pas pour `vue-i18n` : renommez ces imports en `@intlayer/vue-i18n`.
- **Routing :** Reproduit les composables de routage en utilisant les helpers d'URL localisées d'Intlayer.
- **Configuration :** Les locales, la locale par défaut et le routage viennent de `intlayer.config.ts` ; une clé `i18n` restante dans `nuxt.config.ts` est ignorée.

> Pour comprendre d'où viennent ces bibliothèques, lisez l'histoire de l'i18n en JavaScript.

- [L'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)

## Questions fréquentes

<FAQ>

<Question title="Comment les strategies de `@nuxtjs/i18n` correspondent-elles aux modes de routage Intlayer ?">

Définissez `routing.mode` dans `intlayer.config.ts` à la place de `strategy` :

| `strategy`              | `routing.mode`      |
| ----------------------- | ------------------- |
| `prefix`                | `prefix-all`        |
| `prefix_except_default` | `prefix-no-default` |
| `no_prefix`             | `no-prefix`         |

Intlayer propose aussi un mode `search-params`, que l'adaptateur signale comme `no_prefix`.

</Question>

<Question title="`defineI18nRoute` fonctionne-t-il encore pour les chemins de page localisés ?">

L'appel compile mais ne fait rien, les pages existantes ne cassent donc pas. Déclarez les chemins localisés dans l'option `routing.rewrite` de `intlayer.config.ts`, décrite dans les [réécritures d'URL personnalisées](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/custom_url_rewrites.md). `useSetI18nParams()` ne fait rien non plus, et les catalogues de messages définis via `i18n.config.ts` ne sont jamais chargés.

</Question>

<Question title="Puis-je garder mes fichiers `locales/*.json` dans Nuxt avec Intlayer ?">

Oui. Déclarez une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) avec `format: "vue-i18n"` et un chemin comme `./locales/${locale}.json`. Intlayer compile les fichiers en dictionnaires au build et les surveille en développement. Les entrées de lazy loading de la clé `i18n` de `nuxt.config.ts` ne sont plus lues, la règle les remplace donc.

</Question>

</FAQ>
