---
createdAt: 2025-03-13
updatedAt: 2026-12-20
priority: 8
title: "Auto Fill: tradurre automaticamente i contenuti mancanti"
description: "Usa l'auto fill di Intlayer per generare le traduzioni mancanti dalla locale di origine e scriverle nei file di contenuto giusti."
keywords:
  - Compilazione Automatica
  - Automazione dei Contenuti
  - Contenuto Dinamico
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - auto-fill
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Sostituire `dictionary.fill` con il `fill` delle regole di contenuto. Anche i file di messaggi (next-intl, i18next…) vengono riempiti"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Aggiunta configurazione globale"
  - version: 6.0.0
    date: 2025-09-17
    changes: "Aggiunta variabile `{{fileName}}`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inizializzazione cronologia"
author: aymericzip
---

# Riempi le traduzioni dei file di dichiarazione del contenuto

**L'autofill dei file di dichiarazione del contenuto** nella tua CI è un modo per accelerare il tuo workflow di sviluppo.

## Comprensione del comportamento

Il comando `fill` include due modalità:

- **Complete**: Riempie automaticamente tutti i contenuti mancanti per ogni locale e modifica il file corrente, o un altro file se specificato. In altre parole, la modalità complete salterà la traduzione dei contenuti già esistenti, se già tradotti.
- **Review**: Riempie automaticamente **tutti** i contenuti per ogni locale e genera per un file specifico, o un altro file se specificato.

Il comando will elaborerà tutti i file di dichiarazione del contenuto locale. In altre parole, non elaborerà i tuoi contenuti remoti dal Studio. Studio include la propria gestione delle traduzioni.
Anche i file di messaggi letti tramite le [regole di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) (next-intl, i18next, vue-i18n, react-intl, Lingui…) vengono riempiti, nel loro formato.

I nuovi file generati includono un'istruzione `filled` come metadati del dizionario. Questa istruzione verrà utilizzata da Intlayer per sapere se il file è stato riempito automaticamente o meno, e saltare questo file dalla traduzione nuovamente se presente.

Intlayer considererà anche le seguenti istruzioni per il riempimento automatico:

- Dal tuo `.content.{ts|js|json}` → istruzione `fill`
- Dal tuo file di configurazione `intlayer.config.ts` → `fill` della regola di contenuto del file
- Verrà impostato su `true` per impostazione predefinita altrimenti

Per un file di dichiarazione del contenuto per locale, ogni altro locale viene scritto accanto: `example.en.content.ts` produce `example.fr.content.json`, `example.es.content.json`…

## Comportamento Predefinito

Per impostazione predefinita, `fill` è impostato su `true` a livello globale, il che significa che Intlayer compilerà automaticamente tutti i file di contenuto e modificherà il file stesso. Questo comportamento può essere personalizzato in diversi modi:

### Opzioni di Configurazione Globale

1. **`fill: true` (default)** - Riempie automaticamente tutte le locale e modifica il file corrente
2. **`fill: false`** - Disabilita il riempimento automatico per questo file di contenuto
3. **`fill: "./relative/path/to/file"`** - Crea/aggiorna il file specificato senza modificare quello corrente puntando a un percorso relativo risolto in base alla posizione del file corrente
4. **`fill: "/absolute/path/to/file"`** - Crea/aggiorna il file specificato senza modificare quello corrente puntando a un percorso relativo risolto in base alla posizione della directory base (campo `baseDir` nel file di configurazione `.intlayer.config.ts`)
5. **`fill: "C:\\absolute\path\to\file"`** - Crea/aggiorna il file specificato senza modificare quello corrente puntando a un percorso assoluto risolto in base al tuo sistema operativo
6. **`fill: { [key in Locales]?: string }`** - Crea/aggiorna il file specificato per ogni locale

### Modifiche di comportamento in v7

In v7, il comportamento del comando `fill` è stato aggiornato:

- **`fill: true`** - Riscrive il file corrente con il contenuto compilato per tutte le lingue
- **`fill: "path/to/file"`** - Compila il file specificato senza modificare il file corrente
- **`fill: false`** - Disabilita completamente l'auto-compilazione

Quando si utilizza un'opzione di percorso per scrivere in un altro file, il meccanismo di compilazione funziona attraverso una relazione _master-slave_ tra i file di dichiarazione del contenuto. Il file principale (master) funge da fonte di verità, e quando viene aggiornato, Intlayer applicherà automaticamente tali modifiche ai file di dichiarazione derivati (compilati) specificati dal percorso.

### Personalizzazione per Locale

Puoi anche personalizzare il comportamento per ogni locale utilizzando un oggetto:

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // Consigliato per evitare Property 'pl' is missing in type '{ en: string; xxx } on your t function if
  },
  content: {
    content: "**/*.content.*",
    fill: {
      en: true, // Riempi e modifica il file corrente per l'inglese
      fr: "./translations/fr.json", // Crea file separato per il francese
      pl: false, // Disattiva il fill per il polacco
    },
  },
};
```

Ciò ti consente di avere comportamenti di fill diversi per locale diversi all'interno dello stesso progetto.

```ts fileName="src/components/example/example.content.ts"
import { Locales, type Dictionary } from "intlayer";

const exampleContent = {
  key: "example",
  locale: Locales.ENGLISH,
  fill: "./example.content.json",
  content: {
    contentExample: "This is an example of content",
  },
} satisfies Dictionary;

export default exampleContent;
```

Qui c'è un [file di dichiarazione di contenuto per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/per_locale_file.md) che utilizza l'istruzione `fill`.

- [file di dichiarazione di contenuto per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/per_locale_file.md)

Quindi, quando esegui il seguente comando:

```bash packageManager="npm"
npx intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="yarn"
yarn intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="pnpm"
pnpm intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="bun"
bun x intlayer fill --file 'src/components/example/example.content.ts'
```

Intlayer genererà automaticamente il file di dichiarazione derivato in `src/components/example/example.content.json`, compilando tutti i locale non già dichiarati nel file principale.

```json5 fileName="src/components/example/example.content.json"
{
  "key": "example",
  "content": {
    "contentExample": {
      "nodeType": "translation",
      "translation": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
}
```

In seguito, entrambi i file di dichiarazione verranno uniti in un unico dizionario, accessibile utilizzando l'hook standard `useIntlayer("example")` (react) / composable (vue).

## Configurazione Globale

Imposta dove vanno le traduzioni con il campo `fill` delle [regole di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) in `intlayer.config.ts`. `fill: true` è il valore predefinito, `fill: false` disattiva il fill.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH, Locales.FRENCH],
  },
  content: [
    {
      // Tutti i file .content: traduzioni scritte in un altro file
      content: "**/*.content.*",
      fill: ({ fileName }) => `./${fileName}Filled.content.ts`,
    },
    {
      // File di messaggi di una libreria: un file per locale
      format: "i18next",
      content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
    },
    {
      // Una sorgente in sola lettura, con le traduzioni in un'altra cartella
      content: ({ key }) => `/vendor/en/${key}.json`,
      readOnly: true,
      fill: {
        fr: ({ key }) => `/locales/fr/${key}.json`,
        es: false, // Niente spagnolo
      },
    },
  ],
};

export default config;
```

Le traduzioni vanno, in quest'ordine, nel `fill` del file di contenuto, nel `fill` della sua regola, nel `content` della regola quando dipende da `{{locale}}`, altrimenti nello stesso file.

## Formato del File Compilato Automaticamente

Il formato consigliato per i file di dichiarazione compilati automaticamente è **JSON**, che aiuta a evitare vincoli di formattazione. Tuttavia, Intlayer supporta anche i formati `.ts`, `.js`, `.mjs`, `.cjs` e altri.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  autoFill: "./example.filled.content.ts",
  content: {
    // Il tuo contenuto
  },
};
```

Questo genererà il file in:

```
src/components/example/example.filled.content.ts
```

> La generazione dei file `.js`, `.ts` e simili funziona come segue:
>
> - Se il file esiste già, Intlayer lo analizzerà usando l'AST (Abstract Syntax Tree) per individuare ogni campo e inserire eventuali traduzioni mancanti.
> - Se il file non esiste, Intlayer lo genererà utilizzando il modello predefinito di file di dichiarazione del contenuto.

## Percorsi Assoluti

Il campo `autoFill` supporta anche percorsi assoluti.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  autoFill: "/messages/example.content.json",
  content: {
    // Il tuo contenuto
  },
};
```

Questo genererà il file in:

```
/messages/example.content.json
```

## Generazione Automatica di File di Dichiarazione Contenuti Per Locale

Il campo `autoFill` supporta anche la generazione di file di dichiarazione contenuti **per locale**.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  autoFill: {
    fr: "./example.fr.content.json",
    es: "./example.es.content.json",
  },
  content: {
    // Il tuo contenuto
  },
};
```

Questo genererà due file separati:

- `src/components/example/example.fr.content.json`
- `src/components/example/example.es.content.json`

> In questo caso, se l'oggetto non contiene tutte le localizzazioni, Intlayer salta la generazione delle localizzazioni rimanenti.

## Filtrare l'Autocompletamento per Localizzazione Specifica

Usare un oggetto per il campo `autoFill` permette di applicare filtri e generare solo file di localizzazione specifici.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  autoFill: {
    fr: "./example.fr.content.json",
  },
  content: {
    // Il tuo contenuto
  },
};
```

Questo genererà solo il file di traduzione in francese.

## Variabili di Percorso

Puoi usare variabili all'interno del percorso `autoFill` per risolvere dinamicamente i percorsi di destinazione per i file generati.

**Variabili disponibili:**

- `{{locale}}` – Codice della localizzazione (es. `fr`, `es`)
- `{{fileName}}` – Nome del file (es. `index`)
- `{{key}}` – Chiave del dizionario (es. `example`)

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  autoFill: "/messages/{{locale}}/{{key}}.content.json",
  content: {
    // Il tuo contenuto
  },
};
```

Questo genererà:

- `/messages/fr/example.content.json`
- `/messages/es/example.content.json`

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  autoFill: "./{{fileName}}.content.json",
  content: {
    // Il tuo contenuto
  },
};
```

Questo genererà:

- `./index.content.json`
- `./index.content.json`
