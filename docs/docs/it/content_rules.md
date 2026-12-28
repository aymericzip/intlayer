---
createdAt: 2026-12-19
updatedAt: 2026-12-27
priority: 8
title: "Regole di contenuto: dove Intlayer legge e scrive le tue traduzioni"
description: "Configura dove si trovano i tuoi contenuti con le regole di contenuto: file .content, file di messaggi next-intl, i18next, vue-i18n, react-intl o Lingui, destinazioni di estrazione e del fill IA."
keywords:
  - Regole di contenuto
  - Configurazione
  - File di messaggi
  - next-intl
  - i18next
  - Lingui
  - Compilatore
  - Fill
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - content-rules
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Il `content` di una regola può cambiare l'estensione `.content`, ad esempio in `.i18n.ts`. Aggiunta di `exclude` alle regole, che sostituisce `system.excludedPath`; la regola più precisa decide cosa viene escluso. `code` indica codice fuori dal progetto o in un pacchetto, e sostituisce `system.codeDir`. Aggiunta delle regole di contenuto, che sostituiscono `content.contentDir`, `compiler.output`, `dictionary.fill` e i plugin sync"
author: aymericzip
---

# Regole di contenuto

Il campo `content` di `intlayer.config.ts` indica a Intlayer dove si trovano i tuoi contenuti. Sostituisce `content.contentDir`, `compiler.output`, `dictionary.fill` e i plugin `syncJSON` / `syncPO` della v9.

Ogni regola risponde al massimo a tre domande:

- **`code`**: a quali componenti si applica, quando il [compilatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md) o `intlayer extract` ne estrae le stringhe?
- **`content`**: dove si trova il contenuto di quei componenti, o quali file vanno letti?
- **`fill`**: dove vanno le traduzioni IA?

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ componentName }) => `./${componentName}.content.ts`,
    },
    {
      code: "src/pages/**/*.tsx",
      format: "i18next",
      content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

<iframe title="I tuoi file JSON i18n, controllati e completati dall'IA" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Indice

<TOC/>

## Potresti non aver bisogno di alcuna regola

Senza `content`, Intlayer legge tutti i file `.content.*` del progetto (`.ts`, `.tsx`, `.js`, `.json`, `.jsonc`, `.json5`, `.md`, `.mdx`, `.yaml`…) e il compilatore scrive `./{{fileName}}.content.ts` accanto a ogni componente (`.content.js` in un progetto senza TypeScript).

I file `.content.*` vengono letti qualunque regola tu aggiunga, a meno che una di esse non [ne cambi l'estensione](#cambiare-l'estensione) o [limiti dove vengono cercati](#ricette). `node_modules`, gli output di build (`dist`, `build`, `.next`…) e i file di test sono esclusi per impostazione predefinita.

## Aggiungere un design system

Per usare i componenti di un design system che si trova fuori dal progetto, aggiungi una regola che indica il suo codice. Il comportamento predefinito resta valido per il resto del progetto.

```ts fileName="intlayer.config.ts"
content: [{ code: "../../packages/design-system/src/**" }],
```

Anche i file `.content` accanto ai componenti del design system vengono letti, e il compilatore estrae il loro contenuto accanto a essi. Un pacchetto installato funziona allo stesso modo: `{ code: "@my-org/design-system/dist/**" }`. I file `.content` compilati in `dist` o `node_modules` non vengono letti, quindi nessun dizionario è dichiarato due volte.

## Cambiare l'estensione

Chiama i tuoi file di contenuto `.i18n.ts` invece di `.content.ts` con una regola che copre l'intero progetto:

```ts fileName="intlayer.config.ts"
content: [
  {
    code: "**/*",
    content: ({ componentName }) => `./${componentName}.i18n.ts`,
  },
],
```

La regola sostituisce il comportamento predefinito: vengono letti tutti i file `.i18n.*` (`.i18n.ts`, `.i18n.json`, `.i18n.md`…), il compilatore scrive file `.i18n.ts` e i file `.content.*` non vengono più letti. Rinomina quelli esistenti quando la aggiungi.

Con un `code` più ristretto, come `src/shop/**`, i file `.i18n.*` di quella cartella vengono letti in aggiunta ai file `.content.*` del progetto.

Una regola il cui percorso termina con `.json` o `.po` descrive file di messaggi, qualunque cosa preceda l'estensione, tranne `.content.json`, che resta un file di contenuto: `./{{key}}.i18n.json` contiene solo messaggi. Scrivi `./{{fileName}}.i18n.{{format}}` per lasciare aperto il formato.

## Escludere file

`exclude` elenca i percorsi che una regola esclude, per il suo codice e il suo contenuto. Senza di esso, si applica l'elenco predefinito.

```ts fileName="intlayer.config.ts"
content: [
  // Il resto del progetto
  { exclude: ["**/node_modules/**", "**/*.stories.*"] },
  // Il design system mantiene l'elenco predefinito
  { code: "../../packages/design-system/src/**" },
],
```

- Impostare `exclude` sostituisce l'elenco predefinito per quella regola.
- Le regole senza `code` definiscono ciò che il resto del progetto esclude.
- Come in un `.gitignore`, un nome (`generated`) si applica a qualsiasi profondità, un percorso (`src/legacy/**`) dalla radice del progetto.
- La cartella da cui parte un glob `code` o `content` viene letta anche dentro una cartella esclusa (`node_modules/@my-org/ui`). Le esclusioni si applicano al di sotto.
- Quando più regole corrispondono a un file, si applica la più precisa e il suo `exclude` decide. Una regola più ampia, o il resto del progetto, non riprende mai un file che essa esclude.
- Per trattare una cartella a parte, dalle una regola propria: con `{ code: "src/**", exclude: ["src/admin"] }`, aggiungere `{ code: "src/admin/public/**" }` riporta dentro quella cartella.
- `code` non accetta pattern `!`: elenca quei percorsi in `exclude`.

## Forme accettate

| Tu scrivi                 | Intlayer legge               |
| ------------------------- | ---------------------------- |
| nulla                     | il comportamento predefinito |
| `{ format: 'next-intl' }` | una regola                   |
| `[{ … }, { … }]`          | più regole                   |
| `[]`                      | solo i file `.content.*`     |

Il `content` di un progetto sostituisce quello del suo [preset](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md). Per estenderlo, importa il preset e fai lo spread del suo array.

## Campi di una regola

| Campo       | Descrizione                                                                                                                              | Predefinito                          |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| `code`      | Glob (o elenco di glob) dei componenti il cui contenuto estratto segue questa regola. Può trovarsi fuori dal progetto o in un pacchetto. | nessuno: la regola viene solo letta  |
| `content`   | Percorso o glob del contenuto.                                                                                                           | convenzione del `format`             |
| `fill`      | Dove vanno le traduzioni IA. `false` disattiva il fill, per la regola o per un locale.                                                   | `content`, o lo stesso file          |
| `key`       | Chiave del dizionario, come `` ({ key }) => `shop-${key}` `` o `'common'`.                                                               | dal nome del componente              |
| `format`    | Libreria per cui sono scritti i file: `next-intl`, `react-intl`, `i18next`, `vue-i18n`, `lingui`, `icu`, `po`, `intlayer`.               | `intlayer`                           |
| `locale`    | Locale di un file il cui percorso non contiene `{{locale}}`.                                                                             | `defaultLocale`                      |
| `readOnly`  | Non riscrivere mai questi file. Le traduzioni richiedono allora un percorso `fill`.                                                      | `false`                              |
| `priority`  | Ordine di unione quando più sorgenti dichiarano la stessa chiave.                                                                        | `0`                                  |
| `name`      | Nome della sorgente nei log e in Studio.                                                                                                 | `content source 1`: la sua posizione |
| `splitKeys` | Se ogni chiave di primo livello di un file è un dizionario a sé. `'key-prefix'` divide gli id Lingui in base al primo segmento.          | convenzione del `format`             |
| `exclude`   | Percorsi esclusi dal codice e dal contenuto della regola. Impostarlo sostituisce l'elenco predefinito.                                   | `node_modules`, build, test          |

## Percorsi e variabili

Un percorso è una funzione o un template `{{variable}}`. Sono equivalenti. In TypeScript, preferisci la funzione: le variabili sono tipizzate.

<Tabs>
  <Tab label="Funzione (TypeScript)">

```ts
content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
```

  </Tab>
  <Tab label="Template (JSON, JavaScript)">

```json
"content": "/locales/{{locale}}/{{key}}.json"
```

  </Tab>
</Tabs>

Valori per `src/pages/home/HeroBanner.tsx`:

| Variabile            | Valore           | In `key` |
| -------------------- | ---------------- | -------- |
| `componentName`      | `HeroBanner`     | sì       |
| `fileName`           | `heroBanner`     | sì       |
| `key`                | `hero-banner`    | sì       |
| `componentDirPath`   | `src/pages/home` | sì       |
| `componentFileName`  | `HeroBanner`     | sì       |
| `componentExtension` | `.tsx`           | sì       |
| `componentFormat`    | `ts`             | sì       |
| `locale`             | `fr`             | no       |
| `extension`          | `.content.ts`    | no       |
| `format`             | `ts`             | no       |

Con `format: 'i18next'`, i template accettano anche `{{lng}}` e `{{ns}}`.

Da dove parte un percorso:

| Il percorso inizia con | Regola con `code`          | Regola senza `code`  |
| ---------------------- | -------------------------- | -------------------- |
| `./`, `../`            | la cartella del componente | la root del progetto |
| `/` o niente           | la root del progetto       | la root del progetto |

La funzione di percorso di un file di messaggi deve solo interpolare le sue variabili: Intlayer rilegge la chiave dal percorso del file.

## Quando le regole si sovrappongono

L'ordine delle regole non conta: si applica la più precisa. Intlayer confronta, in quest'ordine, il numero di segmenti letterali, il numero di caratteri letterali, poi il minor numero di `**` e wildcard.

| File                      | Regole                                                | Applicata                 |
| ------------------------- | ----------------------------------------------------- | ------------------------- |
| `src/pages/home/Hero.tsx` | `src/**/*.tsx`, `src/pages/home/**/*.tsx`             | `src/pages/home/**/*.tsx` |
| `src/components/Hero.tsx` | `src/components/**/*.tsx`, `src/components/Hero.tsx`  | `src/components/Hero.tsx` |
| `locales/fr/home.json`    | `…/{{locale}}/{{key}}.json`, `…/{{locale}}/home.json` | `…/{{locale}}/home.json`  |

Quando due regole sono ugualmente precise, si applica l'ultima e Intlayer ti avvisa. Per vedere quale regola si applica a un file e perché:

```bash
npx intlayer config explain src/pages/home/Hero.tsx
```

## Formati

`format` sceglie la sintassi dei messaggi, come i file vengono divisi in dizionari e un percorso predefinito:

| `format`                  | Sintassi      | Un dizionario è                                                                        | `content` predefinito                  |
| ------------------------- | ------------- | -------------------------------------------------------------------------------------- | -------------------------------------- |
| nessuno, `.content.*`     | intlayer      | un file                                                                                | `./{{fileName}}.content.ts`            |
| `next-intl` (e use-intl)  | ICU           | una chiave di primo livello                                                            | `/messages/{{locale}}.json`            |
| `react-intl`              | ICU           | il primo segmento dell'id                                                              | `/src/i18n/{{locale}}.json`            |
| `i18next` (react-, next-) | i18next       | un file (namespace)                                                                    | `/src/locales/{{locale}}/{{key}}.json` |
| `vue-i18n` (e Nuxt)       | vue-i18n      | un file con `{{key}}`, altrimenti una chiave di primo livello                          | `/locales/{{locale}}/{{key}}.json`     |
| `lingui`                  | ICU o gettext | l'intero catalogo                                                                      | `/src/locales/{{locale}}/{{key}}.po`   |
| `icu`, `po`               | ICU, gettext  | un file con `{{key}}`, altrimenti una chiave di primo livello (`icu`) o il file (`po`) | nessuno: imposta `content`             |

Un formato che porta il nome di una libreria è un contratto: la libreria legge senza Intlayer i file che Intlayer scrive, una traduzione mancante resta mancante così si applica il fallback della libreria, e non viene aggiunto alcun metadato Intlayer.

I file di messaggi possono essere scritti anche in TypeScript o JavaScript, con un export predefinito o un unico oggetto esportato:

```ts
content: {
  format: "next-intl",
  content: ({ locale }) => `/messages/${locale}.ts`,
},
```

Intlayer modifica i messaggi scritti nel file e conserva il resto del codice: import, tipi, `as const`, commenti. Il percorso deve contenere il locale, oppure la regola deve impostare `locale`. I messaggi che il file importa o calcola vengono letti, ma modificarli è un errore: punta la regola ai file che li contengono, come `/messages/${locale}/${key}.ts`, dove ogni `index.ts` viene ignorato.

Il contenuto che la libreria non può leggere è un errore, mai una scrittura approssimativa. Intlayer indica il dizionario, il campo e un'alternativa. Verificato con le librerie stesse:

| Contenuto                                | ICU (next-intl, react-intl) | Lingui                     | vue-i18n | i18next |
| ---------------------------------------- | --------------------------- | -------------------------- | -------- | ------- |
| testo, `insert()`, `md()`                | sì                          | sì                         | sì       | sì      |
| `html()` con tag                         | sì (rich text)              | sì (grezzo, per `<Trans>`) | sì       | sì      |
| `html()` con attributi                   | no                          | sì                         | sì       | sì      |
| `plural()` su `count`                    | sì                          | sì                         | sì       | sì      |
| `plural()` con un `#` letterale          | sì                          | no                         | sì       | sì      |
| `plural()` su un'altra variabile         | sì                          | sì                         | sì       | no      |
| `enu()` con numeri esatti                | sì                          | sì                         | sì       | no      |
| `enu()` con intervalli (`<=3`), `cond()` | no                          | no                         | no       | no      |
| `gender()`, `select()`                   | sì                          | sì                         | no       | sì      |
| `nest()` di un campo                     | no                          | no                         | no       | sì      |
| testo intorno a un `plural()` (array)    | sì                          | sì                         | no       | no      |
| numeri, booleani                         | no                          | no                         | no       | sì      |

Il testo estratto viene sottoposto a escape per la sintassi di destinazione (`{`, `}`, `'`, `<` in ICU, `{`, `}`, `@`, `|` in vue-i18n). i18next non ha un escape per `{{` e `$t(`: l'estrazione si ferma su di essi e suggerisce un commento `intlayer-ignore-next-line`.

## Ricette

<Tabs>
  <Tab label="Libreria esistente">

Mantieni i file di messaggi della tua libreria così come sono. Si applica il percorso predefinito del formato:

```ts
content: { format: "next-intl" },
```

  </Tab>
  <Tab label="Percorso personalizzato">

```ts
content: {
  format: "i18next",
  content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
},
```

Il `loadPath` di i18next è un URL: `/locales/…` corrisponde spesso al file `/public/locales/…`.

  </Tab>
  <Tab label="Migrazione progressiva">

I file esistenti restano, il nuovo codice passa ai file `.content`:

```ts
content: [
  { format: "i18next" },
  {
    code: "src/features/**/*.tsx",
    content: ({ fileName }) => `./${fileName}.content.ts`,
  },
],
```

  </Tab>
  <Tab label="Estrarre in next-intl">

Il compilatore scrive ogni componente come una chiave di `messages/{{locale}}.json`:

```ts
content: { code: "src/**/*.tsx", format: "next-intl" },
```

  </Tab>
</Tabs>

Altri casi:

```ts
// Un JSON per area, sempre un dizionario per componente nel bundle
content: [
  {
    code: "src/components/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/common.json`,
  },
  {
    code: "src/pages/home/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/home.json`,
  },
],

// Lingui con estrazione, diviso in base al primo segmento degli id
content: { code: "src/**/*.tsx", format: "lingui", splitKeys: "key-prefix" },

// Un JSON per locale accanto a ogni componente
content: {
  code: "src/**/*.tsx",
  content: ({ locale, componentName }) => `./${locale}/${componentName}.json`,
},

// Sorgente in sola lettura, traduzioni scritte altrove
content: {
  content: ({ key }) => `/vendor/en/${key}.json`,
  readOnly: true,
  fill: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},

// Limitare dove vengono cercati i file .content (`contentDir` nella v9)
content: [
  { content: "/src/**/*.content.*" },
  { content: "@my-company/design-system/**/*.content.*" },
],
```

## Dove viene scritto il contenuto

Tutto ciò che scrive (il compilatore, `intlayer extract`, `intlayer fill`, `intlayer pull`, l'editor visuale e l'estensione VS Code) segue le stesse regole:

- una chiave esistente viene riscritta nel file che la dichiara;
- una nuova chiave estratta da un componente va nel `content` della sua regola più precisa;
- le traduzioni vanno nel `fill` del file `.content`, poi nel `fill` della regola, poi in `content` quando dipende da `{{locale}}`, altrimenti nello stesso file.

I file mantengono l'ordine delle chiavi, la forma piatta o annidata, l'indentazione, `$schema` e i commenti. In un file condiviso vengono riscritte solo le chiavi modificate.

## Migrare dalla v9

Aggiorna i pacchetti e migra la configurazione, TypeScript, JavaScript o JSON, con un solo comando:

```bash
npx intlayer@latest upgrade
```

Se i tuoi pacchetti sono già alla v10, `npx intlayer config migrate` migra solo la configurazione. Una configurazione senza `content` non ha bisogno di regole: tutti i file `.content.*` vengono letti per impostazione predefinita.

| v9                               | v10                                                    |
| -------------------------------- | ------------------------------------------------------ |
| `content.contentDir`             | una regola senza `code`, con un glob                   |
| `content.fileExtensions`         | rimosso: viene letta ogni estensione                   |
| `content.codeDir`                | una regola con `code`, come `{ code: '../ui/src/**' }` |
| `content.excludedPath`           | `exclude` delle regole                                 |
| `content.watch`, `formatCommand` | `build.watch`, `build.formatCommand`                   |
| `compiler.output`                | `{ code: '**/*', content }`                            |
| `compiler.dictionaryKeyPrefix`   | `` key: ({ key }) => `prefix-${key}` ``                |
| `compiler.noMetadata`            | rimosso: i file di messaggi non contengono metadati    |
| `dictionary.fill`                | `fill` di una regola                                   |
| `syncJSON({ source, format })`   | `{ content, format }`                                  |
| `syncPO({ source })`             | `{ content }` con un percorso `.po`                    |
| `loadJSON`, `loadPO`             | `{ content, readOnly: true }`                          |
| `location` di un plugin          | `name`                                                 |

I plugin sync funzionano ancora nella v10, con un avviso, e saranno rimossi in una versione futura. Vedi le [note di rilascio della v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/releases/v10.md).

## Domande frequenti

<FAQ>

<Question title="Il compiler di Intlayer può scrivere le stringhe estratte nei file JSON di next-intl o i18next?">

Sì. Aggiungi una content rule con un glob `code` e il `format` della libreria, come `content: { code: "src/**/*.tsx", format: "next-intl" }`. Il compiler e `intlayer extract` scrivono allora le stringhe di quei componenti nei file di messaggi di quella libreria, che può ancora leggerli senza Intlayer. Senza un glob `code`, non vi viene estratto nulla.

</Question>

<Question title="Come impedisco a Intlayer di scansionare le stories o una cartella legacy?">

Elencale nel campo `exclude` di una regola. Impostare `exclude` sostituisce la lista predefinita, quindi ripeti i default che ti servono ancora, come `node_modules`, le cartelle di build e i file di test:

```ts
content: [
  { exclude: ["**/node_modules/**", "**/dist/**", "**/*.stories.*", "src/legacy/**"] },
],
```

</Question>

<Question title="Perché i miei file .content.ts vengono ignorati dopo aver aggiunto una content rule?">

Una regola che copre tutto il progetto e indica un'altra estensione, come `./${componentName}.i18n.ts` con `code: "**/*"`, sostituisce il comportamento predefinito, quindi i file `.content.*` non vengono più letti. Rinominali, oppure restringi il glob `code` a una sola cartella. Controlla anche l'`exclude` delle tue regole ed esegui `npx intlayer config explain <file>` per vedere quale regola si applica.

</Question>

</FAQ>

## Correlati

- [Configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md)
- [Compilatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md)
- [Auto fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/autoFill.md)
- [Adapter di compatibilità](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat)
