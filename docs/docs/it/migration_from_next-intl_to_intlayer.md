---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrare da next-intl a Intlayer"
description: "Migra un'app Next.js da next-intl a Intlayer passo dopo passo, partendo dall'adattatore @intlayer/next-intl per non rompere nulla."
keywords:
  - next-intl
  - intlayer
  - migrazione
  - internazionalizzazione
  - i18n
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - migration
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Leggere i file di messaggi con una regola di contenuto al posto del plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrazione da next-intl a Intlayer

## Perché migrare da next-intl a Intlayer?

<AccordionGroup>
<Accordion header="Dimensione del bundle">

Carica solo il contenuto necessario a ogni pagina, non interi file JSON. In una build statica di Next.js, la libreria `next-intlayer` pesa **5,2 KiB** gzip, contro 13,2 KiB di `next-intl` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/nextjs.md)).

![Dimensione gzip delle librerie in una build statica di Next.js: next-intlayer 5,2 KiB, lingui 12,2, next-intl 13,2, next-i18next 21,3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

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

## Strategia di Migrazione

Per un'app esistente, usa l'**adapter di compatibilità**. `@intlayer/next-intl` espone **esattamente la stessa API** di `next-intl`, e Intlayer svolge il lavoro di traduzione dietro le quinte.

Mantieni `useTranslations`, `getTranslations`, `NextIntlClientProvider` e il resto: **cambia solo il percorso di importazione**, non le firme di chiamata, le props o la struttura dei componenti.

In seguito puoi migrare i file uno alla volta al formato `.content.ts`, più ricco, per ottenere l'editor visuale, Intlayer Studio e contenuti per componente. È facoltativo.

## Indice

<TOC/>

## Migrazione rapida

I seguenti passaggi rappresentano il minimo indispensabile per far funzionare la tua app `next-intl` esistente su Intlayer, senza modifiche al codice sorgente.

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

Rileva `next-intl` e collega Intlayer dietro di essa, senza modificare i tuoi componenti:

- installa Intlayer e l'adapter `@intlayer/next-intl`
- sposta `next-intl` nelle `devDependencies`, perché l'adapter ne prende il posto nel bundle
- crea `intlayer.config.ts` con una [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) che punta ai tuoi file di messaggi esistenti
- avvolge `next.config.ts` con il plugin dell'adapter
- lascia intatti route, provider e layout

Con `--interactive`, puoi anche aggiungere strumenti opzionali: traduzione con IA, workflow GitHub Actions, skill per agenti, server MCP, estensione VS Code e Studio.

> Gli agenti IA e i job di CI non possono rispondere ai prompt: esegui `npx intlayer init` senza `--interactive`.

Il comando salta ciò che è già configurato, quindi puoi rieseguirlo senza rischi. Consulta il [riferimento del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md) per tutte le opzioni e i sottocomandi.

- [Riferimento del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md)

Se hai eseguito `init`, i passi da 2 a 4 sono già fatti: controlla i file generati per completare la migrazione rapida.

</Step>
<Step number={2} title="Installare i pacchetti Intlayer">

Installa i pacchetti principali di Intlayer e l'adattatore di compatibilità `@intlayer/next-intl`:

```bash packageManager="npm"
npm install intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="bun"
bun add intlayer next-intlayer @intlayer/next-intl
```

> Mantieni `next-intl` installato: l'adapter lo dichiara come peer dependency e ne usa i tipi (basta `devDependencies`). L'adapter gestisce anche il **routing URL** (`createNavigation`, `createMiddleware`, `Link`, `redirect`, `usePathname`, `useRouter`).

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
      // 'icu' corrisponde alla sintassi dei placeholder ICU di next-intl: {name}, {count, plural, ...}
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** associa un locale al suo file JSON, a partire dalla root del progetto. Intlayer osserva questi file in sviluppo. `format: 'next-intl'` interpreta i placeholder ICU come `{name}` e `{count, plural, one {# item} other {# items}}`.

> Vedi la [Documentazione di Configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md) per un elenco completo delle opzioni disponibili.

- [Documentazione di Configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md)

</Step>
<Step number={4} title="Integrare il plugin Intlayer in Next.js">

Avvolgi la tua configurazione esistente in Next.js usando `createNextIntlPlugin` da `@intlayer/next-intl/plugin`. Questo wrapper applica `withIntlayer` **e** registra automaticamente l'alias `next-intl` → `@intlayer/next-intl`:

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {
  /* Le tue opzioni di configurazione esistenti */
};

export default withIntlayer(nextConfig);
```

> `createNextIntlPlugin()` avvolge `withIntlayer`: rileva **Webpack** o **Turbopack**, osserva i contenuti, compila i dizionari e **inietta alias** che in fase di build reindirizzano i tuoi `import … from 'next-intl'`, inclusi `/server`, `/routing`, `/navigation` e `/middleware`, verso `@intlayer/next-intl`. Nessuna modifica al codice sorgente.
>
> Con il semplice `withIntlayer` di `next-intlayer/server`, i dizionari vengono compilati ma gli alias di `next-intl` **non** vengono aggiunti: rinomina tu gli import (passo 5).

> **Non ti servono più `getRequestConfig` né `loadMessages`.** Intlayer compila tutti i dizionari in **fase di build**, quindi puoi eliminare il `src/i18n.ts` che caricava i bundle JSON a ogni richiesta (tieni solo le parti di routing se usi ancora `createNavigation`).

</Step>

</Steps>

Questo è tutto per la migrazione rapida. La tua app ora è in esecuzione su Intlayer pur mantenendo intatte tutte le importazioni e le API di `next-intl`.

> **Chiavi di traduzione tipizzate.** Una volta compilati i dizionari, importa `useTranslations` da `@intlayer/next-intl` e `getTranslations` da `@intlayer/next-intl/server` (vedi il passaggio 5) per tipizzarli in base ai tuoi contenuti: l'IDE completa le chiavi e i percorsi non validi sono errori TypeScript in fase di build. Gli import di `next-intl` lasciati invariati mantengono i tipi della libreria originale. Non serve altra configurazione.
>
> ```tsx
> // Componente Client, 'about' è una chiave registrata nel dizionario
> const t = useTranslations("about");
> t("counter.label"); // ✓ autocompletato
> t("does.not.exist"); // ✗ Errore TypeScript
>
> // Componente Server
> const t = await getTranslations("about");
> t("counter.label"); // ✓ tipizzato
> ```

## Migrazione completa

I passaggi seguenti sono opzionali e possono essere eseguiti in modo incrementale. Sbloccano l'intera gamma delle funzionalità di Intlayer: editor visivo, Intlayer Studio, file di contenuto tipizzati, automazione della traduzione basata sull'IA e altro ancora.

<Steps>
<Step number={5} title="Rinominare Esplicitamente le Importazioni (Opzionale)" isOptional={true}>

`createNextIntlPlugin()` crea già l'alias `next-intl` → `@intlayer/next-intl` nel bundler. Per rendere esplicita la dipendenza nei sorgenti (e usare il semplice plugin `withIntlayer`), rinomina gli import:

| Prima                                                 | Dopo                                                            |
| ----------------------------------------------------- | --------------------------------------------------------------- |
| `import { useTranslations } from 'next-intl'`         | `import { useTranslations } from '@intlayer/next-intl'`         |
| `import { useLocale } from 'next-intl'`               | `import { useLocale } from '@intlayer/next-intl'`               |
| `import { NextIntlClientProvider } from 'next-intl'`  | `import { NextIntlClientProvider } from '@intlayer/next-intl'`  |
| `import { getTranslations } from 'next-intl/server'`  | `import { getTranslations } from '@intlayer/next-intl/server'`  |
| `import { getLocale } from 'next-intl/server'`        | `import { getLocale } from '@intlayer/next-intl/server'`        |
| `import { setRequestLocale } from 'next-intl/server'` | `import { setRequestLocale } from '@intlayer/next-intl/server'` |
| `import { getMessages } from 'next-intl/server'`      | `import { getMessages } from '@intlayer/next-intl/server'`      |

> Anche gli import di routing hanno una versione nell'adapter, rinominali allo stesso modo. `createMiddleware` legge i locale da `intlayer.config.ts` e ignora il suo argomento:
>
> ```ts
> // Versioni adapter degli import di routing di next-intl
> import { createNavigation } from "@intlayer/next-intl/navigation";
> import createMiddleware from "@intlayer/next-intl/middleware";
> import { defineRouting } from "@intlayer/next-intl/routing";
> ```
>
> `defineRouting` di `@intlayer/next-intl/routing` unisce automaticamente la configurazione dei locale del tuo `intlayer.config.ts`.

</Step>
<Step number={6} title="Abilitare l'Automazione della Traduzione IA" isOptional={true}>

Una volta configurato Intlayer, usa la CLI per inserire automaticamente le traduzioni mancanti usando l'LLM di tua scelta:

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

Aggiungi `OPENAI_API_KEY` (o la chiave del tuo fornitore preferito) al tuo file `.env` ed estendi il tuo `intlayer.config.ts`:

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
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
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

Una volta configurato `@intlayer/next-intl`, il seguente boilerplate standard di `next-intl` può essere cancellato:

| File / Modello                                            | Perché non è più necessario                                                                                                                                                      |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| L'export di `getRequestConfig` in `src/i18n.ts`           | Intlayer compila i dizionari a tempo di build; nessun caricamento di messaggi per-richiesta. Mantieni il file solo se esporta anche gli helper di routing di `createNavigation`. |
| La chiamata `loadMessages()` / `getMessages()` nel layout | `NextIntlClientProvider` da `@intlayer/next-intl` legge dall'output compilato; la prop `messages` non è richiesta.                                                               |
| Le importazioni di `locales/{locale}/*.json` nel layout   | I bundle JSON servono solo finché una regola di contenuto li legge. Una volta passato ai file `.content.ts`, puoi eliminare la cartella JSON.                                    |

Inoltre, Intlayer **rileva tutti i file `.content.ts` e `.content.json`** della tua codebase (ovunque nel progetto, tranne `node_modules` e gli output di build). Metti `about.content.ts` accanto a `about/page.tsx` e viene rilevato in fase di build: senza configurazione, import, registrazione o indice centrale.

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

<Question title="I miei URL cambieranno migrando da next-intl a Intlayer?">

Possono cambiare. Il middleware e le API di navigazione dell'adattatore seguono `routing.mode` in `intlayer.config.ts`. Il default, `'prefix-no-default'`, corrisponde a `localePrefix: 'as-needed'`. next-intl usa di default `'always'`, quindi imposta `mode: 'prefix-all'` per mantenere `/en/about`. Usa `'no-prefix'` per `'never'`.

</Question>

<Question title="Perché i redirect di locale di next-intl hanno smesso di funzionare dopo intlayer init?">

In una nuova configurazione per un'app che ha già una libreria i18n, `intlayer init` scrive `routing.enableProxy: false`. Il `createMiddleware` dell'adattatore usa il proxy di Intlayer, che allora lascia passare ogni richiesta. Rimuovi la riga, oppure impostala su `true`:

```typescript fileName="intlayer.config.ts"
routing: {
  mode: "prefix-all",
  enableProxy: true,
},
```

</Question>

<Question title="Come migro i pathname localizzati da next-intl?">

Spostali in `routing.rewrite`. L'adattatore accetta `pathnames` per compatibilità dell'API ma non lo applica. Dichiara ogni path tradotto con `nextjsRewrite` da `intlayer/routing`, usando il segmento `[locale]` nei pattern. Vedi [rewrite URL personalizzati](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/custom_url_rewrites.md).

</Question>

<Question title="I visitatori mantengono la lingua salvata dopo una migrazione da next-intl?">

Non di default. next-intl memorizza la scelta nel cookie `NEXT_LOCALE`, mentre Intlayer legge `INTLAYER_LOCALE`. Il middleware dell'adattatore scrive ancora `NEXT_LOCALE`, ma per leggere i cookie esistenti indicalo nella configurazione dello storage: `routing: { storage: [{ type: 'cookie', name: 'NEXT_LOCALE' }, 'header'] }`.

</Question>

</FAQ>

## Esplora oltre

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)
- [Intlayer con Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_16.md)
