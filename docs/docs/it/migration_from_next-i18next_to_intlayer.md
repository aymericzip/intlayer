---
createdAt: 2026-06-05
updatedAt: 2026-12-09
priority: 7
title: "Migrare da next-i18next a Intlayer"
description: "Migra un'app Next.js da next-i18next a Intlayer passo dopo passo, partendo dall'adattatore @intlayer/next-i18next per non rompere nulla."
keywords:
  - next-i18next
  - react-i18next
  - i18next
  - intlayer
  - migrazione
  - internazionalizzazione
  - i18n
  - Next.js
  - React
  - JavaScript
slugs:
  - doc
  - migration
  - next-i18next
history:
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrazione da next-i18next a Intlayer

## Perché migrare da next-i18next a Intlayer?

<AccordionGroup>
<Accordion header="Dimensione del bundle">

Invece di caricare enormi file JSON nelle tue pagine, carica solo i contenuti necessari. Intlayer ti aiuta a **ridurre la dimensione del bundle e delle pagine fino al 50%**.

</Accordion>
<Accordion header="Manutenibilità">

Definire lo scope dei contenuti della tua applicazione **facilita la manutenzione** per applicazioni su larga scala. Puoi duplicare o eliminare un'intera cartella di funzionalità senza lo sforzo mentale di revisionare l'intero codice dei contenuti. Inoltre, Intlayer è **completamente tipizzato** per garantire la correttezza dei tuoi contenuti.

Intlayer è anche la soluzione con lo **sviluppo più attivo** nell'ecosistema i18n, i problemi vengono risolti rapidamente, nuovi adattatori per framework vengono aggiunti regolarmente e l'API principale viene continuamente affinata sulla base di feedback reali in produzione.

</Accordion>
<Accordion header="Agenti IA">

La co-localizzazione dei contenuti **riduce il contesto necessario** per i Modelli Linguistici di Grandi Dimensioni (LLM). Intlayer offre inoltre una suite di strumenti, come una **CLI** per testare le traduzioni mancanti, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)**, e **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)**, per rendere l'Esperienza Sviluppatore (DX) per gli agenti IA ancora più fluida.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)
- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)

</Accordion>
<Accordion header="Automazione">

Utilizza l'automazione per tradurre nella tua pipeline CI/CD impiegando l'LLM di tua scelta al costo del tuo provider IA. Intlayer offre inoltre un **compilatore** per automatizzare l'estrazione dei contenuti, così come una [piattaforma web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_CMS.md) per facilitare **la traduzione in background**.

- [piattaforma web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_CMS.md)

</Accordion>
<Accordion header="Performance">

Collegare enormi file JSON ai componenti può portare a problemi di performance e reattività. Intlayer ottimizza il caricamento dei contenuti a tempo di build (build-time).

</Accordion>
<Accordion header="Scalabilità con i non-sviluppatori">

Molto più di una semplice soluzione i18n, Intlayer fornisce un **[editor visivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)** self-hosted e un **[CMS completo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_CMS.md)** per aiutarti a gestire i tuoi contenuti multilingue in **tempo reale**, rendendo fluida la collaborazione con traduttori, copywriter e altri membri del team. Il contenuto può essere archiviato localmente e/o in remoto.

- [editor visivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [CMS completo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_CMS.md)

</Accordion>
</AccordionGroup>

> Per capire da dove vengono queste librerie, leggi la storia dell'i18n in JavaScript.

- [La storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)

## Strategie di migrazione

Dato che `next-i18next` avvolge sotto il cofano `react-i18next` e `i18next`, ci sono due strategie complementari per migrare a Intlayer:

1. **Adattatore di compatibilità (consigliato per app esistenti)**: Installa `@intlayer/next-i18next`, `@intlayer/react-i18next` e `@intlayer/i18next`. Questi pacchetti espongono **esattamente la stessa API** dei rispettivi originali ma delegano tutto il lavoro di traduzione a Intlayer. Mantieni intatte le chiamate esistenti a `useTranslation`, `appWithTranslation`, `serverSideTranslations` e il page routing di Next.js, l'unica modifica riguarda la configurazione e l'inizializzazione.

2. **Migrazione completa**: Sostituisci gradualmente le API di `next-i18next` con hook nativi Intlayer (`useIntlayer`) e co-localizza i contenuti nei file `.content.ts` accanto ai tuoi componenti.

Questa guida tratta prima la **Strategia 1** (adattatore di compatibilità drop-in), e poi esamina la migrazione completa opzionale.

## Indice

<TOC/>

## Migrazione rapida

I seguenti passaggi rappresentano il minimo indispensabile per far funzionare la tua app Next.js Pages Router esistente su Intlayer, senza modifiche al codice di pagine e componenti.

<Steps>
<Step number={1} title="Configurazione rapida con `intlayer init`">

Esegui il comando `init` nella root del tuo progetto:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

Rileva `next-i18next` e collega Intlayer dietro di essa, senza modificare i tuoi componenti:

- installa Intlayer, gli adapter `@intlayer/next-i18next`, `@intlayer/react-i18next` e `@intlayer/i18next` e il plugin `syncJSON`
- sposta `next-i18next` nelle `devDependencies`, perché l'adapter ne prende il posto nel bundle
- crea `intlayer.config.ts` con il plugin `syncJSON` che punta ai tuoi file di messaggi esistenti
- avvolge `next.config.ts` con il plugin dell'adapter
- lascia intatti route, provider e layout

Con `--interactive`, puoi anche aggiungere strumenti opzionali: traduzione con IA, workflow GitHub Actions, skill per agenti, server MCP, estensione VS Code e CMS.

> Gli agenti IA e i job di CI non possono rispondere ai prompt: esegui `npx intlayer init` senza `--interactive`.

Il comando salta ciò che è già configurato, quindi puoi rieseguirlo senza rischi. Consulta il [riferimento del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md) per tutte le opzioni e i sottocomandi.

- [Riferimento del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md)

Se hai eseguito `init`, i passi da 2 a 4 sono già fatti: controlla i file generati per completare la migrazione rapida.

</Step>
<Step number={2} title="Installare i pacchetti Intlayer">

Installa i pacchetti principali di Intlayer e gli adattatori di compatibilità:

```bash packageManager="npm"
npm install intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next @intlayer/sync-json-plugin
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next @intlayer/sync-json-plugin
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next @intlayer/sync-json-plugin
```

```bash packageManager="bun"
bun add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next @intlayer/sync-json-plugin
```

> Puoi mantenere in modo sicuro l'installazione di `next-i18next`, `react-i18next` e `i18next` durante la migrazione finché non vengono configurati gli alias.

</Step>
<Step number={3} title="Configurare Intlayer">

Il comando `intlayer init` crea un file iniziale `intlayer.config.ts`. Aggiornalo affinché corrisponda alle tue lingue esistenti e indirizza il plugin `syncJSON` ai tuoi file di messaggi di `next-i18next` (tipicamente situati in `public/locales`):

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";
import { syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Aggiungi qui tutti i tuoi locale esistenti
    ],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    syncJSON({
      // corrisponde alla sintassi dei placeholder di i18next: {{name}}
      format: "i18next",
      source: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
      location: "public/locales",
    }),
  ],
};

export default config;
```

> **`source`** mappa un locale e un namespace (`key`) al percorso del file JSON. **`location`** dice al watcher di Intlayer quale cartella monitorare per le modifiche. L'opzione `format: 'i18next'` assicura che i placeholder di `next-i18next` vengano interpretati correttamente.

</Step>
<Step number={4} title="Aggiornare la Configurazione Next.js">

Avvolgi la tua `next.config.ts` (o `.js`) esistente con `createNextI18nPlugin` da `@intlayer/next-i18next/plugin`. Questo wrapper applica `withIntlayer` **e** inietta gli alias per `next-i18next` / `react-i18next` / `i18next` → `@intlayer/*`, così che le chiamate esistenti a `import { useTranslation } from 'next-i18next'` vengano reindirizzate trasparentemente a tempo di build. Non sono necessarie modifiche ai file sorgente.

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";
// L'importazione della configurazione i18n da next-i18next.config.js può essere rimossa
// import { i18n } from './next-i18next.config';

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {
  // Intlayer gestisce nativamente il routing i18n di Next.js sotto il cofano,
  // quindi non è più necessario passare l'oggetto i18n qui.
};

export default withIntlayer(nextConfig);
```

> **Il file `next-i18next.config.js` non è più necessario.** Intlayer compila tutti i dizionari **a tempo di build** (build-time), gestendo il rilevamento del locale, il routing e il caricamento dei dizionari senza soluzione di continuità.
>
> Preferisci usare il puro plugin `withIntlayer` da `next-intlayer/server`? Questo compila i dizionari ma **non** aggiunge gli alias di `next-i18next` / `react-i18next` / `i18next`, dovresti quindi rinominare manualmente le importazioni a `@intlayer/*` (vedi Passaggio 5).

</Step>

</Steps>

Questo è tutto per la migrazione rapida. La tua app Next.js ora è in esecuzione su Intlayer pur mantenendo intatte tutte le chiamate a `useTranslation`, `serverSideTranslations` e `appWithTranslation`.

> **Chiavi di traduzione tipizzate, automaticamente.** Una volta che Intlayer ha compilato i tuoi dizionari, `useTranslation` e `getFixedT` sono tipizzati in base ai tuoi contenuti reali. Le chiavi si autocompleteranno nel tuo IDE e percorsi invalidi produrranno errori TypeScript a tempo di compilazione, nessuna configurazione aggiuntiva necessaria.
>
> ```tsx
> // Pages Router, 'about' è un namespace dizionario registrato
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ autocompletato
> t("does.not.exist"); // ✗ Errore TypeScript
>
> // getStaticProps / getServerSideProps (istanza i18next)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ tipizzato
> ```

## Migrazione completa

I passaggi seguenti sono opzionali e possono essere eseguiti in modo incrementale. Sbloccano l'intera gamma delle funzionalità di Intlayer: editor visivo, CMS, file di contenuto tipizzati, automazione della traduzione basata sull'IA e altro ancora.

<Steps>
<Step number={5} title="Rinominare Esplicitamente le Importazioni (Opzionale)" isOptional={true}>

Il plugin di Intlayer gestisce già l'aliasing a livello di bundler. Se preferisci rendere esplicita la dipendenza nei tuoi file sorgente, puoi rinominare le importazioni manualmente:

| Prima                                                                          | Dopo                                                              |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |
| `import { useTranslation } from 'react-i18next'`                               | `import { useTranslation } from '@intlayer/react-i18next'`        |

Si tratta di **sostituzioni dirette**, non ci sono modifiche necessarie alle firme delle chiamate, agli argomenti o ai tipi di ritorno.

</Step>
<Step number={6} title="Abilitare l'Automazione della Traduzione IA" isOptional={true}>

Una volta configurato Intlayer, usa la CLI per inserire automaticamente le traduzioni mancanti:

```bash packageManager="npm"
# Testa le traduzioni mancanti (aggiungi alla CI)
npx intlayer test

# Compila le traduzioni mancanti tramite IA
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

Aggiungi la configurazione dell'IA in `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";
import { syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    syncJSON({
      format: "i18next",
      source: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
      location: "public/locales",
    }),
  ],
  ai: {
    apiKey: process.env.OPENAI_API_KEY,
    // provider: "openai",     // default
    // model: "gpt-5.6-terra",   // default
  },
};

export default config;
```

> Controlla la [Documentazione CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md) per esplorare tutte le opzioni disponibili.

- [Documentazione CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)

</Step>

</Steps>

## Cosa si può cancellare post-migrazione

Una volta installato l'adattatore di compatibilità, il seguente boilerplate standard di `next-i18next` può essere cancellato:

| File / Modello                                    | Perché non è più necessario                                                                                                                                      |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `next-i18next.config.js`                          | Intlayer gestisce internamente il routing, il caricamento dei dizionari e il locale di default in base a `intlayer.config.ts`.                                   |
| `next-i18next` in `package.json`                  | Completamente rimpiazzato da `@intlayer/next-i18next` e dagli alias.                                                                                             |
| Bundle linguistici JSON (`public/locales/*.json`) | I bundle JSON sono necessari solo se si continua a utilizzare il plugin `syncJSON`. Una volta migrati verso file `.content.ts`, puoi rimuovere la cartella JSON. |

Quando sei pronto per andare oltre, Intlayer **scopre automaticamente ogni file `.content.ts` e `.content.json` ovunque nella tua codebase** (per impostazione predefinita, in qualsiasi punto all'interno di `./src`). Puoi posizionare un file `my-component.content.ts` proprio accanto al tuo `MyComponent.tsx`, ed Intlayer lo rileverà a tempo di build senza alcuna configurazione aggiuntiva, nessuna importazione, nessuna registrazione, nessun file index centrale necessario. Questo rende la co-localizzazione delle traduzioni con pagine e componenti completamente fluida.

## Setup TypeScript

Intlayer sfrutta l'estensione dei moduli (module augmentation) per offrire un completamento automatico (IntelliSense) TypeScript completo per le tue chiavi di traduzione. Assicurati che il tuo `tsconfig.json` includa i tipi generati automaticamente:

```json5 fileName="tsconfig.json"
{
  // ... Le tue configurazioni TypeScript esistenti
  "include": [
    // ... Le tue configurazioni TypeScript esistenti
    ".intlayer/**/*.ts", // Includi i tipi auto-generati
  ],
}
```

## Configurazione Git

Aggiungi la directory generata da Intlayer al tuo `.gitignore`:

```plaintext fileName=".gitignore"
# Ignora i file generati da Intlayer
.intlayer
```

## Esplora oltre

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [Intlayer CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_CMS.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)
- [Intlayer con Next.js (Pages Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_page_router.md)
