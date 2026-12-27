---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-intl: adattatore di compatibilità per next-intl"
description: "Mantieni il tuo codice next-intl e servilo con Intlayer: installa @intlayer/next-intl, reindirizza gli import e scopri cosa cambia l'adattatore dietro le quinte."
keywords:
  - next-intl
  - nextjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin rinominato in `createNextIntl()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/next-intl: adattatore di compatibilità per next-intl

Per un tutorial completo e dettagliato passo dopo passo, consulta la nostra [Guida alla Migrazione da next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_next-intl_to_intlayer.md).

- [Guida alla Migrazione da next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_next-intl_to_intlayer.md)

Passando da `next-intl` a Intlayer, routing e sintassi della tua applicazione restano invariati.

## Cosa fare

Esegui il seguente comando nel tuo repository:

```bash
npx intlayer init --interactive
```

Questo creerà un file `intlayer.config.ts`. Nel tuo `next.config.ts`, utilizza il wrapper del plugin per iniettare facilmente gli alias `next-intl` verso `@intlayer/next-intl`.

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
- import createNextIntlPlugin from "next-intl/plugin";
+ import { createNextIntl } from "@intlayer/next-intl/plugin";

- const withNextIntl = createNextIntlPlugin();
+ const withIntlayer = createNextIntl();

  const nextConfig: NextConfig = {};

- export default withNextIntl(nextConfig);
+ export default withIntlayer(nextConfig);
```

## Cosa fa sotto il cofano

Il wrapper del bundler reindirizza `next-intl`, `/server`, `/routing`, `/navigation` e `/middleware` a `@intlayer/next-intl`, quindi anche `Link`, `redirect` e `usePathname` arrivano dall'adapter. Gli import lasciati come `next-intl` mantengono i suoi tipi: rinominali in `@intlayer/next-intl` per tipizzare le chiavi sui tuoi dizionari.

- **ICU runtime:** Plurali (`=0`, `one`, `other`), select/selectordinal, `#` e argomenti formattati (`{ts, date, long}`) funzionano: la regola di contenuto li converte in fase di build e l'adattatore li valuta.
- **`useTranslations()` & `getTranslations()`:** Senza namespace, il primo segmento della chiave indica il dizionario. Un namespace annidato (`about.counter`) si divide in un dizionario e un prefisso di chiave.
- **Rich formatting:** `t.rich()` restituisce nodi React e `t.markup()` una stringa, entrambi a partire dal markup `<tag>chunks</tag>`.
- **`useFormatter`:** `relativeTime`, `list`, `dateTimeRange` e gli altri formatter usano `Intl` nativo. I formati con nome vengono letti dai `formats` passati a `createFormatter`, non dalla tua configurazione next-intl.

> Per capire da dove vengono queste librerie, leggi la storia dell'i18n in JavaScript.

- [La storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)

## Domande frequenti

<FAQ>

<Question title="Il middleware di next-intl funziona ancora con Intlayer?">

Sì. `createMiddleware` dell'adattatore esegue il proxy di Intlayer e scrive anche il cookie `NEXT_LOCALE`. L'argomento `routing` è accettato ma ignorato: locale, locale predefinita e modalità URL arrivano da `intlayer.config.ts`, quindi dichiarali lì. Se imposti un tuo `routing.storage`, sostituisce il default `NEXT_LOCALE` del plugin.

</Question>

<Question title="Posso mantenere i miei file `messages/en.json` di next-intl?">

Sì. Dichiara una [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) con `format: "next-intl"`, che analizza i placeholder ICU come `{count, plural, one {# item} other {# items}}`. Con un file per locale, ogni chiave di primo livello è un namespace.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "next-intl",
    content: ({ locale }) => `./messages/${locale}.json`,
  },
],
```

</Question>

<Question title="Perché le mie chiavi di `useTranslations` non hanno il type check dopo la migrazione da next-intl?">

Il plugin crea un alias da `next-intl` a `@intlayer/next-intl` solo in fase di build, e TypeScript non segue gli alias del bundler. Un file che importa ancora da `next-intl` mantiene i tipi originali. Cambia l'import in `@intlayer/next-intl` (o `@intlayer/next-intl/server`) per controllare namespace e chiavi rispetto ai tuoi dizionari Intlayer.

</Question>

</FAQ>
