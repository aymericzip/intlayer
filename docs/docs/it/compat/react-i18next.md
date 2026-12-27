---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/react-i18next: adattatore di compatibilità per react-i18next"
description: "Mantieni il tuo codice react-i18next e servilo con Intlayer: installa @intlayer/react-i18next, reindirizza gli import e scopri cosa cambia l'adattatore dietro le quinte."
keywords:
  - react-i18next
  - i18next
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin rinominato in `reactI18next()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/react-i18next: adattatore di compatibilità per react-i18next

Per un tutorial completo e dettagliato passo dopo passo, consulta la nostra [Guida alla migrazione da react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_react-i18next_to_intlayer.md).

- [Guida alla migrazione da react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_react-i18next_to_intlayer.md)

Utilizzando l'adapter di compatibilità di Intlayer puoi migrare da `react-i18next` senza apportare alcuna modifica agli import del tuo codice sorgente.

## Cosa fare

Per inizializzare il progetto, esegui:

```bash
npx intlayer init --interactive
```

Durante l'inizializzazione, Intlayer installerà `@intlayer/react-i18next` e creerà `intlayer.config.ts`. Nel tuo bundler (come Vite), applica il plugin Intlayer:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactI18next } from "@intlayer/react-i18next/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactI18next()],
  });
```

### Astro

Con Astro, usa l'integrazione di `astro-intlayer/compat`. Sostituisce `intlayer()` e il plugin Vite, e i tuoi import di `react-i18next` restano invariati:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactI18next } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactI18next()],
  });
```

## Cosa fa sotto il cofano

Il `reactI18next()` avvolge il plugin core `vite-intlayer` e inietta alias di resolve per `react-i18next` e `i18next`, reindirizzandoli a `@intlayer/react-i18next` e `@intlayer/i18next`.

- **`useTranslation` & `withTranslation`:** Riscritti sugli hook nativi di Intlayer, con il completamento automatico di TypeScript per le tue chiavi di dizionario. Supportano i namespace (ad es. `t('namespace:key')`) e il `fallbackNS` impostato sull'istanza i18next registrata con `initReactI18next`. Anche le chiavi dei namespace dichiarati in `CustomTypeOptions['fallbackNS']` di i18next superano il controllo dei tipi. I valori interpolati non vengono sottoposti a escape HTML, dato che React esegue già l'escape del testo renderizzato.
- **Plurali & Contesto:** Gestisce la pluralizzazione basata su suffissi di i18next (`key_one`, `key_other`) utilizzando `Intl.PluralRules` nativo e suffissi di contesto (`key_male`).
- **Componente `<Trans>`:** re-implementato per supportare il prop `components`, le forme oggetto e array, e i tag numerati `<1>...</1>` che mappano direttamente ai tuoi nodi React, tag annidati inclusi (`<1>a <1>b</1></1>`). Senza `defaults`, i children fungono da messaggio predefinito, e da chiave quando non c'è `i18nKey`. I valori passati in `values` vengono renderizzati come testo: il markup in un valore non diventa mai un elemento, come con react-i18next.
- **Istanza `i18n`:** risolve le chiavi direttamente da Intlayer senza recuperare grandi file JSON, con dimensioni di bundle significativamente inferiori. La lingua dell'istanza registrata con `initReactI18next` o passata a `I18nextProvider` guida i componenti: `init({ lng })` e `i18n.changeLanguage()` cambiano la locale, e la locale del provider Intlayer (routing, storage) resta sincronizzata con essa.

> Per capire da dove vengono queste librerie, leggi la storia dell'i18n in JavaScript.

- [La storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)

## Domande frequenti

<FAQ>

<Question title="Posso mantenere `initReactI18next` e `I18nextProvider` con Intlayer?">

Sì. La lingua dell'istanza registrata con `initReactI18next`, o passata a `I18nextProvider`, guida i tuoi componenti, e `i18n.changeLanguage()` cambia la locale. Il provider di Intlayer viene tenuto sincronizzato con essa. Rimuovi l'opzione `resources` e i relativi import JSON: l'adattatore li ignora e legge i dizionari compilati.

</Question>

<Question title="Perché il mio valore tradotto non ha l'escape HTML con `useTranslation`?">

`useTranslation` e `<Trans>` lasciano senza escape i valori interpolati perché React fa già l'escape del testo che renderizza, quindi un doppio escape mostrerebbe a schermo entità come `&amp;`. Anche i valori passati a `<Trans>` tramite `values` vengono renderizzati come testo, quindi il markup dentro un valore fornito dall'utente non diventa mai un elemento.

</Question>

<Question title="Mi serve un alias Vite personalizzato per `react-i18next` e `i18next`?">

No. `reactI18next()` da `@intlayer/react-i18next/plugin` aggiunge entrambi gli alias ed esegue la build di Intlayer, quindi i tuoi import restano come sono. TypeScript non segue un alias del bundler: importa da `@intlayer/react-i18next` dove vuoi che le chiavi siano controllate rispetto ai tuoi dizionari.

</Question>

</FAQ>
