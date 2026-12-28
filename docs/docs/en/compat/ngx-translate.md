---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Migrate from NGX-Translate to Intlayer"
description: "Learn how to migrate your Angular application from ngx-translate to Intlayer using the compat adapter."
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
    changes: "Rename the plugin to `ngxTranslate()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Migrate from NGX-Translate to Intlayer

The compat adapter moves your Angular app from `ngx-translate` to Intlayer without rewriting your templates.

## What to do

Begin by running:

```bash
npx intlayer init --interactive
```

This creates `intlayer.config.ts`. Then alias `@ngx-translate/core` to `@intlayer/ngx-translate` with `ngxTranslate()` from `@intlayer/ngx-translate/plugin` (Vite, Analog) or with `@intlayer/ngx-translate/esbuild` (Angular CLI). Replace `TranslateModule.forRoot()` with `provideTranslateService()`: the adapter has no `TranslateModule`.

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

## What it does under the hood

`ngx-translate` uses `TranslateService` (`instant`, `get`, `stream`) alongside the `{{ 'KEY' | translate:params }}` pipe and the `[translate]` directive.

Under the hood:

- **Services:** `TranslateService` wraps `getIntlayer` and a locale observable, with the same methods.
- **Pipes & Directives:** Rewritten to read Intlayer dictionaries.
- **Loaders:** Intlayer compiles your dictionaries at build time (or loads them with dynamic imports), so you need no HTTP loader: remove the `loader` option and `TranslateHttpLoader`. A loader you keep still runs, and its translations take precedence over the dictionaries.

For a step-by-step setup, read the [ngx-translate migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_ngx-translate_to_intlayer.md).

## Frequently Asked Questions

<FAQ>

<Question title="Can I keep my ngx-translate `i18n/*.json` files with Intlayer?">

Yes. Declare a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md) with `format: "i18next"`, which matches the `{{name}}` placeholders of ngx-translate. With one nested file per locale, add `splitKeys: true` so each top level key becomes a dictionary.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "i18next",
    content: ({ locale }) => `./src/assets/i18n/${locale}.json`,
    splitKeys: true,
  },
],
```

Files written in TypeScript or JavaScript work the same way: end the path with their extension, such as `./src/i18n/${locale}.ts`. See [TypeScript message files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md#formats).

</Question>

<Question title="Does `TranslateService.use()` still change the language?">

Yes. `use('fr')` sets the Intlayer locale and emits `onLangChange`, so pipes, directives and `useIntlayer` content share one active language. Services created with `provideChildTranslateService()` delegate `use()` to their parent, which suits lazy loaded routes.

</Question>

<Question title="Why does the translate pipe print the key instead of the text?">

No translation was found in the current language or the fallback languages. With Intlayer, the first segment of a key names the dictionary, so `'home.title' | translate` needs a `home` dictionary with a `title` field. A custom `missingTranslationHandler` receives these keys, which helps you list the gaps during the migration.

</Question>

</FAQ>

> To understand where these libraries come from, read the history of JavaScript i18n.

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/history_of_i18n.md)
