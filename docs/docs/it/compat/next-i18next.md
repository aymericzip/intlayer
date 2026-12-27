---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-i18next: adattatore di compatibilità per next-i18next"
description: "Mantieni il tuo codice next-i18next e servilo con Intlayer: installa @intlayer/next-i18next, reindirizza gli import e scopri cosa cambia l'adattatore dietro le quinte."
keywords:
  - next-i18next
  - nextjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin rinominato in `createNextI18n()`"
  - version: 9.13.0
    date: 2026-12-22
    changes: "Documentato il rilevamento della lingua di `getT` su Next.js 14 e 15, e i caller di build di `getT`, `useT` e `<Trans>`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/next-i18next: adattatore di compatibilità per next-i18next

Per un tutorial completo e dettagliato passo dopo passo, consulta la nostra [Guida alla migrazione da next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_next-i18next_to_intlayer.md).

- [Guida alla migrazione da next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_next-i18next_to_intlayer.md)

L'adapter copre sia il Pages Router sia l'App Router, e il tuo codice `next-i18next` resta com'è.

## Cosa fare

Per iniziare, esegui:

```bash
npx intlayer init --interactive
```

Questo crea il file di configurazione Intlayer necessario. Per integrare Intlayer dietro le quinte, aggiorna il tuo `next.config.ts`:

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
+ import { createNextI18n } from "@intlayer/next-i18next/plugin";

+ const withIntlayer = createNextI18n();
+
  const nextConfig: NextConfig = {}; // Pages Router: { i18n }

- export default nextConfig;
+ export default withIntlayer(nextConfig);
```

## Come funziona internamente

Il `createNextI18n` combina il comportamento nativo di Next.js insieme al plugin core `next-intlayer`, iniettando tutti gli alias Webpack/Turbopack richiesti per `next-i18next`, `react-i18next` e `i18next`.

- **`serverSideTranslations` & `appWithTranslation`:** `appWithTranslation` avvolge la tua `App` in `IntlayerProvider`. `serverSideTranslations` non carica alcun JSON nelle props della pagina, poiché i dizionari sono compilati in fase di build: restituisce solo la struttura `_nextI18Next` attesa dalle tue pagine.
- **Client hooks:** Delega immediatamente a `@intlayer/react-i18next` mantenendo tutti i formati, i plurali e le funzionalità degli spazi dei nomi annidati.
- **`getT` (App Router):** la lingua arriva dall'opzione `lng`, poi dal root param `localeParamName`, dall'header `headerName`, dal cookie `cookieName`, dalla locale risolta da `next-intlayer` (header `x-intlayer-locale`, cookie della locale, `Accept-Language`) e infine da `fallbackLng`. Il plugin attiva i root param solo dove Next.js fornisce `next/root-params`: Next.js 16, oppure Next.js 15 con `experimental.rootParams` / `cacheComponents`. Su Next.js 14, e su 15 senza quel flag, `getT` non importa mai quel modulo, quindi il build non richiede workaround: passate `lng`, oppure lasciate che il proxy imposti l'header della locale.
- **Ottimizzazione del build:** il build conosce `getT`, `useT` e `<Trans>` di `next-i18next/server` e `next-i18next/client`, e ne conserva e sfoltisce i dizionari come per `useIntlayer`.

> Per capire da dove vengono queste librerie, leggi la storia dell'i18n in JavaScript.

- [La storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)

## Domande frequenti

<FAQ>

<Question title="Mi servono ancora `public/locales` e `next-i18next.config.js` con Intlayer?">

Puoi mantenerli entrambi. Una [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) con `format: "i18next"` legge i file JSON in `public/locales` in fase di build. Il plugin legge `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` e `interpolation.escapeValue` da `next-i18next.config.js` e li inserisce inline, così le tue pagine conservano quelle impostazioni.

</Question>

<Question title="Come cambio lingua nell'App Router con `@intlayer/next-i18next`?">

Usa `useChangeLanguage` da `next-i18next/client`, come prima. Scrive il cookie della lingua (`i18next` di default), cambia la lingua sul client e chiama `router.refresh()` perché i Server Component vengano renderizzati di nuovo. L'URL non cambia.

```tsx
const changeLanguage = useChangeLanguage();

<button onClick={() => changeLanguage("de")}>Deutsch</button>;
```

</Question>

<Question title="L'adattatore `next-i18next` funziona con Turbopack e webpack?">

Sì. `createNextI18n()` scrive gli alias per `next-i18next`, `react-i18next` e `i18next` sia in `turbopack.resolveAlias` sia in `resolve.alias` di webpack, e aggiunge questi package a `transpilePackages`. Il Pages Router ha bisogno di quest'ultimo passaggio, altrimenti Node caricherebbe la libreria originale sul server. La tua funzione `webpack` esistente continua a essere eseguita.

</Question>

</FAQ>
