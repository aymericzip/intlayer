---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrare da react-i18next a Intlayer"
description: "Migra un'app React o Next.js da react-i18next a Intlayer passo dopo passo, partendo dagli adattatori di compatibilità per non rompere nulla."
keywords:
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
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Leggere i file di messaggi con una regola di contenuto al posto del plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrazione da react-i18next / i18next a Intlayer

## Perché migrare da react-i18next / i18next a Intlayer?

<AccordionGroup>
<Accordion header="Dimensione del bundle">

Carica solo il contenuto necessario a ogni pagina, non interi file JSON. In una build statica di TanStack Start (React), la libreria `react-intlayer` pesa **4,8 KiB** gzip, contro 20,0 KiB di `react-i18next` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/tanstack.md)).

![Dimensione della libreria su TanStack Start (React), in gzip: 4,8 KiB per react-intlayer, 3,7 per lingui, 13,0 per use-intl e 20,0 per react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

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

Ci sono due strategie complementari per migrare da `react-i18next` / `i18next` a Intlayer:

1. **Adattatore di compatibilità (consigliato per app esistenti)**: Installa `@intlayer/react-i18next` (per componenti React) e/o `@intlayer/i18next` (per l'istanza `i18n` principale). Questi pacchetti espongono **esattamente la stessa API** di `react-i18next` / `i18next` ma delegano tutto il lavoro di traduzione a Intlayer. Mantieni intatte le chiamate esistenti a `useTranslation`, `Trans`, `withTranslation`, `i18next.t()`, l'unica cosa che cambia è il percorso di importazione.

2. **Migrazione completa**: Sostituisci gradualmente le API di `react-i18next` con gli hook nativi Intlayer (`useIntlayer`, `IntlayerProvider`) e co-localizza i contenuti nei file `.content.ts` accanto ai tuoi componenti.

Questa guida tratta prima la **Strategia 1** (adattatore di compatibilità drop-in), e poi esamina la migrazione completa opzionale.

## Indice

<TOC/>

## Migrazione rapida

I seguenti passaggi rappresentano il minimo indispensabile per far funzionare la tua app `react-i18next` esistente su Intlayer, senza modifiche al codice dei componenti.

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

Rileva `react-i18next` e collega Intlayer dietro di essa, senza modificare i tuoi componenti:

- installa Intlayer e gli adapter `@intlayer/react-i18next` e `@intlayer/i18next`
- sposta `react-i18next` nelle `devDependencies`, perché l'adapter ne prende il posto nel bundle
- crea `intlayer.config.ts` con una [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) che punta ai tuoi file di messaggi esistenti
- aggiunge il plugin dell'adapter a `vite.config.ts` o `next.config.ts`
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
npm install intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

> Mantieni installati `react-i18next` e `i18next`: gli adapter li dichiarano come peer dependencies e ne usano i tipi (`devDependencies` è sufficiente).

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
      // corrisponde alla sintassi dei placeholder di react-i18next: {{name}}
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
<Step number={4} title="Aggiungere i plugin Intlayer al tuo bundler">

Avvolgi la configurazione del tuo bundler esistente con il plugin di compatibilità. Questo aggrega il plugin base di Intlayer, abilita l'osservazione dei contenuti e, soprattutto, **inietta alias per moduli**, così che le chiamate esistenti a `import … from 'react-i18next'` (e `'i18next'`) vengano reindirizzate trasparentemente a `@intlayer/react-i18next` / `@intlayer/i18next` a tempo di build. Non sono necessarie modifiche ai file sorgente.

**Per Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactI18nextVitePlugin } from "@intlayer/react-i18next/plugin";

export default defineConfig({
  plugins: [react(), reactI18nextVitePlugin()],
});
```

> `reactI18nextVitePlugin()` avvolge il plugin `intlayer()` da `vite-intlayer` e aggiunge automaticamente gli alias per `react-i18next` / `i18next`. Usare il normale plugin `intlayer()` di `vite-intlayer` compila i dizionari ma **non** aggiunge gli alias, in tal caso dovrai rinominare manualmente le importazioni a `@intlayer/*` (vedi passaggio 5).

**Per Next.js:**

Se usi `next-i18next` (integrazione Pages Router), installa `@intlayer/next-i18next` e `next-intlayer`:

```bash packageManager="npm"
npm install @intlayer/next-i18next next-intlayer
```

Poi, aggiungi il plugin di compatibilità a `next.config.ts` (questo inietta gli alias per `next-i18next` / `react-i18next` / `i18next`):

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {/* le tue opzioni di configurazione */};

export default withIntlayer(nextConfig);
```

> **`i18next.init()` o il bootstrap manuale dei provider non è più necessario.** Intlayer compila tutti i dizionari **a tempo di build** (build-time), eliminando il passaggio di caricamento a runtime. L'alias sul Provider gestisce l'inizializzazione.

</Step>

</Steps>

Questo è tutto per la migrazione rapida. La tua app ora è in esecuzione su Intlayer pur mantenendo intatte tutte le importazioni e le API di `react-i18next`.

> **Chiavi di traduzione tipizzate.** Una volta compilati i dizionari, importa `useTranslation` da `@intlayer/react-i18next` e la tua istanza i18next (per `getFixedT`) da `@intlayer/i18next` (vedi il passaggio 5) per tipizzarli in base ai tuoi contenuti: l'IDE completa le chiavi e i percorsi non validi sono errori TypeScript in fase di build. Gli import di `react-i18next` / `i18next` lasciati invariati mantengono i tipi della libreria originale. Non serve altra configurazione.
>
> ```tsx
> // 'about' è una chiave registrata nel dizionario → t() accetta solo percorsi validi
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ autocompletato
> t("does.not.exist"); // ✗ Errore TypeScript
>
> // Lato Server (istanza i18next)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ tipizzato
> ```

## Migrazione completa

I passaggi seguenti sono opzionali e possono essere eseguiti in modo incrementale. Sbloccano l'intera gamma delle funzionalità di Intlayer: editor visivo, Intlayer Studio, file di contenuto tipizzati, automazione della traduzione basata sull'IA e altro ancora.

<Steps>
<Step number={5} title="Rinominare Esplicitamente le Importazioni (Opzionale)" isOptional={true}>

Il plugin di Intlayer gestisce già l'aliasing a livello di bundler. Se preferisci rendere esplicita la dipendenza nei tuoi file sorgente, puoi rinominare le importazioni manualmente:

| Prima                                              | Dopo                                                         |
| -------------------------------------------------- | ------------------------------------------------------------ |
| `import { useTranslation } from 'react-i18next'`   | `import { useTranslation } from '@intlayer/react-i18next'`   |
| `import { Trans } from 'react-i18next'`            | `import { Trans } from '@intlayer/react-i18next'`            |
| `import { withTranslation } from 'react-i18next'`  | `import { withTranslation } from '@intlayer/react-i18next'`  |
| `import { I18nextProvider } from 'react-i18next'`  | `import { I18nextProvider } from '@intlayer/react-i18next'`  |
| `import { initReactI18next } from 'react-i18next'` | `import { initReactI18next } from '@intlayer/react-i18next'` |
| `import i18next from 'i18next'`                    | `import i18next from '@intlayer/i18next'`                    |
| `import { createInstance } from 'i18next'`         | `import { createInstance } from '@intlayer/i18next'`         |
| `import { t } from 'i18next'`                      | `import { t } from '@intlayer/i18next'`                      |

Per Next.js (`next-i18next`):

| Prima                                                                          | Dopo                                                              |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |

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

Una volta installato l'adattatore di compatibilità, il seguente boilerplate standard di `react-i18next` / `i18next` può essere cancellato:

| File / Modello                             | Perché non è più necessario                                                                                                                   |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Chiamate a `i18next.init()`                | Intlayer Provider inizializza tutto automaticamente; non vi è alcun passaggio di caricamento a runtime.                                       |
| `I18nextProvider` / `initReactI18next`     | Il plugin di Intlayer si occupa dell'iniezione e del bootstrapping sotto il cofano.                                                           |
| Bundle linguistici JSON (`locales/*.json`) | I bundle JSON servono solo finché una regola di contenuto li legge. Una volta passato ai file `.content.ts`, puoi eliminare la cartella JSON. |

Inoltre, Intlayer **rileva tutti i file `.content.ts` e `.content.json`** della tua codebase (ovunque nel progetto, tranne `node_modules` e gli output di build). Metti `my-component.content.ts` accanto a `MyComponent.tsx` e viene rilevato in fase di build: senza configurazione, import, registrazione o indice centrale.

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

<Question title="Come faccio il lazy loading delle traduzioni dopo la migrazione da react-i18next?">

Non ti serve più `i18next-http-backend`, e `loadNamespaces()` non fa nulla nell'adattatore. Intlayer suddivide il contenuto per dizionario in fase di build. Per caricare ogni locale su richiesta, imposta `dictionary.importMode` su `'dynamic'` in `intlayer.config.ts`. La modalità dynamic si basa su Suspense, quindi mantieni un boundary `<Suspense>` intorno ai componenti tradotti.

</Question>

<Question title="Posso usare useIntlayer e useTranslation di react-i18next nella stessa app?">

Sì. Una volta installato l'adattatore, entrambi gli hook leggono i dizionari Intlayer, quindi puoi migrare un componente alla volta. I componenti esistenti mantengono `useTranslation`, mentre quelli nuovi dichiarano un file `.content.ts` e chiamano `useIntlayer` da `react-intlayer`. Quando sposti un namespace, rimuovi le sue voci JSON, così ogni chiave è dichiarata da un'unica fonte.

</Question>

<Question title="La traduzione AI sovrascriverà i miei file JSON di react-i18next esistenti?">

`intlayer fill` viene eseguito di default in modalità `complete`: aggiunge ciò che manca e lascia invariate le traduzioni esistenti. Scrive nei tuoi file JSON e mantiene l'ordine delle chiavi, la nidificazione e l'indentazione. `--mode review` ripassa anche le chiavi esistenti. Vedi il [comando `fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/fill.md).

</Question>

</FAQ>

## Esplora oltre

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)
- [Intlayer con React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+react.md)
- [Intlayer con Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_16.md)
