---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "Migrare da Lingui a Intlayer"
description: "Scopri come migrare la tua applicazione da Lingui a Intlayer utilizzando l'adattatore di compatibilità."
keywords:
  - lingui
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - lingui
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Migrazione da Lingui a Intlayer

Passando da Lingui a Intlayer mantieni il tuo workflow con le macro: le macro restano e la compilazione JSON di Intlayer fornisce i messaggi.

## Cosa fare

Per iniziare, inizializza Intlayer nel tuo progetto:

```bash
npx intlayer init --interactive
```

Questo crea il tuo `intlayer.config.ts`. Mantieni `@lingui/babel-plugin-lingui-macro` / `@lingui/swc-plugin` nel tuo build, eseguito _prima_ del compilatore Intlayer. Quindi aggiungi `lingui()` da `@intlayer/lingui/plugin` alla configurazione di Vite: crea gli alias di `@lingui/core` e `@lingui/react` verso `@intlayer/lingui`.

## Cosa fa sotto il cofano

Lingui utilizza macro (come `` t`Hello ${name}` `` e `<Trans>`) che vengono compilate in chiamate runtime come `i18n._(id, values)`.

Sotto il cofano:

- **Macro:** Vengono compilate come prima, quindi il codice sorgente non cambia.
- **Traduzione runtime:** L'`i18n._()` con alias legge i dizionari Intlayer, generati dai tuoi cataloghi tramite una [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md). Usa id di messaggio espliciti: gli id generati dal testo sorgente non vengono risolti nei cataloghi.
- **Funzionalità ICU:** Il parser ICU di Intlayer gestisce plural, select e le altre varianti ICU, con lo stesso output renderizzato.

> Per capire da dove vengono queste librerie, leggi la storia dell'i18n in JavaScript.

- [La storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)

Per una configurazione passo passo, leggi la [guida alla migrazione da Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_lingui_to_intlayer.md).
