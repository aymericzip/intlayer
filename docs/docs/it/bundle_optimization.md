---
createdAt: 2025-11-25
updatedAt: 2026-12-26
priority: 8
title: Ottimizzazione delle dimensioni e delle prestazioni del bundle i18n
description: Riduci le dimensioni del bundle della tua applicazione ottimizzando i contenuti di internazionalizzazione (i18n). Scopri come sfruttare il tree shaking e il lazy loading per i dizionari con Intlayer.
keywords:
  - Ottimizzazione Bundle
  - Automazione Contenuti
  - Contenuto Dinamico
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - bundle-optimization
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "Usare await con `getIntlayer` per applicare la modalità di importazione al contenuto letto al di fuori dei componenti"
  - version: 9.10.0
    date: 2026-12-03
    changes: "Link all'ottimizzazione del caricamento dalla sezione sulla modalità dinamica"
  - version: 9.2.1
    date: 2026-08-09
    changes: "`purge` e `minify` ora funzionano su Next.js tramite `@intlayer/swc`, nessun `babel.config.js` richiesto"
  - version: 8.12.0
    date: 2026-06-24
    changes: "Elencare i plugin Babel nell'ordine di pipeline richiesto (extract → purge → minify → optimize) nelle tabelle di riferimento. Aggiunto `intlayerPurgeBabelPlugin` e `intlayerMinifyBabelPlugin` per Babel/Webpack; chiarimento della pipeline dei plugin"
  - version: 8.7.0
    date: 2026-04-08
    changes: "Aggiunte le opzioni `minify` e `purge` alla configurazione di build"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=260s
---

# Ottimizzazione delle dimensioni e delle prestazioni del bundle i18n

<iframe title="Tutto sull'i18n: la guida completa all'internazionalizzazione web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=260&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Con le librerie i18n basate su file JSON, a meno di dividere a mano il contenuto in namespace, gli utenti scaricano spesso le traduzioni di tutte le pagine, e magari di tutte le lingue, per vederne una sola.

**Intlayer risolve il problema in fase di build.** Rileva quali dizionari usa ogni componente e inietta nel bundle solo quel contenuto.

## Indice dei Contenuti

<TOC />

## Problemi da tenere a mente

Una soluzione i18n appesantisce il bundle in cinque modi. Intlayer li affronta tutti:

1. **Codice della libreria.** Le funzioni di Intlayer sono piccole, condividono la logica e sono tree-shakable: il bundler elimina quelle che non usi.

2. **Contenuto di altre pagine e locale.** Una libreria i18n media pesa da 5 KB a 25 KB, mentre il testo di una pagina in un chunk JS pesa da 20 KB a 60 KB. Il vero costo è la dispersione di contenuto: un'app con 10 pagine in 10 locale può inviare il contenuto di 100 pagine quando ne serve **una** sola. In fase di build (plugin Babel / SWC / Vite), Intlayer carica solo il contenuto della pagina corrente e, con la modalità di importazione `dynamic`, solo la locale corrente.

   ![Leakage di contenuto teorico per architettura](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

   Il grafico stima quel costo da 1 a 10 pagine in 1 a 10 locale, con circa 30 KB di testo per pagina. Gli import dinamici eliminano l'asse delle locale, il contenuto per componente elimina l'asse delle pagine, e solo la combinazione mantiene il payload costante.

3. **Funzionalità inutilizzate.** Cookie, local storage, prefissi URL, fallback dei contenuti, formato dei messaggi ICU: ognuna aggiunge logica. Invece di generare codice nella tua codebase (come fa Paraglide), Intlayer inietta in fase di build variabili d'ambiente dalla tua configurazione, così il bundler rimuove le funzionalità che non usi.

4. **Contenuto inutilizzato e prolisso.** Su Vite e Next.js, Intlayer può fare il [purge](#purging-rimozione-dei-campi-non-usati) dei campi dei dizionari che il tuo codice non legge mai e [minificare](#minificazione-ridenominazione-chiave-dei-campi) le chiavi rimanenti.

5. **Contenuto duplicato.** I dizionari con la stessa chiave, provenienti da più file `.content` o da fonti locali e remote ([Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)), vengono uniti in un unico dizionario.

## Come Funziona

Intlayer usa un **approccio per componente**. A differenza dei file JSON globali, il contenuto è definito accanto o dentro i componenti. Durante il build, Intlayer:

1. **Analizza** il tuo codice per trovare le chiamate a `useIntlayer`.
2. **Costruisce** il contenuto del dizionario corrispondente.
3. **Sostituisce** la chiamata `useIntlayer` con codice ottimizzato in base alla tua configurazione.

Questo garantisce che:

- Se un componente non è importato, il suo contenuto non è incluso nel bundle (Dead Code Elimination).
- Se un componente è caricato in lazy loading, anche il suo contenuto lo è.

## Configurazione per Piattaforma

<Tabs>
 <Tab value="nextjs">

### Next.js

Next.js richiede il plugin `@intlayer/swc`, perché usa SWC per i build. Dalla **v9.2.1** questo unico package copre l'intera pipeline: optimize (riscrittura degli import), purge e minify.

> Questo plugin non è installato di default perché i plugin SWC sono ancora sperimentali per Next.js. In futuro potrebbe cambiare.

> **È richiesto Next.js 14.2.x, oppure 15.2.0 o successivo.** Un plugin Wasm si carica solo in una versione di Next.js il cui SWC parla il suo formato, quindi `@intlayer/swc` include un build per ogni intervallo di versioni e `withIntlayer` sceglie quello giusto. Sulle altre versioni (sotto la 14.2, 15.0 e 15.1) il plugin non viene registrato. Quei build riescono comunque, solo senza ottimizzazione del bundle.

<Tabs>
 <Tab value="npm">

```bash packageManager="npm"
npm install -D @intlayer/swc
```

```bash packageManager="yarn"
yarn add -D @intlayer/swc
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/swc
```

```bash packageManager="bun"
bun add -d @intlayer/swc
```

 </Tab>
 <Tab value="Crates.io (rust)">

```toml fileName="Cargo.toml"
[dependencies]
intlayer-swc-plugin = "*"
```

[View on Crates.io](https://crates.io/crates/intlayer-swc-plugin)

 </Tab>
</Tabs>

Una volta installato, Intlayer rileva e usa il plugin automaticamente.

I passaggi di **purge e minify** (rimozione e ridenominazione dei campi) non richiedono package aggiuntivi né `babel.config.js`. Avvolgi la configurazione con `withIntlayer` e attiva i flag in `intlayer.config.ts`:

```typescript fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {/* la tua configurazione */};

export default withIntlayer(nextConfig);
```

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // rimuove i campi di contenuto inutilizzati dal JSON incluso nel bundle
    minify: true, // rinomina le chiavi dei campi con alias brevi
  },
};

export default config;
```

Durante `next build`, `withIntlayer` analizza i sorgenti, riscrive i dizionari compilati e passa le tabelle di ridenominazione dei campi a `@intlayer/swc`, che aggiorna gli accessi alle proprietà corrispondenti nel tuo codice.

> Usa la versione asincrona `withIntlayer`, non `withIntlayerSync`. La variante sincrona non esegue la pipeline di analisi, quindi purge e minify non hanno effetto.

> Purge e minify vengono eseguiti solo con `next build`, la pipeline di ottimizzazione è disattivata durante `next dev`.

**Le versioni precedenti (prima della 9.2.1)** richiedevano `@intlayer/babel` e un `babel.config.js` che dichiarasse `intlayerPurgeBabelPlugin` e `intlayerMinifyBabelPlugin`. Quel file non serve più e può essere eliminato.

 </Tab>
 <Tab value="vite">

### Vite

Vite usa `@intlayer/babel`, una dipendenza di `vite-intlayer`, quindi non c'è alcun plugin da registrare. La riscrittura degli import viene eseguita di default nei build di produzione. Purge e minify restano disattivati finché non li abiliti.

Abilita purge e minify impostando i flag corrispondenti in `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // rimuove i campi inutilizzati nei JSON all'interno del bundle
    minify: true, // rinomina le chiavi dei campi in alias corti
  },
};

export default config;
```

 </Tab>
 <Tab value="webpack">

### Webpack (e Next.js con Babel)

Installa `@intlayer/babel`:

```bash packageManager="npm"
npm install -D @intlayer/babel
```

```bash packageManager="yarn"
yarn add -D @intlayer/babel
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/babel
```

```bash packageManager="bun"
bun add -d @intlayer/babel
```

Aggiungi tutti e quattro i plugin a `babel.config.js` nell'ordine corretto:

```javascript fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerPurgeBabelPlugin,
  intlayerMinifyBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getPurgePluginOptions,
  getMinifyPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  plugins: [
    // Extract: sposta il contenuto hardcoded nei dizionari (se compiler.enabled)
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],

    // Purge: rimuove i campi inutilizzati da .intlayer/**/*.json
    //    (legge il flag build.purge da intlayer.config.ts)
    [intlayerPurgeBabelPlugin, getPurgePluginOptions()],

    // Minify: rinomina chiavi di campo nel JSON + codice sorgente
    //    (legge il flag build.minify da intlayer.config.ts)
    [intlayerMinifyBabelPlugin, getMinifyPluginOptions()],

    // Optimize: riscrive useIntlayer('key') → useDictionary(hash)
    //    Deve essere messo per ultimo perché elimina la chiave del dizionario.
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

 </Tab>
</Tabs>

## Riferimento Plugin

L'ottimizzazione di build di Intlayer è divisa in più plugin distinti, ognuno con una sola responsabilità. Sapere cosa fa ciascuno evita confusione quando li si collega.

### Plugin Babel (`@intlayer/babel`)

Si usano direttamente in `babel.config.js` nei setup basati su Webpack (Next.js con Babel, CRA, Webpack personalizzato ecc.).

La tabella seguente li elenca nell'ordine di pipeline richiesto (lo stesso in cui devono comparire in `babel.config.js`):

| Plugin                        | Cosa fa                                                                                                                                                       |
| :---------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `intlayerExtractBabelPlugin`  | Compiler: estrae il contenuto hardcoded dai componenti nei dizionari (solo se `compiler.enabled` è impostato)                                                 |
| `intlayerPurgeBabelPlugin`    | Analizza tutti i file sorgente e rimuove i **campi di contenuto inutilizzati** dai dizionari compilati `.intlayer/**/*.json`                                  |
| `intlayerMinifyBabelPlugin`   | **Rinomina le chiavi dei campi di contenuto** in brevi alias alfabetici (`title` → `a`) nel codice sorgente (il passaggio di purge le rinomina nei file JSON) |
| `intlayerOptimizeBabelPlugin` | Riscrive `useIntlayer('key')` → `useDictionary(hash)` e inietta l'`import` del dizionario corrispondente                                                      |

> **L'ordine dei plugin conta.** In `babel.config.js` i plugin di purge e minify devono comparire **prima** del plugin optimize. Il passaggio optimize sostituisce `useIntlayer('key')` con una chiamata opaca `useDictionary(hash)`, cancellando la chiave del dizionario che purge e minify usano per identificare i campi utilizzati.

Ogni plugin Babel ha un helper di opzioni che legge `intlayer.config.ts` una volta, al caricamento della configurazione, e restituisce valori già risolti:

| Helper opzioni               | Usato con                     |
| :--------------------------- | :---------------------------- |
| `getExtractPluginOptions()`  | `intlayerExtractBabelPlugin`  |
| `getPurgePluginOptions()`    | `intlayerPurgeBabelPlugin`    |
| `getMinifyPluginOptions()`   | `intlayerMinifyBabelPlugin`   |
| `getOptimizePluginOptions()` | `intlayerOptimizeBabelPlugin` |

### Plugin Vite (`vite-intlayer`)

Gli utenti Vite **non li configurano mai direttamente**. Vengono collegati automaticamente quando chiami `intlayer()` in `vite.config.ts`. I flag `build.purge` e `build.minify` di `intlayer.config.ts` attivano il comportamento corrispondente senza registrare altri plugin.

| Plugin Vite interno | Comportamento equivalente                                                                           |
| :------------------ | :-------------------------------------------------------------------------------------------------- |
| Usage analyzer      | Come il passaggio di analisi di `intlayerPurgeBabelPlugin`                                          |
| Dictionary prune    | Come il passaggio di scrittura JSON di `intlayerPurgeBabelPlugin`                                   |
| Dictionary minify   | Come il passaggio di ridenominazione JSON di `intlayerPurgeBabelPlugin`                             |
| Babel transform     | Come la ridenominazione nel sorgente di `intlayerMinifyBabelPlugin` + `intlayerOptimizeBabelPlugin` |

### Plugin SWC (`@intlayer/swc`)

Anche gli utenti Next.js **non li configurano mai direttamente**. Dalla **v9.2.1**, `withIntlayer()` in `next.config.ts` esegue l'intera pipeline (purge, minify e riscrittura degli import) a partire dai soli flag `build.purge` e `build.minify`.

Il lavoro è diviso in due, perché un plugin SWC Wasm trasforma un file alla volta senza accesso al file system:

| Passata                                           | Dove viene eseguita           | Cosa fa                                                                                                            |
| :------------------------------------------------ | :---------------------------- | :----------------------------------------------------------------------------------------------------------------- |
| Analisi d'uso + purge/minify del JSON             | Node, dentro `withIntlayer()` | Legge tutti i file sorgente dei componenti, riscrive `.intlayer/**/*.json` e produce le tabelle di ridenominazione |
| Riscrittura del sorgente (`content.title` → `.a`) | `@intlayer/swc` (Wasm)        | Applica le tabelle di ridenominazione agli accessi alle proprietà corrispondenti nel tuo codice                    |
| Riscrittura degli import (`useIntlayer` → dict)   | `@intlayer/swc` (Wasm)        | Come `intlayerOptimizeBabelPlugin`                                                                                 |

Stabilire _quali_ campi sono inutilizzati e _quale_ alias riceve ciascuno richiede stato condiviso tra file e I/O, quindi quella metà gira in Node; il plugin SWC riceve solo le tabelle risultanti.

## Configurazione

Puoi controllare come Intlayer ottimizza il bundle tramite la proprietà `build` in `intlayer.config.ts`.

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.ITALIAN],
    defaultLocale: Locales.ENGLISH,
  },
  dictionary: {
    importMode: "dynamic",
  },
  build: {
    // Sostituisce le chiamate useIntlayer() con import diretti al dizionario a tempo di compilazione.
    // undefined = automatico (abilitato in produzione), true = sempre, false = mai.
    optimize: undefined,

    // Rinomina chiavi dei campi di contenuto nei dizionari compilati con alias alfabetici corti
    // (es. title → a). Riduce la dimensione del JSON; richiede optimize.
    minify: true,

    // Rimuove campi di contenuto mai accessibili staticamente nel codice sorgente.
    // Richiede optimize.
    purge: true,
  },
};

export default config;
```

> Nella maggior parte dei casi è consigliato mantenere il valore di default (`undefined`) di `optimize`.

> Consulta il riferimento della configurazione per tutte le opzioni: [Configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md)

- [Configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md)

### Opzioni di Build

| Proprietà      | Tipo                  | Default     | Descrizione                                                                                                                                                                                            |
| :------------- | :-------------------- | :---------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`optimize`** | `boolean / undefined` | `undefined` | Abilita il passaggio di riscrittura degli import. `undefined` = attivo solo nei build di produzione. `false` disattiva anche purge e minify.                                                           |
| **`minify`**   | `boolean`             | `false`     | Rinomina le chiavi dei campi di contenuto nei JSON compilati in brevi alias alfabetici. Riscrive anche gli accessi alle proprietà corrispondenti nel sorgente. Nessun effetto se `optimize` è `false`. |
| **`purge`**    | `boolean`             | `false`     | Rimuove dai JSON compilati i campi di contenuto mai letti staticamente. Nessun effetto se `optimize` è `false`.                                                                                        |

### Minificazione (ridenominazione chiave dei campi)

`build.minify` **non** minifica il bundle JavaScript, a quello pensa il bundler. Riduce invece i dizionari JSON compilati sostituendo ogni chiave di campo definita da te con un breve alias alfabetico:

```
// Prima della minificazione
{ "title": "Ciao", "subtitle": "Mondo" }

// Dopo la minificazione
{ "a": "Ciao", "b": "Mondo" }
```

La stessa ridenominazione viene applicata a tutti gli accessi alle proprietà nel sorgente, quindi `content.title` diventa `content.a` nell'output compilato. Il comportamento a runtime è identico.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    minify: true,
  },
};

export default config;
```

> La minificazione viene saltata se `optimize` è `false`. Se `editor.enabled` è `true` viene comunque eseguita, ma senza ridenominare i campi: l'editor visuale risolve le modifiche tramite `keyPath`, quindi i nomi originali devono restare.

> Su Next.js la minificazione viene saltata anche se `@intlayer/swc` non è installato o non può essere caricato (Next.js < 14.2, 15.0, 15.1). Il plugin è la metà che riscrive gli accessi nel sorgente: rinominare i dizionari senza di esso lascerebbe il codice a leggere campi che non esistono più.

> La minificazione viene saltata anche per i dizionari caricati con `importMode: 'fetch'`, perché il loro JSON è servito da un'API remota con i nomi originali; rinominare le chiavi lato client romperebbe il contratto server/client.

### Purging (rimozione dei campi non usati)

`build.purge` analizza quali campi di contenuto sono effettivamente letti nel sorgente e rimuove tutti gli altri dai JSON compilati.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true,
  },
};

export default config;
```

**Esempio:** un dizionario con cinque campi di cui ne vengono usati solo due:

```
// Prima di purge
{ "title": "…", "subtitle": "…", "cta": "…", "footer": "…", "badge": "…" }

// Dopo aver effettuato purge (solamente accessi di title e subtitle presenti)
{ "title": "…", "subtitle": "…" }
```

> Il purge viene saltato se `optimize` è `false`. Resta attivo quando `editor.enabled` è `true`: un campo rimosso non è letto da alcun componente, quindi l'editor non lo renderizza mai. Su Next.js viene saltato anche se `@intlayer/swc` non è disponibile. I caller degli adattatori di compatibilità non lo disattivano.

> Per prudenza il purge viene saltato anche quando un file sorgente non può essere analizzato, o quando il risultato di `useIntlayer` è assegnato a una variabile e passato in modi che l'analisi statica non può seguire (es. spread in un oggetto, passato come prop senza destrutturazione). In quei casi viene mantenuto il dizionario completo.

### Modalità di Importazione

Con più pagine e locale, il JSON può essere una parte consistente del bundle. L'opzione `importMode` controlla come vengono caricati i dizionari.

### Configurazione Globale

La modalità di importazione può essere definita globalmente in `intlayer.config.ts`.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic", // Di default preimpostato come 'static'
  },
};

export default config;
```

### Definizione Per Dizionario

Puoi sovrascrivere la modalità di importazione di singoli dizionari nei rispettivi file `.content.{{ts|tsx|js|jsx|mjs|cjs|json|jsonc|json5|md|mdx|yaml|yml}}`.

```ts
import { type Dictionary, t } from "intlayer";

const appContent: Dictionary = {
  key: "app",
  importMode: "dynamic", // Ridefinisce in che modo caricare i contenuti in locale
  content: {
    // ...
  },
};

export default appContent;
```

| Proprietà        | Tipo                               | Valore base | Descrizione                                               |
| :--------------- | :--------------------------------- | :---------- | :-------------------------------------------------------- |
| **`importMode`** | `'static'`, `'dynamic'`, `'fetch'` | `'static'`  | Determina come vengono caricati i dizionari (vedi sotto). |

`importMode` stabilisce come il contenuto del dizionario raggiunge il componente. Impostalo globalmente sotto `dictionary` in `intlayer.config.ts`, oppure per singolo dizionario nel suo file `.content`.

### 1. Modalità Statica (`default`)

In modalità statica, Intlayer sostituisce `useIntlayer` con `useDictionary` e inietta il dizionario direttamente nel bundle JavaScript.

- **Pro:** rendering istantaneo (sincrono), nessuna richiesta di rete aggiuntiva durante l'hydration.
- **Contro:** il bundle include le traduzioni di **tutte** le lingue disponibili per quel componente.
- **Ideale per:** Single Page Application (SPA).

**Esempio di codice trasformato:**

```tsx
// Il tuo codice d'origine
const content = useIntlayer("my-key");

// Trasformazione Statica (Illustrativa)
const content = useDictionary({
  key: "my-key",
  content: {
    $t: {
      en: "My title",
      it: "Il mio titolo",
    },
  },
});
```

### 2. Modalità Dinamica

In modalità dinamica, Intlayer sostituisce `useIntlayer` con `useDictionaryDynamic`. Usa `import()` (meccanismo simile a Suspense) per caricare in lazy solo il JSON della locale corrente.

- **Pro:** **tree shaking a livello di locale.** Chi visualizza la versione inglese scarica _solo_ il dizionario inglese. Il dizionario francese non viene mai caricato.
- **Contro:** una richiesta di rete per dizionario durante l'hydration (Vite le raggruppa per sezione di pagina).
- **Ideale per:** grandi blocchi di testo, articoli o applicazioni con molte lingue in cui la dimensione del bundle è critica.

**Esempio di codice trasformato:**

```tsx
// Tuo codice
const content = useIntlayer("my-key");

// Rappresentazione in Dinamica di quanto in esecuzione
const content = useDictionaryDynamic(
  {
    en: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/en.json").then(
        (mod) => mod.default
      ),
    it: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/it.json").then(
        (mod) => mod.default
      ),
  },
  "my-key"
);
```

> Nei build di produzione, Intlayer avvia questi download in anticipo e li attende prima di mostrare la pagina, quindi la modalità dinamica renderizza senza fallback di caricamento. Fanno eccezione Next.js 14 e Next.js 15 con Turbopack. Vedi [Ottimizzazione del caricamento](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/load_optimization.md).

> Con `importMode: 'dynamic'`, se 100 componenti di una stessa pagina usano `useIntlayer`, il browser farà 100 richieste separate. Per evitare questa cascata, raggruppa il contenuto in meno file `.content` (es. un dizionario per sezione di pagina) invece di uno per componente atomico. Puoi anche usare più file `.content` con la stessa chiave: Intlayer li unisce in un unico dizionario.

### 3. Modalità Fetch

Funziona come la modalità dinamica, ma prova prima a recuperare i dizionari dalla Live Content API di Intlayer. Se la chiamata fallisce o il contenuto non è contrassegnato per gli aggiornamenti live, ripiega sull'import dinamico.

**Esempio di codice trasformato:**

```tsx
// Il tuo codice
const content = useIntlayer("my-key");

// Ottimizzato secondo l'uso di base fetch
const content = useDictionaryDynamic(
  {
    en: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/en"
      ).then((res) => res.json()),
    it: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/it"
      ).then((res) => res.json()),
  },
  "my-key"
);
```

> Per maggiori dettagli consulta la documentazione di Studio: [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

> La modalità fetch non fa purge né rinomina il JSON servito dall'API remota, che mantiene i nomi originali dei campi.

### Leggere contenuto al di fuori dei componenti

Per ottimizzare il contenuto caricato dalle funzioni lato client, trasforma `getIntlayer("my-key", locale)` in una chiamata asincrona, `await getIntlayer("my-key", locale)`. Nelle modalità `dynamic` e `fetch` viene allora caricato solo il contenuto necessario.

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/intlayer/getIntlayer.md#attendere-il-contenuto-con-await)

## Sommario: Statica vs Dinamica

| Parametro                | Modalità Statica                                  | Modalità Dinamica                      |
| :----------------------- | :------------------------------------------------ | :------------------------------------- |
| **Dimensione bundle JS** | Maggiore (include tutte le lingue del componente) | Minima (solo codice, nessun contenuto) |
| **Caricamento iniziale** | Istantaneo (contenuto già nel bundle)             | Lieve ritardo (scarica il JSON)        |
| **Richieste di rete**    | 0 richieste aggiuntive                            | 1 richiesta per chiave di dizionario   |
| **Tree shaking**         | A livello di componente                           | Componente + locale                    |
| **Caso d'uso ideale**    | Componenti UI, app piccole                        | Pagine con molto testo, molte lingue   |

## Analizza il tuo bundle

Un bundle analyzer disegna una treemap del codice compilato. Mostra quali file JSON pesano, quali librerie occupano più spazio e dove dividere il codice.

<Tabs>
 <Tab value="vite">

### Vite / Rollup

Vite usa Rollup sotto il cofano. `rollup-plugin-visualizer` genera un file HTML interattivo con la dimensione di ogni modulo del grafo.

```bash
npm install -D rollup-plugin-visualizer
```

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig({
  plugins: [
    visualizer({
      open: true, // Apre automaticamente il report nel tuo browser
      filename: "stats.html",
      gzipSize: true,
      brotliSize: true,
    }),
  ],
});
```

 </Tab>
 <Tab value="nextjs (turbopack)">

### Next.js (Turbopack)

Per i progetti con App Router e Turbopack, Next.js offre un analizzatore sperimentale integrato che non richiede dipendenze aggiuntive.

```bash packageManager='npm'
npx next experimental-analyze
```

```bash packageManager='yarn'
yarn next experimental-analyze
```

```bash packageManager='pnpm'
pnpm next experimental-analyze
```

```bash packageManager='bun'
bun next experimental-analyze
```

 </Tab>
 <Tab value="nextjs (Webpack)">

### Next.js (Webpack)

Se fai il build di Next.js con Webpack, usa il bundle analyzer ufficiale, attivato da una variabile d'ambiente durante il build.

```bash packageManager='npm'
npm install -D @next/bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D @next/bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D @next/bundle-analyzer
```

```bash packageManager='bun'
bun add -d @next/bundle-analyzer
```

```javascript fileName="next.config.js"
const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
});

module.exports = withBundleAnalyzer({
  // La tua configurazione Next.js
});
```

**Utilizzo:**

```bash
ANALYZE=true npm run build
```

 </Tab>
 <Tab value="Webpack (CRA / Angular / etc)">

### Webpack Standard

Per Create React App (ejected), Angular o setup Webpack personalizzati, usa lo standard `webpack-bundle-analyzer`.

```bash packageManager='npm'
npm install -D webpack-bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D webpack-bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D webpack-bundle-analyzer
```

```bash packageManager='bun'
bun add -d webpack-bundle-analyzer
```

```typescript fileName="webpack.config.ts"
import { BundleAnalyzerPlugin } from "webpack-bundle-analyzer";

export default {
  plugins: [
    new BundleAnalyzerPlugin({
      analyzerMode: "static",
      reportFilename: "bundle-analyzer.html",
      openAnalyzer: false,
    }),
  ],
};
```

 </Tab>
</Tabs>

## Domande frequenti

<FAQ>

<Question title="Come faccio il tree-shaking dei file JSON di traduzione?">

Un bundler non può eliminare le chiavi inutilizzate di un file JSON letto tramite ricerche per stringa. Intlayer lavora invece in fase di build: sostituisce ogni chiamata `useIntlayer('key')` con un import del solo dizionario interessato, quindi i componenti che non importi non portano alcun contenuto. Imposta `build.purge: true` per rimuovere anche i campi inutilizzati e `dictionary.importMode: 'dynamic'` per caricare una locale alla volta.

</Question>

<Question title="Perché i campi di traduzione inutilizzati sono ancora nel mio bundle dopo aver attivato purge?">

Controlla di guardare una build di produzione e che `build.optimize` non sia `false`. Su Next.js, installa `@intlayer/swc` e usa `withIntlayer`, non `withIntlayerSync`. Purge conserva anche un intero dizionario quando un file sorgente non può essere analizzato, oppure quando il risultato di `useIntlayer` viene passato in un modo che l'analisi statica non riesce a seguire, per esempio con uno spread in un oggetto.

</Question>

<Question title="Come verifico se il mio bundle include traduzioni che non gli servono?">

Fai la build di produzione, poi apri un bundle analyzer: `rollup-plugin-visualizer` per Vite, `next experimental-analyze` per Turbopack, oppure `@next/bundle-analyzer` e `webpack-bundle-analyzer` per Webpack. Poi cerca nei chunk caricati da una pagina una frase di un'altra pagina e una traduzione in un'altra lingua. Se ne trovi una, il contenuto sta trapelando.

</Question>

</FAQ>
