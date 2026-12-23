---
createdAt: 2025-02-07
updatedAt: 2026-12-22
priority: 8
title: "File di dichiarazione dei contenuti (.content.ts)"
description: "Dichiara i contenuti multilingue in file .content accanto ai componenti: formati supportati, estensioni e come Intlayer li individua."
keywords:
  - File di Contenuto
  - Documentazione
  - Intlayer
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

<iframe title="i18n, Markdown, JSON… una soluzione unica per gestire tutto | Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/1VHgSY_j9_I?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Cos'è un File di Contenuto?

Un file di contenuto in Intlayer è un file che contiene definizioni di dizionari.
Questi file dichiarano il contenuto testuale, le traduzioni e le risorse della tua applicazione.
I file di contenuto vengono elaborati da Intlayer per generare dizionari.

I dizionari saranno il risultato finale che la tua applicazione importerà utilizzando l'hook `useIntlayer`.

### Concetti Chiave

#### Dizionario

Un dizionario è una raccolta strutturata di contenuti organizzati per chiavi. Ogni dizionario contiene:

- **Chiave**: Un identificatore univoco per il dizionario
- **Contenuto**: I valori effettivi del contenuto (testo, numeri, oggetti, ecc.)
- **Metadati**: Informazioni aggiuntive come titolo, descrizione, tag, ecc.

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
  markdownContent: never;
  htmlContent: never;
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
      ">5": "Alcune macchine",
      ">19": "Molte macchine",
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
    externalContent: fetch("https://example.com").then((res) => res.json()),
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
        ">5": "Alcune auto",
        ">19": "Molte auto",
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

- **Valori primitivi**: stringhe, numeri, booleani, null, undefined
- **Nodi tipizzati**: Tipi di contenuto speciali come traduzioni, condizioni, markdown, ecc.
- **Funzioni**: Contenuto dinamico che può essere valutato a runtime [vedi Recupero Funzioni](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/function_fetching.md)
- **Contenuto Plurale**: Vedere Contenuto Plurale [Vedere Contenuto Plurale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/plurial.md)
- **Contenuto annidato**: Riferimenti ad altri dizionari

#### Tipi di Contenuto

Intlayer supporta vari tipi di contenuto tramite nodi tipizzati:

- **Contenuto di Traduzione**: Testo multilingue con valori specifici per locale [vedi Contenuto di Traduzione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/translation.md)
- **Contenuto Condizionale**: Contenuto condizionale basato su espressioni booleane [vedi Contenuto Condizionale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/condition.md)
- **Contenuto di Enumerazione**: Contenuto che varia in base a valori enumerati [vedi Contenuto di Enumerazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/enumeration.md)
- **Contenuto di Inserimento**: Contenuto che può essere inserito in altri contenuti [vedi Contenuto di Inserimento](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/insertion.md)
- **Contenuto Markdown**: Contenuto di testo arricchito in formato Markdown [vedi Contenuto Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/markdown.md)
- **Contenuto HTML**: Contenuto HTML ricco con componenti personalizzati opzionali [vedi Contenuto HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/html.md)
- **Contenuto Annidato**: Riferimenti ad altri dizionari [vedi Contenuto Annidato](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/nesting.md)
- **Contenuto di Genere**: Contenuto che varia in base al genere [vedi Contenuto di Genere](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/gender.md)
- **Contenuto Basato su Selezione**: Contenuto che varia in base a un valore stringa arbitrario [vedi Contenuto Basato su Selezione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/select.md)
- **Contenuto File**: Riferimenti a file esterni [vedi Contenuto File](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/file.md)

## Struttura del Dizionario

Un dizionario in Intlayer è definito dal tipo `Dictionary` e contiene diverse proprietà che ne controllano il comportamento:

### Proprietà Obbligatorie

#### `key` (stringa)

L'identificatore per il dizionario. Se più dizionari hanno la stessa chiave, Intlayer li unirà automaticamente.

> Usa la convenzione di denominazione kebab-case (ad esempio, `"about-page-meta"`).

#### Content (stringa | numero | booleano | oggetto | array | funzione)

La proprietà `content` contiene i dati effettivi del dizionario e supporta:

- **Valori primitivi**: stringhe, numeri, booleani, null, undefined
- **Nodi tipizzati**: Tipi di contenuto speciali usando le funzioni helper di Intlayer
- **Oggetti annidati**: Strutture dati complesse
- **Array**: Collezioni di contenuti
- **Funzioni**: Valutazione dinamica del contenuto

### Proprietà Opzionali

#### `title` (stringa)

Titolo leggibile dall'utente per il dizionario che aiuta a identificarlo negli editor e nei sistemi CMS. Questo è particolarmente utile quando si gestiscono grandi quantità di dizionari o quando si lavora con interfacce di gestione dei contenuti.

**Esempio:**

```typescript
{
  key: "about-page-meta",
  title: "Metadati della pagina About",
  content: { /* ... */ }
}
```

#### `description` (stringa)

Descrizione dettagliata che spiega lo scopo del dizionario, le linee guida per l'uso e qualsiasi considerazione speciale. Questa descrizione viene anche utilizzata come contesto per la generazione di traduzioni assistita da AI, risultando preziosa per mantenere la qualità e la coerenza delle traduzioni.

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

Array di stringhe per categorizzare e organizzare i dizionari. I tag forniscono un contesto aggiuntivo e possono essere utilizzati per filtrare, cercare o organizzare i dizionari negli editor e nei sistemi CMS.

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

> Vedi [Dichiarazione di contenuti per lingua in Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/per_locale_file.md) per maggiori informazioni.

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

#### `location` ('local' | 'remote' | 'hybrid' | string)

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

#### `autoFill` (AutoFill)

Istruzioni per il riempimento automatico del contenuto del dizionario da fonti esterne. Questo può essere configurato globalmente in `intlayer.config.ts` o per singolo dizionario. Supporta più formati:

- **`true`**: Abilita il riempimento automatico per tutte le localizzazioni
- **`string`**: Percorso a un singolo file o modello con variabili
- **`object`**: Percorsi file per locale

**Esempi:**

```jsonc
// Abilita per tutte le localizzazioni
{
  "autoFill": true
}
// File singolo
{
  "autoFill": "./translations/aboutPage.content.json"
}
// Modello con variabili
{
  "autoFill": "/messages/{{locale}}/{{key}}/{{fileName}}.content.json"
}
// Configurazione dettagliata per locale
{
  "autoFill": {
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

> Vedi [Configurazione Auto-Fill in Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/autoFill.md) per maggiori informazioni.

- [Configurazione Auto-Fill in Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/autoFill.md)

##### `priority` (numero)

Indica la priorità del dizionario per la risoluzione dei conflitti. Quando più dizionari hanno la stessa chiave, il dizionario con il numero di priorità più alto sovrascriverà gli altri. Questo è utile per gestire gerarchie di contenuti e sovrascritture.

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

Utilizzato in combinazione con le Collezioni, questo campo definisce la posizione dell'elemento in una collezione. Consente di creare collezioni ordinate di elementi localizzati selezionabili tramite indice a runtime.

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

> Vedi [Collezioni](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/collections.md) per ulteriori informazioni.

- [Collezioni](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/collections.md)

#### `variant` (stringa)

Utilizzato in combinazione con le Varianti, questo campo definisce alternative di contenuto con nome. Consente di passare da una variazione all'altra della stessa chiave di dizionario a runtime senza modifiche al codice (ad es. per test A/B, banner stagionali). Se non fornito, viene considerato come la variante predefinita.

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

> Vedi [Varianti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/variants.md) per ulteriori informazioni.

- [Varianti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/variants.md)

### Proprietà CMS

#### `version` (stringa)

Identificatore di versione per dizionari remoti. Aiuta a tracciare quale versione del dizionario è attualmente in uso, particolarmente utile quando si lavora con sistemi di gestione contenuti remoti.

#### `importMode` ('static' | 'dynamic' | 'fetch')

La modalità di importazione determina come il tuo dizionario viene importato nella tua applicazione.

- `'static'`: Il dizionario viene importato staticamente in fase di build. Questa è la modalità predefinita.
- `'dynamic'`: Il dizionario viene importato dinamicamente a runtime utilizzando l'API di suspense.
- `'fetch'`: Il dizionario viene importato dinamicamente utilizzando l'API Live Content.

Se impostato, questa proprietà sovrascrive il `importMode` globale definito in `the `dictionary`property of`intlayer.config.ts``.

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

#### `autoFilled` (true)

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

> Vedere [Contenuto di Traduzione (`t`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/translation.md) per ulteriori informazioni.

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

> Vedere [Contenuto Condizionale (`cond`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/condition.md) per ulteriori informazioni.

- [Contenuto Condizionale (`cond`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/condition.md)

### Contenuto Enumerato (`enu`)

Contenuto che varia in base a valori enumerati:

```typescript
import { enu } from "intlayer";

statusContent: enu({
  pending: "La tua richiesta è in sospeso",
  approved: "La tua richiesta è stata approvata",
  rejected: "La tua richiesta è stata rifiutata",
});
```

> Vedere [Contenuto Enumerato (`enu`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/enumeration.md) per ulteriori informazioni.

- [Contenuto Enumerato (`enu`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/enumeration.md)

### Contenuto Plurale (`plural`)

Contenuto che varia in base alle regole del plurale:

```typescript
import { plural } from "intlayer";

pluralContent: plural({
  one: "One car",
  other: "{{count}} cars",
});
```

> Vedere [Contenuto Plurale Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/plurial.md) per ulteriori informazioni.

- [Contenuto Plurale Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/plurial.md)

### Contenuto di Inserimento (`insert`)

Contenuto che può essere inserito in altri contenuti:

```typescript
import { insert } from "intlayer";

insertionContent: insert("Questo testo può essere inserito ovunque");
```

> Vedere [Contenuto di Inserimento (`insert`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/insertion.md) per ulteriori informazioni.

- [Contenuto di Inserimento (`insert`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/insertion.md)

### Contenuto Nidificato (`nest`)

Riferimenti ad altri dizionari:

```typescript
import { nest } from "intlayer";

nestedContent: nest("about-page");
```

> Vedere [Contenuto Nidificato (`nest`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/nesting.md) per ulteriori informazioni.

- [Contenuto Nidificato (`nest`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/nesting.md)

### Contenuto Markdown (`md`)

Contenuto di testo ricco in formato Markdown:

```typescript
import { md } from "intlayer";

markdownContent: md(
  "# Benvenuto\n\nQuesto è un testo in **grassetto** con [link](https://example.com)"
);
```

> Vedere [Contenuto Markdown (`md`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/markdown.md) per ulteriori informazioni.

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

> Vedere [Contenuto HTML (`html`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/html.md) per ulteriori informazioni.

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

> Vedere [Contenuto per Genere (`gender`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/gender.md) per ulteriori informazioni.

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

> Vedere [Contenuto Basato su Selezione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/select.md) per ulteriori informazioni.

- [Contenuto Basato su Selezione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/select.md)

### Contenuto da File (`file`)

Riferimenti a file esterni:

```typescript
import { file } from "intlayer";

fileContent: file("./path/to/content.txt");
```

> Vedere [Contenuto da File (`file`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/file.md) per ulteriori informazioni.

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

Intlayer consente di personalizzare le estensioni per i file di dichiarazione del contenuto. Questa personalizzazione offre flessibilità nella gestione di progetti su larga scala e aiuta a evitare conflitti con altri moduli.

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
- `.content.mjx`
- `.content.cjs`
- `.content.cjx`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`

Queste estensioni predefinite sono adatte alla maggior parte delle applicazioni. Tuttavia, quando si hanno esigenze specifiche, è possibile definire estensioni personalizzate per semplificare il processo di build e ridurre il rischio di conflitti con altri componenti.

> Per personalizzare le estensioni dei file che Intlayer utilizza per identificare i file di dichiarazione dei contenuti, è possibile specificarle nel file di configurazione di Intlayer. Questo approccio è utile per progetti su larga scala in cui limitare l'ambito del processo di watch migliora le prestazioni della build.

## Concetti Avanzati

### Fusione dei Dizionari

Quando più dizionari hanno la stessa chiave, Intlayer li unisce automaticamente. Il comportamento della fusione dipende da diversi fattori:

- **Priorità**: I dizionari con valori di `priority` più alti sovrascrivono quelli con valori più bassi
- **Auto-fill vs Base**: I dizionari base sovrascrivono i dizionari auto-compilati
- **Posizione**: I dizionari locali sovrascrivono i dizionari remoti (quando le priorità sono uguali)

### Sicurezza dei Tipi

Intlayer fornisce pieno supporto TypeScript per i file di contenuto:

```typescript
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
  },
} satisfies Dictionary<WelcomePageContent>;
```

### Imbricazione di Nodi

Puoi senza problemi imbricare funzioni dentro altre funzioni.

Esempio :

```javascript fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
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

1. **Convenzioni di denominazione**:
   - Usa il kebab-case per le chiavi del dizionario (`"about-page-meta"`)
   - Raggruppa i contenuti correlati sotto lo stesso prefisso di chiave

2. **Organizzazione dei contenuti**:
   - Mantieni insieme i contenuti correlati nello stesso dizionario
   - Usa oggetti annidati per organizzare strutture di contenuto complesse
   - Sfrutta i tag per la categorizzazione
   - Usa `autoFill` per compilare automaticamente le traduzioni mancanti

3. **Prestazioni**:
   - Regola la configurazione dei contenuti per limitare l'ambito dei file monitorati
   - Usa dizionari live solo quando sono necessari aggiornamenti in tempo reale (ad esempio A/B testing, ecc.)
   - Assicurati che il plugin di trasformazione alla build (`@intlayer/swc` o `@intlayer/babel`) sia abilitato per ottimizzare il dizionario durante la build
