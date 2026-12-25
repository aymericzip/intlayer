---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

Questo crea `intlayer.config.ts`. Quindi crea l'alias da `@ngx-translate/core` a `@intlayer/ngx-translate` con `ngxTranslateVitePlugin` da `@intlayer/ngx-translate/plugin` (Vite, Analog) o con `@intlayer/ngx-translate/esbuild` (Angular CLI). Sostituisci `TranslateModule.forRoot()` con `provideTranslateService()`: l'adapter non ha `TranslateModule`.

## Cosa fa sotto il cofano

`ngx-translate` usa `TranslateService` (`instant`, `get`, `stream`) insieme alla pipe `{{ 'KEY' | translate:params }}` e alla direttiva `[translate]`.

Sotto il cofano:

- **Services:** `TranslateService` incapsula `getIntlayer` e un observable della locale, con gli stessi metodi.
- **Pipes & Directives:** Riscritti per leggere i dizionari Intlayer.
- **Loaders:** Intlayer compila i tuoi dizionari al momento della build (o li carica con dynamic imports), quindi non serve alcun loader HTTP: rimuovi l'opzione `loader` e `TranslateHttpLoader`. Un loader che mantieni viene ancora eseguito, e le sue traduzioni hanno la precedenza sui dizionari.

> Per capire da dove vengono queste librerie, leggi la storia dell'i18n in JavaScript.

- [La storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)

Per una configurazione passo passo, leggi la [guida alla migrazione da ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_ngx-translate_to_intlayer.md).
