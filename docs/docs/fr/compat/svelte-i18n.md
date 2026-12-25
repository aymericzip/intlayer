---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

Cela génère `intlayer.config.ts`. Ajoutez ensuite `svelteI18nVitePlugin()` de `@intlayer/svelte-i18n/plugin` à vos plugins SvelteKit / Vite : il redirige `svelte-i18n` vers `@intlayer/svelte-i18n`. Dans la règle de contenu, définissez `format: "icu"` : `init` écrit actuellement `i18next`, qui affiche `{name}` comme du texte brut.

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
