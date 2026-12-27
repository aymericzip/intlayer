---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrare da i18next a Intlayer"
description: "Migra un'app JavaScript o TypeScript da i18next a Intlayer passo dopo passo, partendo dall'adattatore @intlayer/i18next per non rompere nulla."
keywords:
  - i18next
  - intlayer
  - migrazione
  - internazionalizzazione
  - i18n
  - JavaScript
  - Node.js
slugs:
  - doc
  - migration
  - i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Leggere i file di messaggi con una regola di contenuto al posto del plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrazione da i18next a Intlayer

## Perché migrare da i18next a Intlayer?

<AccordionGroup>
<Accordion header="Dimensione del bundle">

Carica solo il contenuto necessario a ogni pagina, non interi file JSON. Intlayer ti aiuta a **ridurre la dimensione del bundle e delle pagine fino al 50%**.

</Accordion>
<Accordion header="Manutenibilità">

I contenuti con scope **facilitano la manutenzione** nelle app di grandi dimensioni: duplica o elimina la cartella di una funzionalità senza rivedere tutta la codebase dei contenuti. Intlayer è inoltre **completamente tipizzato**, per mantenere corretti i tuoi contenuti.

Intlayer ha anche lo **sviluppo più attivo** nell'ecosistema i18n: fix rapidi, nuovi adapter per framework con regolarità e una core API affinata con i feedback dalla produzione.

</Accordion>
<Accordion header="Agenti IA">

La co-locazione dei contenuti **riduce il contesto** di cui hanno bisogno gli LLM. Una **CLI** per trovare le traduzioni mancanti, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)** e le **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)** migliorano anche l'esperienza di sviluppo con gli agenti IA.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)
- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)

</Accordion>
<Accordion header="Automazione">

Utilizza l'automazione per tradurre nella tua pipeline CI/CD impiegando l'LLM di tua scelta al costo del tuo provider IA. Intlayer offre inoltre un **compilatore** per automatizzare l'estrazione dei contenuti, così come un[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md) per facilitare **la traduzione in background**.

- [piattaforma web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

</Accordion>
<Accordion header="Performance">

Collegare enormi file JSON ai componenti può portare a problemi di performance e reattività. Intlayer ottimizza il caricamento dei contenuti a tempo di build (build-time).

</Accordion>
<Accordion header="Scalabilità con i non-sviluppatori">

Un **[editor visuale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md) self-hosted** e **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)** permettono a traduttori, copywriter e colleghi di gestire i contenuti multilingue in **tempo reale**. I contenuti possono essere salvati in locale, in remoto o entrambi.

- [editor visivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> Per capire da dove vengono queste librerie, leggi la storia dell'i18n in JavaScript.

- [La storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)

## Strategie di migrazione

Ci sono due strategie complementari per migrare da `i18next` a Intlayer:

1. **Adattatore di compatibilità (consigliato per app esistenti)**: Installa `@intlayer/i18next`. Questo pacchetto espone **esattamente la stessa API** di `i18next` ma delega tutto il lavoro di traduzione dietro le quinte a Intlayer. Mantieni intatte le chiamate esistenti a `i18next.t()`, `i18next.changeLanguage()` e `createInstance()`, l'unica cosa che cambia è il percorso di importazione e l'inizializzazione.

2. **Migrazione completa**: Sostituisci gradualmente le API di `i18next` con strumenti Intlayer nativi e co-localizza i contenuti nei file `.content.ts`.

Questa guida tratta prima la **Strategia 1** (adattatore di compatibilità drop-in), e poi esamina la migrazione completa opzionale.

## Indice

<TOC/>

## Migrazione rapida

I seguenti passaggi rappresentano il minimo indispensabile per far funzionare la tua app `i18next` esistente su Intlayer, senza modifiche al codice sorgente.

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

Rileva `i18next` e collega Intlayer dietro di essa, senza modificare i tuoi componenti:

- installa Intlayer e l'adapter `@intlayer/i18next`
- sposta `i18next` nelle `devDependencies`, perché l'adapter ne prende il posto nel bundle
- crea `intlayer.config.ts` con una [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) che punta ai tuoi file di messaggi esistenti
- aggiunge `i18nextVitePlugin` a `vite.config.ts`
- lascia intatti route, provider e layout

Con `--interactive`, puoi anche aggiungere strumenti opzionali: traduzione con IA, workflow GitHub Actions, skill per agenti, server MCP, estensione VS Code e Studio.

> Gli agenti IA e i job di CI non possono rispondere ai prompt: esegui `npx intlayer init` senza `--interactive`.

Il comando salta ciò che è già configurato, quindi puoi rieseguirlo senza rischi. Consulta il [riferimento del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md) per tutte le opzioni e i sottocomandi.

- [Riferimento del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md)

Se hai eseguito `init`, i passi da 2 a 4 sono già fatti: controlla i file generati per completare la migrazione rapida.

</Step>
<Step number={2} title="Installare i pacchetti Intlayer">

Installa i pacchetti principali di Intlayer e l'adattatore di compatibilità:

```bash packageManager="npm"
npm install intlayer @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer @intlayer/i18next
```

> Mantieni installato `i18next`: l'adapter lo dichiara come peer dependency e ne usa i tipi (`devDependencies` è sufficiente).

</Step>
<Step number={3} title="Configurare Intlayer">

Il comando `intlayer init` crea un file iniziale `intlayer.config.ts`. Aggiornalo affinché corrisponda ai tuoi locale esistenti e punta una regola di contenuto ai tuoi file di messaggi:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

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
  content: [
    {
      // corrisponde alla sintassi dei placeholder di i18next: {{name}}
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> **`content`** associa un locale al percorso del suo file JSON, dalla root del progetto. Intlayer osserva questi file in sviluppo. L'opzione `format: 'i18next'` garantisce che i placeholder come `{{name}}` vengano analizzati correttamente.

</Step>
<Step number={4} title="Aggiornare l'Alias del Bundler (Opzionale)">

Se stai utilizzando un bundler (Vite, Webpack, esbuild), puoi iniettare un alias di modulo in modo che `import ... from 'i18next'` venga risolto automaticamente in `@intlayer/i18next`. Ciò rimuove la necessità di modificare manualmente le importazioni nell'intera codebase.

**Per Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import i18nextVitePlugin from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

> `i18nextVitePlugin()` avvolge il plugin `intlayer()` da `vite-intlayer` e aggiunge automaticamente l'alias `i18next` → `@intlayer/i18next` per te. Usare il normale plugin `intlayer()` di `vite-intlayer` compila i dizionari ma **non** aggiunge l'alias, in tal caso dovrai rinominare manualmente le importazioni a `@intlayer/i18next` (vedi passaggio successivo).

</Step>

</Steps>

Questo è tutto per la migrazione rapida. La tua app ora è in esecuzione su Intlayer pur mantenendo intatte tutte le importazioni e le API di `i18next`.

## Migrazione completa

I passaggi seguenti sono opzionali e possono essere eseguiti in modo incrementale. Sbloccano l'intera gamma delle funzionalità di Intlayer: editor visivo, Intlayer Studio, file di contenuto tipizzati, automazione della traduzione basata sull'IA e altro ancora.

<Steps>
<Step number={5} title="Rinominare Esplicitamente le Importazioni (Opzionale)" isOptional={true}>

Se preferisci rendere esplicita la dipendenza nei tuoi file sorgente o non usi un plugin di bundler per creare l'alias delle importazioni, puoi rinominare le importazioni manualmente:

| Prima                                      | Dopo                                                 |
| ------------------------------------------ | ---------------------------------------------------- |
| `import i18next from 'i18next'`            | `import i18next from '@intlayer/i18next'`            |
| `import { createInstance } from 'i18next'` | `import { createInstance } from '@intlayer/i18next'` |
| `import { t } from 'i18next'`              | `import { t } from '@intlayer/i18next'`              |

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

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    apiKey: process.env.OPENAI_API_KEY,
    provider: "openai",
    model: "gpt-5.6-terra",
  },
  content: [
    {
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> Controlla la [Documentazione CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md) per esplorare tutte le opzioni disponibili.

- [Documentazione CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)

</Step>

</Steps>

## Cosa si può cancellare post-migrazione

Una volta installato l'adattatore di compatibilità, il seguente boilerplate standard di `i18next` può essere cancellato:

| File / Modello                             | Perché non è più necessario                                                                                                                                                                        |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chiamate a `i18next.init()`                | Intlayer inizializza tutto automaticamente; non vi è alcun passaggio di caricamento a runtime. Mantieni una chiamata che imposta opzioni come `defaultNS` o `interpolation`: l'adapter le applica. |
| `i18next.use(...)`                         | Intlayer non utilizza plugin, backend o rilevatori di lingua di i18next.                                                                                                                           |
| Bundle linguistici JSON (`locales/*.json`) | I bundle JSON servono solo finché una regola di contenuto li legge. Una volta passato ai file `.content.ts`, puoi eliminare la cartella JSON.                                                      |

Inoltre, Intlayer **rileva tutti i file `.content.ts` e `.content.json`** della tua codebase (ovunque nel progetto, tranne `node_modules` e gli output di build). Metti `my-component.content.ts` accanto a `my-component.ts` e viene rilevato in fase di build: senza configurazione, import, registrazione o indice centrale.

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

## Domande frequenti

<FAQ>

<Question title="Cosa sostituisce i18next-browser-languagedetector e i18next-http-backend dopo la migrazione?">

Non c'è nulla da caricare via HTTP: Intlayer compila i tuoi dizionari in fase di build. Il rilevamento della lingua è diverso. L'istanza di `@intlayer/i18next` parte da `lng`, o dalla tua `defaultLocale`, e non esegue un detector. Leggi tu la locale del visitatore e passala a `i18next.changeLanguage()`.

</Question>

<Question title="Perché le resources passate a i18next.init() vengono ignorate dopo la migrazione?">

L'adattatore legge i messaggi dai dizionari Intlayer compilati, quindi le `resources` passate a `init()` o `createInstance()` vengono ignorate e viene stampato un avviso. Punta una content rule sui file JSON che alimentavano `resources`, poi rimuovi l'opzione. Mantieni il resto della chiamata `init()`, come `defaultNS` o `interpolation`.

</Question>

<Question title="Come corrispondono i namespace di i18next ai dizionari Intlayer?">

Un namespace diventa un dizionario, quindi `t('common:title')` legge il campo `title` del dizionario `common`. Con un file per namespace, usa un path come `./src/locales/{{locale}}/{{key}}.json`. Con tutti i namespace come chiavi di primo livello di un unico file per locale, mantieni `splitKeys: true`. Vedi [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md).

</Question>

<Question title="Posso migrare da i18next un backend Node.js senza bundler?">

Sì. Non c'è un bundler che crei alias per gli import, quindi rinomina `from 'i18next'` in `from '@intlayer/i18next'` nei file del server ed esegui `npx intlayer build` prima di avviare il server, così i dizionari esistono. Negli handler delle richieste, `i18next.getFixedT(locale)` mantiene la lingua limitata a una singola richiesta.

</Question>

</FAQ>

## Esplora oltre

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)
