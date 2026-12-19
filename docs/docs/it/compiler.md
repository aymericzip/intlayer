---
createdAt: 2025-09-09
updatedAt: 2026-12-19
priority: 8
title: Compiler Intlayer | Estrazione automatica dei contenuti per i18n
description: "Estrai automaticamente i contenuti dai tuoi componenti con il compilatore di Intlayer, per un'i18n più rapida in Vite, Next.js e altro."
keywords:
  - Intlayer
  - Compiler
  - Internazionalizzazione
  - i18n
  - Automazione
  - Estrazione
  - Velocità
  - Vite
  - Next.js
  - React
  - Vue
  - Svelte
slugs:
  - doc
  - compiler
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: 'Estrazione dei template Angular e dei template Pug di Vue, `translate="no"` ignorato, analisi dei file Flow, aggiunto `intlayer extract --check`'
  - version: 9.11.0
    date: 2026-12-09
    changes: "Correzione dell'indicazione per configurare il compilatore con `intlayer init --interactive`"
  - version: 9.9.7
    date: 2026-12-02
    changes: "Extract `description` by default, add `extractAttributes`, `extractComponentProps` and `cache`, document module-scope strings after a locale switch"
  - version: 9.7.4
    date: 2026-11-12
    changes: "Extract single capitalized words, add intlayer-ignore comment directives"
  - version: 8.2.0
    date: 2026-03-10
    changes: "Update compiler options, add FilePathPattern support"
  - version: 8.1.7
    date: 2026-02-25
    changes: "Aggiorna le opzioni del compilatore"
  - version: 7.3.1
    date: 2025-11-27
    changes: "Rilascio Compiler"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# Intlayer Compiler: Estrazione Automatica dei Contenuti per i18n

<iframe title="Tutto sull'i18n: la guida completa all'internazionalizzazione web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Cos'è Intlayer Compiler?

Il **Intlayer Compiler** è uno strumento potente progettato per automatizzare il processo di internazionalizzazione (i18n) nelle tue applicazioni. Scansiona il tuo codice sorgente (JSX, TSX, Vue, Svelte) alla ricerca di dichiarazioni di contenuto, le estrae e genera automaticamente i file di dizionario necessari. Questo ti permette di mantenere i contenuti co-localizzati con i tuoi componenti mentre Intlayer gestisce la sincronizzazione e la gestione dei dizionari.

## Perché Usare Intlayer Compiler?

- **Automation**: Elimina la necessità di copiare manualmente i contenuti nei dizionari.

- **Speed**: Estrazione ottimizzata dei contenuti per garantire che il tuo processo di build rimanga veloce.

- **Developer Experience**: Mantieni le dichiarazioni di contenuto esattamente dove vengono utilizzate, migliorando la manutenibilità.

- **Automazione**: Elimina il copia-incolla manuale dei contenuti nei dizionari.
- **Velocità**: Estrazione dei contenuti ottimizzata per garantire che il processo di build rimanga veloce.
- **Esperienza Sviluppatore**: Mantieni le dichiarazioni di contenuto esattamente dove vengono utilizzate, migliorando la manutenibilità.
- **Aggiornamenti in tempo reale**: Supporta Hot Module Replacement (HMR) per un feedback immediato durante lo sviluppo.

Consulta il post sul blog [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/compiler_vs_declarative_i18n.md) per un confronto più approfondito.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/compiler_vs_declarative_i18n.md)

## Perché non usare Intlayer Compiler?

Sebbene il compiler offra un'esperienza eccellente "funziona subito", introduce anche alcuni compromessi di cui dovresti essere consapevole:

- **Ambiguità euristica**: Il compiler deve indovinare cosa è contenuto orientato all'utente rispetto alla logica dell'applicazione (ad esempio, `className="active"`, codici di stato, ID prodotto). In codebase complesse, questo può portare a falsi positivi o stringhe mancate che richiedono annotazioni manuali ed eccezioni.
- **Estrazione solo statica**: L'estrazione basata sul compiler si basa sull'analisi statica. Le stringhe che esistono solo in fase di esecuzione (codici di errore API, campi CMS, ecc.) non possono essere scoperte o tradotte dal compiler da solo, quindi hai ancora bisogno di una strategia i18n di runtime complementare.

- **Estrazione statica esclusivamente**: L'estrazione basata su compiler si affida all'analisi statica. Le stringhe che esistono solo a runtime (codici di errore API, campi CMS, ecc.) non possono essere scoperte o tradotte dal compiler da solo, quindi hai ancora bisogno di una strategia i18n complementare a runtime.

Per un confronto architetturale più approfondito, consulta il post sul blog [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/compiler_vs_declarative_i18n.md).

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/compiler_vs_declarative_i18n.md)

Come alternativa, per automatizzare il tuo processo i18n mantenendo il pieno controllo del tuo contenuto, Intlayer fornisce anche un comando di auto-estrazione `intlayer extract` (vedi [documentazione CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md)), o il comando `Intlayer: extract content to Dictionary` dall'estensione Intlayer VS Code (vedi [documentazione estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)).

- [documentazione CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md)
- [documentazione estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)

## Utilizzo

> Il modo più rapido per collegare il compilatore è `npx intlayer init --interactive`: quando chiede come dichiari i tuoi contenuti, scegli un layout con file `.content` (multilingue o per locale) e imposta `compiler.output` per te. Consulta il [riferimento del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md). Su Next.js e Vite, il compilatore si attiva automaticamente non appena `compiler.enabled` è impostato e un percorso `compiler.output` è configurato.

<Tabs>
 <Tab value='vite'>

### Vite

Per le applicazioni basate su Vite (React, Vue, Svelte, ecc.), il modo più semplice per utilizzare il compiler è tramite il plugin `vite-intlayer`.

#### Installazione

```bash
npm install vite-intlayer
```

#### Configurazione

Aggiorna il tuo `vite.config.ts` per includere il plugin `intlayerCompiler`:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> Il plugin standalone `intlayerCompiler()` è ancora esportato per configurazioni avanzate. Registrarlo insieme a `intlayer()` è sicuro, il compilatore si deduplica automaticamente ed esegue una sola volta.

See complete tutorial: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+react.md)

#### Supporto per Framework

Il plugin Vite rileva e gestisce automaticamente diversi tipi di file:

- **React / JSX / TSX**: Gestiti nativamente.

- **Vue**: Gestito da `vue-intlayer/compiler`, incluso in `vue-intlayer`.

- **Svelte**: Gestito da `svelte-intlayer/compiler`, incluso in `svelte-intlayer`.

- **Vue con Pug** (`<template lang="pug">`): letto tramite il pacchetto `pug` che il tuo progetto installa già per compilarlo.

Non serve alcun pacchetto aggiuntivo: gli estrattori per Vue e Svelte sono inclusi in `vue-intlayer` e `svelte-intlayer`, che il tuo progetto ha già installato.

 </Tab>
 <Tab value='nextjs'>

### Next.js

Su Next.js il compilatore funziona come bundler loader, `next-intlayer/extractor-loader`. `withIntlayer` lo registra per te **sia** su Turbopack che su webpack, non c'è alcun file `babel.config.js` da scrivere.

#### Installazione

```bash
npm install @intlayer/babel
```

#### Configurazione

Niente da configurare. Finché il tuo `next.config.ts` passa attraverso `withIntlayer`, l'installazione di `@intlayer/babel` è sufficiente per registrare il loader:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

Il loader viene eseguito sui file `.tsx` e `.jsx`, prima di `next-swc-loader`, quindi legge il tuo JSX originale. Il contenuto dichiarato nei tuoi componenti viene estratto nei file `.content` e compilato in `.intlayer` man mano che il file viene compilato.

</Tab>

 <Tab value="Babel">

### Babel

Per Next.js o altre applicazioni basate su Webpack che utilizzano Babel, puoi configurare il compiler usando il plugin `@intlayer/babel`.

#### Installazione

```bash
npm install @intlayer/babel
```

#### Configurazione

Aggiorna il tuo `babel.config.js` (o `babel.config.json`) per includere il plugin di estrazione. Forniamo un helper `getExtractPluginOptions` per caricare automaticamente la tua configurazione Intlayer.

```js fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  presets: ["next/babel"],
  plugins: [
    // Extract content from components into dictionaries
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],
    // Optimize imports by replacing useIntlayer with direct dictionary imports
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

Questa configurazione garantisce che il contenuto dichiarato nei tuoi componenti venga estratto automaticamente e utilizzato per generare i dizionari durante il processo di build.

 </Tab>
</Tabs>

### Configurazione personalizzata

Per personalizzare il comportamento del compiler, puoi aggiornare il file `intlayer.config.ts` nella radice del tuo progetto.

````ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  compiler: {
    /**
     * Indica se il compilatore deve essere abilitato.
     * Imposta su 'build-only' per saltare il compilatore durante lo sviluppo e accelerare i tempi di avvio.
     */
    enabled: true,

    /**
     * Definisce il percorso dei file di output. Sostituisce `outputDir`.
     *
     * - I percorsi `./` sono risolti rispetto alla directory del componente.
     * - I percorsi `/` sono risolti rispetto alla radice del progetto (`baseDir`).
     *
     * - L'inserimento della variabile `{{locale}}` nel percorso attiverà la generazione di dizionari separati per lingua.
     *
     * Esempio:
     * ```ts
     * {
     *   // Crea file .content.ts multilingue vicino al componente
     *   output: ({ fileName, extension }) => `./${fileName}${extension}`,
     *
     *   // output: './{{fileName}}{{extension}}', // Equivalente usando una stringa template
     * }
     * ```
     *
     * ```ts
     * {
     *   // Crea file JSON centralizzati per lingua nella radice del progetto
     *   output: ({ key, locale }) => `/locales/${locale}/${key}.content.json`,
     *
     *   // output: '/locales/{{locale}}/{{key}}.content.json', // Equivalente usando una stringa template
     * }
     * ```
     *
     * Elenco variabili:
     *   - `fileName`: Il nome del file.
     *   - `key`: La chiave del contenuto.
     *   - `locale`: La lingua del contenuto.
     *   - `extension`: L'estensione del file.
     *   - `componentFileName`: Il nome del file del componente.
     *   - `componentExtension`: L'estensione del file del componente.
     *   - `format`: Il formato del dizionario.
     *   - `componentFormat`: Il formato del dizionario del componente.
     *   - `componentDirPath`: Il percorso della directory del componente.
     */
    output: ({ fileName, extension }) => `./${fileName}${extension}`,

    /**
     * Se salvare i componenti dopo averli trasformati.
     *
     * - Se impostato su `true`, il compilatore riscriverà il file del componente sul disco. Pertanto la trasformazione sarà permanente e il compilatore salterà la trasformazione per il processo successivo. In questo modo, il compilatore può trasformare l'app e poi può essere rimosso.
     *
     * - Se impostato su `false`, il compilatore inietterà la chiamata alla funzione `useIntlayer()` nel codice solo nell'output della build, mantenendo intatta la base di codice originale. La trasformazione verrà eseguita solo in memoria.
     */
    saveComponents: false,

    /**
     * Inserisci solo il contenuto nel file generato. Utile per gli output JSON di i18next o ICU MessageFormat per lingua.
     *
     * - `output: ({ locale, key }) => `./locale/${locale}/${key}.json`,`
     */
    noMetadata: false,

    /**
     * Prefisso chiave dizionario
     */
    dictionaryKeyPrefix: "", // Aggiungi un prefisso opzionale per le chiavi del dizionario estratte

    /**
     * Attributi estratti su ogni elemento, oltre a quelli predefiniti
     * `title`, `description`, `placeholder`, `alt`, `aria-label` e `label`.
     */
    extractAttributes: ["subtitle", "tooltip"],

    /**
     * Estrarre anche le props stringa dei componenti che contengono testo discorsivo
     * (`<SettingsRow hint="Shown in the sidebar" />`).
     */
    extractComponentProps: false,

    /**
     * Riutilizzare l'estrazione dei componenti non modificati tra una build e l'altra.
     */
    cache: true,
  },
};

export default config;
````

### Riferimento alla configurazione del compilatore

Le seguenti proprietà possono essere configurate nel blocco `compiler` del file `intlayer.config.ts`:

- **enabled**:
  - _Tipo_: `boolean | 'build-only'`
  - _Predefinito_: `true`
  - _Descrizione_: Indica se il compilatore deve essere abilitato.

- **dictionaryKeyPrefix**:
  - _Tipo_: `string`
  - _Predefinito_: `''`
  - _Descrizione_: Prefisso per le chiavi del dizionario estratte.

- **transformPattern**:
  - _Tipo_: `string | string[]`
  - _Predefinito_: `['**/*.{js,ts,mjs,cjs,jsx,tsx,vue,svelte}', '!**/node_modules/**']`
  - _Descrizione_: (Deprecato: usa invece `build.traversePattern`) Modelli per attraversare il codice da ottimizzare.

- **excludePattern**:
  - _Tipo_: `string | string[]`
  - _Predefinito_: `['**/node_modules/**']`
  - _Descrizione_: (Deprecato: usa invece `build.traversePattern`) Modelli da escludere dall'ottimizzazione.

- **output**:
  - _Type_: `FilePathPattern`
  - _Default_: `({ key }) => 'compiler/${key}.content.json'`
  - _Descrizione_: Definisce il percorso dei file di output. Sostituisce `outputDir`. Gestisce variabili dinamiche come `{{locale}}`, `{{key}}`, `{{fileName}}`, `{{extension}}`, `{{format}}`, `{{dirPath}}`, `{{componentFileName}}`, `{{componentExtension}}`, `{{componentFormat}}`. Può essere impostato come stringa utilizzando il formato `'my/{{var}}/path'` o come funzione.
  - _Nota_: `./**/*` I percorsi sono risolti relativamente al componente. `/**/*` i percorsi sono risolti relativamente al `baseDir` di Intlayer.
  - _Nota_: Se la lingua è impostata nel percorso, i dizionari verranno generati per lingua.
  - _Esempio_: `output: ({ locale, key }) => 'compiler/${locale}/${key}.json'`

- **noMetadata**:
  - _Tipo_: `boolean`
  - _Predefinito_: `false`
  - _Descrizione_: Indica se i metadati devono essere salvati nel file. Se vero, il compilatore non salverà i metadatati dei dizionari (chiave, contenitore del contenuto). Utile per output JSON i18next o ICU MessageFormat per lingua.
  - _Nota_: Utile se utilizzato con il plugin `loadJSON`.
  - _Esempio_:
    Se `true`:
    ```json
    {
      "key": "value"
    }
    ```
    Se `false`:
    ```json
    {
      "key": "value",
      "content": {
        "key": "value"
      }
    }
    ```

- **saveComponents**:
  - _Tipo_: `boolean`
  - _Predefinito_: `false`
  - _Descrizione_: Indica se i componenti debbano essere salvati dopo essere stati trasformati.
    - Se impostato su `true`, il compilatore riscriverà il file del componente sul disco. La trasformazione sarà permanente e il compilatore potrà essere rimosso.
    - Se impostato su `false`, il compilatore inietterà la chiamata alla funzione `useIntlayer()` nel codice solo nell'output della build, mantenendo intatta la base di codice originale. La trasformazione verrà eseguita solo in memoria.

- **extractAttributes**:
  - _Tipo_: `string[]`
  - _Predefinito_: `undefined`
  - _Descrizione_: Attributi estratti su ogni elemento, oltre a quelli predefiniti `title`, `description`, `placeholder`, `alt`, `aria-label` e `label`. Si applica ai componenti React, Vue e Svelte.
  - _Esempio_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _Tipo_: `boolean`
  - _Predefinito_: `false`
  - _Descrizione_: Estrae anche le props stringa dei componenti che contengono testo discorsivo, come `<SettingsRow hint="Shown in the sidebar" />`.
  - _Nota_: Si applica solo agli elementi con l'iniziale maiuscola (`SettingsRow`, `Menu.Item`) e ai valori di due o più parole. Le props di identificazione e di stile non vengono mai estratte: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _Tipo_: `boolean`
  - _Predefinito_: `true`
  - _Descrizione_: Riutilizza l'estrazione di un componente quando né il suo codice sorgente, né la configurazione del compilatore, né la sua dichiarazione di contenuto sono cambiati dall'ultima build, così una seconda build non estrae di nuovo gli stessi componenti. I risultati sono salvati in `.intlayer/cache/compiler`.
  - _Nota_: Modificare un componente, o il file di contenuto in cui è stato estratto, riestrae solo quel componente. Impostalo su `false` per estrarre tutti i componenti a ogni build.

### Attributi estratti

Nei template JSX, Vue e Svelte, il compilatore estrae il valore stringa di questi attributi su ogni elemento: `title`, `description`, `placeholder`, `alt`, `aria-label` e `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

Aggiungi altri attributi con `compiler.extractAttributes`, oppure lascia che il compilatore scelga le props testuali dei tuoi componenti con `compiler.extractComponentProps`. Per tenere un valore fuori dal dizionario, segnalalo con `intlayer-ignore-next-line` (vedi sotto).

### Stringhe dichiarate a livello di modulo

Le stringhe dichiarate fuori da un componente (una costante, un array di configurazione) vengono lette al caricamento del modulo. Il compilatore legge invece il loro dizionario a ogni accesso, così seguono un cambio di lingua:

```ts fileName="src/settings/labels.ts"
export const SETTINGS = [{ id: "theme", label: "Theme" }];

// Compilato in:
const content = () => getIntlayer("labels");
export const SETTINGS = [
  {
    id: "theme",
    get label() {
      return content().theme;
    },
  },
];
```

Le proprietà degli oggetti diventano getter e le funzioni leggono il dizionario quando vengono chiamate. Un valore calcolato una sola volta a livello di modulo, come `const LABEL = "Theme"` o una stringa all'interno di un array, mantiene la lingua di quel momento. La build elenca queste stringhe in un avviso. Spostale in un componente, in una funzione o in una proprietà di un oggetto perché seguano la lingua.

### Escludere stringhe dall'estrazione

Il compilatore estrae ogni stringa che sembra testo visibile all'utente, comprese le singole parole come `Save`, `Settings` o `Counter`. Non può distinguere un'etichetta da un nome proprio o da un marchio, quindi segnalali con una direttiva in un commento:

- `intlayer-ignore-next-line`: salta le stringhe della riga successiva. Posta sopra un elemento JSX, Vue o Svelte, salta anche il testo e gli attributi dell'elemento.
- `intlayer-ignore-line`: salta le stringhe della propria riga.
- `intlayer-ignore-file`: salta l'intero file. Posizionala all'inizio del file.

```tsx fileName="src/components/Author.tsx"
export const Author = () => {
  const brand = "Intlayer"; // intlayer-ignore-line

  return (
    <div>
      {/* intlayer-ignore-next-line */}
      <p title="John Doe">John Doe</p>
      <p>Written with {brand}</p>
    </div>
  );
};
```

Nei template Vue, Svelte e Angular, usa un commento HTML: `<!-- intlayer-ignore-next-line -->`. In un template Pug, usa `//- intlayer-ignore-next-line`.

L'[estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md) scrive questi commenti per te: ogni riga con testo scritto a mano termina con `Extract · Ignore`, nei file React, Vue, Svelte e Angular.

- [estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)

Un elemento contrassegnato con `translate="no"` mantiene testo e attributi così come sono, nei template JSX, Vue, Svelte e Angular:

```html
<span translate="no">Intlayer</span>
```

La regola ESLint `intlayer/no-raw-text` legge le stesse direttive, quindi le stringhe ignorate non vengono segnalate.

### Riempire le traduzioni mancanti

Intlayer fornisce uno strumento CLI per aiutarti a riempire le traduzioni mancanti. Puoi usare il comando `intlayer` per testare e riempire le traduzioni mancanti dal tuo codice.

```bash packageManager="npm"
npx intlayer test         # Testa se ci sono traduzioni mancanti
```

```bash packageManager="yarn"
yarn intlayer test         # Testa se ci sono traduzioni mancanti
```

```bash packageManager="pnpm"
pnpm intlayer test         # Testa se ci sono traduzioni mancanti
```

```bash packageManager="bun"
bun x intlayer test         # Testa se ci sono traduzioni mancanti
```

```bash packageManager="npm"
npx intlayer fill         # Riempi le traduzioni mancanti
```

```bash packageManager="yarn"
yarn intlayer fill         # Riempi le traduzioni mancanti
```

```bash packageManager="pnpm"
pnpm intlayer fill         # Riempi le traduzioni mancanti
```

```bash packageManager="bun"
bun x intlayer fill         # Riempi le traduzioni mancanti
```

### Estrazione

Intlayer fornisce uno strumento CLI per estrarre contenuti dal tuo codice. Puoi usare il comando `intlayer extract` per estrarre i contenuti dal tuo codice.

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

In un progetto Angular, `intlayer extract` riscrive ogni componente con il suo template, inline (`template`) o nel file `templateUrl`. La classe legge il proprio contenuto tramite un campo signal, `content = useIntlayer('key')`: il template con `content().title`, i metodi con `this.content().title.value`. Un campo di testo diventa un getter per seguire la locale; un campo che il codice riassegna mantiene il testo della locale in cui è stato creato.

### Verificare in CI

`intlayer extract --check` estrae tutti i componenti in memoria e non scrive nulla. Termina con codice 1 quando un testo manca dal suo dizionario (estrazione in fase di build), o quando un componente contiene ancora testo da estrarre (`compiler.saveComponents`).

```bash packageManager="npm"
npx intlayer extract --check
```

```bash packageManager="yarn"
yarn intlayer extract --check
```

```bash packageManager="pnpm"
pnpm intlayer extract --check
```

```bash packageManager="bun"
bun x intlayer extract --check
```

> Per maggiori dettagli, fare riferimento alla [documentazione CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)

- [documentazione CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)
