---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrare da @nuxtjs/i18n a Intlayer"
description: "Migra un'app Nuxt da @nuxtjs/i18n a Intlayer passo dopo passo, partendo dall'adattatore @intlayer/nuxtjs-i18n per non rompere nulla."
keywords:
  - "@nuxtjs/i18n"
  - vue-i18n
  - intlayer
  - migrazione
  - internazionalizzazione
  - i18n
  - Nuxt
  - Vue
  - JavaScript
slugs:
  - doc
  - migration
  - nuxtjs-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Leggere i file di messaggi con una regola di contenuto al posto del plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrazione da @nuxtjs/i18n a Intlayer

## Perché migrare da @nuxtjs/i18n a Intlayer?

<AccordionGroup>
<Accordion header="Dimensione del bundle">

Carica solo i contenuti che servono a ogni pagina, non interi file JSON. Intlayer ti aiuta a **ridurre la dimensione del bundle e delle pagine fino al 50%**.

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

Dato che `@nuxtjs/i18n` utilizza sotto il cofano `vue-i18n`, ci sono due strategie complementari per migrare a Intlayer:

1. **Adattatore di compatibilità (consigliato per le app esistenti)**: installa `@intlayer/nuxtjs-i18n`, che include `@intlayer/vue-i18n` e `nuxt-intlayer`. Espone la **stessa API** di `@nuxtjs/i18n`, ma traduce con Intlayer. I tuoi `$t`, `useI18n()` e il routing di Nuxt restano invariati; cambia solo il modulo.

2. **Migrazione completa**: Sostituisci gradualmente le API di `@nuxtjs/i18n` con gli hook nativi Intlayer (`useIntlayer`) e co-localizza i contenuti nei file `.content.ts` accanto ai tuoi componenti.

Questa guida tratta prima la **Strategia 1** (adattatore di compatibilità drop-in), e poi esamina la migrazione completa opzionale.

## Indice

<TOC/>

## Migrazione rapida

I seguenti passaggi rappresentano il minimo indispensabile per far funzionare la tua app Nuxt esistente su Intlayer, senza modifiche al codice dei componenti.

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

Rileva `@nuxtjs/i18n` e collega Intlayer dietro di essa, senza modificare i tuoi componenti:

- installa Intlayer e l'adapter `@intlayer/nuxtjs-i18n`
- sposta `@nuxtjs/i18n` nelle `devDependencies`, perché l'adapter ne prende il posto nel bundle
- crea `intlayer.config.ts` con una [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) che punta ai tuoi file di messaggi esistenti
- aggiunge il modulo `@intlayer/nuxtjs-i18n` a `nuxt.config.ts`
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
npm install intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

> `@intlayer/nuxtjs-i18n` include `nuxt-intlayer` e `@intlayer/vue-i18n`. `@nuxtjs/i18n` può restare installato (`devDependencies`) una volta rimosso dalla configurazione di Nuxt.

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
      // corrisponde alla sintassi dei placeholder di vue-i18n: {name}
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** associa un locale al percorso del suo file JSON, dalla root del progetto. Intlayer osserva questi file in sviluppo. L'opzione `format: 'vue-i18n'` garantisce che i placeholder vengano analizzati correttamente per `vue-i18n`.

</Step>
<Step number={4} title="Aggiornare la Configurazione Nuxt">

Sostituisci il modulo `@nuxtjs/i18n` con `@intlayer/nuxtjs-i18n` nel tuo `nuxt.config.ts`. Installa `nuxt-intlayer`, fornisce `$t` e `<NuxtLinkLocale>`, auto-importa `useI18n()`, `useLocalePath()` e gli altri composable, e crea l'alias `#i18n`.

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  // Sostituisce "@nuxtjs/i18n"
  modules: ["@intlayer/nuxtjs-i18n"],
});
```

> **Nessuna configurazione i18n da mantenere.** I dizionari vengono compilati in **fase di build**. Locale, locale predefinita e routing vengono da `intlayer.config.ts` (`routing.mode` sostituisce `strategy`); un'eventuale chiave `i18n` rimasta viene ignorata.

</Step>

</Steps>

Questo è tutto per la migrazione rapida. La tua app Nuxt ora è in esecuzione su Intlayer pur mantenendo intatte tutte le chiamate a `$t` e `useI18n()`.

## Migrazione completa

I passaggi seguenti sono opzionali e possono essere eseguiti in modo incrementale. Sbloccano l'intera gamma delle funzionalità di Intlayer: editor visivo, Intlayer Studio, file di contenuto tipizzati, automazione della traduzione basata sull'IA e altro ancora.

<Steps>
<Step number={5} title="Rinominare Esplicitamente le Importazioni (Opzionale)" isOptional={true}>

Il modulo crea l'alias `#i18n` e auto-importa `useI18n()`, ma **non** crea un alias per `vue-i18n`. Se il tuo codice importa da `vue-i18n`, rinomina quegli import:

| Prima                                | Dopo                                           |
| ------------------------------------ | ---------------------------------------------- |
| `import { useI18n } from 'vue-i18n'` | `import { useI18n } from '@intlayer/vue-i18n'` |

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
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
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

Una volta installato l'adattatore di compatibilità, il seguente boilerplate standard di `@nuxtjs/i18n` può essere cancellato:

| File / Modello                             | Perché non è più necessario                                                                                                                   |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Configurazione `i18n` in `nuxt.config.ts`  | Il modulo la ignora: locale, locale predefinita e routing vengono da `intlayer.config.ts`.                                                    |
| `@nuxtjs/i18n` nel `package.json`          | Sostituito da `@intlayer/nuxtjs-i18n`. È solo una peer dependency opzionale, per i suoi tipi.                                                 |
| Bundle linguistici JSON (`locales/*.json`) | I bundle JSON servono solo finché una regola di contenuto li legge. Una volta passato ai file `.content.ts`, puoi eliminare la cartella JSON. |

Inoltre, Intlayer **rileva tutti i file `.content.ts` e `.content.json`** della tua codebase (per impostazione predefinita ovunque nel progetto, esclusi `node_modules` e gli output di build). Metti `my-component.content.ts` accanto a `MyComponent.vue` e viene rilevato in fase di build: senza configurazione, import, registrazione o indice centrale.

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

Il modulo Nuxt li aggiunge già al tsconfig generato da Nuxt.

## Configurazione Git

Aggiungi la directory generata da Intlayer al tuo `.gitignore`:

```plaintext fileName=".gitignore"
# Ignora i file generati da Intlayer
.intlayer
```

## Domande frequenti

<FAQ>

<Question title="Come converto l'opzione strategy di @nuxtjs/i18n per Intlayer?">

Imposta `routing.mode` in `intlayer.config.ts`: `prefix_except_default` diventa `'prefix-no-default'` (il default), `prefix` diventa `'prefix-all'` e `no_prefix` diventa `'no-prefix'`. Non esiste un equivalente di `prefix_and_default`, quindi prevedi dei redirect se ci fai affidamento.

</Question>

<Question title="I visitatori mantengono la preferenza di lingua dopo l'abbandono di @nuxtjs/i18n?">

Non di default. `@nuxtjs/i18n` di solito la memorizza nel cookie `i18n_redirected`, e Intlayer legge `INTLAYER_LOCALE`. Per rispettare i cookie esistenti, indica il tuo nella configurazione: `routing: { storage: [{ type: 'cookie', name: 'i18n_redirected' }, 'header'] }`. Usa il tuo nome se avevi cambiato `cookieKey`.

</Question>

<Question title="Devo cambiare i miei import #i18n e vue-i18n in Nuxt?">

Gli import da `#i18n` continuano a funzionare: il modulo ne crea l'alias e auto-importa `useI18n()`, `useLocalePath()` e `useSwitchLocalePath()`. Non crea invece un alias per `vue-i18n`, quindi rinomina ogni import diretto da `vue-i18n` in `@intlayer/vue-i18n`.

</Question>

</FAQ>

## Esplora oltre

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)
- [Intlayer con Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nuxt.md)
- [Intlayer con Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+vue.md)
