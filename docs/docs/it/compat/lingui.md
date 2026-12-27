---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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
  - version: 10.0.0
    date: 2026-12-27
    changes: "Aggiunta la configurazione per Astro"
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

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

### Astro

Con Astro, usa l'integrazione di `astro-intlayer/compat`. Sostituisce `intlayer()` e il plugin Vite, e i tuoi import di `@lingui/*` restano invariati:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
  import babel from "@rolldown/plugin-babel";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), lingui()],
    vite: {
      // Compiles the Lingui macros
-     plugins: [lingui(), babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
+     plugins: [babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
    },
  });
```

## Cosa fa sotto il cofano

Lingui utilizza macro (come `` t`Hello ${name}` `` e `<Trans>`) che vengono compilate in chiamate runtime come `i18n._(id, values)`.

Sotto il cofano:

- **Macro:** Vengono compilate come prima, quindi il codice sorgente non cambia.
- **Traduzione runtime:** L'`i18n._()` con alias legge i dizionari Intlayer, generati dai tuoi cataloghi tramite una [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md). Usa id di messaggio espliciti: gli id generati dal testo sorgente non vengono risolti nei cataloghi.
- **Funzionalità ICU:** Il parser ICU di Intlayer gestisce plural, select e le altre varianti ICU, con lo stesso output renderizzato.

> Per capire da dove vengono queste librerie, leggi la storia dell'i18n in JavaScript.

- [La storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)

Per una configurazione passo passo, leggi la [guida alla migrazione da Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_lingui_to_intlayer.md).

## Domande frequenti

<FAQ>

<Question title="Posso mantenere i miei cataloghi `.po` di Lingui con Intlayer?">

Sì. Dichiara una [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) con `format: "lingui"`. Un file come `locales/en/messages.po` diventa il dizionario `messages`, e i cataloghi JSON di `@lingui/format-json` funzionano con la stessa regola.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "lingui",
    content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
  },
],
```

</Question>

<Question title="`i18n.load()` funziona ancora dopo il passaggio a `@intlayer/lingui`?">

Sì, come fallback. I messaggi passati a `i18n.load()` o `loadAndActivate()` vengono usati quando un id manca nei dizionari compilati, che hanno la precedenza. Quei cataloghi finiscono comunque nel tuo bundle e l'adattatore registra un avviso in sviluppo, quindi rimuovi gli import quando la tua content rule li copre.

</Question>

<Question title="Perché la mia app mostra il messaggio sorgente invece della traduzione?">

L'id non è stato trovato, quindi l'adattatore ripiega sul `message` scritto nel codice e poi sull'id. La causa più comune è un id generato dal testo sorgente. Assegna a ogni messaggio un id esplicito che corrisponda al tuo catalogo, come `t({ id: "hero.title", message: "Welcome" })` o `<Trans id="hero.title">`.

</Question>

</FAQ>
