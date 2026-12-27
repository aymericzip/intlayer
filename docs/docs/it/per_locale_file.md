---
createdAt: 2025-04-18
updatedAt: 2026-12-26
priority: 8
title: "File di dichiarazione dei contenuti per locale"
description: Scopri come dichiarare contenuti per locale in Intlayer. Segui la documentazione per comprendere i diversi formati e casi d'uso.
keywords:
  - Internazionalizzazione
  - Documentazione
  - Intlayer
  - Per-Locale
  - TypeScript
  - JavaScript
slugs:
  - doc
  - concept
  - per-locale-file
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inizio cronologia"
author: aymericzip
---

# Dichiarazione di Contenuto `Per-Locale` in Intlayer

Intlayer supporta due modi per dichiarare contenuti multilingue:

- Un singolo file con tutte le traduzioni
- Un file per ogni locale (formato per-locale)

Questo consente:

- Migrazione semplice da altri strumenti i18n
- Supporto per flussi di lavoro di traduzione automatizzata
- Organizzazione chiara delle traduzioni in file separati e specifici per locale

## Singolo File con Traduzioni Multiple

Usa questo formato quando:

- Iterazioni rapide nel codice.
- Integrazione senza soluzione di continuità con Studio.

Imposta il campo `locale` per scrivere un file per lingua:

```tsx fileName="hello-world.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```js fileName="hello-world.content.cjs" contentDeclarationFormat="commonjs"
const { t } = require("intlayer");

/** @type {import('intlayer').Dictionary} */
// Contenuto per "hello-world" con traduzioni multiple
const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
};

module.exports = helloWorldContent;
```

```json5 fileName="hello-world.it.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "it", // Importante
  "content": {
    "multilingualContent": "Titolo del mio componente",
  },
}
```

```json fileName="hello-world.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "en": "Title of my component",
        "es": "Título de mi componente"
      }
    }
  }
}
```

> Importante: il campo `locale` indica a Intlayer quale lingua rappresenta il file.

> Nota: in entrambi i formati, il nome del file deve corrispondere a `*.content.{ts,tsx,js,jsx,mjs,cjs,json}`. Il suffisso `.[locale]` è solo una convenzione facoltativa.

### Configurazione globale per i file per-locale

Imposta la lingua predefinita dei file per lingua in `intlayer.config.ts`:

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    locale: Locales.ENGLISH,
  },
};

export default config;
```

Questi file usano quindi l'inglese per impostazione predefinita, compresi i `.content` generati dal comando `extract` e dal compilatore. (Vedi [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md), [Extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md).)

- [Compilatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md)

## Formato per Locale

Ideale per:

- Vuoi versionare o sovrascrivere le traduzioni in modo indipendente.
- Stai integrando flussi di lavoro di traduzione automatica o umana.

Consigliato nella maggior parte dei casi: tutte le traduzioni stanno in un unico posto.

```tsx fileName="hello-world.en.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH, // Importante
  content: { multilingualContent: "Titolo del mio componente" },
} satisfies Dictionary;

export default helloWorldContent;
```

```tsx fileName="hello-world.es.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.SPANISH, // Importante
  content: { multilingualContent: "Título de mi componente" },
} satisfies Dictionary;

export default helloWorldContent;
```

```json5 fileName="hello-world.es.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "es", // Importante
  "content": {
    "multilingualContent": "Título de mi componente",
  },
}
```

> Ideale con l'editor visuale di Intlayer, o se gestisci le traduzioni nel codice.

## Mescolare Formati

Puoi combinare i due formati per la stessa chiave di contenuto. Per esempio:

- Dichiara il tuo contenuto base staticamente in un file come index.content.ts.
- Aggiungi o sovrascrivi traduzioni specifiche in file separati come index.fr.content.ts o index.content.json.

Utile quando:

- Vuoi definire la struttura iniziale del contenuto nel codice.
- Hai intenzione di arricchire o completare le traduzioni successivamente utilizzando Studio o strumenti automatizzati.

```bash codeFormat="typescript"
.
└── Components
    └── MyComponent
        ├── index.content.ts
        ├── index.content.json
        └── index.ts
```

### Esempio

Un file per lingua e un file multilingue con la stessa chiave:

```tsx fileName="Components/MyComponent/index.content.ts"
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH,
  content: {
    multilingualContent: "Titolo del mio componente",
    projectName: "Il mio progetto",
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```json fileName="Components/MyComponent/index.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "fr": "Titre de mon composant",
        "es": "Título de mi componente"
      }
    }
  }
}
```

Intlayer unisce automaticamente i file multilingue e per locale.

```tsx fileName="Components/MyComponent/index.ts"
import { getIntlayer, Locales } from "intlayer";

const intlayer = getIntlayer("hello-world"); // La lingua predefinita è INGLESE, quindi restituirà il contenuto in INGLESE

console.log(JSON.stringify(intlayer, null, 2));
// Risultato:
// {
//  "multilingualContent": "Titolo del mio componente",
//  "projectName": "Il mio progetto"
// }

const spanishContent = getIntlayer("hello-world", Locales.SPANISH);

console.log(JSON.stringify(spanishContent, null, 2));
// Risultato:
// {
//  "multilingualContent": "Título de mi componente",
//  "projectName": "Il mio progetto"
// }

const frenchContent = getIntlayer("hello-world", Locales.FRENCH);

console.log(JSON.stringify(frenchContent, null, 2));
// Risultato:
// {
//  "multilingualContent": "Titre de mon composant",
//  "projectName": "Il mio progetto"
// }
```

### Generazione Automatica delle Traduzioni

Usa la [CLI intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md) per completare le traduzioni mancanti con il servizio che preferisci.

- [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)

## Domande frequenti

<FAQ>

<Question title="Cosa succede se in Intlayer manca una traduzione in uno dei file di lingua?">

Il campo mancante viene letto dalla tua `defaultLocale`. Per una locale regionale come `fr-CA`, Intlayer prova prima `fr`. Per generare i valori mancanti invece di ripiegare sul fallback, esegui `npx intlayer fill`. Vedi il [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/fill.md).

</Question>

<Question title="Quale file vince quando due file di contenuto dichiarano la stessa chiave e lo stesso campo?">

Intlayer unisce tutti i dizionari che condividono una chiave, quindi i campi diversi vengono combinati. Per lo stesso campo, vince il dizionario con la `priority` più alta, e i dizionari scritti a mano hanno la precedenza su quelli compilati automaticamente. Di default, i file locali hanno la precedenza anche sul contenuto remoto. Vedi [unione dei dizionari](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md).

</Question>

</FAQ>
