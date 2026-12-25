---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/vue-i18n: adattatore di compatibilità per vue-i18n"
description: "Mantieni il tuo codice vue-i18n e servilo con Intlayer: installa @intlayer/vue-i18n, reindirizza gli import e scopri cosa cambia l'adattatore dietro le quinte."
keywords:
  - vue-i18n
  - vue
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - vue-i18n
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/vue-i18n: adattatore di compatibilità per vue-i18n

Se la tua app usa `vue-i18n`, l'adattatore di compatibilità ne replica l'API, così puoi passare a Intlayer senza riscrivere componenti o hook di traduzione.

## Cosa fare

Per iniziare, esegui semplicemente il comando di inizializzazione nel tuo progetto:

```bash
npx intlayer init --interactive
```

Questo crea `intlayer.config.ts`. Aggiungi poi il plugin Intlayer alla configurazione di Vite per reindirizzare gli import di `vue-i18n`, e mantieni `createI18n()` e `app.use(i18n)`: registrano `$t`, `<i18n-t>` e `v-t`.

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vueI18nVitePlugin from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

## Cosa fa sotto il cofano

Il `vueI18nVitePlugin` inietta un alias di modulo nel tuo bundler. Qualsiasi import di `vue-i18n` nel tuo codebase verrà reindirizzato in modo trasparente a `@intlayer/vue-i18n`.

**Sotto il cofano, l'adapter gestisce nativamente la complessa sintassi di `vue-i18n`:**

- **Interpolazione e plurali:** Risolve le interpolazioni `{name}` e di lista `{0}`. I plurali con pipe (`"car | cars"`) vengono convertiti in nodi di enumerazione/plurale di Intlayer basati sulla semantica posizionale.
- **Formati:** Funzioni come `d()` e `n()` avvolgono `Intl` sotto il cofano, rispettando i `datetimeFormats` e `numberFormats` definiti nelle tue opzioni.
- **Stato globale e locale:** `global.locale` è mappato a un `WritableComputedRef` supportato dal client Intlayer, quindi la reattività si comporta esattamente come previsto (ad esempio `locale.value = 'fr'`).
- **Direttive:** La direttiva `v-t` è registrata e funziona normalmente.

La tua app viene renderizzata come prima, con i contenuti dei tuoi dizionari Intlayer, una migliore ottimizzazione del bundle e l'integrazione con Studio. Le chiavi sono controllate dai tipi quando importi `useI18n` da `@intlayer/vue-i18n` e passi un `namespace`.

> Per capire da dove vengono queste librerie, leggi la storia dell'i18n in JavaScript.

- [La storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)
