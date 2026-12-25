---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "Migrare da Svelte I18n a Intlayer"
description: "Scopri come migrare la tua applicazione Svelte da svelte-i18n a Intlayer utilizzando l'adapter di compatibilità."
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

# Migrare da Svelte I18n a Intlayer

Migrare la tua applicazione Svelte da `svelte-i18n` a Intlayer richiede solo un momento utilizzando l'adapter di compatibilità.

## Cosa fare

Esegui il comando init nel tuo progetto:

```bash
npx intlayer init --interactive
```

Questo genera `intlayer.config.ts`. Quindi aggiungi `svelteI18nVitePlugin()` da `@intlayer/svelte-i18n/plugin` ai plugin di SvelteKit / Vite: crea l'alias da `svelte-i18n` a `@intlayer/svelte-i18n`. Nella regola di contenuto, imposta `format: "icu"`: `init` attualmente scrive `i18next`, che stampa `{name}` come testo semplice.

## Cosa fa sotto il cofano

svelte-i18n si basa sugli store (`$_`, `$t`, `$format`, ecc.) e su ICU MessageFormat.

Sotto il cofano:

- **Store:** `@intlayer/svelte-i18n` li reimplementa. `$_` è uno store derivato dalla locale corrente che restituisce un resolver Intlayer.
- **Chiavi:** In una chiave piatta come `$_('home.title')`, il primo segmento indica il dizionario Intlayer.
- **Sintassi ICU:** La analizza il resolver ICU condiviso, come `intl-messageformat`.
- **Formatter:** `$date`, `$time` e `$number` usano istanze in cache di `Intl.DateTimeFormat` / `Intl.NumberFormat` e rispettano i formati con nome.
- **Analisi Babel/SWC:** L'analizzatore di Intlayer legge le chiamate agli store (`$_`) nei file `.svelte` al momento della build per sapere quali dizionari e campi usi.

> Per capire da dove vengono queste librerie, leggi la storia dell'i18n in JavaScript.

- [La storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)

Per una configurazione passo passo, leggi la [guida alla migrazione da svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_svelte-i18n_to_intlayer.md).
