---
createdAt: 2025-09-09
updatedAt: 2026-12-26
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
    changes: 'Scegliere dove va il contenuto estratto con le regole di contenuto. `compiler.output`, `compiler.noMetadata` e `compiler.dictionaryKeyPrefix` sono sostituiti. L''estrazione funziona senza percorso di output, e verso file di messaggi next-intl, i18next, vue-i18n, react-intl o Lingui. Estrazione dei template Angular e dei template Pug di Vue, `translate="no"` ignorato, analisi dei file Flow, aggiunto `intlayer extract --check`'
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

L'**Intlayer Compiler** automatizza l'internazionalizzazione (i18n). Analizza il codice sorgente (JSX, TSX, JS, TS, Vue, Svelte, Astro, oltre ai template Angular tramite `intlayer extract`), estrae i contenuti e genera i file dizionario. I contenuti restano accanto ai componenti e Intlayer mantiene sincronizzati i dizionari.

![L'Intlayer Compiler trasforma il testo di Home.tsx in un file home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true)

## Perché Usare Intlayer Compiler?

- **Automazione**: Elimina il copia-incolla manuale dei contenuti nei dizionari.
- **Velocità**: Estrazione dei contenuti ottimizzata per garantire che il processo di build rimanga veloce.
- **Esperienza Sviluppatore**: Mantieni le dichiarazioni di contenuto esattamente dove vengono utilizzate, migliorando la manutenibilità.
- **Aggiornamenti in tempo reale**: si aggancia a Hot Module Replacement (HMR), quindi un componente modificato viene riestratto durante lo sviluppo.

Consulta il post sul blog [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/compiler_vs_declarative_i18n.md) per un confronto più approfondito.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/compiler_vs_declarative_i18n.md)

## Perché non usare Intlayer Compiler?

Il compiler funziona subito, ma comporta dei compromessi:

- **Ambiguità euristica**: il compiler deve indovinare cosa è contenuto visibile all'utente e cosa è logica applicativa (`className="active"`, codici di stato, ID prodotto). In una codebase complessa aspettati falsi positivi o stringhe mancate, da correggere con annotazioni ed eccezioni.
- **Estrazione solo statica**: l'estrazione si basa sull'analisi statica. Le stringhe che esistono solo a runtime (codici di errore API, campi CMS, ecc.) non possono essere individuate né tradotte, quindi per queste serve comunque una strategia i18n a runtime.

Per un confronto architetturale più approfondito, consulta il post sul blog [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/compiler_vs_declarative_i18n.md).

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/compiler_vs_declarative_i18n.md)

Per automatizzare l'i18n mantenendo il pieno controllo dei contenuti, puoi invece eseguire il comando `intlayer extract` (vedi la [documentazione CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md)), oppure il comando `Intlayer: extract content to Dictionary` dell'estensione Intlayer per VS Code (vedi la [documentazione dell'estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)).

- [documentazione CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md)
- [documentazione estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)

## Utilizzo

> Il modo più rapido per collegare il compilatore è `npx intlayer init --interactive`: quando chiede come dichiari i contenuti, scegli un'organizzazione e scrive la regola di contenuto corrispondente. Vedi il [riferimento del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/init.md). Su Next.js e Vite, il compilatore si attiva appena `compiler.enabled` è impostato. Senza alcuna regola, il contenuto estratto va in `./{{fileName}}.content.ts` accanto a ogni componente.

<Tabs>
 <Tab value='vite'>

### Vite

Nelle app Vite (React, Vue, Svelte, ecc.), il compiler fa parte del plugin `intlayer()` di `vite-intlayer`. Non c'è un plugin separato da registrare.

#### Installazione

```bash
npm install vite-intlayer
```

#### Configurazione

Il plugin `intlayer()` include già il compilatore. Si attiva appena `compiler.enabled` è impostato nel tuo `intlayer.config.ts` (vedi [Configurazione personalizzata](#configurazione-personalizzata) più avanti):

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> Il plugin standalone `intlayerCompiler()` è ancora esportato per configurazioni avanzate. Registrarlo insieme a `intlayer()` è sicuro, il compilatore si deduplica automaticamente ed esegue una sola volta.

Vedi il tutorial completo: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+react.md)

#### Supporto per Framework

Il plugin Vite rileva e gestisce automaticamente diversi tipi di file:

- **React / JSX / TSX**: Gestiti nativamente.

- **Vue**: Gestito da `@intlayer/vue-compiler`, incluso in `vue-intlayer`.

- **Svelte**: Gestito da `@intlayer/svelte-compiler`, incluso in `svelte-intlayer`.

- **Vue con Pug** (`<template lang="pug">`): letto tramite il pacchetto `pug` che il tuo progetto installa già per compilarlo.

Non serve alcun pacchetto aggiuntivo: entrambi gli estrattori sono inclusi nel pacchetto del framework già installato.

 </Tab>
 <Tab value='nextjs'>

### Next.js

Con Next.js il compiler gira come loader del bundler, `next-intlayer/extractor-loader`. `withIntlayer` lo registra su **entrambi**, Turbopack e webpack, quindi non c'è nessun `babel.config.js` da scrivere.

#### Installazione

```bash
npm install @intlayer/babel
```

#### Configurazione

Installa `@intlayer/babel` e avvolgi il tuo `next.config.ts` con `withIntlayer`, che a quel punto registra il loader:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

Il loader viene eseguito sui file `.tsx`, `.jsx` e `.js` (solo `.tsx` e `.jsx` con Turbopack prima di Next.js 16), non sui `.ts`. Viene eseguito prima di `next-swc-loader`, quindi legge il tuo JSX originale. Man mano che ogni file viene compilato, i suoi contenuti vengono estratti in file `.content` e compilati in `.intlayer`.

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

I contenuti dei componenti vengono quindi estratti nei dizionari durante il build.

 </Tab>
</Tabs>

### Configurazione personalizzata

Per personalizzare il comportamento del compilatore, aggiorna il file `intlayer.config.ts` nella root del progetto. Dove va il contenuto di ogni componente, la sua chiave di dizionario e il formato di destinazione sono definiti dalle [regole di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md). Esegui `npx intlayer config explain <component>` per vedere la regola applicata a un componente.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  /**
   * Dove viene scritto il contenuto estratto: vince il glob `code` più preciso.
   * Senza regole, `./{{fileName}}.content.ts` accanto a ogni componente.
   */
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // Le pagine vanno nei file di messaggi next-intl, una chiave per componente
      code: "src/app/**/*.tsx",
      format: "next-intl",
    },
  ],

  compiler: {
    /**
     * Indica se il compilatore deve essere abilitato.
     * Imposta su 'build-only' per saltare il compilatore durante lo sviluppo e accelerare i tempi di avvio.
     */
    enabled: true,

    /**
     * Se salvare i componenti dopo averli trasformati.
     *
     * - Se impostato su `true`, il compilatore riscriverà il file del componente sul disco. Pertanto la trasformazione sarà permanente e il compilatore salterà la trasformazione per il processo successivo. In questo modo, il compilatore può trasformare l'app e poi può essere rimosso.
     *
     * - Se impostato su `false`, il compilatore inietterà la chiamata alla funzione `useIntlayer()` nel codice solo nell'output della build, mantenendo intatta la base di codice originale. La trasformazione verrà eseguita solo in memoria.
     */
    saveComponents: false,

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
```

### Riferimento alla configurazione del compilatore

Imposta queste opzioni nel blocco `compiler` di `intlayer.config.ts`:

- **enabled**:
  - _Tipo_: `boolean | 'build-only'`
  - _Predefinito_: `false`
  - _Descrizione_: Indica se il compilatore deve essere abilitato.

- **saveComponents**:
  - _Tipo_: `boolean`
  - _Predefinito_: `false`
  - _Descrizione_: Indica se i componenti debbano essere salvati dopo essere stati trasformati.
    - Se `true`, il compiler riscrive il file del componente su disco. La modifica è permanente, quindi in seguito puoi rimuovere il compiler.
    - Se `false`, inietta la chiamata `useIntlayer()` solo nell'output del build, in memoria. I file sorgente restano intatti.

- **extractAttributes**:
  - _Tipo_: `string[]`
  - _Predefinito_: `undefined`
  - _Descrizione_: attributi estratti su ogni elemento, oltre a quelli integrati `title`, `description`, `placeholder`, `alt`, `aria-label` e `label`. Si applica ai componenti React, Vue, Svelte e Angular.
  - _Esempio_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _Tipo_: `boolean`
  - _Predefinito_: `false`
  - _Descrizione_: Estrae anche le props stringa dei componenti che contengono testo discorsivo, come `<SettingsRow hint="Shown in the sidebar" />`.
  - _Nota_: Si applica solo agli elementi con l'iniziale maiuscola (`SettingsRow`, `Menu.Item`) e ai valori di due o più parole. Le props di identificazione e di stile non vengono mai estratte: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _Tipo_: `boolean`
  - _Predefinito_: `true`
  - _Descrizione_: riutilizza l'estrazione di un componente se sorgente, configurazione del compiler e dichiarazione dei contenuti non sono cambiati dall'ultimo build. I risultati sono salvati in `.intlayer/cache/compiler`.
  - _Nota_: Modificare un componente, o il file di contenuto in cui è stato estratto, riestrae solo quel componente. Impostalo su `false` per estrarre tutti i componenti a ogni build.

### Attributi estratti

Nei template JSX, Vue, Svelte e Angular, il compiler estrae il valore testuale di questi attributi su ogni elemento: `title`, `description`, `placeholder`, `alt`, `aria-label` e `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

Aggiungi altri attributi con `compiler.extractAttributes`, oppure lascia che il compilatore scelga le props testuali dei tuoi componenti con `compiler.extractComponentProps`. Per tenere un valore fuori dal dizionario, segnalalo con `intlayer-ignore-next-line` (vedi sotto).

### Stringhe dichiarate a livello di modulo

Le stringhe dichiarate fuori da un componente (una costante, un array di configurazione) vengono lette una sola volta, al caricamento del modulo. Per questo il compiler legge il loro dizionario a ogni accesso, e seguono il cambio di locale:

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

Le proprietà degli oggetti diventano getter e le funzioni leggono il dizionario quando vengono chiamate. Un valore calcolato una sola volta a livello di modulo (`const LABEL = "Theme"`, o una stringa dentro un array) mantiene la locale di quel momento, e il build lo elenca in un avviso. Spostalo in un componente, una funzione o una proprietà di oggetto perché segua la locale.

### Escludere stringhe dall'estrazione

Il compiler estrae ogni stringa che sembra testo per l'utente, anche singole parole (`Save`, `Settings`, `Counter`). Non distingue un'etichetta da un nome proprio o da un marchio, quindi contrassegnali con una direttiva in un commento:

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

L'[estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md) scrive questi commenti per te: nei file React, Vue, Svelte e Angular, ogni riga con testo hardcoded termina con `Extract · Ignore` (`Ignore` compare quando il compiler è abilitato).

- [estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)

Un elemento contrassegnato con `translate="no"` mantiene testo e attributi così come sono, nei template JSX, Vue, Svelte e Angular:

```html
<span translate="no">Intlayer</span>
```

La regola ESLint `intlayer/no-raw-text` legge le stesse direttive, quindi le stringhe ignorate non vengono segnalate.

### Riempire le traduzioni mancanti

Usa la CLI per trovare le traduzioni mancanti e poi completarle:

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

Per estrarre i contenuti dal codice, esegui:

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

In un progetto Angular, `intlayer extract` riscrive ogni componente con il suo template, inline (`template`) o nel file `templateUrl`. La classe legge i contenuti tramite un campo signal, `content = useIntlayer('key')`: `content().title` nel template, `this.content().title.value` nei metodi. Un campo di testo diventa un getter per seguire la locale; un campo assegnato dal codice mantiene la locale con cui è stato costruito.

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

## Domande frequenti

<FAQ>

<Question title="Come estraggo automaticamente le stringhe hardcoded nei file di traduzione?">

Esegui `npx intlayer extract` per spostare una volta il testo dei tuoi componenti in file di contenuto. Per farlo a ogni build, imposta `compiler.enabled: true` in `intlayer.config.ts`: su Vite l'estrazione è gestita dal plugin `intlayer()`, su Next.js da `withIntlayer`, una volta installato `@intlayer/babel`. Di default, ogni componente ottiene un file `.content.ts` accanto.

</Question>

<Question title="Perché alcuni testi hardcoded non vengono estratti dall'Intlayer Compiler?">

L'estrazione si basa sull'analisi statica, quindi il testo che esiste solo a runtime, come un messaggio di errore di un'API, non può essere trovato. Un attributo personalizzato richiede `compiler.extractAttributes`, e un testo passato come prop di un componente può richiedere `compiler.extractComponentProps`. Controlla anche la presenza di `translate="no"` o di un commento `intlayer-ignore`. Su Next.js, il loader non elabora i file `.ts`.

</Question>

<Question title="L'Intlayer Compiler traduce il mio contenuto?">

Estrazione e traduzione sono due passaggi. Il compiler sposta il tuo testo nei dizionari, nella lingua in cui l'hai scritto. Per aggiungere le altre locale, esegui `npx intlayer test` per elencare le traduzioni mancanti, poi [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/fill.md) per tradurle con l'AI. Fai la review delle traduzioni generate come per qualsiasi altra modifica al codice.

</Question>

<Question title="L'Intlayer Compiler può scrivere nei file JSON di next-intl o i18next?">

Sì. Una content rule con un `format` invia il testo estratto ai file di messaggi di next-intl, i18next, vue-i18n, react-intl o Lingui invece che ai file `.content.ts`. Selezioni i componenti con un glob `code`, così puoi mantenere l'attuale struttura dei file per una parte dell'app. Vedi [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md).

</Question>

</FAQ>
