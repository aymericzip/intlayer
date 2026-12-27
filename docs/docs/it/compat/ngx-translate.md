---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Migrare da NGX-Translate a Intlayer"
description: "Scopri come migrare la tua applicazione Angular da ngx-translate a Intlayer utilizzando l'adattatore di compatibilità."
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
    changes: "Plugin rinominato in `ngxTranslate()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Migrare da NGX-Translate a Intlayer

L'adapter di compatibilità porta la tua applicazione Angular da `ngx-translate` a Intlayer senza riscrivere i template.

## Cosa fare

Inizia eseguendo:

```bash
npx intlayer init --interactive
```

Questo crea `intlayer.config.ts`. Quindi crea l'alias da `@ngx-translate/core` a `@intlayer/ngx-translate` con `ngxTranslate()` da `@intlayer/ngx-translate/plugin` (Vite, Analog) o con `@intlayer/ngx-translate/esbuild` (Angular CLI). Sostituisci `TranslateModule.forRoot()` con `provideTranslateService()`: l'adapter non ha `TranslateModule`.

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

## Cosa fa sotto il cofano

`ngx-translate` usa `TranslateService` (`instant`, `get`, `stream`) insieme alla pipe `{{ 'KEY' | translate:params }}` e alla direttiva `[translate]`.

Sotto il cofano:

- **Services:** `TranslateService` incapsula `getIntlayer` e un observable della locale, con gli stessi metodi.
- **Pipes & Directives:** Riscritti per leggere i dizionari Intlayer.
- **Loaders:** Intlayer compila i tuoi dizionari al momento della build (o li carica con dynamic imports), quindi non serve alcun loader HTTP: rimuovi l'opzione `loader` e `TranslateHttpLoader`. Un loader che mantieni viene ancora eseguito, e le sue traduzioni hanno la precedenza sui dizionari.

> Per capire da dove vengono queste librerie, leggi la storia dell'i18n in JavaScript.

- [La storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)

Per una configurazione passo passo, leggi la [guida alla migrazione da ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_ngx-translate_to_intlayer.md).

## Domande frequenti

<FAQ>

<Question title="Posso mantenere i miei file `i18n/*.json` di ngx-translate con Intlayer?">

Sì. Dichiara una [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) con `format: "i18next"`, che corrisponde ai placeholder `{{name}}` di ngx-translate. Con un file nidificato per locale, aggiungi `splitKeys: true` così ogni chiave di primo livello diventa un dizionario.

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

<Question title="`TranslateService.use()` cambia ancora la lingua?">

Sì. `use('fr')` imposta la locale di Intlayer ed emette `onLangChange`, quindi pipe, direttive e contenuto di `useIntlayer` condividono un'unica lingua attiva. I servizi creati con `provideChildTranslateService()` delegano `use()` al genitore, il che è adatto alle route caricate in lazy.

</Question>

<Question title="Perché la pipe translate mostra la chiave invece del testo?">

Non è stata trovata nessuna traduzione nella lingua corrente né nelle lingue di fallback. Con Intlayer, il primo segmento di una chiave nomina il dizionario, quindi `'home.title' | translate` richiede un dizionario `home` con un campo `title`. Un `missingTranslationHandler` personalizzato riceve queste chiavi, il che aiuta a elencare le lacune durante la migrazione.

</Question>

</FAQ>
