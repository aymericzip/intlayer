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

# Inizia con Intlayer: i18n per qualsiasi framework

Intlayer è una libreria di internazionalizzazione (i18n) open source per applicazioni JavaScript e TypeScript. Dichiari il testo di un componente in un file accanto, in tutte le lingue, e lo leggi con un solo hook.

## Esempio di utilizzo

![Una cartella Home che contiene il componente Home.tsx e il suo file di contenuto home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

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

## Scegli il tuo framework

Ogni guida va dall'installazione a un'applicazione multilingue funzionante.

### Next.js

- [Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_16.md)
- [Next.js 15](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_15.md)
- [Next.js 14 (App Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_14.md)
- [Next.js Page Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_page_router.md)
- [vinext](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vinext.md)

### React

- [Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_tanstack.md)
- [React Router v7](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_react_router_v7.md)
- [Create React App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_create_react_app.md)
- [React Native + Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_react_native+expo.md)
- [Lynx + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_lynx+react.md)

### Vue, Svelte, Angular, Solid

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

### Astro

- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_astro.md)
- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_astro_svelte.md)
- [Astro + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_astro_solid.md)
- [Astro + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_astro_preact.md)
- [Astro + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_astro_lit.md)

### Altri setup front-end

- [Remix 3](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_remix_3.md)
- [Vite + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+preact.md)
- [Vite + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+lit.md)
- [Vite + Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+vanilla.md)
- [Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vanilla.md)
- [htmx](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_htmx.md)
- [Storybook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_storybook.md)

### Backend

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_express.md)
- [NestJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nestjs.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_hono.md)
- [AdonisJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_adonisjs.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_elysia.md)

## Perché Intlayer rispetto alle alternative?

Con un catalogo JSON centrale, una pagina scarica spesso il testo di altre pagine e di altre lingue. Intlayer compila il contenuto per componente: una pagina riceve il testo dei componenti che usa, e i [dizionari dinamici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/index.md) lo limitano alla lingua corrente. Puoi anche spostare o eliminare la cartella di una feature insieme al suo testo, e un agente AI trova entrambi nello stesso posto.

![Dimensione della libreria su Next.js, in gzip: 5,2 KiB per next-intlayer, 12,2 per lingui, 13,2 per next-intl e 21,3 per next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

Consulta il [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/index.md) per gli altri framework, e [perché Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/interest_of_intlayer.md) per un confronto funzionalità per funzionalità.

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

| Editor visuale                                                                                                                                                                                                       | `npx intlayer fill`                                                                                                                                                        |
| :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Editor visuale: un testo selezionato nell'app, con i suoi valori in inglese, francese e spagnolo in un pannello laterale](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true) | ![Il comando npx intlayer fill che traduce un titolo in inglese, francese e spagnolo](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true) |

## Tipi di contenuto

Un campo di un [file di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md) può contenere più di una traduzione:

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

## Contribuire e Feedback

Hai trovato un errore o manca una guida? Apri una issue o una pull request su [GitHub](https://github.com/aymericzip/intlayer).

## Domande frequenti

<FAQ>

<Question title="Quanto aggiunge l'i18n alla dimensione del mio bundle?">

Su Next.js, la libreria pesa 5,2 KB in gzip, contro 13,2 KB per `next-intl` e 21,3 KB per `next-i18next` ([benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/nextjs.md)). Il resto è il tuo testo: carica una lingua alla volta con i [dizionari dinamici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/index.md) e rimuovi i campi inutilizzati con l'opzione `purge` ([ottimizzazione del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md)).

</Question>
<Question title="Posso migrare da `i18next`, `next-intl` o `react-i18next` senza riscrivere i miei componenti?">

Sì. Gli [adattatori compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md) espongono la stessa API di `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` e `Lingui`, ma leggono i dizionari di Intlayer. I tuoi componenti restano come sono. Per passare a `useIntlayer` un po' alla volta, segui le [guide di migrazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration.md).

</Question>
<Question title="Posso mantenere i miei file di traduzione JSON esistenti?">

Sì. Punta una [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) ai tuoi file JSON o gettext PO, e Intlayer li legge e li scrive dove sono. In v9, usa i plugin [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-json.md) e [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-po.md). Anche i file `.content` si possono dividere [per lingua](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/per_locale_file.md).

</Question>
<Question title="Devo spostare il mio contenuto chiave per chiave?">

No. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md) estrae il testo dai tuoi componenti e scrive un file `.content` accanto a ciascuno. Il [compilatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md) fa lo stesso a ogni build. Il testo che esiste solo a runtime, come i messaggi di un'API, va comunque dichiarato.

</Question>
<Question title="Quali sono le diverse soluzioni disponibili per internazionalizzare un'app JavaScript?">

| Approccio                | Librerie                                                                | Compromesso                                                                                                                            |
| :----------------------- | :---------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------- |
| Cataloghi a runtime      | `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate` | Mature, ma non tipizzate di default e caricate per namespace intero                                                                    |
| Messaggi compilati       | `Lingui`, `Paraglide`, `react-intl`, `next-intl`                        | Bundle più leggeri e un po' di tipizzazione, ma i cataloghi restano centralizzati. `next-intl` richiede il suo passaggio di estrazione |
| Contenuto per componente | `Intlayer`                                                              | Tipizzazione, tree shaking e strumenti di modifica usano gli stessi file di contenuto                                                  |

Vedi [perché Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/interest_of_intlayer.md) per il confronto dettagliato.

</Question>
<Question title="Come traduco la mia app automaticamente con l'AI?">

Esegui [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/fill.md). Traduce i contenuti mancanti con il tuo provider AI e la tua chiave API. In [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/CI_CD.md), aggiungi `--git-diff` per tradurre solo ciò che è cambiato nel branch.

</Question>
<Question title="Come trovo le traduzioni mancanti?">

Esegui `npx intlayer test`. Fallisce quando una lingua è incompleta, così la tua CI può bloccare il merge. Vedi [testare i contenuti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/testing.md).

</Question>
<Question title="Devo mettere la locale nell'URL?">

No. `routing.mode` accetta `"prefix-no-default"` (il default: `/about` e `/fr/about`), `"prefix-all"`, `"no-prefix"` e `"search-params"`. Ogni lingua può anche avere [il proprio dominio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/custom_domains.md). In tutti i casi, `getMultilingualUrls` genera i link `hreflang`. Vedi la [configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md).

</Question>
<Question title="Come possono i traduttori e gli editor di contenuti lavorare senza toccare il codice?">

Nell'[editor visuale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md) cliccano su un testo dell'app in esecuzione, e la modifica viene scritta nei tuoi file di contenuto. In [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md) il contenuto si gestisce fuori dal codice, e [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/live-sync.md) aggiorna l'app senza deploy.

</Question>
<Question title="Intlayer è gratuito e open source?">

Sì, con licenza Apache 2.0, progetti commerciali inclusi. Questo copre la libreria, la CLI, il compilatore e l'editor visuale. La versione hosted di Intlayer Studio è un servizio a pagamento opzionale, e puoi [ospitarla tu stesso](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md).

</Question>

</FAQ>
