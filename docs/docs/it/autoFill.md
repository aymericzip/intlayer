---
createdAt: 2025-03-13
updatedAt: 2026-12-26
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
  - version: 7.0.0
    date: 2025-10-23
    changes: "Rinominato `autoFill` in `fill` e aggiornato il comportamento"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Aggiunta configurazione globale. Aggiunta variabile `{{fileName}}`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inizializzazione cronologia"
author: aymericzip
---

# Riempi le traduzioni dei file di dichiarazione del contenuto

Compila automaticamente i tuoi file di dichiarazione del contenuto nella CI per accelerare lo sviluppo.

![Il comando npx intlayer fill che traduce un titolo in inglese, francese e spagnolo](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

## Comprensione del comportamento

Il comando `fill` ha due modalità, scelte con `--mode`:

- **Complete** (predefinita): riempie solo i contenuti mancanti di ogni locale, nel file corrente o in quello specificato. Le traduzioni esistenti vengono saltate.
- **Review**: riempie **tutti** i contenuti di ogni locale, nel file corrente o in quello specificato.

Il comando `fill` elabora i tuoi file locali di dichiarazione del contenuto, non i contenuti remoti di Studio, che gestisce le proprie traduzioni.
Anche i file di messaggi letti tramite le [regole di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) (next-intl, i18next, vue-i18n, react-intl, Lingui…) vengono riempiti, nel loro formato.

I file generati accanto a una dichiarazione di contenuto riportano `filled` nei metadati del dizionario. Intlayer non traduce di nuovo un file del genere.

Intlayer legge l'istruzione di autofill in quest'ordine:

- Dal tuo `.content.{ts|js|json}` → istruzione `fill`
- Dal tuo file di configurazione `intlayer.config.ts` → `fill` della regola di contenuto del file
- Verrà impostato su `true` per impostazione predefinita altrimenti

Per un file di dichiarazione del contenuto per locale, ogni altro locale viene scritto accanto: `example.en.content.ts` produce `example.fr.content.json`, `example.es.content.json`…

## Comportamento Predefinito

`fill` è `true` per impostazione predefinita: `intlayer fill` scrive le traduzioni nel file di contenuto stesso, a meno che la sua regola di contenuto non le mandi altrove. Puoi cambiarlo:

### Opzioni di Configurazione Globale

1. **`fill: true` (default)** - Riempie automaticamente tutte le locale e modifica il file corrente
2. **`fill: false`** - Disabilita il riempimento automatico per questo file di contenuto
3. **`fill: "./relative/path/to/file"`** - Scrivi in questo file, risolto a partire dal file corrente, che resta invariato
4. **`fill: "/absolute/path/to/file"`** - Scrivi in questo file, risolto dalla root del progetto (`baseDir` in `intlayer.config.ts`)
5. **`fill: "C:\\absolute\\path\\to\\file"`** - Scrivi in questo percorso assoluto del tuo sistema operativo, all'interno del progetto
6. **`fill: { [key in Locales]?: string }`** - Crea/aggiorna il file specificato per ogni locale

### Modifiche di comportamento in v7

In v7, `autoFill` è stato rinominato `fill` e il suo comportamento è cambiato:

- **`fill: true`** - Riscrive il file corrente con il contenuto compilato per tutte le lingue
- **`fill: "path/to/file"`** - Compila il file specificato senza modificare il file corrente
- **`fill: false`** - Disabilita completamente l'auto-compilazione

Con un percorso, i file di dichiarazione del contenuto formano una relazione _master-slave_: il file principale (master) è la fonte di verità. Dopo averlo aggiornato, esegui `intlayer fill` per applicare le modifiche ai file derivati (compilati).

### Personalizzazione per Locale

Puoi anche personalizzare il comportamento per ogni locale utilizzando un oggetto:

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // Consigliato: evita errori di tipo "Property 'pl' is missing" su t()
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

export default config;
```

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

Il file qui sopra è un [file di dichiarazione di contenuto per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/per_locale_file.md) che usa l'istruzione `fill`.

- [file di dichiarazione di contenuto per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/per_locale_file.md)

Esegui:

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
  "$schema": "https://intlayer.org/schema.json",
  "key": "example",
  "content": {
    "contentExample": {
      "$t": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
  "filled": true,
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
  fill: "./example.filled.content.ts",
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

Il campo `fill` supporta anche percorsi assoluti, risolti dalla root del progetto (`baseDir`).

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/example.content.json",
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

Il campo `fill` supporta anche la generazione di file di dichiarazione contenuti **per locale**.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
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

Usare un oggetto per il campo `fill` permette di applicare filtri e generare solo file di localizzazione specifici.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
  },
  content: {
    // Il tuo contenuto
  },
};
```

Questo genererà solo il file di traduzione in francese.

## Variabili di Percorso

Puoi usare variabili all'interno del percorso `fill` per risolvere dinamicamente i percorsi di destinazione per i file generati.

**Variabili disponibili:**

- `{{locale}}` – Codice della localizzazione (es. `fr`, `es`)
- `{{fileName}}` – Nome del file (es. `index`)
- `{{key}}` – Chiave del dizionario (es. `example`)

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/{{locale}}/{{key}}.content.json",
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
  fill: "./{{fileName}}.{{locale}}.content.json",
  content: {
    // Il tuo contenuto
  },
};
```

Questo genererà:

- `./index.fr.content.json`
- `./index.es.content.json`

## Domande frequenti

<FAQ>

<Question title="Intlayer può tradurre automaticamente con l'AI i file JSON di next-intl o i18next?">

Sì. Dichiara i file con una [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md), poi esegui `npx intlayer fill`. Il comando scrive le traduzioni mancanti nel formato della libreria e mantiene quelle esistenti.

```ts fileName="intlayer.config.ts"
content: {
  format: "i18next",
  content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},
```

</Question>

<Question title="intlayer fill sovrascrive le mie traduzioni esistenti?">

Non di default. La modalità `complete` compila solo ciò che manca in ogni locale e salta le traduzioni esistenti. Passa `--mode review` quando vuoi che l'AI ripassi tutto il contenuto di ogni locale. Per proteggere del tutto un file, imposta `fill: false` nella sua content declaration, oppure sulla content rule che copre il file.

</Question>

<Question title="Perché intlayer fill salta uno dei miei file di contenuto?">

Controlla tre cose. Il file, o la sua content rule, può avere `fill: false`. Un file generato da una run precedente ha `filled: true` nei metadata e Intlayer non lo traduce di nuovo, quindi modifica il file sorgente. Infine, il comando legge solo i file di dichiarazione locali: il contenuto gestito in Studio ha il proprio workflow di traduzione.

</Question>

</FAQ>
