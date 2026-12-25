---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "Migrer de NGX-Translate vers Intlayer"
description: "Apprenez à migrer votre application Angular de ngx-translate vers Intlayer en utilisant l'adaptateur de compatibilité."
keywords:
  - ngx-translate
  - angular
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - ngx-translate
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Migrer de NGX-Translate vers Intlayer

L'adaptateur de compatibilité fait passer votre application Angular de `ngx-translate` à Intlayer sans réécrire vos templates.

## À faire

Commencez par exécuter :

```bash
npx intlayer init --interactive
```

Cela crée `intlayer.config.ts`. Redirigez ensuite `@ngx-translate/core` vers `@intlayer/ngx-translate` avec `ngxTranslateVitePlugin` de `@intlayer/ngx-translate/plugin` (Vite, Analog) ou avec `@intlayer/ngx-translate/esbuild` (Angular CLI). Remplacez `TranslateModule.forRoot()` par `provideTranslateService()` : l'adaptateur n'a pas de `TranslateModule`.

## Ce qu'il fait sous le capot

`ngx-translate` utilise `TranslateService` (`instant`, `get`, `stream`) aux côtés du pipe `{{ 'KEY' | translate:params }}` et de la directive `[translate]`.

Sous le capot :

- **Services :** `TranslateService` enveloppe `getIntlayer` et un observable de locale, avec les mêmes méthodes.
- **Pipes & Directives :** Réécrits pour lire les dictionnaires Intlayer.
- **Loaders :** Intlayer compile vos dictionnaires au build (ou les charge avec des imports dynamiques), vous n'avez donc besoin d'aucun loader HTTP : retirez l'option `loader` et `TranslateHttpLoader`. Un loader que vous conservez s'exécute toujours, et ses traductions priment sur les dictionnaires.

> Pour comprendre d'où viennent ces bibliothèques, lisez l'histoire de l'i18n en JavaScript.

- [L'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)

Pour une mise en place pas à pas, consultez le [guide de migration ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_ngx-translate_to_intlayer.md).
