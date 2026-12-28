---
createdAt: 2025-02-07
updatedAt: 2026-12-27
priority: 8
title: "File di dichiarazione dei contenuti (.content.ts)"
description: "Dichiara i contenuti multilingue in file .content accanto ai componenti: formati supportati, estensioni e come Intlayer li individua."
keywords:
  - File di Contenuto
  - Documentazione
  - Intlayer
youtubeVideo: https://www.youtube.com/watch?v=21lyBmHzGnE
slugs:
  - doc
  - concept
  - content
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Documentare la sintassi `$` dei nodi di contenuto nei file JSON e YAML"
  - version: 9.9.0
    date: 2026-11-25
    changes: "Link alla guida sulla validazione tramite schema"
  - version: 9.1.0
    date: 2026-07-30
    changes: "Introdotto il contenuto basato su selezione"
  - version: 8.10.0
    date: 2026-05-19
    changes: "Aggiunto supporto per i formati di file YAML e Markdown"
  - version: 8.9.0
    date: 2026-05-12
    changes: "Aggiungi il tipo di nodo di contenuto `plural`"
  - version: 8.0.0
    date: 2026-01-28
    changes: "Aggiunto tipo di nodo contenuto `html`. Rename `live` import mode to `fetch` to better describe the underlying mechanism. Aggiunte opzioni dizionario `location` e `schema`"
  - version: 7.5.0
    date: 2025-12-13
    changes: "Aggiunto supporto per i formati ICU e i18next"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Aggiunta documentazione dei campi"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inizio cronologia"
author: aymericzip
---

# File di Contenuto

<iframe title="Plurali, genere, rich text: togli gli if dalla tua UI" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/21lyBmHzGnE?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Cos'è un File di Contenuto?

Un file di contenuto in Intlayer è un file che contiene definizioni di dizionari.
Questi file dichiarano il contenuto testuale, le traduzioni e le risorse della tua applicazione.
I file di contenuto vengono elaborati da Intlayer per generare dizionari.

I dizionari saranno il risultato finale che la tua applicazione importerà utilizzando l'hook `useIntlayer`.

![Una cartella Home con il componente Home.tsx e il suo file di contenuto home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

### Concetti Chiave

#### Dizionario

Un dizionario è una raccolta strutturata di contenuti organizzati per chiavi. Ogni dizionario contiene:

- Chiave: Un identificatore univoco per il dizionario
- Contenuto: I valori effettivi del contenuto (testo, numeri, oggetti, ecc.)
- Metadati: Informazioni aggiuntive come titolo, descrizione, tag, ecc.

#### File di Contenuto

Esempio di file di contenuto:

```tsx fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type ReactNode } from "react";
import {
  t,
  enu,
  plural,
  cond,
  select,
  gender,
  nest,
  md,
  insert,
  file,
  html,
  type Dictionary,
} from "intlayer";

interface Content {
  imbricatedContent: {
    imbricatedContent2: {
      stringContent: string;
      numberContent: number;
      booleanContent: boolean;
      javaScriptContent: string;
    };
  };
  multilingualContent: string;
  quantityContent: string;
  pluralContent: string;
  conditionalContent: string;
  selectContent: string;
  genderContent: string;
  markdownContent: string;
  htmlContent: string;
  externalContent: string;
  insertionContent: string;
  nestedContent: string;
  fileContent: string;
  jsxContent: ReactNode;
}

export default {
  key: "page",
  content: {
    imbricatedContent: {
      imbricatedContent2: {
        stringContent: "Ciao Mondo",
        numberContent: 123,
        booleanContent: true,
        javaScriptContent: `${process.env.NODE_ENV}`,
      },
    },
    multilingualContent: t({
      it: "Contenuto in inglese",
      en: "English content",
      "en-GB": "English content (UK)",
      fr: "French content",
      es: "Spanish content",
    }),
    quantityContent: enu({
      "<-1": "Meno di meno una macchina",
      "-1": "Meno una macchina",
      "0": "Nessuna macchina",
      "1": "Una macchina",
      ">19": "Molte macchine",
      ">5": "Alcune macchine",
    }),
    pluralContent: plural({
      one: "One car",
      other: "{{count}} cars",
    }),
    conditionalContent: cond({
      true: "La validazione è abilitata",
      false: "La validazione è disabilitata",
    }),
    selectContent: select({
      draft: "Questo post è una bozza",
      published: "Questo post è pubblicato",
      fallback: "Stato sconosciuto",
    }),
    genderContent: gender({
      male: "Lui è uno sviluppatore",
      female: "Lei è una sviluppatrice",
      fallback: "Loro sono sviluppatori",
    }),
    insertionContent: insert("Ciao {{name}}!"),
    nestedContent: nest(
      "navbar", // La chiave del dizionario da annidare
      "login.button" // [Opzionale] Il percorso del contenuto da annidare
    ),
    fileContent: file("./path/to/file.txt"),
    externalContent: () =>
      fetch("https://example.com").then((res) => res.json()),
    markdownContent: md("# Esempio di Markdown"),
    htmlContent: html("<p>Hello <strong>World</strong></p>"),

    /*
     * Disponibile solo usando `react-intlayer` o `next-intlayer`
     */
    jsxContent: <h1>Il mio titolo</h1>,
  },
} satisfies Dictionary<Content>; // [opzionale] Dictionary è generico e ti permette di rafforzare il formato del tuo dizionario
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "imbricatedContent": {
      "imbricatedContent2": {
        "stringContent": "Ciao Mondo", // Contenuto stringa
        "numberContent": 123, // Contenuto numero
        "booleanContent": true, // Contenuto booleano
      },
      "imbricatedArray": [1, 2, 3], // Array annidato
    },
    "multilingualContent": {
      "$t": {
        "en": "English content",
        "en-GB": "English content (UK)",
        "fr": "French content",
        "es": "Spanish content",
      },
    },
    "quantityContent": {
      "$enu": {
        "0": "Nessuna auto",
        "1": "Un'auto",
        "<-1": "Meno di meno una auto",
        "-1": "Meno una auto",
        ">19": "Molte auto",
        ">5": "Alcune auto",
      },
    },
    "pluralContent": {
      "$plural": {
        "one": "One car",
        "other": "{{count}} cars",
      },
    },
    "conditionalContent": {
      "$cond": {
        "true": "La validazione è abilitata",
        "false": "La validazione è disabilitata",
      },
    },
    "selectContent": {
      "$select": {
        "draft": "Questo post è una bozza",
        "published": "Questo post è pubblicato",
        "fallback": "Stato sconosciuto",
      },
    },
    "genderContent": {
      "$gender": {
        "male": "Lui è uno sviluppatore",
        "female": "Lei è una sviluppatrice",
        "fallback": "Loro sono sviluppatori",
      },
    },
    "insertionContent": { "$insert": "Ciao {{name}}!" },
    "nestedContent": { "$nest": "app" },
    "markdownContent": { "$md": "# Esempio Markdown" },
    "htmlContent": { "$html": "<p>Hello <strong>World</strong></p>" },
    "fileContent": { "$file": "./path/to/file.txt" },
    "jsxContent": {
      "type": "h1",
      "key": null,
      "ref": null,
      "props": {
        "children": ["Il mio titolo"],
      },
    },
  },
}
```

#### Nodi di Contenuto

I nodi di contenuto sono i mattoni fondamentali del contenuto del dizionario. Possono essere:

- Valori primitivi: stringhe, numeri, booleani, null, undefined
- Nodi tipizzati: Tipi di contenuto speciali come traduzioni, condizioni, markdown, ecc.
- Funzioni: Contenuto dinamico, eseguito in fase di build [vedi Recupero Funzioni](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/function_fetching.md)
- Contenuto annidato: Riferimenti ad altri dizionari

#### Tipi di Contenuto

Intlayer supporta vari tipi di contenuto tramite nodi tipizzati:

- Contenuto di Traduzione: Testo multilingue con valori specifici per locale [vedi Contenuto di Traduzione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/translation.md)
- Contenuto Condizionale: Contenuto condizionale basato su espressioni booleane [vedi Contenuto Condizionale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/condition.md)
- Contenuto di Enumerazione: Contenuto che varia in base a un numero [vedi Contenuto di Enumerazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/enumeration.md)
- Contenuto Plurale: Contenuto che varia in base alle regole del plurale [Vedere Contenuto Plurale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/plurial.md)
- Contenuto di Inserimento: Stringhe con `{{placeholders}}` compilati a runtime [vedi Contenuto di Inserimento](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/insertion.md)
- Contenuto Markdown: Contenuto di testo arricchito in formato Markdown [vedi Contenuto Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/markdown.md)
- Contenuto HTML: Contenuto HTML ricco con componenti personalizzati opzionali [vedi Contenuto HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/html.md)
- Contenuto Annidato: Riferimenti ad altri dizionari [vedi Contenuto Annidato](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/nesting.md)
- Contenuto di Genere: Contenuto che varia in base al genere [vedi Contenuto di Genere](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/gender.md)
- Contenuto Basato su Selezione: Contenuto che varia in base a un valore stringa arbitrario [vedi Contenuto Basato su Selezione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/select.md)
- Contenuto File: Riferimenti a file esterni [vedi Contenuto File](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/file.md)

## Struttura del Dizionario

Un dizionario in Intlayer è definito dal tipo `Dictionary` e contiene diverse proprietà che ne controllano il comportamento:

### Proprietà Obbligatorie

#### `key` (stringa)

L'identificatore per il dizionario. Se più dizionari hanno la stessa chiave, Intlayer li unirà automaticamente.

> Usa la convenzione di denominazione kebab-case (ad esempio, `"about-page-meta"`).

#### Content (stringa | numero | booleano | oggetto | array | funzione)

La proprietà `content` contiene i dati effettivi del dizionario e supporta:

- Valori primitivi: stringhe, numeri, booleani, null, undefined
- Nodi tipizzati: Tipi di contenuto speciali usando le funzioni helper di Intlayer
- Oggetti annidati: Strutture dati complesse
- Array: Collezioni di contenuti
- Funzioni: Contenuto dinamico, eseguito in fase di build

### Proprietà Opzionali

#### `title` (stringa)

Nome leggibile che identifica il dizionario negli editor e nei sistemi CMS, utile quando ne gestisci molti.

**Esempio:**

```typescript
{
  key: "about-page-meta",
  title: "Metadati della pagina About",
  content: { /* ... */ }
}
```

#### `description` (stringa)

Spiega lo scopo del dizionario, le linee guida d'uso e i casi particolari. La traduzione con IA la usa come contesto, mantenendo coerenti le traduzioni.

**Esempio:**

```typescript
{
  key: "about-page-meta",
  description: [
    "Questo dizionario gestisce i metadati della pagina About",
    "Considera le buone pratiche per la SEO:",
    "- Il titolo dovrebbe essere tra 50 e 60 caratteri",
    "- La descrizione dovrebbe essere tra 150 e 160 caratteri",
  ].join('\n'),
  content: { /* ... */ }
}
```

#### `tags` (string[])

Stringhe per categorizzare i dizionari. Aggiungono contesto e permettono di filtrare, cercare e organizzare i dizionari negli editor e nei CMS.

**Esempio:**

```typescript
{
  key: "about-page-meta",
  tags: ["metadata", "about-page", "seo"],
  content: { /* ... */ }
}
```

#### `format` ('intlayer' | 'icu' | 'i18next')

Specifica il formattatore da utilizzare per il contenuto del dizionario. Ciò consente di utilizzare diverse sintassi di formattazione dei messaggi.

- `'intlayer'`: Il formattatore Intlayer predefinito.
- `'icu'`: Utilizza la formattazione dei messaggi ICU.
- `'i18next'`: Utilizza la formattazione dei messaggi i18next.
- `'vue-i18n'`: Usa la formattazione dei messaggi di vue-i18n.
- `'po'`: Usa la formattazione PO di GNU gettext.

**Esempio:**

```typescript
{
  key: "my-dictionary",
  format: "icu",
  content: {
    message: "Hello {name}, you have {count, plural, one {# message} other {# messages}}"
  }
}
```

#### `locale` (LocalesValues)

Trasforma il dizionario in un dizionario per locale in cui ogni campo dichiarato nel contenuto sarà automaticamente trasformato in un nodo di traduzione. Quando questa proprietà è impostata:

- Il dizionario è trattato come un dizionario a singola lingua
- Ogni campo diventa un nodo di traduzione per quella specifica lingua
- NON dovresti usare nodi di traduzione (`t()`) nel contenuto quando usi questa proprietà
- Se mancante, il dizionario sarà trattato come un dizionario multilingue

- [Dichiarazione di contenuti per lingua in Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/per_locale_file.md)

**Esempio:**

```jsonc
// Dizionario per lingua
{
  "key": "about-page",
  "locale": "en",
  "content": {
    "title": "About Us", // Questo diventa un nodo di traduzione per 'en'
    "description": "Learn more about our company",
  },
}
```

#### `schema` (SchemaKeys)

Il nome di uno schema dichiarato nel campo `schemas` della tua configurazione Intlayer. Se impostato, il contenuto viene validato con questo schema per ogni locale al build, e tipizzato a partire da esso nel tuo editor. Vedi [Validare i dizionari con gli schemi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/schema.md).

**Esempio:**

```typescript fileName="intlayer.config.ts"
import { z } from "zod";

export default {
  schemas: {
    "seo-metadata": z.object({
      title: z.string().min(50).max(60),
      description: z.string().min(150).max(160),
    }),
  },
};
```

```typescript fileName="src/example.content.ts"
import { type Dictionary } from "intlayer";

const aboutPageMetaContent = {
  key: "about-page-meta",
  schema: "seo-metadata",
  content: {
    title: "About Our Company - Learn More About Us",
    description: "Discover our company's mission, values, and team.",
  },
} satisfies Dictionary;

export default aboutPageMetaContent;
```

#### `location` ('remote' | 'local' | 'hybrid' | 'plugin')

Indica la posizione del dizionario e controlla come si sincronizza con il CMS:

- `'local'`: Il dizionario è gestito solo localmente. Non verrà inviato al CMS remoto. Usa questo per contenuti che devono rimanere nella tua codebase.
- `'remote'`: Il dizionario è gestito solo remotamente. Una volta inviato al CMS, verrà scollegato dal file locale. Al momento del caricamento del contenuto, il dizionario remoto verrà recuperato dal CMS. Un file `.content` con posizione `remote` verrà ignorato dopo l'invio iniziale.
- `'hybrid'`: Il dizionario è gestito sia localmente che remotamente. Una volta inviato al CMS, rimarrà sincronizzato, le modifiche dal file locale vengono inviate al CMS, e le modifiche remote possono essere recuperate nel file locale.
- `string` (es. `'plugin'`): Il dizionario è gestito da un plugin o da una fonte personalizzata. Quando provi a inviarlo, il sistema ti chiederà cosa fare.

**Esempio:**

```typescript
{
  key: "about-page",
  location: "local", // Il contenuto rimane solo nella tua codebase
  content: {
    title: "About Us"
  }
}
```

#### `fill` (Fill)

Compila automaticamente il contenuto del dizionario. Si imposta per dizionario, o globalmente con il `fill` di una regola di contenuto in `intlayer.config.ts`. Valori supportati:

- `true`: Compila tutte le lingue
- `false`: Disabilita la compilazione per tutte le lingue
- `string`: Percorso di un singolo file, o template con variabili
- `object`: Percorsi dei file per lingua

**Esempi:**

```jsonc
// Disabilita la compilazione
{
  "fill": false
}
// File singolo
{
  "fill": "./translations/aboutPage.content.json"
}
// Template con variabili
{
  "fill": "/messages/{{locale}}/{{key}}/{{fileName}}.content.json"
}
// Configurazione per lingua
{
  "fill": {
    "en": "./translations/en/aboutPage.content.json",
    "fr": "./translations/fr/aboutPage.content.json",
    "es": "./translations/es/aboutPage.content.json"
  }
}
```

**Variabili disponibili:**

- `{{locale}}` – Codice della localizzazione (es. `fr`, `es`)
- `{{fileName}}` – Nome del file (es. `example`)
- `{{key}}` – Chiave del dizionario (es. `example`)

- [Configurazione Auto-Fill in Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/autoFill.md)

##### `priority` (numero)

Quando più dizionari condividono una chiave, vince quello con il numero di `priority` più alto. Usalo per gerarchie di contenuti e sovrascritture.

**Esempio:**

```typescript
// Dizionario base
{
  key: "welcome-message",
  priority: 1,
  content: { message: "Benvenuto!" }
}

// Dizionario di override
{
  key: "welcome-message",
  priority: 10,
  content: { message: "Benvenuto nel nostro servizio premium!" }
}
// Questo sovrascriverà il dizionario base
```

#### `item` (numero)

Utilizzato in combinazione con le [Collezioni](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/collections.md), questo campo definisce la posizione dell'elemento in una collezione. Consente di creare collezioni ordinate di elementi localizzati selezionabili tramite indice a runtime. Il valore è una posizione (a partire da 1) o un id stringa.

- [Collezioni](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/collections.md)

**Esempio:**

```typescript
{
  key: "faq",
  item: 1,
  content: {
    question: "What is Intlayer?",
    answer: "An i18n toolkit."
  }
}
```

- [Collezioni](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/collections.md)

#### `variant` (stringa)

Utilizzato in combinazione con le [Varianti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/variants.md), questo campo definisce alternative di contenuto con nome. Consente di passare da una variazione all'altra della stessa chiave di dizionario a runtime senza modifiche al codice (ad es. per test A/B, banner stagionali). Se non fornito, viene considerato come la variante predefinita. Il valore è una stringa, un oggetto o un array di questi.

- [Varianti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/variants.md)

**Esempio:**

```typescript
{
  key: "hero-banner",
  variant: "black_friday",
  content: {
    headline: "50 % off, today only",
    cta: "Shop now"
  }
}
```

- [Varianti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/variants.md)

### Proprietà CMS

#### `version` (stringa)

Versione del dizionario remoto attualmente in uso. Utile per tracciarla con un sistema remoto di gestione dei contenuti.

#### `importMode` ('static' | 'dynamic' | 'fetch')

La modalità di importazione determina come il tuo dizionario viene importato nella tua applicazione.

- `'static'`: Il dizionario viene importato staticamente in fase di build. Questa è la modalità predefinita.
- `'dynamic'`: Il dizionario viene importato dinamicamente a runtime utilizzando l'API di suspense.
- `'fetch'`: Il dizionario viene importato dinamicamente utilizzando l'API Live Content.

Se impostato, questa proprietà sovrascrive il `importMode` globale definito in `dictionary.importMode` (`intlayer.config.ts`).

### Proprietà di Sistema (Generato automaticamente)

Queste proprietà sono generate automaticamente da Intlayer e non devono essere modificate manualmente:

#### `$schema` (stringa)

Schema JSON utilizzato per la validazione della struttura del dizionario. Aggiunto automaticamente da Intlayer per garantire l'integrità del dizionario.

#### `id` (stringa)

Per i dizionari remoti, questo è l'identificatore univoco del dizionario nel server remoto. Utilizzato per il recupero e la gestione dei contenuti remoti.

#### `projectIds` (string[])

Per i dizionari remoti, questo array contiene gli ID dei progetti che possono utilizzare questo dizionario. Un dizionario remoto può essere condiviso tra più progetti.

#### `localId` (LocalDictionaryId)

Identificatore univoco per i dizionari locali. Generato automaticamente da Intlayer per aiutare a identificare il dizionario e determinare se è locale o remoto, insieme alla sua posizione.

#### `localIds` (LocalDictionaryId[])

Per i dizionari uniti, questo array contiene gli ID di tutti i dizionari che sono stati uniti insieme. Utile per tracciare la fonte del contenuto unito.

#### `filePath` (string)

Il percorso del file del dizionario locale, che indica da quale file `.content` è stato generato il dizionario. Aiuta nel debug e nel tracciamento della fonte.

#### `versions` (string[])

Per i dizionari remoti, questo array contiene tutte le versioni disponibili del dizionario. Aiuta a tracciare quali versioni sono disponibili per l'uso.

#### `filled` (true)

Indica se il dizionario è stato compilato automaticamente da fonti esterne. In caso di conflitti, i dizionari base sovrascriveranno quelli compilati automaticamente.

## Tipi di Nodi di Contenuto

Intlayer fornisce diversi tipi specializzati di nodi di contenuto che estendono i valori primitivi di base:

### Contenuto di Traduzione (`t`)

Contenuto multilingue che varia in base alla localizzazione:

```typescript
import { t } from "intlayer";

// TypeScript/JavaScript
multilingualContent: t({
  en: "Welcome to our website",
  fr: "Bienvenue sur notre site web",
  es: "Bienvenido a nuestro sitio web",
});
```

- [Contenuto di Traduzione (`t`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/translation.md)

### Contenuto Condizionale (`cond`)

Contenuto che cambia in base a condizioni booleane:

```typescript
import { cond } from "intlayer";

conditionalContent: cond({
  true: "User is logged in",
  false: "Please log in to continue",
});
```

- [Contenuto Condizionale (`cond`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/condition.md)

### Contenuto Plurale (`plural`)

Contenuto che varia in base alle regole del plurale:

```typescript
import { plural } from "intlayer";

pluralContent: plural({
  one: "One car",
  other: "{{count}} cars",
});
```

- [Contenuto Plurale Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/plurial.md)

### Contenuto Enumerato (`enu`)

Contenuto che varia in base a un numero:

```typescript
import { enu } from "intlayer";

itemCountContent: enu({
  "0": "Nessun articolo",
  "1": "Un articolo",
  ">1": "Diversi articoli",
});
```

- [Contenuto Enumerato (`enu`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/enumeration.md)

### Contenuto di Inserimento (`insert`)

Stringhe con `{{placeholders}}` compilati a runtime:

```typescript
import { insert } from "intlayer";

insertionContent: insert("Ciao {{name}}!");
```

- [Contenuto di Inserimento (`insert`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/insertion.md)

### Contenuto Nidificato (`nest`)

Riferimenti ad altri dizionari:

```typescript
import { nest } from "intlayer";

nestedContent: nest("about-page");
```

- [Contenuto Nidificato (`nest`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/nesting.md)

### Contenuto Markdown (`md`)

Contenuto di testo ricco in formato Markdown:

```typescript
import { md, file, t } from "intlayer";

markdownContent: md(
  "# Benvenuto\n\nQuesto è un testo in **grassetto** con [link](https://example.com)"
);

localizedMarkdownContent: t({
  en: md(file("./content.en.md")),
  it: md(file("./content.it.md")),
});
```

- [Contenuto Markdown (`md`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/markdown.md)

### Contenuto HTML (`html`)

Contenuto HTML ricco che può usare tag standard o componenti personalizzati:

```typescript
import { html, file, t } from "intlayer";

// HTML inline
htmlContent: html("<p>Hello <strong>World</strong></p>");

// HTML per locale da file esterni
localizedHtmlContent: t({
  en: html(file("./content.en.html")),
  it: html(file("./content.it.html")),
});
```

- [Contenuto HTML (`html`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/html.md)

### Contenuto per Genere (`gender`)

Contenuto che varia in base al genere:

```typescript
import { gender } from "intlayer";

genderContent: gender({
  male: "Lui è uno sviluppatore",
  female: "Lei è una sviluppatrice",
  fallback: "Loro sono sviluppatori",
});
```

- [Contenuto per Genere (`gender`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/gender.md)

### Contenuto Basato su Selezione (`select`)

Contenuto che varia in base a un valore stringa arbitrario, l'equivalente del `select` di ICU:

```typescript
import { select } from "intlayer";

selectContent: select({
  draft: "This post is a draft",
  published: "This post is live",
  scheduled: "This post is scheduled",
  fallback: "Unknown status",
});
```

Usa `select` quando il discriminante non è una quantità (`enu`), non è un booleano (`cond`), né un genere (`gender`). Preferiscilo all'indicizzazione di un semplice oggetto con un valore a runtime: il compilatore di Intlayer non può risolvere staticamente un accesso computato dinamico.

- [Contenuto Basato su Selezione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/select.md)

### Contenuto da File (`file`)

Riferimenti a file esterni:

```typescript
import { file } from "intlayer";

fileContent: file("./path/to/content.txt");
```

- [Contenuto da File (`file`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/file.md)

## Creazione di File di Contenuto

### Struttura Base di un File di Contenuto

Un file di contenuto esporta un oggetto di default che soddisfa il tipo `Dictionary`:

```typescript fileName="example.content.ts"
import { t, cond, nest, md, insert, file } from "intlayer";

export default {
  key: "welcome-page",
  title: "Contenuto della Pagina di Benvenuto",
  description:
    "Contenuto per la pagina principale di benvenuto, inclusa la sezione hero e le funzionalità",
  tags: ["pagina", "benvenuto", "homepage"],
  content: {
    hero: {
      title: t({
        en: "Welcome to Our Platform",
        fr: "Bienvenue sur Notre Plateforme",
        es: "Bienvenido a Nuestra Plataforma",
      }),
      subtitle: t({
        en: "Build amazing applications with ease",
        fr: "Construisez des applications incroyables avec facilité",
        es: "Construye aplicaciones increíbles con facilidad",
      }),
      cta: cond({
        true: t({
          en: "Get Started",
          fr: "Commencer",
          es: "Comenzar",
        }),
        false: t({
          en: "Sign Up",
          fr: "S'inscrire",
          es: "Registrarse",
        }),
      }),
    },
    features: [
      {
        title: t({
          it: "Facile da Usare",
          en: "Easy to Use",
          fr: "Facile à Utiliser",
          es: "Fácil de Usar",
        }),
        description: t({
          it: "Interfaccia intuitiva per tutti i livelli di abilità",
          en: "Intuitive interface for all skill levels",
          fr: "Interface intuitive pour tous les niveaux",
          es: "Interfaz intuitiva para todos los niveles",
        }),
      },
    ],
    documentation: nest("documentation"),
    readme: file("./README.md"),
  },
} satisfies Dictionary;
```

### File di Contenuto JSON

Puoi anche creare file di contenuto in formato JSON:

```json
{
  "key": "welcome-page",
  "title": "Contenuto della Pagina di Benvenuto",
  "description": "Contenuto per la pagina principale di benvenuto",
  "tags": ["pagina", "benvenuto"],
  "content": {
    "hero": {
      "title": {
        "$t": {
          "en": "Benvenuto sulla nostra piattaforma",
          "fr": "Bienvenue sur Notre Plateforme"
        }
      },
      "subtitle": {
        "$t": {
          "en": "Crea applicazioni straordinarie con facilità",
          "fr": "Construisez des applications incroyables avec facilité"
        }
      }
    }
  }
}
```

### Nodi di contenuto in JSON e YAML

Nei file `.content.json` e `.content.yaml`, un nodo di contenuto è un oggetto che contiene una sola chiave `$`, che prende il nome dalla funzione che chiami in TypeScript:

| TypeScript             | JSON / YAML                            |
| ---------------------- | -------------------------------------- |
| `t({ en, fr })`        | `{ "$t": { "en": "…", "fr": "…" } }`   |
| `enu({ … })`           | `{ "$enu": { … } }`                    |
| `cond({ … })`          | `{ "$cond": { … } }`                   |
| `plural({ … })`        | `{ "$plural": { … } }`                 |
| `select({ … })`        | `{ "$select": { … } }`                 |
| `gender({ … })`        | `{ "$gender": { … } }`                 |
| `insert("…")`          | `{ "$insert": "…" }`                   |
| `md("…")`              | `{ "$md": "…" }`                       |
| `html("…")`            | `{ "$html": "…" }`                     |
| `file("./file.txt")`   | `{ "$file": "./file.txt" }`            |
| `nest("app", "title")` | `{ "$nest": "app", "$path": "title" }` |

```yaml fileName="src/welcome.content.yaml"
key: welcome-page
content:
  title:
    $t:
      en: Welcome to our platform
      fr: Bienvenue sur notre plateforme
  items:
    $plural:
      one: "{{count}} item"
      other: "{{count}} items"
    $variable: count
```

- **Una sola chiave di nodo per oggetto.** Le opzioni di un nodo sono attributi `$` accanto ad esso: `$variable` su `$plural` e `$select`, `$path` su `$nest`.
- **I nodi si annidano.** `{ "$t": { "en": { "$insert": "Hi {{name}}" } } }` è un inserimento tradotto.
- **Ogni chiave `$` dentro `content` è sintassi.** Una chiave `$` sconosciuta, una chiave di nodo accanto a un campo semplice, due chiavi di nodo nello stesso oggetto o un attributo sul nodo sbagliato è un errore che indica il file e il percorso del contenuto (`content.title.$t.en`).
- **Fai l'escape dei campi che iniziano con `$`.** Scrivi `"$$price"` per dichiarare il campo `$price`. `$schema` alla radice del file non è interessato.
- **L'inserimento resta esplicito.** Una stringa che contiene `{{name}}` resta una stringa, a meno che tu non la racchiuda in `$insert` o attivi `contentAutoTransformation`.

> I file scritti nella forma della v9, `{ "nodeType": "translation", "translation": { … } }`, vengono convertiti da `npx intlayer upgrade`. Vedi le [note di migrazione v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/releases/v10.md#i-nodi-di-contenuto-usano-la-sintassi-dollaro).

### File di Contenuto Markdown

```markdown
---
key: welcome-page
locale: en
title: Welcome Page Content
description: Content for the main welcome page
tags:
  - page
  - welcome
---

# Welcome to Our Platform

## Build amazing applications with ease
```

### File di Contenuto YAML

```yaml
key: welcome-page
title: Welcome Page Content
description: Content for the main welcome page
locale: "en"
tags:
  - page
  - welcome
content:
  hero:
    title: Welcome to Our Platform
    subtitle: Build amazing applications with ease
```

### File di Contenuto per Locale

Per dizionari per locale, specifica la proprietà `locale`:

```typescript fileName="welcome-page.en.content.ts"
export default {
  key: "welcome-page",
  locale: "en",
  content: {
    hero: {
      title: "Benvenuto sulla nostra piattaforma",
      subtitle: "Crea applicazioni straordinarie con facilità",
    },
  },
} satisfies Dictionary;
```

```typescript fileName="welcome-page.fr.content.ts"
export default {
  key: "welcome-page",
  locale: "fr",
  content: {
    hero: {
      title: "Bienvenue sur Notre Plateforme",
      subtitle: "Construisez des applications incroyables avec facilité",
    },
  },
} satisfies Dictionary;
```

## Estensioni dei File di Contenuto

Puoi cambiare l'estensione dei tuoi file di contenuto, per esempio per evitare conflitti con altri moduli.

### Estensioni Predefinite

Per impostazione predefinita, Intlayer monitora tutti i file con le seguenti estensioni per le dichiarazioni di contenuto:

- `.content.json`
- `.content.json5`
- `.content.jsonc`
- `.content.ts`
- `.content.tsx`
- `.content.js`
- `.content.jsx`
- `.content.mjs`
- `.content.cjs`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`

Le estensioni predefinite vanno bene per la maggior parte dei progetti. Per usarne un'altra, come `.i18n.ts`, dichiara una [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) nel campo `content` della configurazione di Intlayer.

> Nei progetti grandi, limita ciò che Intlayer legge con l'`exclude` di una regola per migliorare le prestazioni di build.

## Concetti Avanzati

### Fusione dei Dizionari

I dizionari con la stessa chiave vengono uniti automaticamente. I conflitti si risolvono in quest'ordine:

- Auto-fill vs Base: I dizionari base sovrascrivono i dizionari auto-compilati
- Priorità: I dizionari con valori di `priority` più alti sovrascrivono quelli con valori più bassi
- Posizione: per impostazione predefinita i dizionari locali sovrascrivono quelli remoti (vedi `studio.dictionaryPriorityStrategy`)

### Sicurezza dei Tipi

Intlayer fornisce pieno supporto TypeScript per i file di contenuto:

```typescript
import { type Dictionary } from "intlayer";

// Definisci il tipo del tuo contenuto
interface WelcomePageContent {
  hero: {
    title: string;
    subtitle: string;
    cta: string;
  };
  features: Array<{
    title: string;
    description: string;
  }>;
}

// Usalo nel tuo dizionario
export default {
  key: "welcome-page",
  content: {
    // TypeScript fornirà completamento automatico e controllo dei tipi
    hero: {
      title: "Benvenuto",
      subtitle: "Crea app straordinarie",
      cta: "Inizia ora",
    },
    features: [],
  },
} satisfies Dictionary<WelcomePageContent>;
```

### Imbricazione di Nodi

Puoi senza problemi imbricare funzioni dentro altre funzioni.

```tsx fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, enu, cond, nest, md, type Dictionary } from "intlayer";

const getName = async () => "John Doe";

export default {
  key: "page",
  content: {
    // `getIntlayer('page','en').hiMessage` restituisce `['Hi', ' ', 'John Doe']`
    hiMessage: [
      t({
        en: "Hi",
        fr: "Salut",
        es: "Hola",
      }),
      " ",
      getName(),
    ],
    // Contenuto composito che imbrica condizione, enumerazione e contenuto multilingue
    // `getIntlayer('page','en').advancedContent(true)(10)` restituisce 'Multiple items found'
    advancedContent: cond({
      true: enu({
        "0": t({
          en: "No items found",
          fr: "Aucun article trouvé",
          es: "No se encontraron artículos",
        }),
        "1": t({
          en: "One item found",
          fr: "Un article trouvé",
          es: "Se encontró un artículo",
        }),
        ">1": t({
          en: "Multiple items found",
          fr: "Plusieurs articles trouvés",
          es: "Se encontraron múltiples artículos",
        }),
      }),
      false: t({
        en: "No valid data available",
        fr: "Aucune donnée valide disponible",
        es: "No hay datos válidos disponibles",
      }),
    }),
  },
} satisfies Dictionary;
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "hiMessage": [
      {
        "$t": {
          "en": "Hi",
          "fr": "Salut",
          "es": "Hola",
          "it": "Ciao",
        },
      },
      " ",
      "John Doe",
    ],
    "advancedContent": {
      "$cond": {
        "true": {
          "$enu": {
            "0": {
              "$t": {
                "en": "No items found",
                "fr": "Aucun article trouvé",
                "es": "No se encontraron artículos",
                "it": "Nessun elemento trovato",
              },
            },
            "1": {
              "$t": {
                "en": "One item found",
                "fr": "Un article trouvé",
                "es": "Se encontró un artículo",
                "it": "Un elemento trovato",
              },
            },
            ">1": {
              "$t": {
                "en": "Multiple items found",
                "fr": "Plusieurs articles trouvés",
                "es": "Se encontraron múltiples artículos",
                "it": "Più elementi trovati",
              },
            },
          },
        },
        "false": {
          "$t": {
            "en": "No valid data available",
            "fr": "Aucune donnée valide disponible",
            "es": "No hay datos válidos disponibles",
            "it": "Nessun dato valido disponibile",
          },
        },
      },
    },
  },
}
```

### Best Practices

1. Convenzioni di denominazione:
   - Usa il kebab-case per le chiavi del dizionario (`"about-page-meta"`)
   - Raggruppa i contenuti correlati sotto lo stesso prefisso di chiave

2. Organizzazione dei contenuti:
   - Mantieni insieme i contenuti correlati nello stesso dizionario
   - Usa oggetti annidati per organizzare strutture di contenuto complesse
   - Sfrutta i tag per la categorizzazione
   - Usa `fill` per compilare automaticamente le traduzioni mancanti

3. Prestazioni:
   - Regola la configurazione dei contenuti per limitare l'ambito dei file monitorati
   - Usa dizionari live solo quando sono necessari aggiornamenti in tempo reale (ad esempio A/B testing, ecc.)
   - Assicurati che il plugin di trasformazione alla build (`@intlayer/swc` o `@intlayer/babel`) sia abilitato per ottimizzare il dizionario durante la build

## Domande frequenti

<FAQ>

<Question title="Dove devo mettere i file `.content` nel mio progetto?">

Ovunque nei tuoi sorgenti. Di default Intlayer scansiona il progetto cercando le estensioni elencate sopra e salta cartelle come `node_modules`, `dist` e `.next`, quindi la maggior parte dei team mette `home.content.ts` accanto a `Home.tsx`. Per leggere un'altra cartella o estensione, dichiara una [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) nella configurazione.

</Question>

<Question title="Meglio usare `.content.ts` o `.content.json` per le traduzioni?">

Usa TypeScript quando vuoi import, funzioni, type checking rispetto a un'interfaccia `Dictionary<Content>` o JSX. Usa JSON o YAML quando i file sono scritti da un tool di traduzione o da un processo non gestito da sviluppatori, poiché sono dati semplici. Entrambi producono gli stessi dizionari, con `$t`, `$plural` e le altre chiavi `$` che corrispondono alle funzioni TypeScript, e puoi combinarli nello stesso progetto.

</Question>

<Question title="Posso avere un file di traduzione per lingua invece di tutte le lingue in un unico file?">

Sì. Imposta la proprietà `locale` sul dizionario e scrivi valori semplici senza `t()`. Poi dichiara un file per lingua con la stessa `key`, come `welcome-page.en.content.ts` e `welcome-page.fr.content.ts`, e Intlayer li unisce in un unico dizionario multilingue. Vedi [dichiarazione del contenuto per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/per_locale_file.md) per confrontare i due layout.

</Question>

</FAQ>
