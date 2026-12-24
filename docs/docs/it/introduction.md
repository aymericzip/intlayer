---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 10
title: "Inizia con Intlayer: i18n per qualsiasi framework"
description: "Traduci un'applicazione Next.js, React, Vue, Svelte, Angular, Astro o un backend Node.js con Intlayer. Guarda com'è fatto il codice, poi apri la guida del tuo framework."
keywords:
  - Introduzione
  - Iniziare
  - Intlayer
  - Applicazione
  - Pacchetti
slugs:
  - doc
  - get-started
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Init history"
author: aymericzip
---

# Documentazione

Qui troverai tutto il necessario per integrare, configurare e padroneggiare Intlayer per tutte le tue esigenze di internazionalizzazione (i18n), sia che tu stia lavorando con Next.js, React, Vite, Express o un altro ambiente JavaScript.

## Introduzione

### Cos'è Intlayer?

Intlayer è una libreria di internazionalizzazione (i18n) open source per applicazioni JavaScript e TypeScript. Dichiari il testo di un componente in un file accanto, in tutte le lingue, e lo leggi con un solo hook.

Intlayer fornisce anche un editor visivo opzionale che ti consente di modificare e gestire facilmente i tuoi contenuti.

### Esempio di utilizzo

![Una cartella Home che contiene il componente Home.tsx e il suo file di contenuto home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

```bash
.
└── components
    └── Home
        ├── home.content.ts
        └── Home.tsx
```

Dichiara il testo del componente:

```tsx fileName="src/components/Home/home.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
      it: "Ciao Mondo",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

```json fileName="src/components/Home/home.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home",
  "content": {
    "title": {
      "$t": {
        "en": "Hello World",
        "fr": "Bonjour le monde",
        "es": "Hola Mundo",
        "it": "Ciao Mondo"
      }
    }
  }
}
```

Poi leggilo con `useIntlayer`:

```tsx fileName="src/components/Home/Home.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const Home: FC = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

Durante la build, Intlayer compila i file di contenuto in dizionari tipizzati, così il tuo editor autocompleta ogni campo. I dettagli sono in [come funziona Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/how_works_intlayer.md).

### Perché Intlayer rispetto alle alternative?

Rispetto a `next-intl` o `i18next`, Intlayer integra queste ottimizzazioni:

<AccordionGroup>
<Accordion header="Dimensioni del bundle">

Invece di caricare enormi file JSON nelle tue pagine, carica solo il contenuto necessario. Intlayer aiuta a **ridurre le dimensioni del bundle e della pagina fino al 50%**.

![Dimensione della libreria su Next.js, in gzip: 5,2 KiB per next-intlayer, 12,2 per lingui, 13,2 per next-intl e 21,3 per next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="Manutenibilità">

Dichiarare il contenuto vicino ai tuoi componenti **facilita la manutenzione** per le applicazioni su larga scala. Puoi duplicare o eliminare una singola cartella di funzionalità senza il carico mentale di dover rivedere tutta l'infrastruttura dei tuoi contenuti. Inoltre, Intlayer è **completamente tipizzato (fully typed)** per garantire l'esattezza dei tuoi contenuti.

</Accordion>
<Accordion header="Agente IA">

La co-locazione dei contenuti **riduce il contesto necessario** dai grandi modelli linguistici (LLM). Intlayer è inoltre fornito di una suite di strumenti, come una **CLI** per testare le traduzioni mancanti, un **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)**, un **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)** e **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)**, per rendere l'esperienza dello sviluppatore (DX) ancora più fluida per gli agenti basati su IA.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)

</Accordion>
<Accordion header="Automazione">

Usa l'automazione per tradurre nella tua pipeline CI/CD usando l'LLM di tua scelta al costo del tuo provider di IA. Intlayer offre anche un **compilatore** per automatizzare l'estrazione dei contenuti, così come un[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md) per aiutarti a **tradurre in background**.

- [piattaforma web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

![Il comando npx intlayer fill che traduce un titolo in inglese, francese e spagnolo](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

</Accordion>
<Accordion header="Prestazioni">

Connettere enormi file JSON ai componenti può portare a problemi di prestazioni e reattività. Intlayer ottimizza il caricamento dei tuoi contenuti al momento della build.

</Accordion>
<Accordion header="Scalabilità con non-sviluppatori">

Molto più che una semplice soluzione i18n, Intlayer fornisce un **[editor visivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md) self-hosted** e **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)** per aiutarti a gestire i tuoi contenuti multilingue in **tempo reale**, rendendo perfetta la collaborazione con traduttori, copywriter e altri membri del team. I contenuti possono essere archiviati localmente e/o in remoto.

- [editor visivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

![Editor visuale: un testo selezionato nell'app, con i suoi valori in inglese, francese e spagnolo in un pannello laterale](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## Caratteristiche principali

| Vuoi                                                                          | Usa                                                                                                                                                                                           |
| :---------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Far modificare il testo ai traduttori direttamente nell'app                   | [Editor visuale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)                                                                                     |
| Cambiare un contenuto senza un nuovo deploy                                   | [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)                                                                                           |
| Tradurre i contenuti mancanti con l'LLM che preferisci                        | [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/fill.md)                                                                                              |
| Trovare le traduzioni mancanti, in locale o in CI                             | [`npx intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/testing.md)                                                                                               |
| Estrarre il testo dai componenti esistenti                                    | [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md), [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md) |
| Mantenere l'API di `i18next`, `next-intl` o `vue-i18n`                        | [Adattatori compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md)                                                                                            |
| Andare al file di contenuto e vedere l'anteprima delle traduzioni nel tuo IDE | [Estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)         |
| Dare al tuo agente AI la documentazione e i comandi                           | [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md), [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)             |
| Individuare il testo hardcoded                                                | [Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/eslint.md)                                                                                                      |
| Impostare le locale e il routing, cercare un comando                          | [Configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md), [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)           |

## Concetti Base

### Dizionario

Organizza i tuoi contenuti multilingue vicino al tuo codice per mantenere tutto coerente e manutenibile.

- [Iniziare](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md)
- [Traduzione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/translation.md)
- [Plurale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/plurial.md)
- [Selezione (Select)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/select.md)
- [Enumerazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/enumeration.md)
- [Condizione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/condition.md)
- [Genere](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/gender.md)
- [Inserimento](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/insertion.md)
- [File incorporati](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/file.md)
- [Annidamento](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/nesting.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/markdown.md)
- [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/html.md)
- [Recupero tramite Funzioni](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/function_fetching.md)
- [Validazione con schemi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/schema.md)

### Ambienti e Integrazioni

Ogni guida va dall'installazione a un'applicazione multilingue funzionante.

#### Next.js

- [Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_16.md)
- [Next.js 15](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_15.md)
- [Next.js 14 (App Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_14.md)
- [Next.js Page Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_page_router.md)
- [vinext](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vinext.md)
- [Intlayer con next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/intlayer_with_next-intl.md)
- [Intlayer con next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/intlayer_with_next-i18next.md)

#### React

- [Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_tanstack.md)
- [React Router v7](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_react_router_v7.md)
- [Create React App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_create_react_app.md)
- [React Native + Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_react_native+expo.md)
- [Lynx + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_lynx+react.md)

#### Vue, Svelte, Angular, Solid

- [Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nuxt.md)
- [Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+svelte.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_svelte_kit.md)
- [Angular 22](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_angular_21.md)
- [Angular 19](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_angular_19.md)
- [Analog](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_analog.md)
- [Vite + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+solid.md)
- [SolidStart](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_solid_start.md)
- [TanStack Start + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_tanstack+solid.md)

#### Astro

- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_astro.md)
- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_astro_svelte.md)
- [Astro + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_astro_solid.md)
- [Astro + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_astro_preact.md)
- [Astro + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_astro_lit.md)

#### Altri setup front-end

- [Remix 3](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_remix_3.md)
- [Vite + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+preact.md)
- [Vite + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+lit.md)
- [Vite + Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+vanilla.md)
- [Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vanilla.md)
- [htmx](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_htmx.md)
- [Storybook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_storybook.md)

#### Backend

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_express.md)
- [NestJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nestjs.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_hono.md)
- [AdonisJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_adonisjs.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_elysia.md)

## Contribuire e Feedback

Hai trovato un errore o manca una guida? Apri una issue o una pull request su [GitHub](https://github.com/aymericzip/intlayer).

## Domande frequenti

<FAQ>

<Question title="A cosa serve Intlayer?">

Intlayer è una libreria di internazionalizzazione (i18n) per applicazioni JavaScript e TypeScript. Dichiari il contenuto di un componente accanto a quel componente in un file `.content.ts`, Intlayer compila quelle dichiarazioni in dizionari tipizzati in fase di build, e i tuoi componenti li leggono attraverso un hook come `useIntlayer`. Copre traduzione, regole di plurale, genere, Markdown, routing consapevole delle locale, metadati SEO, traduzione assistita dall'AI e un editor visivo per i non sviluppatori.

</Question>
<Question title="Quanto aggiunge l'i18n alla dimensione del mio bundle?">

Su Next.js, la libreria pesa 5,2 KB in gzip, contro 13,2 KB per `next-intl` e 21,3 KB per `next-i18next` ([benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/nextjs.md)). Il resto è il tuo testo: carica una lingua alla volta con i [dizionari dinamici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/index.md) e rimuovi i campi inutilizzati con l'opzione `purge` ([ottimizzazione del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md)).

- [dizionari dinamici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/index.md)
- [ottimizzazione del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/index.md)

</Question>
<Question title="Posso migrare da `i18next`, `next-intl` o `react-i18next` senza riscrivere i miei componenti?">

Sì. Gli [adattatori compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md) espongono la stessa API di `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` e `Lingui`, ma leggono i dizionari di Intlayer. I tuoi componenti restano come sono. Per passare a `useIntlayer` un po' alla volta, segui le [guide di migrazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration.md).

- [guida alla migrazione da i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_i18next_to_intlayer.md)
- [guida alla migrazione da next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_next-intl_to_intlayer.md)
- [adattatori di compatibilità](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md)

</Question>
<Question title="Posso mantenere i miei file di traduzione JSON esistenti?">

Sì. Punta una [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) ai tuoi file JSON o gettext PO, e Intlayer li legge e li scrive dove sono. In v9, usa i plugin [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-json.md) e [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-po.md). Anche i file `.content` si possono dividere [per lingua](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/per_locale_file.md).

- [plugin di sincronizzazione JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-json.md)
- [plugin di sincronizzazione PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-po.md)
- [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/per_locale_file.md)

</Question>
<Question title="Devo spostare il mio contenuto chiave per chiave?">

No. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md) estrae il testo dai tuoi componenti e scrive un file `.content` accanto a ciascuno.

- [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md)

Il [compilatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md) fa lo stesso a ogni build. Il testo che esiste solo a runtime, come i messaggi di un'API, va comunque dichiarato.

- [Compilatore Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md)

</Question>
<Question title="Quali strumenti di editor e agenti AI sono disponibili?">

Cinque componenti, tutti opzionali:

- **[Estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)**: salta da una chiave `useIntlayer` al file di contenuto che la dichiara, estrai il contenuto da un componente ed esegui build, fill, test, push e pull dalla palette dei comandi o da una scheda Intlayer dedicata.
- **[Server LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)**: la stessa consapevolezza in qualsiasi editor che parla LSP, con vai alla definizione, trova tutti i riferimenti, anteprime al passaggio del mouse di un valore tradotto, autocompletamento di chiavi e campi, e un avviso quando una chiave non è dichiarata da nessuna parte. Risolve anche le chiamate `i18next`, `react-i18next`, `next-intl` e `use-intl`, il che aiuta durante la migrazione.
- **[Server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)**: espone la documentazione di Intlayer e la CLI a Cursor, VS Code, Claude Desktop, Claude Code e ChatGPT, così un assistente risponde in base alla documentazione aggiornata invece di tirare a indovinare, e può eseguire da solo comandi come `intlayer fill`.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)**: competenze mirate come `intlayer-config`, `intlayer-cli` e `intlayer-content`, più una per framework, che insegnano a un agente la tua configurazione di routing e i tipi di nodo dei contenuti.
- **[Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/eslint.md)**: `no-raw-text` segnala le stringhe hardcoded, con ulteriori regole per le chiavi statiche dei dizionari e i contenuti non utilizzati.

</Question>
<Question title="Quali sono le diverse soluzioni disponibili per internazionalizzare un'app JavaScript?">

Il campo si divide in tre generazioni:

- **Librerie con cataloghi a runtime**: `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate`. Mature, ma non tipizzate di default e caricate per namespace intero.
- **Librerie di messaggi in fase di compilazione**: `Lingui`, `Paraglide`, `react-intl`, `next-intl`. Bundle più leggeri e un po' di tipizzazione, ma i cataloghi restano centralizzati. `next-intl` richiede il suo passaggio di estrazione.
- **Librerie a livello di contenuto**: `Intlayer`. Tipizzazione, tree shaking e strumenti di modifica usano gli stessi file di contenuto.

Vedi [perché Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/interest_of_intlayer.md) per il confronto dettagliato, e il [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/index.md) per i numeri misurati di bundle e prestazioni.

- [perché Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/interest_of_intlayer.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/index.md)

</Question>
<Question title="Quali framework supporta Intlayer?">

React, Next.js, Vite, TanStack Start, React Router, Remix, Vue, Nuxt, Svelte, SvelteKit, Angular, Solid, Preact, Lit, Astro con ogni framework di island, React Native con Expo, Lynx, e sul server Express, Fastify, NestJS, Hono, Elysia e AdonisJS. Ognuno ha la propria guida sotto [ambienti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/introduction.md).

- [ambienti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/introduction.md)

</Question>
<Question title="Perché dichiarare il contenuto accanto al componente invece che in un file JSON centrale?">

Tre motivi. Una pagina invia solo le voci che i suoi componenti renderizzano, non un intero namespace, quindi il bundle è più piccolo. Puoi copiare o eliminare la cartella di una feature in un colpo solo, senza chiavi orfane in un catalogo condiviso. E un agente AI che modifica un componente trova il suo contenuto nella stessa cartella. Vedi [come funziona Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/how_works_intlayer.md).

- [come funziona Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/how_works_intlayer.md)

</Question>
<Question title="Come traduco la mia app automaticamente con l'AI?">

Esegui [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/fill.md). Traduce i contenuti mancanti con il tuo provider AI e la tua chiave API. In [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/CI_CD.md), aggiungi `--git-diff` per tradurre solo ciò che è cambiato nel branch.

- [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/fill.md)
- [integrazione CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/CI_CD.md)

</Question>
<Question title="Come trovo le traduzioni mancanti?">

Esegui `npx intlayer test`. Fallisce quando a una locale dichiarata manca del contenuto, così una stringa non tradotta non raggiunge mai la produzione. L'[estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md) mostra gli stessi errori inline, e il [plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/eslint.md) segnala le stringhe hardcoded con la sua regola `no-raw-text`. Vedi [testare i tuoi contenuti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/testing.md).

- [estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)
- [plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/eslint.md)
- [testare i tuoi contenuti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/testing.md)

</Question>
<Question title="Devo mettere la locale nell'URL?">

No. `routing.mode` accetta `"prefix-no-default"` (il default: `/about` e `/fr/about`), `"prefix-all"`, `"no-prefix"` e `"search-params"`. Ogni lingua può anche avere [il proprio dominio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/custom_domains.md). In tutti i casi, `getMultilingualUrls` genera i link `hreflang`. Vedi la [configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md).

- [riferimento di configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md)

</Question>
<Question title="Come possono i traduttori e gli editor di contenuti lavorare senza toccare il codice?">

Nell'[editor visuale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md) cliccano su un testo dell'app in esecuzione, e la modifica viene scritta nei tuoi file di contenuto. In [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md) il contenuto si gestisce fuori dal codice, e [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/live-sync.md) aggiorna l'app senza deploy.

- [editor visivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)
- [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/live.md)

</Question>
<Question title="Intlayer è gratuito e open source?">

Sì, con licenza Apache 2.0, progetti commerciali inclusi. Questo copre la libreria, la CLI, il compilatore e l'editor visuale. La versione hosted di Intlayer Studio è un servizio a pagamento opzionale, e puoi [ospitarla tu stesso](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md).

- [auto-ospitato](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md)

</Question>

</FAQ>
