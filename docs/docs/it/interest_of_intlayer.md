---
createdAt: 2024-08-14
updatedAt: 2026-12-23
priority: 8
title: "Perché Intlayer? Vantaggi rispetto ad altre librerie i18n"
description: Scopri i vantaggi e i benefici dell'utilizzo di Intlayer nei tuoi progetti. Comprendi perché Intlayer si distingue tra gli altri framework.
keywords:
  - Benefici
  - Vantaggi
  - Intlayer
  - Framework
  - Confronto
slugs:
  - doc
  - why
history:
  - version: 8.11.2
    date: 2026-05-31
    changes: "Aggiunta la sezione Perché Intlayer rispetto alle alternative"
  - version: 7.3.1
    date: 2025-11-27
    changes: "Rilascio del Compilatore"
  - version: 5.8.0
    date: 2025-08-19
    changes: "Aggiornata la tabella comparativa"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inizializzazione della cronologia"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1317s
---

# Perché dovresti considerare Intlayer?

<iframe title="Tutto sull'i18n: la guida completa all'internazionalizzazione web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1317&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Cos'è Intlayer?

**Intlayer** è una libreria di internazionalizzazione progettata specificamente per gli sviluppatori JavaScript. Consente la dichiarazione del tuo contenuto ovunque nel tuo codice. Converte le dichiarazioni di contenuto multilingue in dizionari strutturati per integrarsi facilmente nel tuo codice. Utilizzando TypeScript, **Intlayer** rende il tuo sviluppo più solido ed efficiente.

## Perché Intlayer rispetto alle alternative?

Rispetto a `next-intl` o `i18next`, Intlayer integra queste ottimizzazioni:

<AccordionGroup>
<Accordion header="Dimensione del bundle">

Una pagina carica solo i contenuti che usa, non interi file JSON. Così **bundle e pagine si riducono fino al 50%**.

![JavaScript scaricato per pagina con 13 setup i18n per Next.js, static e scoped dynamic: da 145.2 KB con next-intlayer a 281.4 KB con tolgee, contro 144.3 KB senza i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

</Accordion>
<Accordion header="Manutenibilità">

I contenuti sono isolati per funzionalità, il che **semplifica la manutenzione** delle app grandi: duplichi o elimini una cartella senza rivedere tutti i contenuti. Intlayer è inoltre **completamente tipizzato**, così i contenuti restano corretti.

</Accordion>
<Accordion header="Agente IA">

I contenuti co-locati **riducono il contesto** necessario a un Large Language Model (LLM). Gli agenti IA hanno anche una **CLI** che trova le traduzioni mancanti, un **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)**, un **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)** e le **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)**.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)

</Accordion>
<Accordion header="Funzionalità">

Funzionalità che le altre soluzioni i18n non hanno: [supporto Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/markdown.md), [recupero di contenuti esterni](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/function_fetching.md), [caricamento di contenuti da file](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/file.md), [aggiornamento live dei contenuti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/live.md), [editor visuale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md) e altro.

- [supporto per Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/markdown.md)
- [recupero di contenuto esterno](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/function_fetching.md)
- [caricamento del contenuto da file](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/file.md)
- [aggiornamento del contenuto in tempo reale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/live.md)
- [editor visuale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)

</Accordion>
<Accordion header="Automazione">

Traduci nella tua pipeline CI/CD con l'LLM che preferisci, al prezzo del tuo provider IA. Un **compilatore** estrae i contenuti automaticamente e [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md) ti aiuta a **tradurre in background**.

- [piattaforma web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

</Accordion>
<Accordion header="Prestazioni">

Collegare grandi file JSON ai componenti può penalizzare prestazioni e reattività. Intlayer ottimizza il caricamento dei contenuti in fase di build.

</Accordion>
<Accordion header="Collaborazione con non sviluppatori">

Un **[editor visuale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)** self-hosted e **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)** permettono a traduttori, copywriter e colleghi di gestire i contenuti in **tempo reale**. I contenuti sono salvati in locale, in remoto o entrambi.

- [editor visuale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

</Accordion>
<Accordion header="Design cross-framework">

Usi più framework (React, React Native, Vue, Angular, Svelte, ecc.)? Intlayer offre **un'unica sintassi e implementazione sui principali framework frontend**, e puoi condividere le dichiarazioni di contenuto tra design system, app e backend.

</Accordion>
</AccordionGroup>

## Perché è stato creato Intlayer?

Intlayer risolve un problema comune alle librerie i18n come `next-intl`, `react-i18next`, `react-intl`, `next-i18next` e `vue-i18n`: gestiscono i contenuti in un unico punto centrale. Per esempio:

```bash
.
├── locales
│   ├── en.json
│   ├── es.json
│   └── fr.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

O qui utilizzando i namespace:

```bash
.
├── locales
│   ├── en
│   │  ├── footer.json
│   │  └── navbar.json
│   ├── fr
│   │  ├── footer.json
│   │  └── navbar.json
│   └── es
│      ├── footer.json
│      └── navbar.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

Questa architettura rallenta lo sviluppo e rende la codebase più difficile da mantenere:

1. **Per qualsiasi nuovo componente creato, devi:**
   - Creare la nuova risorsa/namespace nella cartella `locales`
   - Ricordare di importare il nuovo namespace nella tua pagina
   - Tradurre il tuo contenuto (spesso fatto manualmente copiando/incollando da servizi IA)

2. **Per qualsiasi modifica apportata ai tuoi componenti, devi:**
   - Cercare la risorsa/namespace correlato (lontano dal componente)
   - Tradurre il tuo contenuto
   - Assicurarti che il tuo contenuto sia aggiornato per ogni lingua
   - Verificare che il tuo namespace non includa chiavi/valori inutilizzati
   - Assicurarti che la struttura dei tuoi file JSON sia identica per tutte le lingue

I progetti professionali aggiungono spesso una piattaforma di localizzazione per gestire le traduzioni, che diventa costosa al crescere del progetto.

Intlayer isola i contenuti per componente e li tiene accanto a esso, come facciamo spesso con il CSS (`styled-components`), i tipi, la documentazione (`storybook`) o i test unitari (`jest`).

```bash codeFormat="typescript"
.
└── components
    └── MyComponent
        ├── index.content.ts
        ├── index.test.tsx
        ├── index.stories.tsx
        └── index.tsx
```

```bash codeFormat="commonjs"
.
└── components
    └── MyComponent
        ├── index.content.cjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```bash codeFormat="esm"
.
└── components
    └── MyComponent
        ├── index.content.mjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```tsx fileName="./components/MyComponent/index.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const componentExampleContent = {
  key: "component-example",
  content: {
    myTranslatedContent: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
    }),
  },
} satisfies Dictionary;

export default componentExampleContent;
```

```tsx fileName="./components/MyComponent/index.tsx" codeFormat={["typescript", "esm"]}
import { useIntlayer } from "react-intlayer";

export const ComponentExample = () => {
  const { myTranslatedContent } = useIntlayer("component-example");

  return <span>{myTranslatedContent}</span>;
};
```

Questo approccio ti consente di:

1. **Aumentare la velocità di sviluppo**
   - I file `.content.{ts|js|mjs|cjs|json|tsx|jsx|md|mdx|yaml|yml}` possono essere creati utilizzando un'estensione VSCode
   - Gli strumenti di autocompletamento IA nel tuo IDE (come GitHub Copilot) possono aiutarti a dichiarare il tuo contenuto, riducendo il copia/incolla

2. **Pulire la tua base di codice**
   - Ridurre la complessità
   - Aumentare la manutenibilità

3. **Duplicare i tuoi componenti e il loro contenuto relativo più facilmente (Esempio: componenti di login/registrazione, ecc.)**
   - Limitando il rischio di impattare il contenuto di altri componenti
   - Copiando/incollando il tuo contenuto da un'applicazione all'altra senza dipendenze esterne

4. **Evitare di inquinare la tua base di codice con chiavi/valori inutilizzati per componenti non utilizzati**
   - Se non usi un componente, Intlayer non importerà il suo contenuto correlato
   - Se elimini un componente, ricorderai più facilmente di rimuovere il suo contenuto correlato poiché sarà presente nella stessa cartella

5. **Ridurre il costo di ragionamento per gli agenti IA per dichiarare il tuo contenuto multilingue**
   - L'agente IA non dovrà scansionare l'intera base di codice per sapere dove implementare il tuo contenuto
   - Le traduzioni possono essere facilmente eseguite da strumenti di autocompletamento IA nel tuo IDE (come GitHub Copilot)

6. **Ottimizzare le prestazioni di caricamento**
   - Se un componente viene caricato in modalità lazy (lazy-loaded), il suo contenuto correlato verrà caricato nello stesso momento

> Per capire da dove vengono queste librerie, leggi la storia dell'i18n in JavaScript.

- [La storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)

## Funzionalità aggiuntive di Intlayer

| Funzionalità                                                                                                                    | Descrizione                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/frameworks.svg?raw=true)                                | **Supporto Cross-Framework**<br><br>Funziona con tutti i principali framework e librerie, tra cui Next.js, React, Vite, Vue.js, Nuxt, Preact, Express e altri.                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/content.svg?raw=true)                            | **Gestione del contenuto basata su JavaScript**<br><br>Definisci e gestisci i contenuti con la flessibilità di JavaScript.<br><br> - [Dichiarazione del contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                     |
| <img src="https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true" alt="Feature" width="700"> | **Compilatore**<br><br>Estrae i contenuti dai componenti e genera i file dizionario.<br><br> - [Compilatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/per-locale.svg?raw=true)                         | **File di dichiarazione del contenuto per singola lingua**<br><br>Dichiara i contenuti una sola volta, prima della generazione automatica, per sviluppare più in fretta.<br><br> - [File di dichiarazione del contenuto per singola lingua](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/per_locale_file.md)                                                                                                                                                                                                                                                                                    |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)                       | **Ambiente Type-Safe**<br><br>TypeScript intercetta gli errori in contenuti e codice, e l'IDE completa automaticamente.<br><br> - [Configurazione di TypeScript](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                                 |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/config.svg?raw=true)                             | **Configurazione semplificata**<br><br>Parti con una configurazione minima. Internazionalizzazione, routing, IA, build e gestione dei contenuti sono regolabili.<br><br> - [Esplora l'integrazione con Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/hook.svg?raw=true)                               | **Recupero del contenuto semplificato**<br><br>Un solo hook restituisce tutti i contenuti, senza chiamare `t` per ogni stringa.<br><br> - [Integrazione con React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                              |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/server.svg?raw=true)                             | **Implementazione coerente dei componenti server**<br><br>Componenti client e server component di Next.js usano lo stesso codice, senza passare una funzione `t`.<br><br> - [Componenti Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                                                    |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)                              | **Base di codice organizzata**<br><br>1 componente = 1 dizionario nella stessa cartella: le traduzioni sono facili da trovare e mantenere.<br><br> - [Come funziona Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                               |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/routing.svg?raw=true)                            | **Routing potenziato**<br><br>Supporto completo al routing, strutture complesse incluse, per Next.js, React, Vite, Vue.js, ecc.<br><br> - [Esplora l'integrazione con Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                         |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/markdown.svg?raw=true)                           | **Supporto Markdown**<br><br>Importa file locali e Markdown remoto per pagine multilingue come privacy policy o documentazione, e leggi i metadati Markdown nel codice.<br><br> - [File di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/file.md)                                                                                                                                                                                                                                                                                                                          |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)                             | **Editor visuale e Intlayer Studio gratuiti**<br><br>I redattori usano un editor visuale gratuito e Intlayer Studio, senza piattaforme di localizzazione. Sincronizza i contenuti con Git o spostali in parte o del tutto su Intlayer Studio.<br><br> - [Editor di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md) <br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)                                                                                                                                 |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/bundle.webp?raw=true)                                   | **Contenuto Tree-shakable**<br><br>Carica i contenuti per componente ed esclude dal bundle quelli inutilizzati. Supporta il lazy loading.<br><br> - [Ottimizzazione della build dell'applicazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/how_works_intlayer.md#app-build-optimization)                                                                                                                                                                                                                                                                                                   |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/static-rendering.svg?raw=true)                   | **Rendering statico**<br><br>Non blocca il rendering statico.<br><br> - [Integrazione con Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)                                 | **Traduzione basata sull'IA**<br><br>Traduci il sito in 231 lingue con un clic, con il tuo provider IA e la tua chiave API.<br><br> - [Integrazione CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/CI_CD.md) <br> - [CLI di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md) <br> - [Riempimento automatico](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/autoFill.md)                                                                                                                                                               |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/mcp.svg?raw=true)                                | **Integrazione Server MCP**<br><br>Un server MCP (Model Context Protocol) per gestire contenuti e workflow i18n dall'IDE.<br><br> - [Server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)                                                                                                                                                                                                                                                                                                                                                                                    |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)                             | **Estensione VSCode**<br><br>Gestisci contenuti e traduzioni, costruisci i dizionari, traduci e altro.<br><br> - [Estensione VSCode](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                                         |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/interoperability.svg?raw=true)                          | **Interoperabilità**<br><br>Funziona con react-i18next, next-i18next, next-intl e react-intl.<br><br> - [Intlayer e react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/intlayer_with_react-intl.md) <br> - [Intlayer e next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/intlayer_with_next-intl.md) <br> - [Intlayer e next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/intlayer_with_next-i18next.md) <br> - [Adattatori di compatibilità di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md) |
| Test delle traduzioni mancanti (CLI/CI)                                                                                         | ✅ CLI: npx intlayer content test (audit compatibile con CI)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

## Confronto di Intlayer con altre soluzioni

| Funzionalità                                        | `intlayer`                                                                                                                                 | `react-i18next`                                                                                                                  | `react-intl` (FormatJS)                                                                                                                                         | `lingui`                                                                | `next-intl`                                                         | `next-i18next`                                                                                                                   | `vue-i18n`                                                                     |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| **Traduzioni vicine ai componenti**                 | ✅ Sì, contenuto colocalizzato con ciascun componente                                                                                      | ❌ No                                                                                                                            | ❌ No                                                                                                                                                           | ❌ No                                                                   | ❌ No                                                               | ❌ No                                                                                                                            | ✅ Sì - usando `Single File Components` (SFCs)                                 |
| **Integrazione con TypeScript**                     | ✅ Avanzata, tipi rigorosi autogenerati                                                                                                    | ⚠️ Di base; configurazione extra per sicurezza                                                                                   | ✅ Buona, ma meno rigorosa                                                                                                                                      | ⚠️ Digitazione, richiede configurazione                                 | ✅ Buona                                                            | ⚠️ Di base                                                                                                                       | ✅ Buona (tipi disponibili; la sicurezza delle chiavi richiede configurazione) |
| **Rilevamento traduzioni mancanti**                 | ✅ Evidenziazione errore TypeScript ed errore/avviso a build-time                                                                          | ⚠️ Principalmente stringhe di fallback a runtime                                                                                 | ⚠️ Stringhe di fallback                                                                                                                                         | ⚠️ Richiede una configurazione extra                                    | ⚠️ Fallback a runtime                                               | ⚠️ Fallback a runtime                                                                                                            | ⚠️ Fallback/avvisi a runtime (configurabile)                                   |
| **Contenuto ricco (JSX/Markdown/componenti)**       | ✅ Supporto diretto                                                                                                                        | ⚠️ Limitato / solo interpolazione                                                                                                | ⚠️ Sintassi ICU, non vero JSX                                                                                                                                   | ⚠️ Limitato                                                             | ❌ Non progettato per nodi ricchi                                   | ⚠️ Limitato                                                                                                                      | ⚠️ Limitato (componenti tramite `<i18n-t>`, Markdown tramite plugin)           |
| **Traduzione basata sull'IA**                       | ✅ Sì, supporta più fornitori di IA. Utilizzabile con chiavi API proprie. Considera il contesto dell'applicazione e l'ambito del contenuto | ❌ No                                                                                                                            | ❌ No                                                                                                                                                           | ❌ No                                                                   | ❌ No                                                               | ❌ No                                                                                                                            | ❌ No                                                                          |
| **Editor Visuale**                                  | ✅ Sì, editor visuale locale + Intlayer Studio opzionale; può esternalizzare il contenuto della base di codice; incorporabile              | ❌ No / disponibile tramite piattaforme di localizzazione esterne                                                                | ❌ No / disponibile tramite piattaforme di localizzazione esterne                                                                                               | ❌ No / disponibile tramite piattaforme di localizzazione esterne       | ❌ No / disponibile tramite piattaforme di localizzazione esterne   | ❌ No / disponibile tramite piattaforme di localizzazione esterne                                                                | ❌ No / disponibile tramite piattaforme di localizzazione esterne              |
| **Routing localizzato**                             | ✅ Sì, supporta percorsi localizzati fin da subito (funziona con Next.js & Vite)                                                           | ⚠️ Non integrato, richiede plugin (es. `next-i18next`) o config personalizzata del router                                        | ❌ No, solo formattazione dei messaggi, il routing deve essere manuale                                                                                          | ⚠️ Non integrato, richiede plugin o config manuale                      | ✅ Integrato, App Router supporta il segmento `[locale]`            | ✅ Integrato                                                                                                                     | ❌ Non fornito (Nuxt i18n fornisce)                                            |
| **Generazione dinamica del percorso**               | ✅ Sì                                                                                                                                      | ⚠️ Setup manuale o plugin/ecosistema                                                                                             | ❌ Non fornito                                                                                                                                                  | ⚠️ Plugin/manuale                                                       | ✅ Sì                                                               | ✅ Sì                                                                                                                            | ❌ Non fornito (Nuxt i18n fornisce)                                            |
| **Pluralizzazione**                                 | ✅ `plural()` (CLDR), `enu()`                                                                                                              | ✅ Configurabile (plugin come i18next-icu)                                                                                       | ✅ (ICU)                                                                                                                                                        | ✅ (ICU/messageformat)                                                  | ✅ Buona                                                            | ✅ Buona                                                                                                                         | ✅ Regole di pluralizzazione integrate                                         |
| **Formattazione (date, numeri, valute)**            | ✅ Formattatori ottimizzati (Intl sotto il cofano)                                                                                         | ⚠️ Tramite plugin o utilizzo personalizzato di Intl                                                                              | ✅ Formattatori ICU                                                                                                                                             | ✅ Helper ICU/CLI                                                       | ✅ Buona (helper Intl)                                              | ✅ Buona (helper Intl)                                                                                                           | ✅ Formattatori di data/numero integrati (Intl)                                |
| **Formato del contenuto**                           | ✅ .tsx, .ts, .js, .json, .md, .txt, .yaml                                                                                                 | ⚠️ .json                                                                                                                         | ✅ .json, .js                                                                                                                                                   | ⚠️ .po, .json                                                           | ✅ .json, .js, .ts                                                  | ⚠️ .json                                                                                                                         | ✅ .json, .js                                                                  |
| **Supporto ICU**                                    | ✅ `format: "icu"`, `"next-intl"`, `"react-intl"`                                                                                          | ⚠️ Tramite plugin (i18next-icu)                                                                                                  | ✅ Sì                                                                                                                                                           | ✅ Sì                                                                   | ✅ Sì                                                               | ⚠️ Tramite plugin (`i18next-icu`)                                                                                                | ⚠️ Tramite formatore/compilatore personalizzato                                |
| **Helper SEO (hreflang, sitemap)**                  | ✅ Strumenti integrati: helper per sitemap, robots.txt, metadati                                                                           | ⚠️ Plugin della community/manual                                                                                                 | ❌ Non core                                                                                                                                                     | ❌ Non core                                                             | ✅ Buona                                                            | ✅ Buona                                                                                                                         | ❌ Non core (Nuxt i18n fornisce gli helper)                                    |
| **Ecosistema / Community**                          | ⚠️ Più piccolo ma in rapida crescita e reattivo                                                                                            | ✅ Più grande e maturo                                                                                                           | ✅ Grande                                                                                                                                                       | ⚠️ Più piccolo                                                          | ✅ Dimensioni medie, focalizzato su Next.js                         | ✅ Dimensioni medie, focalizzato su Next.js                                                                                      | ✅ Grande nell'ecosistema Vue                                                  |
| **Server-side Rendering & Server Components**       | ✅ Sì, ottimizzato per SSR / React Server Components                                                                                       | ⚠️ Supportato a livello di pagina ma è necessario passare le t-funzioni sull'albero dei componenti per i componenti server figli | ⚠️ Supportato a livello di pagina con configurazione aggiuntiva, ma è necessario passare le t-funzioni sull'albero dei componenti per i componenti server figli | ✅ Supportato, configurazione richiesta                                 | ✅ `useTranslations` / `getTranslations` (Server Components)        | ⚠️ Supportato a livello di pagina ma è necessario passare le t-funzioni sull'albero dei componenti per i componenti server figli | ✅ SSR tramite Nuxt/Vue SSR (no RSC)                                           |
| **Tree-shaking (carica solo contenuto utilizzato)** | ✅ Sì, per componente a build-time tramite plugin Babel/SWC                                                                                | ⚠️ Di solito carica tutto (può essere migliorato con namespace/code-splitting)                                                   | ⚠️ Di solito carica tutto                                                                                                                                       | ❌ Non predefinito                                                      | ⚠️ Parziale                                                         | ⚠️ Parziale                                                                                                                      | ⚠️ Parziale (con code-splitting/setup manuale)                                 |
| **Caricamento lazy (Lazy loading)**                 | ✅ Sì, per locale / per dizionario                                                                                                         | ✅ Sì (es. backend/namespace su richiesta)                                                                                       | ✅ Sì (split dei bundle di locale)                                                                                                                              | ✅ Sì (importazioni di cataloghi dinamici)                              | ✅ Sì (per rotta/per locale), richiede la gestione dei namespace    | ✅ Sì (per rotta/per locale), richiede la gestione dei namespace                                                                 | ✅ Sì (messaggi di locale asincroni)                                           |
| **Pura il contenuto non utilizzato**                | ✅ Sì, per dizionario a build-time                                                                                                         | ❌ No, solo tramite segmentazione manuale dei namespace                                                                          | ❌ No, tutti i messaggi dichiarati sono raggruppati                                                                                                             | ✅ Sì, le chiavi inutilizzate vengono rilevate ed eliminate nella build | ❌ No, può essere gestito manualmente con la gestione dei namespace | ❌ No, può essere gestito manualmente con la gestione dei namespace                                                              | ❌ No, possibile solo tramite caricamento lazy manuale                         |
| **Gestione di grandi progetti**                     | ✅ Incoraggia la modularità, adatto al design-system                                                                                       | ⚠️ Richiede una buona disciplina dei file                                                                                        | ⚠️ I cataloghi centrali possono diventare grandi                                                                                                                | ⚠️ Può diventare complesso                                              | ✅ Modulare con configurazione                                      | ✅ Modulare con configurazione                                                                                                   | ✅ Modulare con configurazione di Vue Router/Nuxt i18n                         |

## Stelle su GitHub

Le stelle GitHub indicano popolarità, fiducia della community e rilevanza nel tempo. Non misurano la qualità tecnica, ma mostrano quanti sviluppatori trovano utile un progetto, lo seguono e potrebbero adottarlo, il che aiuta a confrontare la trazione e la crescita dell'ecosistema.

<GithubStars repositories="aymericzip/intlayer,formatjs/formatjs,i18next/react-i18next,i18next/i18next,i18next/next-i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

## Attività dei commit

Le stelle indicano la popolarità. I commit indicano quanto lavoro viene investito in un progetto. Al momento della scrittura, Intlayer conta circa 7.500 commit, più della maggior parte delle librerie confrontate qui e circa 5 volte più di `next-intl` o `next-i18next`.

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

> Intlayer è un monorepo, quindi il totale include ogni pacchetto framework, la CLI e la documentazione. Leggi i commit come un segnale di attività, non di qualità.

## Download npm

<NpmDownloads packages="intlayer,i18next,react-intl,@lingui/core,next-intl,vue-i18n,typesafe-i18n,@inlang/paraglide-js" period="last-6-months" />

I download premiano le soluzioni più vecchie: una libreria uscita anni fa viene ancora installata da ogni progetto che l'ha scelta allora, da ogni esecuzione di CI e da ogni package che ne dipende. Il numero misura l'inerzia più che una scelta nuova.

Gli assistenti IA amplificano l'effetto. `next-intl`, `i18next` e `vue-i18n` abbondano nel codice su cui sono addestrati, quindi li propongono di default senza confrontare le alternative, e ogni suggerimento alimenta il successivo. Confronta sul benchmark invece che sui download.

## Interoperabilità

`intlayer` può anche gestire i namespace di `react-intl`, `react-i18next`, `next-intl`, `next-i18next` e `vue-i18n`: dichiara i contenuti nel formato della tua libreria e Intlayer genera i namespace dove vuoi (es. `/messages/{{locale}}/{{namespace}}.json`).

Per mantenere l'API della libreria attuale, usa i **compat adapter**: package con la stessa API di `react-i18next`, `next-intl`, `react-intl`, `vue-i18n` e altri, alimentati dai dizionari Intlayer. Migri gradualmente, senza riscrivere il codice. Vedi la [documentazione dei compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md).

- [documentazione degli adattatori di compatibilità](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md)

## Domande frequenti

<FAQ>

<Question title="Quali sono le diverse soluzioni disponibili per internazionalizzare un'app JavaScript?">

Coesistono tre generazioni:

- **Librerie con cataloghi a runtime**: `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate`, `svelte-i18n`. Namespace JSON caricati a runtime. Mature, indipendenti dal framework, non tipizzate e inviate per intero alla pagina.
- **Librerie di messaggi in fase di compilazione**: `Lingui`, `Paraglide`, e `next-intl` o `react-intl` con un passo di estrazione. Migliore comportamento del bundle e tipizzazione parziale, ma sempre un catalogo centralizzato.
- **Librerie a livello di contenuto**: `Intlayer`. Il contenuto è dichiarato e compilato per componente, quindi tipizzazione, tree shaking, strumenti di modifica e traduzione AI provengono tutti dalle stesse dichiarazioni.

</Question>
<Question title="Quanto aggiunge l'i18n alla dimensione del mio bundle?">

Molto meno di una configurazione a namespace: una pagina non scarica mai un catalogo che non renderizza. Il markup renderizzato sul server risolve i contenuti sul server, e il compilatore sostituisce in fase di build le chiamate a `useIntlayer` con le voci esatte usate dal componente, eliminando chiavi e lingue inutilizzate. I [dizionari dinamici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/index.md) dividono il resto per locale. Rispetto alle alternative abituali, bundle e pagine si riducono fino al 50%. Vedi l'[ottimizzazione del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md) e il [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/index.md).

- [dizionari dinamici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/index.md)
- [ottimizzazione del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/index.md)

</Question>
<Question title="Posso migrare da `i18next`, `next-intl` o `react-i18next` senza riscrivere i miei componenti?">

Sì, in due modi. Migra i contenuti gradualmente con la [guida alla migrazione da i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_i18next_to_intlayer.md) o la [guida alla migrazione da next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_next-intl_to_intlayer.md). Oppure mantieni l'API attuale: i [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md) replicano quella di `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` e `Lingui`, alimentati dai dizionari Intlayer. Cambiano gli import, non il codice dei componenti.

- [guida alla migrazione da i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_i18next_to_intlayer.md)
- [guida alla migrazione da next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_next-intl_to_intlayer.md)
- [adattatori di compatibilità](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md)

</Question>
<Question title="Posso mantenere i miei file di traduzione JSON esistenti?">

Sì. Puntali con una [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md), per esempio `content: { format: "i18next", content: "/messages/{{locale}}/{{key}}.json" }`. I tuoi file restano la fonte di verità e le traduzioni vi vengono riscritte. I cataloghi gettext `.po` funzionano allo stesso modo, e i [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/per_locale_file.md) permettono di separare i contenuti per lingua invece di raggruppare i locale in un file. Il [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-json.md) e il [plugin sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-po.md) funzionano ancora in v10, ma sono deprecati e verranno rimossi in una versione futura.

- [regole di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md)
- [plugin di sincronizzazione JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-json.md)
- [plugin di sincronizzazione PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-po.md)
- [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/per_locale_file.md)

</Question>
<Question title="Devo spostare il mio contenuto chiave per chiave?">

No. `npx intlayer extract` sposta le stringhe visibili all'utente dai file sorgente in un file `.content` accanto a ciascuno: rivedi un diff invece di copiare stringhe a mano. Vedi il [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md).

- [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md)

Per automatizzare tutto, l'[Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md) fa lo stesso in fase di build su JSX, TSX, Vue e Svelte, rigenerando i dizionari a ogni modifica, senza chiavi da mantenere. Si basa sull'analisi statica: le stringhe che esistono solo a runtime restano fuori portata, e serve qualche annotazione per distinguere il testo visibile dalla logica applicativa.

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
<Question title="In cosa Intlayer è diverso da next-intl?">

`next-intl` è un livello di messaggi per Next.js: file JSON per locale, letti con `useTranslations`. Intlayer è un livello di contenuto: le dichiarazioni stanno accanto al componente, sono tipizzate a partire dalla dichiarazione e compilate per componente, quindi una pagina spedisce solo ciò che renderizza. Copre anche ciò che `next-intl` lascia a te: traduzione IA, editor visuale, Intlayer Studio e controllo delle traduzioni mancanti in CI. Per mantenere l'API di `next-intl`, usa il [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md).

- [adattatore di compatibilità](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md)

</Question>
<Question title="In cosa Intlayer è diverso da i18next e react-i18next?">

`i18next` risolve chiavi testuali nei namespace a runtime: una chiave rinominata o scritta male fallisce in silenzio, e ogni namespace toccato da una pagina viene scaricato per intero. Intlayer risolve i contenuti in fase di build rispetto ai tipi generati: una chiave sbagliata è un errore di compilazione, e nel bundle arrivano solo le voci renderizzate. `i18next` ha più plugin e una storia più lunga; Intlayer ha tipizzazione, dimensione del bundle e strumenti di editing e automazione. Vedi la [guida alla migrazione da i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_i18next_to_intlayer.md) o il [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md).

- [guida alla migrazione da i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_i18next_to_intlayer.md)
- [adattatore di compatibilità](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md)

</Question>
<Question title="Intlayer è più veloce o più leggero delle alternative?">

Per dimensione di bundle e pagine, sì: fino al 50% in meno rispetto alle configurazioni a namespace. Il [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/index.md) pubblica metodo e numeri per framework, tra cui [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/nextjs.md), [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/vue.md) e [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/svelte.md), così puoi riprodurli.

- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/index.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/nextjs.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/tanstack.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/vue.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/svelte.md)

</Question>
<Question title="Vale la pena migrare un'app esistente?">

Dipende da cosa ti crea problemi oggi. Con un bundle troppo grande, traduzioni mancanti silenziose o traduttori che dipendono da uno sviluppatore, la migrazione ripaga. Con cataloghi piccoli e stabili, il guadagno è minore. Non serve riscrivere: i [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md) mantengono l'API, e le [regole di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) tengono i file JSON come fonte di verità mentre i due livelli convivono (il [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-json.md) è deprecato in v10).

- [regole di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md)
- [adattatori di compatibilità](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md)
- [plugin di sincronizzazione JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-json.md)

</Question>
<Question title="Cosa offre Intlayer che le altre librerie i18n non offrono?">

[Contenuto Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/markdown.md), [contenuto recuperato da una fonte esterna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md), caricamento di contenuto da file, [aggiornamenti di contenuto live](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/live.md), un [editor visivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md), un [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md), un [compilatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md) che estrae il contenuto dai componenti esistenti, [varianti di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/variants.md) per l'A/B testing, [analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/analytics.md) sull'esposizione dei contenuti, un [server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md), un [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md) e le [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md).

- [Contenuto Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/markdown.md)
- [contenuto recuperato da una fonte esterna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md)
- [aggiornamenti di contenuto live](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/live.md)
- [editor visivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)
- [compilatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md)
- [varianti di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/variants.md)
- [analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/analytics.md)
- [server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)

</Question>
<Question title="Posso usare Intlayer solo come gestore di traduzioni e mantenere la mia libreria attuale?">

Sì. Intlayer può generare i tuoi namespace nel formato e nella posizione che la tua libreria attuale si aspetta, per esempio `/messages/{locale}/{namespace}.json`, così ottieni la traduzione AI, l'editor e i controlli in CI mentre il codice della tua applicazione continua a usare la sua libreria i18n esistente.

</Question>
<Question title="Intlayer è gratuito e open source?">

Sì, sotto licenza Apache 2.0, uso commerciale incluso. Studio ospitato è un servizio a pagamento opzionale che può anche essere [auto-ospitato](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md).

- [auto-ospitato](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md)

</Question>

</FAQ>
