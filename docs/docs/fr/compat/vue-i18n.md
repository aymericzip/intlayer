---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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
  - version: 10.0.0
    date: 2026-12-27
    changes: "Renommage du plugin en `vueI18n()`"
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

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import vue from "@vitejs/plugin-vue";
+ import vueI18n from "@intlayer/vue-i18n/plugin";

  export default defineConfig({
-   plugins: [vue()],
+   plugins: [vue(), vueI18n()],
  });
```

### Astro

Avec Astro, utilisez l'intégration de `astro-intlayer/compat`. Elle remplace `intlayer()` et le plugin Vite, et vos imports `vue-i18n` restent tels quels :

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import vue from "@astrojs/vue";
+ import { vueI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [vue()],
+   integrations: [vue(), vueI18n()],
  });
```

## Ce qu'il fait sous le capot

Le `vueI18n()` injecte un alias de module dans votre bundler. Tout import de `vue-i18n` dans votre codebase sera transparemment redirigé vers `@intlayer/vue-i18n`.

**Sous le capot, l'adaptateur gère la syntaxe complexe de `vue-i18n` nativement :**

- **Interpolation & Pluriels :** Résout les interpolations `{name}` et les listes `{0}`. Les pluriels avec pipe (`"car | cars"`) sont convertis en nœuds d'énumération/pluriel Intlayer basés sur la sémantique positionnelle.
- **Formats :** Les fonctions comme `d()` et `n()` wrappent `Intl` sous le capot, en respectant les `datetimeFormats` et `numberFormats` définis dans vos options.
- **État Global & Local :** `global.locale` est mappé à un `WritableComputedRef` supporté par le client Intlayer, donc la réactivité se comporte exactement comme prévu (par exemple `locale.value = 'fr'`).
- **Directives :** La directive `v-t` est enregistrée et fonctionne normalement.

Votre application s'affiche comme avant, avec le contenu de vos dictionnaires Intlayer, un bundle mieux optimisé et l'intégration Studio. Les clés sont vérifiées par TypeScript dès que vous importez `useI18n` depuis `@intlayer/vue-i18n` et passez un `namespace`.

> Pour comprendre d'où viennent ces bibliothèques, lisez l'histoire de l'i18n en JavaScript.

- [L'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)

## Questions fréquentes

<FAQ>

<Question title="Puis-je garder mes fichiers de locale JSON vue-i18n avec Intlayer ?">

Oui. Déclarez une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) avec `format: "vue-i18n"`, qui analyse les placeholders `{name}` et les pluriels à pipes. Intlayer lit les fichiers au build et les surveille en développement.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "vue-i18n",
    content: ({ locale }) => `./src/locales/${locale}.json`,
  },
],
```

</Question>

<Question title="Que devient l'option `messages` de `createI18n()` ?">

L'adaptateur la lit toujours comme fallback de recherche, une application partiellement migrée continue donc de s'afficher. Ces imports JSON restent dans votre bundle, supprimez-les une fois que vos dictionnaires couvrent les mêmes clés. Les setters runtime comme `setLocaleMessage()` et `mergeLocaleMessage()` se contentent d'afficher un warning, car les dictionnaires sont compilés au build.

</Question>

<Question title="La Legacy API (`$t`, `this.$i18n`) fonctionne-t-elle avec `@intlayer/vue-i18n` ?">

Oui. `app.use(i18n)` enregistre `$t`, `$tc`, `$te`, `$tm`, `$rt`, `$d`, `$n` et `$i18n` sur l'application, ainsi que les composants `<i18n-t>`, `<i18n-n>` et `<i18n-d>` et la directive `v-t`. Définir `this.$i18n.locale` change la locale via le client Intlayer, les deux API partagent donc une seule langue active.

</Question>

</FAQ>
