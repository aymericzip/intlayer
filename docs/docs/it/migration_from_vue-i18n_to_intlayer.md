---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrare da vue-i18n a Intlayer"
description: "Migra un'app Vue o Nuxt da vue-i18n a Intlayer passo dopo passo, partendo dall'adattatore @intlayer/vue-i18n per non rompere nulla."
keywords:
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
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Leggere i file di messaggi con una regola di contenuto al posto del plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrazione da vue-i18n a Intlayer

## Perché migrare da vue-i18n a Intlayer?

<AccordionGroup>
<Accordion header="Dimensione del bundle">

Carica solo i contenuti che servono a ogni pagina, non interi file JSON. La libreria nativa `vue-intlayer` pesa **5,3 KiB** con gzip, contro i 27,3 KiB di `vue-i18n` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/vue.md)).

![Dimensione della libreria (gzip): 5,3 KiB per vue-intlayer, 27,3 KiB per vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-vue.svg?raw=true)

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

Ci sono due strategie complementari per migrare da `vue-i18n` a Intlayer:

1. **Adattatore di compatibilità (consigliato per app esistenti)**: Installa `@intlayer/vue-i18n` (per i componenti Vue). Questo pacchetto espone **esattamente la stessa API** di `vue-i18n` ma delega tutto il lavoro di traduzione a Intlayer. Mantieni intatte le chiamate esistenti a `$t`, `useI18n()` e `<i18n-t>`, le uniche cose che cambiano sono il percorso di importazione e l'inizializzazione.

2. **Migrazione completa**: Sostituisci gradualmente le API di `vue-i18n` con l'hook nativo Intlayer (`useIntlayer`) e co-localizza i contenuti nei file `.content.ts` accanto ai tuoi componenti.

Questa guida tratta prima la **Strategia 1** (adattatore di compatibilità drop-in), e poi esamina la migrazione completa opzionale.

## Indice

<TOC/>

## Migrazione rapida

I seguenti passaggi rappresentano il minimo indispensabile per far funzionare la tua app `vue-i18n` esistente su Intlayer, senza modifiche al codice dei componenti.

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

Rileva `vue-i18n` e collega Intlayer dietro di essa, senza modificare i tuoi componenti:

- installa Intlayer e l'adapter `@intlayer/vue-i18n`
- sposta `vue-i18n` nelle `devDependencies`, perché l'adapter ne prende il posto nel bundle
- crea `intlayer.config.ts` con una [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) che punta ai tuoi file di messaggi esistenti
- aggiunge `vueI18nVitePlugin` a `vite.config.ts`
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
npm install intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/vue-i18n
```

> Mantieni `vue-i18n` installato: l'adapter lo dichiara come peer dependency e ne usa i tipi (basta `devDependencies`).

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
      content: ({ locale }) => `./src/locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** associa un locale al percorso del suo file JSON, dalla root del progetto. Intlayer osserva questi file in sviluppo. L'opzione `format: 'vue-i18n'` garantisce che i placeholder vengano analizzati correttamente per `vue-i18n`.

</Step>
<Step number={4} title="Aggiungere i plugin Intlayer al tuo bundler">

Avvolgi la configurazione del bundler con il plugin di compatibilità. Aggrega il plugin base di Intlayer, osserva i contenuti e **inietta un alias di modulo** che in fase di build reindirizza i tuoi `import … from 'vue-i18n'` verso `@intlayer/vue-i18n`. Nessuna modifica al codice sorgente.

**Per Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { vueI18nVitePlugin } from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

> `vueI18nVitePlugin()` avvolge il plugin `intlayer()` di `vite-intlayer` e aggiunge l'alias `vue-i18n`. Il semplice plugin `intlayer()` compila i dizionari ma **non** aggiunge l'alias: in quel caso rinomina tu gli import (passo 5).

**Per Nuxt:**

Se usi `@nuxtjs/i18n`, sostituiscilo con [`@intlayer/nuxtjs-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/nuxtjs-i18n.md), che include `nuxt-intlayer`:

```bash packageManager="npm"
npm install @intlayer/nuxtjs-i18n
```

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  modules: ["@intlayer/nuxtjs-i18n"],
  // Sostituisce "@nuxtjs/i18n"
});
```

> **Nessun messaggio di locale da caricare.** Intlayer compila tutti i dizionari in fase di **build**. In un'app Vue, mantieni `createI18n()` e `app.use(i18n)`: registrano `$t`, `<i18n-t>` e `v-t`.

</Step>

</Steps>

Questo è tutto per la migrazione rapida. La tua app ora è in esecuzione su Intlayer pur mantenendo intatte tutte le importazioni e le API di `vue-i18n`.

> **Chiavi di traduzione tipizzate.** Una volta compilati i dizionari, importa `useI18n` da `@intlayer/vue-i18n` (vedi il passaggio 5) e passa un'opzione `namespace` per tipizzarlo in base ai tuoi contenuti: l'IDE completa le chiavi e i percorsi non validi sono errori TypeScript in fase di build. Gli import di `vue-i18n` lasciati invariati mantengono i tipi della libreria originale. Non serve altra configurazione.
>
> ```ts
> // 'about' è una chiave registrata nel dizionario
> const { t } = useI18n({ namespace: "about" });
> t("counter.label"); // ✓ autocompletato
> t("does.not.exist"); // ✗ Errore TypeScript
> ```

## Migrazione completa

I passaggi seguenti sono opzionali e possono essere eseguiti in modo incrementale. Sbloccano l'intera gamma delle funzionalità di Intlayer: editor visivo, Intlayer Studio, file di contenuto tipizzati, automazione della traduzione basata sull'IA e altro ancora.

<Steps>
<Step number={5} title="Rinominare Esplicitamente le Importazioni (Opzionale)" isOptional={true}>

`vueI18nVitePlugin()` crea già l'alias `vue-i18n` → `@intlayer/vue-i18n` nel bundler. Per rendere esplicita la dipendenza nei sorgenti, rinomina gli import:

| Prima                                   | Dopo                                              |
| --------------------------------------- | ------------------------------------------------- |
| `import { useI18n } from 'vue-i18n'`    | `import { useI18n } from '@intlayer/vue-i18n'`    |
| `import { createI18n } from 'vue-i18n'` | `import { createI18n } from '@intlayer/vue-i18n'` |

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
      content: ({ locale }) => `./src/locales/${locale}.json`,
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

Una volta installato l'adapter di compatibilità, ecco quale boilerplate di `vue-i18n` rimuovere e quale tenere:

| File / Modello                                 | Cosa fare                                                                                                                                                           |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Opzione `messages` di `createI18n()`           | Rimuovila: i dizionari sono compilati in fase di build, `messages` è solo un fallback. Mantieni la chiamata `createI18n()`.                                         |
| Registrazione del plugin Vue (`app.use(i18n)`) | Mantienila con l'adapter: registra `$t`, `<i18n-t>` e `v-t`. Dopo una migrazione completa a `useIntlayer`, sostituiscila con `app.use(intlayer)` di `vue-intlayer`. |
| Bundle linguistici JSON (`locales/*.json`)     | I bundle JSON servono solo finché una regola di contenuto li legge. Una volta passato ai file `.content.ts`, puoi eliminare la cartella JSON.                       |

Inoltre, Intlayer **rileva tutti i file `.content.ts` e `.content.json`** della tua codebase (ovunque nel progetto, tranne `node_modules` e gli output di build). Metti `my-component.content.ts` accanto a `MyComponent.vue` e viene rilevato in fase di build: senza configurazione, import, registrazione o indice centrale.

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

<Question title="Devo passare alla Composition API per migrare da vue-i18n?">

No. Il `createI18n()` dell'adattatore accetta `legacy: true` e registra `$t`, `$tc`, `$te`, `$d`, `$n` e `$i18n` per i componenti Options API. Puoi mantenere quello stile durante la migrazione e passare i componenti a `useI18n()` o `useIntlayer` quando li rielabori.

</Question>

<Question title="Posso migrare un'app Vue da vue-i18n a useIntlayer un componente alla volta?">

Sì. Con l'adattatore, `app.use(i18n)` installa anche Intlayer, quindi i componenti che usano `$t` e quelli che chiamano `useIntlayer` da `vue-intlayer` funzionano fianco a fianco. Sposta una chiave di primo livello del tuo JSON alla volta in un file `.content.ts` ed eliminala dal JSON, così è dichiarata da un'unica fonte.

</Question>

<Question title="Perché le modifiche all'opzione messages di createI18n vengono ignorate dopo la migrazione?">

Una volta installato l'adattatore, `messages` è solo un fallback: il contenuto arriva dai dizionari compilati dai tuoi file. Modifica il file di messaggi a cui punta la tua content rule, poi rimuovi l'opzione `messages` e i suoi import JSON, che altrimenti resterebbero nel bundle.

</Question>

</FAQ>

## Esplora oltre

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)
- [Intlayer con Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+vue.md)
- [Intlayer con Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nuxt.md)
