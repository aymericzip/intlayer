---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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
  - version: 10.0.0
    date: 2026-12-27
    changes: "Renommage du plugin en `ngxTranslate()`"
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

Cela crée `intlayer.config.ts`. Redirigez ensuite `@ngx-translate/core` vers `@intlayer/ngx-translate` avec `ngxTranslate()` de `@intlayer/ngx-translate/plugin` (Vite, Analog) ou avec `@intlayer/ngx-translate/esbuild` (Angular CLI). Remplacez `TranslateModule.forRoot()` par `provideTranslateService()` : l'adaptateur n'a pas de `TranslateModule`.

### Angular CLI

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "angular-intlayer:application",
        "options": {
+         "plugins": ["@intlayer/ngx-translate/esbuild"],
          // ...
        },
      },
      "serve": {
-       "builder": "@angular/build:dev-server",
+       "builder": "angular-intlayer:dev-server",
      },
      "test": {
-       "builder": "@angular/build:unit-test",
+       "builder": "angular-intlayer:unit-test",
      },
    },
  }
```

### Vite (Analog)

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import analog from "@analogjs/platform";
+ import { ngxTranslate } from "@intlayer/ngx-translate/plugin";

  export default defineConfig(() => ({
-   plugins: [analog()],
+   plugins: [analog(), ngxTranslate()],
  }));
```

### `provideTranslateService()`

```diff fileName="src/app/app.config.ts"
- import { type ApplicationConfig, importProvidersFrom } from "@angular/core";
- import { TranslateModule } from "@ngx-translate/core";
- import { provideTranslateHttpLoader } from "@ngx-translate/http-loader";
+ import type { ApplicationConfig } from "@angular/core";
+ import { provideTranslateService } from "@ngx-translate/core";

  export const appConfig: ApplicationConfig = {
    providers: [
-     importProvidersFrom(
-       TranslateModule.forRoot({
-         lang: "en",
-         fallbackLang: "en",
-         loader: provideTranslateHttpLoader({ prefix: "/i18n/" }),
-       })
-     ),
+     provideTranslateService({ lang: "en", fallbackLang: "en" }),
    ],
  };
```

## Ce qu'il fait sous le capot

`ngx-translate` utilise `TranslateService` (`instant`, `get`, `stream`) aux côtés du pipe `{{ 'KEY' | translate:params }}` et de la directive `[translate]`.

Sous le capot :

- **Services :** `TranslateService` enveloppe `getIntlayer` et un observable de locale, avec les mêmes méthodes.
- **Pipes & Directives :** Réécrits pour lire les dictionnaires Intlayer.
- **Loaders :** Intlayer compile vos dictionnaires au build (ou les charge avec des imports dynamiques), vous n'avez donc besoin d'aucun loader HTTP : retirez l'option `loader` et `TranslateHttpLoader`. Un loader que vous conservez s'exécute toujours, et ses traductions priment sur les dictionnaires.

> Pour comprendre d'où viennent ces bibliothèques, lisez l'histoire de l'i18n en JavaScript.

- [L'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)

Pour une mise en place pas à pas, consultez le [guide de migration ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_ngx-translate_to_intlayer.md).

## Questions fréquentes

<FAQ>

<Question title="Puis-je garder mes fichiers `i18n/*.json` ngx-translate avec Intlayer ?">

Oui. Déclarez une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) avec `format: "i18next"`, qui correspond aux placeholders `{{name}}` de ngx-translate. Avec un fichier imbriqué par locale, ajoutez `splitKeys: true` pour que chaque clé de premier niveau devienne un dictionnaire.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "i18next",
    content: ({ locale }) => `./src/assets/i18n/${locale}.json`,
    splitKeys: true,
  },
],
```

</Question>

<Question title="`TranslateService.use()` change-t-il toujours la langue ?">

Oui. `use('fr')` définit la locale Intlayer et émet `onLangChange`, les pipes, les directives et le contenu `useIntlayer` partagent donc une seule langue active. Les services créés avec `provideChildTranslateService()` délèguent `use()` à leur parent, ce qui convient aux routes chargées en lazy loading.

</Question>

<Question title="Pourquoi le pipe translate affiche-t-il la clé au lieu du texte ?">

Aucune traduction n'a été trouvée dans la langue courante ni dans les langues de fallback. Avec Intlayer, le premier segment d'une clé nomme le dictionnaire, `'home.title' | translate` a donc besoin d'un dictionnaire `home` avec un champ `title`. Un `missingTranslationHandler` personnalisé reçoit ces clés, ce qui vous aide à lister les manques pendant la migration.

</Question>

</FAQ>
