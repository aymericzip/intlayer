---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Migrer de Svelte I18n vers Intlayer"
description: "Apprenez comment migrer votre application Svelte de svelte-i18n vers Intlayer en utilisant l'adaptateur de compatibilité."
keywords:
  - svelte-i18n
  - svelte
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Renommage du plugin en `svelteI18n()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Migrer de Svelte I18n à Intlayer

Migrer votre application Svelte de `svelte-i18n` à Intlayer prend juste un moment en utilisant l'adaptateur de compatibilité.

## Ce qu'il faut faire

Exécutez la commande d'initialisation dans votre projet :

```bash
npx intlayer init --interactive
```

Cela génère `intlayer.config.ts`. Ajoutez ensuite `svelteI18n()` de `@intlayer/svelte-i18n/plugin` à vos plugins SvelteKit / Vite : il redirige `svelte-i18n` vers `@intlayer/svelte-i18n`. Dans la règle de contenu, définissez `format: "icu"` : `init` écrit actuellement `i18next`, qui affiche `{name}` comme du texte brut.

```diff fileName="vite.config.ts"
  import { sveltekit } from "@sveltejs/kit/vite";
  import { defineConfig } from "vite";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [sveltekit()],
+   plugins: [sveltekit(), svelteI18n()],
  });
```

### Astro

Avec Astro, utilisez l'intégration de `astro-intlayer/compat`. Elle remplace `intlayer()` et le plugin Vite, et vos imports `svelte-i18n` restent tels quels :

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import svelte from "@astrojs/svelte";
+ import { svelteI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [svelte()],
+   integrations: [svelte(), svelteI18n()],
  });
```

## Ce qu'il fait sous le capot

svelte-i18n repose sur des stores (`$_`, `$t`, `$format`, etc.) et sur ICU MessageFormat.

Sous le capot :

- **Stores :** `@intlayer/svelte-i18n` les réimplémente. `$_` est un store dérivé de la locale actuelle qui retourne un résolveur Intlayer.
- **Keys :** Dans une clé plate comme `$_('home.title')`, le premier segment désigne le dictionnaire Intlayer.
- **ICU Syntax :** Le résolveur ICU partagé l'analyse, comme `intl-messageformat`.
- **Formatters :** `$date`, `$time` et `$number` utilisent des instances `Intl.DateTimeFormat` / `Intl.NumberFormat` mises en cache et respectent vos formats nommés.
- **Babel/SWC Analysis :** L'analyseur Intlayer lit les appels aux stores (`$_`) dans vos fichiers `.svelte` au build pour savoir quels dictionnaires et champs vous utilisez.

> Pour comprendre d'où viennent ces bibliothèques, lisez l'histoire de l'i18n en JavaScript.

- [L'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)

Pour une mise en place pas à pas, consultez le [guide de migration svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_svelte-i18n_to_intlayer.md).

## Questions fréquentes

<FAQ>

<Question title="Puis-je garder mes fichiers JSON svelte-i18n avec Intlayer ?">

Oui. Déclarez une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) avec `format: "icu"`, puisque svelte-i18n utilise ICU MessageFormat. Intlayer lit les fichiers au build. Avec un fichier par namespace, `$_('home.title')` lit `title` dans `home.json`.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "icu",
    content: ({ locale, key }) => `./src/locales/${locale}/${key}.json`,
  },
],
```

</Question>

<Question title="`addMessages`, `register` et `waitLocale` fonctionnent-ils encore avec Intlayer ?">

Oui, pour les messages que vous gardez en dehors d'Intlayer, comme des catalogues récupérés au runtime. `addMessages()` compile leur syntaxe ICU, `register()` les charge de manière asynchrone et `waitLocale()` se résout une fois les loaders terminés. Les dictionnaires Intlayer n'ont besoin d'aucun de ces appels, et `$isLoading` vaut toujours `false`.

</Question>

<Question title="Qu'affiche `$_` quand une traduction est manquante ?">

L'ordre de svelte-i18n est respecté : la locale demandée, puis le `fallbackLocale` passé à `init()`, puis votre callback `handleMissingMessage`, puis la valeur `default` de l'appel, et enfin l'id lui-même. Voir `home.title` à l'écran signifie en général qu'aucun dictionnaire `home` n'a de champ `title`.

</Question>

</FAQ>
