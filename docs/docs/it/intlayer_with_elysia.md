---
createdAt: 2026-08-23
updatedAt: 2026-12-23
priority: 9
title: "Elysia i18n - Guida completa per tradurre la tua app"
description: "Configura Intlayer in Elysia: rileva la locale per richiesta con il plugin, traduci le risposte API e mantieni i contenuti tipizzati su Bun."
keywords:
  - Internationalization
  - Documentation
  - Intlayer
  - Elysia
  - JavaScript
  - Backend
slugs:
  - doc
  - environment
  - elysia
applicationTemplate: https://github.com/aymericzip/intlayer-elysia-template
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Usare le regole di contenuto al posto di `contentDir` e `compiler.output`"
  - version: 9.4.0
    date: 2026-08-24
    changes: "Allinea la guida al template Elysia (tipizzazione del contesto, setup Bun, script). init Elysia plugin"
author: aymericzip
---

# Traduci il tuo sito backend Elysia utilizzando Intlayer

`elysia-intlayer` è un plugin di internazionalizzazione (i18n) per Elysia. Localizza le risposte del tuo backend in base alle preferenze del client.

> Vedi [l'implementazione del package su GitHub](https://github.com/aymericzip/intlayer/tree/main/packages/elysia-intlayer).

## Casi d'uso pratici

- **Visualizzazione degli errori del backend nella lingua dell'utente**: I messaggi di errore nella lingua madre dell'utente sono più comprensibili e meno frustranti, soprattutto quelli dinamici mostrati in toast o modal del front-end.
- **Recupero di contenuti multilingue**: Servi i contenuti del database in più lingue, come le descrizioni dei prodotti e gli articoli di un e-commerce o di un CMS.
- **Invio di email multilingue**: Email transazionali, campagne di marketing e notifiche nella lingua del destinatario aumentano engagement ed efficacia.
- **Notifiche push multilingue**: Su mobile, le notifiche push nella lingua preferita dall'utente risultano più rilevanti e azionabili, a vantaggio di interazione e retention.
- **Altre comunicazioni**: SMS, avvisi di sistema e aggiornamenti dell'interfaccia sono più chiari nella lingua dell'utente.

Internazionalizzare il backend rispetta le differenze culturali e aiuta i tuoi servizi a scalare sui mercati globali.

## Iniziare

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-elysia-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

Consulta il [Template dell'Applicazione](https://github.com/aymericzip/intlayer-elysia-template) su GitHub.

### Configurazione rapida con `intlayer init`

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

Rileva Elysia e il tuo package manager, poi:

- installa i pacchetti Intlayer
- crea il file di configurazione `intlayer.config.ts`
- aggiunge i tipi di Intlayer a `tsconfig.json` e `.intlayer` a `.gitignore`
- registra il plugin di Intlayer nel file di entry del tuo server (`.use(intlayer())`)
- registra i plugin Intlayer per lint e Prettier se il tuo progetto usa ESLint, oxlint o Prettier

Con `--interactive`, chiede anche come dichiari i tuoi contenuti, poi ti permette di aggiungere strumenti opzionali: traduzione con IA, workflow GitHub Actions, skill per agenti, server MCP, estensione VS Code e Studio.

> Gli agenti IA e i job di CI non possono rispondere ai prompt: esegui `npx intlayer init` senza `--interactive`.

Il comando salta ciò che è già configurato, quindi puoi rieseguirlo senza rischi.

- [Riferimento del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md)

Se hai eseguito `init`, l'installazione e la configurazione qui sotto sono già fatte: controlla i file generati e aggiungi le tue locale in `intlayer.config.ts`.

### Installazione

Installa i pacchetti con il tuo package manager:

```bash packageManager="npm"
npm install intlayer elysia-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer elysia-intlayer
```

```bash packageManager="yarn"
yarn add intlayer elysia-intlayer
```

```bash packageManager="bun"
bun add intlayer elysia-intlayer
```

### Configurazione

Crea un file `intlayer.config.ts` nella radice del tuo progetto:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    /**
     * Locale predefinita usata come fallback se la locale richiesta non viene trovata.
     */
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

### Dichiara il Tuo Contenuto

Dichiara i tuoi contenuti per archiviare le traduzioni:

```typescript fileName="src/index.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const indexContent = {
  key: "index",
  content: {
    exampleOfContent: t({
      it: "Esempio di contenuto restituito in italiano",
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      es: "Ejemplo de contenido devuelto en español",
    }),
  },
} satisfies Dictionary;

export default indexContent;
```

```json fileName="src/index.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "index",
  "content": {
    "exampleOfContent": {
      "$t": {
        "it": "Esempio di contenuto restituito in italiano",
        "en": "Example of returned content in English",
        "fr": "Exemple de contenu renvoyé en français",
        "es": "Ejemplo de contenido devuelto en español"
      }
    }
  }
}
```

> Le tue dichiarazioni di contenuto possono essere definite ovunque nella tua applicazione: vengono letti tutti i file `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` del progetto. Per limitare dove vengono cercati, usa le [regole di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md).

- [documentazione sulla dichiarazione del contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md)

### Configurazione dell'Applicazione Elysia

Registra il plugin con `.use(intlayer())`. Inietta un oggetto `intlayer` nel contesto di ogni route, con la locale negoziata e gli helper di traduzione:

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Elysia } from "elysia";
import { intlayer } from "elysia-intlayer";

const app = new Elysia()
  // Carica il plugin di internazionalizzazione
  .use(intlayer())
  // Route
  .get("/", ({ intlayer }) => ({
    // Locale utilizzato per questa richiesta, negoziato da `Accept-Language` o letto dall'archiviazione
    locale: intlayer.locale,
    greeting: intlayer.t({
      it: "Ciao",
      en: "Hello",
      fr: "Bonjour",
      es: "Hola",
    }),
    content: intlayer.getIntlayer("index").exampleOfContent,
  }))
  .listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
```

> Il plugin registra il proprio contesto tramite un `derive` **globale**, quindi ogni route registrata dopo `.use(intlayer())` riceve un oggetto `intlayer` tipizzato.

Il contesto della route espone:

| Proprietà         | Descrizione                                                                                              |
| ----------------- | -------------------------------------------------------------------------------------------------------- |
| `locale`          | La locale da usare per questa richiesta, con `locale_storage` che ha la precedenza su `locale_detected`. |
| `locale_storage`  | La locale richiesta esplicitamente dal client tramite un cookie o un header.                             |
| `locale_detected` | La locale negoziata a partire dagli header della richiesta.                                              |
| `defaultLocale`   | La locale configurata come fallback in `intlayer.config.ts`.                                             |
| `t`               | Una funzione di traduzione.                                                                              |
| `getIntlayer`     | Una funzione per recuperare i dizionari tramite chiave.                                                  |
| `getDictionary`   | Una funzione per elaborare gli oggetti dizionario.                                                       |

Gli stessi helper sono esportati anche in versione standalone. Risolvono la richiesta corrente tramite `AsyncLocalStorage`, quindi il contesto non serve:

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Elysia } from "elysia";
import { intlayer, t, getDictionary, getIntlayer } from "elysia-intlayer";
import dictionaryExample from "./index.content";

const app = new Elysia()
  .use(intlayer())
  .get("/t_example", () =>
    t({
      it: "Esempio di contenuto restituito in italiano",
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      es: "Ejemplo de contenido devuelto en español",
    })
  )
  .get("/getIntlayer_example", () => getIntlayer("index").exampleOfContent)
  .get(
    "/getDictionary_example",
    () => getDictionary(dictionaryExample).exampleOfContent
  )
  .listen(3000);
```

> Il contesto copre l'intera richiesta, hook e body in streaming inclusi, e non esce mai al di fuori. Fuori da una richiesta gestita dal plugin, gli helper standalone ricadono sulla locale predefinita configurata.

### Esegui la tua applicazione

Aggiungi gli script di Intlayer al tuo `package.json`. `intlayer build` compila le tue dichiarazioni di contenuto nella directory `.intlayer` e genera i tipi TypeScript:

```json fileName="package.json"
{
  "scripts": {
    "dev": "intlayer build && bun run --watch src/index.ts",
    "build": "intlayer build",
    "start": "bun run src/index.ts",
    "i18n:fill": "intlayer fill",
    "i18n:test": "intlayer test"
  }
}
```

Poi avvia il server:

```bash
bun run dev
```

Testa la negoziazione della locale con `Accept-Language`:

```bash
curl -H "Accept-Language: fr" http://localhost:3000/
# {"locale":"fr","greeting":"Bonjour","content":"Exemple de contenu renvoyé en français"}

curl -H "Accept-Language: es" http://localhost:3000/
# {"locale":"es","greeting":"Hola","content":"Ejemplo de contenido devuelto en español"}
```

> Puoi saltare `intlayer build` prima di `bun run src/index.ts`: il plugin prepara i dizionari anche all'avvio dell'applicazione Elysia. Eseguirlo in anticipo mantiene i tipi allineati nel tuo editor ed evita alla prima richiesta il costo della build.

### Compatibilità

`elysia-intlayer` è completamente compatibile con:

- [`react-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/react-intlayer/exports.md)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/next-intlayer/exports.md)
- [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/vite-intlayer/exports.md)

Funziona anche con qualsiasi soluzione di internazionalizzazione, in browser e richieste API.

Per impostazione predefinita, il plugin risolve la locale in questo ordine:

1. Il cookie `INTLAYER_LOCALE`.
2. L'header `x-intlayer-locale`.
3. La negoziazione dell'header `Accept-Language`.

Puoi personalizzare il cookie e l’header usati per il rilevamento della locale:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Altre opzioni di configurazione
  routing: {
    storage: [
      { type: "header", name: "my-locale-header" },
      { type: "cookie", name: "my-locale-cookie" },
    ],
  },
};

export default config;
```

- [Configurazione di Intlayer (intlayer.config.ts)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md)

### Configura TypeScript

La tipizzazione statica di TypeScript garantisce che ogni chiave di traduzione sia considerata, riducendo le traduzioni mancanti e semplificando la manutenzione.

Assicurati che i tipi generati automaticamente (per impostazione predefinita in `.intlayer/types/`) siano inclusi nel tuo `tsconfig.json`:

```json5 fileName="tsconfig.json"
{
  // ... Le tue configurazioni TypeScript esistenti
  "include": [
    // ... Le tue configurazioni TypeScript esistenti
    ".intlayer/**/*.ts", // Includi i tipi generati automaticamente
  ],
}
```

![Errore TypeScript in home.content.ts: manca la traduzione en](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

### Estensione VS Code

Installa l'**estensione Intlayer per VS Code** ufficiale:

- [Installa dal VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Questa estensione fornisce:

- **Autocompletamento** per le chiavi di traduzione.
- **Rilevamento errori in tempo reale** per traduzioni mancanti.
- **Anteprime inline** dei contenuti tradotti.
- **Azioni rapide** per creare e aggiornare facilmente le traduzioni.

- [documentazione dell'Estensione Intlayer per VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)

### Configurazione Git

Non versionare i file generati da Intlayer. Aggiungi questo al tuo file `.gitignore`:

```plaintext fileName=".gitignore"
# Ignora i file generati da Intlayer
.intlayer
```

## Domande frequenti

<FAQ>

<Question title="Quali sono le diverse soluzioni disponibili per internazionalizzare un backend Elysia?">

Elysia non ha un proprio livello i18n, quindi le opzioni sono una libreria generica come `i18next` collegata manualmente in un hook, oppure `Intlayer` tramite `elysia-intlayer`, che registra il plugin per te, risolve la locale per richiesta e condivide lo stesso contenuto tipizzato del tuo frontend.

Il motivo per cui internazionalizzare il backend è che gran parte del testo che un utente legge non passa mai per il frontend: messaggi di errore delle API, email transazionali, notifiche push, SMS ed esportazioni PDF. Questi hanno bisogno della lingua del destinatario, risolta per richiesta invece che per sessione.

- [perché Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/interest_of_intlayer.md)

</Question>
<Question title="Quanto aggiunge l'i18n alla dimensione del bundle del mio server Elysia?">

Molto poco. I dizionari sono compilati in anticipo e vengono inclusi solo i locale che dichiari, quindi non c'è caricamento di cataloghi all'avvio né letture di file sul percorso della richiesta. Questo conta di più sui deployment serverless ed edge, dove la dimensione del bundle determina il tempo di cold start. Vedi [ottimizzazione del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md).

- [ottimizzazione del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md)

</Question>
<Question title="Posso migrare da `i18next` senza riscrivere i miei handler?">

Sì, e ci sono due percorsi. Puoi migrare il contenuto progressivamente con la [guida alla migrazione da i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_i18next_to_intlayer.md). Oppure puoi mantenere interamente la tua API attuale: gli [adattatori di compatibilità](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md) espongono esattamente la stessa API di `i18next`, ma servita dai dizionari Intlayer, quindi cambiano gli import e il codice degli handler no.

- [guida alla migrazione da i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_i18next_to_intlayer.md)
- [adattatori di compatibilità](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md)

</Question>
<Question title="Posso mantenere i miei file di traduzione JSON esistenti?">

Sì. Il [plugin di sincronizzazione JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-json.md) mantiene i tuoi file `/messages/{locale}/{namespace}.json` come fonte di verità e genera dizionari Intlayer da essi, in entrambe le direzioni. Un [plugin di sincronizzazione PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-po.md) fa lo stesso per i cataloghi gettext, e i [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/per_locale_file.md) ti permettono di dividere il contenuto per lingua invece di raggruppare i locale in un unico file.

- [plugin di sincronizzazione JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-json.md)
- [plugin di sincronizzazione PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-po.md)
- [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/per_locale_file.md)

</Question>
<Question title="Devo spostare il mio contenuto chiave per chiave?">

No. Esegui `npx intlayer extract` e Intlayer legge i tuoi file sorgente, estrae le stringhe visibili all'utente e scrive un file `.content` accanto a ciascuno, così puoi rivedere un diff invece di copiare le stringhe in un catalogo una alla volta. Vedi il [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md).

- [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md)

Sul lato frontend dello stesso progetto, il [Compilatore Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md) va oltre e genera i dizionari in fase di build dal tuo codice sorgente JSX, TSX, Vue o Svelte, così le due metà dell'app condividono un unico livello di contenuto senza chiavi mantenute a mano.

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
<Question title="Come fa Intlayer a sapere in quale lingua rispondere?">

`elysia-intlayer` legge prima il cookie `INTLAYER_LOCALE` o l'header `x-intlayer-locale`, poi negozia `Accept-Language` con le locale dichiarate, ricadendo sulla tua locale predefinita. Rinomina il cookie e l'header con `routing.storage`, così l'API risponde nella lingua che l'utente ha selezionato invece di quella che il suo browser dichiara. Vedi il [riferimento di configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md).

- [riferimento di configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md)

</Question>
<Question title="La locale è isolata per richiesta?">

Sì. Il plugin limita la locale attiva alla richiesta, così due richieste concorrenti in lingue diverse non leggono mai la locale l'una dell'altra. È questo che rende `t()` e `getIntlayer()` sicuri da chiamare da un servizio senza passare un argomento di locale attraverso ogni funzione.

</Question>
<Question title="Come invio email transazionali nella lingua del destinatario?">

Dichiara il contenuto dell'email in un file di contenuto come qualsiasi altro contenuto, poi risolvilo con `getIntlayer` per la locale memorizzata del destinatario invece che per la locale della richiesta. Questo conta per i job e le code, dove la lingua appartiene al record dell'utente e non c'è una richiesta in arrivo da cui leggere un header.

</Question>
<Question title="Come localizzo i messaggi di errore delle API?">

Avvolgi il messaggio in `t()` nel punto in cui l'errore viene costruito. La locale attiva della richiesta lo risolve, così il client riceve un messaggio che può mostrare direttamente, e il tuo frontend non ha bisogno di un catalogo parallelo di codici di errore.

</Question>
<Question title="Funziona su Bun e sui runtime edge?">

Elysia punta prima a Bun, e Intlayer risolve il contenuto da dizionari compilati in fase di build invece di leggere file di catalogo dal disco a runtime, cosa che di solito si rompe sui runtime edge. Mantieni `dictionary.importMode` al suo valore predefinito `"static"` così il contenuto viene incluso nel bundle con il server.

</Question>
<Question title="Il plugin mantiene l'inferenza di tipi end-to-end di Elysia?">

Sì. Il plugin è registrato con `.use()` come qualsiasi altro plugin Elysia, quindi i tipi concatenati continuano a fluire, e le tue chiavi di dizionario sono tipizzate separatamente dal `.intlayer/types/intlayer.d.ts` generato.

</Question>
<Question title="Come traduco il contenuto del backend automaticamente con l'AI?">

Esegui `npx intlayer fill`, che riempie le traduzioni mancanti con l'LLM di tua scelta usando il tuo provider e la tua API key. Aggiungi `--git-diff` per tradurre solo i contenuti modificati nel branch. Vedi il [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/fill.md) e l'[integrazione CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/CI_CD.md).

- [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/fill.md)
- [integrazione CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/CI_CD.md)

</Question>
<Question title="Intlayer supporta plurali, genere e valori interpolati sul server?">

Sì: [forme plurali](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/plurial.md), [contenuto basato sul genere](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/gender.md), condizioni, [inserimenti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/insertion.md) per valori interpolati, [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/markdown.md) per i corpi delle email e [formattatori](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/formatters.md) per numeri, date e valute.

- [forme plurali](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/plurial.md)
- [contenuto basato sul genere](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/gender.md)
- [inserimenti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/markdown.md)
- [formattatori](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/formatters.md)

</Question>
<Question title="Ottengo l'autocompletamento TypeScript sul server?">

Sì. Intlayer genera i tipi dei tuoi dizionari in `.intlayer/types/intlayer.d.ts`, così una chiave che non esiste è un errore di compilazione invece di una stringa vuota a runtime. Esegui `npx intlayer test` in CI per far fallire la build quando a una locale dichiarata manca del contenuto.

</Question>
<Question title="Il frontend e il backend possono condividere lo stesso contenuto?">

Sì, ed è la configurazione abituale. `elysia-intlayer` funziona insieme a `react-intlayer`, `next-intlayer` e `vite-intlayer` sullo stesso contenuto dichiarato, così un'etichetta usata sia in una risposta API sia in una pagina è dichiarata una sola volta. Vedi [come funziona Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/how_works_intlayer.md).

- [come funziona Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/how_works_intlayer.md)

</Question>
<Question title="Intlayer è gratuito e open source?">

Sì, sotto licenza Apache 2.0, uso commerciale incluso. [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md) ospitato è un servizio a pagamento opzionale che può anche essere [auto-ospitato](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)
- [auto-ospitato](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md)

</Question>

</FAQ>
