---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

```typescript fileName="next.config.ts"
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {}; // Pages Router: { i18n }

export default withIntlayer(nextConfig);
```

## Come funziona internamente

Il `createNextI18nPlugin` combina il comportamento nativo di Next.js insieme al plugin core `next-intlayer`, iniettando tutti gli alias Webpack/Turbopack richiesti per `next-i18next`, `react-i18next` e `i18next`.

- **`serverSideTranslations` & `appWithTranslation`:** `appWithTranslation` avvolge la tua `App` in `IntlayerProvider`. `serverSideTranslations` non carica alcun JSON nelle props della pagina, poiché i dizionari sono compilati in fase di build: restituisce solo la struttura `_nextI18Next` attesa dalle tue pagine.
- **Client hooks:** Delega immediatamente a `@intlayer/react-i18next` mantenendo tutti i formati, i plurali e le funzionalità degli spazi dei nomi annidati.
- **`getT` (App Router):** la lingua arriva dall'opzione `lng`, poi dal root param `localeParamName`, dall'header `headerName`, dal cookie `cookieName`, dalla locale risolta da `next-intlayer` (header `x-intlayer-locale`, cookie della locale, `Accept-Language`) e infine da `fallbackLng`. Il plugin attiva i root param solo dove Next.js fornisce `next/root-params`: Next.js 16, oppure Next.js 15 con `experimental.rootParams` / `cacheComponents`. Su Next.js 14, e su 15 senza quel flag, `getT` non importa mai quel modulo, quindi il build non richiede workaround: passate `lng`, oppure lasciate che il proxy imposti l'header della locale.
- **Ottimizzazione del build:** il build conosce `getT`, `useT` e `<Trans>` di `next-i18next/server` e `next-i18next/client`, e ne conserva e sfoltisce i dizionari come per `useIntlayer`.

> Per capire da dove vengono queste librerie, leggi la storia dell'i18n in JavaScript.

- [La storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)
