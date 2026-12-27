---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Migrare da React Intl a Intlayer"
description: "Scopri come migrare la tua applicazione React da react-intl a Intlayer utilizzando l'adapter di compatibilità."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin rinominato in `reactIntl()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Migra da React Intl a Intlayer

L'adattatore di compatibilità gestisce ICU MessageFormat e tutti i componenti `Formatted*` di `react-intl` (FormatJS), così puoi passare la tua app React a Intlayer.

## Cosa fare

Inizia eseguendo il comando di inizializzazione nel tuo progetto:

```bash
npx intlayer init --interactive
```

Con Vite, aggiungi `reactIntl()`: reindirizza `react-intl` a `@intlayer/react-intl` in fase di build. Con un altro bundler, per esempio con Next.js, rinomina tu gli import e aggiungi il plugin Intlayer del tuo bundler (`withIntlayer` da `next-intlayer/server`).

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

### Astro

Con Astro, usa l'integrazione di `astro-intlayer/compat`. Sostituisce `intlayer()` e il plugin Vite, e i tuoi import di `react-intl` restano invariati:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactIntl } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactIntl()],
  });
```

## Cosa fa sotto il cofano

Mantieni il tuo `IntlProvider`, senza la prop `messages`: la build estrae le chiavi e i messaggi arrivano dai dizionari Intlayer a runtime. Gli import lasciati come `react-intl` mantengono i suoi tipi: importa da `@intlayer/react-intl` per tipizzare gli id dei messaggi.

- **ICU MessageFormat:** Intlayer utilizza il resolver `resolveMessage(..., 'icu')` che supporta completamente la pluralizzazione ICU, la selezione, la formattazione di data/numero e i tag di testo ricco nativamente.
- **Method & JSX callers:** `intl.formatMessage({ id: 'a.b' })` e `<FormattedMessage id="a.b">` sono identificati dai plugin compilatore Intlayer (`@intlayer/babel` / `@intlayer/swc`), convertendo le chiavi puntate piatte in modo che il primo segmento si risolva correttamente nella chiave del dizionario Intlayer.
- **Formatters:** `<FormattedNumber>`, `<FormattedDate>`, ecc., si collegano ai `core/formatters` nativi utilizzando `Intl`.

> Per capire da dove vengono queste librerie, leggi la storia dell'i18n in JavaScript.

- [La storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)

Per una configurazione passo passo, leggi la [guida alla migrazione da react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_react-intl_to_intlayer.md).

## Domande frequenti

<FAQ>

<Question title="Posso mantenere i miei file `lang/en.json` di react-intl?">

Sì. Dichiara una [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) con `format: "react-intl"`, che punta a file come `./src/lang/${locale}.json`. Il primo segmento di ogni id diventa un dizionario Intlayer, quindi `home.title` vive nel dizionario `home`. Quando Intlayer riscrive le traduzioni, il file mantiene la sua forma piatta.

</Question>

<Question title="`createIntl` funziona fuori dai componenti React con Intlayer?">

Sì. `createIntl` da `@intlayer/react-intl` restituisce un `IntlShape` basato sui dizionari compilati, che puoi usare in una server route o in una utility. Gli argomenti `messages` e `cache` sono accettati ma inutilizzati.

```ts
import { createIntl } from "@intlayer/react-intl";

const intl = createIntl({ locale: "fr" });
intl.formatMessage({ id: "home.title" });
```

</Question>

<Question title="`formats`, `defaultRichTextElements` e `onError` si applicano ancora?">

Sì. Continua a passarli a `IntlProvider` o `createIntl`, insieme a `timeZone`: si applicano a ogni messaggio e formatter. `messages` e `onWarn` sono accettati per compatibilità dell'API e non fanno nulla, poiché Intlayer carica i messaggi dai propri dizionari. Rimuovi gli import JSON con cui alimentavi `messages`, così restano fuori dal bundle.

</Question>

</FAQ>
