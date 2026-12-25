---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/vue-i18n : adaptateur de compatibilité pour vue-i18n"
description: "Conservez votre code vue-i18n et servez-le avec Intlayer : installez @intlayer/vue-i18n, redirigez les imports et découvrez ce que l'adaptateur change en coulisses."
keywords:
  - vue-i18n
  - vue
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - vue-i18n
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "Initialisation de l'historique"
author: aymericzip
---

# @intlayer/vue-i18n : adaptateur de compatibilité pour vue-i18n

Si votre application utilise `vue-i18n`, l'adaptateur de compatibilité reproduit son API : vous passez à Intlayer sans réécrire vos composants ni vos hooks de traduction.

## Que faire

Pour commencer, exécutez simplement la commande d'initialisation dans votre projet :

```bash
npx intlayer init --interactive
```

Cela crée `intlayer.config.ts`. Ajoutez ensuite le plugin Intlayer à votre configuration Vite pour rediriger les imports `vue-i18n`, et conservez `createI18n()` et `app.use(i18n)` : ils enregistrent `$t`, `<i18n-t>` et `v-t`.

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vueI18nVitePlugin from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

## Ce qu'il fait sous le capot

Le `vueI18nVitePlugin` injecte un alias de module dans votre bundler. Tout import de `vue-i18n` dans votre codebase sera transparemment redirigé vers `@intlayer/vue-i18n`.

**Sous le capot, l'adaptateur gère la syntaxe complexe de `vue-i18n` nativement :**

- **Interpolation & Pluriels :** Résout les interpolations `{name}` et les listes `{0}`. Les pluriels avec pipe (`"car | cars"`) sont convertis en nœuds d'énumération/pluriel Intlayer basés sur la sémantique positionnelle.
- **Formats :** Les fonctions comme `d()` et `n()` wrappent `Intl` sous le capot, en respectant les `datetimeFormats` et `numberFormats` définis dans vos options.
- **État Global & Local :** `global.locale` est mappé à un `WritableComputedRef` supporté par le client Intlayer, donc la réactivité se comporte exactement comme prévu (par exemple `locale.value = 'fr'`).
- **Directives :** La directive `v-t` est enregistrée et fonctionne normalement.

Votre application s'affiche comme avant, avec le contenu de vos dictionnaires Intlayer, un bundle mieux optimisé et l'intégration Studio. Les clés sont vérifiées par TypeScript dès que vous importez `useI18n` depuis `@intlayer/vue-i18n` et passez un `namespace`.

> Pour comprendre d'où viennent ces bibliothèques, lisez l'histoire de l'i18n en JavaScript.

- [L'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)
