---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/i18next: adattatore di compatibilità per i18next"
description: "Mantieni il tuo codice i18next e servilo con Intlayer: installa @intlayer/i18next, reindirizza gli import e scopri cosa cambia l'adattatore dietro le quinte."
keywords:
  - i18next
  - vanilla
  - javascript
  - typescript
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - i18next
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Aggiunta la configurazione per Astro"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/i18next: adattatore di compatibilità per i18next

Per un tutorial dettagliato passo-passo, consulta la nostra completa [Guida alla migrazione da i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_i18next_to_intlayer.md).

- [Guida alla migrazione da i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_i18next_to_intlayer.md)

`@intlayer/i18next` riproduce il comportamento di runtime principale di `i18next`: le tue applicazioni vanilla e i moduli interni mantengono la stessa sintassi.

## Cosa fare

Per iniziare, inizializza Intlayer nel tuo progetto:

```bash
npx intlayer init --interactive
```

Se stai utilizzando Vite, includi il plugin Intlayer per instradare gli import a `@intlayer/i18next`:

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { i18nextVitePlugin } from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

### Astro

`astro-intlayer` aggiunge già il plugin Vite di Intlayer e rileva `@intlayer/i18next` una volta installato: non aggiungere `i18nextVitePlugin()`. L'alias mantiene gli import di `i18next` del tuo codice:

```ts fileName="astro.config.mjs"
import { defineConfig } from "astro/config";
import { intlayer } from "astro-intlayer";

export default defineConfig({
  integrations: [intlayer()],
  vite: {
    resolve: { alias: { i18next: "@intlayer/i18next" } },
  },
});
```

## Cosa fa sotto il cofano

Il `i18nextVitePlugin` reindirizza gli import `i18next` a `@intlayer/i18next`, evitando l'aumento del bundle dalle inclusioni dei file JSON.

- **Configurazione dell'istanza:** `createInstance` analizza correttamente e applica i fallback degli namespace sfruttando la pipeline di compilazione di Intlayer per il recupero del dizionario.
- **Interpolazione:** Supporto nativo per le sostituzioni `{{name}}` e l'annidamento ricorsivo di `$t(key)`.
- **Contesto e plurali:** Identifica e risolve i formati di suffisso come `key_male` e `key_one`/`key_other` valutandoli rispetto allo standard `Intl.PluralRules`.
- **Oggetti di ritorno:** La modalità `returnObjects: true` estrae in sicurezza gli alberi dai dizionari di Intlayer.
- **Tipizzazione:** le chiavi e i tipi di ritorno di `getFixedT` provengono dai tuoi dizionari Intlayer. Anche le chiavi dei namespace dichiarati in `CustomTypeOptions['fallbackNS']` di i18next superano il controllo dei tipi.

> Per capire da dove vengono queste librerie, leggi la storia dell'i18n in JavaScript.

- [La storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)
