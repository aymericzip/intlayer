---
createdAt: 2026-11-25
updatedAt: 2026-12-25
priority: 8
title: "Validare i dizionari con gli schemi (Zod)"
description: "Dichiara schemi Zod in intlayer.config.ts e collegali ai tuoi dizionari per validare ogni locale al build e tipizzare il contenuto nel tuo editor."
keywords:
  - Schema
  - Zod
  - Validazione
  - Dizionario
  - Dichiarazione dei contenuti
  - Type Safety
  - Intlayer
slugs:
  - doc
  - concept
  - content
  - schema
history:
  - version: 9.9.0
    date: 2026-11-25
    changes: "Inizializzazione della doc"
author: aymericzip
---

# Validare i dizionari con gli schemi

Uno schema descrive la forma attesa del contenuto di un dizionario. Lo dichiari una sola volta in `intlayer.config.ts`, gli dai un nome, poi colleghi quel nome a qualsiasi dizionario tramite il campo `schema`.

Intlayer quindi:

- **Valida** il dizionario per ogni locale quando costruisce i dizionari, e segnala ogni errore con la sua locale e il percorso del campo.
- **Tipizza** il contenuto del dizionario nel tuo editor, così un campo mancante o con il tipo sbagliato viene individuato prima del build.

Usa uno schema quando più dizionari condividono una struttura (metadati SEO, schede prodotto, voci in stile Studio), o per imporre limiti che TypeScript non può esprimere, come una lunghezza massima per ogni traduzione.

<AccordionGroup>
<Accordion header="Metadati Markdown">

Controlla i campi del frontmatter come `title`, `description`, `date` e `tags` prima di renderizzare il Markdown. I metadati malformati vengono segnalati in fase di build con locale e percorso del campo.

</Accordion>
<Accordion header="Metadati SEO della pagina">

Valida titoli di pagina, descrizioni, URL canonici, immagini social e direttive di indicizzazione. Ad esempio, richiedi un titolo da 1 a 60 caratteri, limita le descrizioni a 160 e controlla gli URL. Il contenuto locale non valido viene rifiutato prima che rompa il rendering.

</Accordion>
<Accordion header="Contenuti strutturati condivisi">

Collega uno stesso schema a schede prodotto, voci di navigazione o modelli email. Un campo mancante o di tipo errato invalida il dizionario in fase di build, tenendo fuori dall'applicazione i contenuti incoerenti.

</Accordion>
</AccordionGroup>

<Steps>
<Step number={1} title="Dichiarare gli schemi nella configurazione">

Installa [Zod](https://zod.dev):

```bash packageManager="npm"
npm install zod --save-dev
```

```bash packageManager="pnpm"
pnpm add zod --save-dev
```

```bash packageManager="yarn"
yarn add zod --dev
```

```bash packageManager="bun"
bun add zod --dev
```

Poi dichiara i tuoi schemi sotto la chiave `schemas`. Ogni chiave è il nome che userai nei tuoi dizionari.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";
import { z } from "zod";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  schemas: {
    "seo-metadata": z.object({
      title: z.string().min(10).max(60),
      description: z.string().min(50).max(160),
    }),
    "product-card": z.object({
      name: z.string(),
      price: z.number().positive(),
      tags: z.array(z.string()),
    }),
  },
};

export default config;
```

</Step>
<Step number={2} title="Collegare uno schema a un dizionario">

Imposta il campo `schema` di un dizionario su uno dei nomi dichiarati nella configurazione.

```typescript fileName="src/about/aboutMetadata.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const aboutMetadataContent = {
  key: "about-metadata",
  schema: "seo-metadata",
  content: {
    title: t({
      en: "About us | Our story",
      fr: "À propos | Notre histoire",
      es: "Sobre nosotros | Nuestra historia",
    }),
    description: t({
      en: "Discover the team, the mission and the values behind our product.",
      fr: "Découvrez l'équipe, la mission et les valeurs derrière notre produit.",
      es: "Descubre el equipo, la misión y los valores detrás de nuestro producto.",
    }),
  },
} satisfies Dictionary<undefined, "seo-metadata">;

export default aboutMetadataContent;
```

```json5 fileName="src/about/aboutMetadata.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "about-metadata",
  "schema": "seo-metadata",
  "content": {
    "title": {
      "$t": {
        "en": "About us | Our story",
        "fr": "À propos | Notre histoire",
        "es": "Sobre nosotros | Nuestra historia",
      },
    },
    "description": {
      "$t": {
        "en": "Discover the team, the mission and the values behind our product.",
        "fr": "Découvrez l'équipe, la mission et les valeurs derrière notre produit.",
        "es": "Descubre el equipo, la misión y los valores detrás de nuestro producto.",
      },
    },
  },
}
```

Lo stesso schema può essere collegato a tutti i dizionari che vuoi.

</Step>
<Step number={3} title="Eseguire il build e leggere il report">

La validazione viene eseguita a ogni build dei dizionari: con `npx intlayer build`, o tramite il plugin del bundler in modalità dev e build. Una traduzione non conforme viene registrata con locale, percorso del campo e messaggio Zod:

```bash
[intlayer] Local dictionary about-metadata has invalid content according to schema seo-metadata for locale French (fr) - src/about/aboutMetadata.content.ts
[intlayer] ✗ Error: about-metadata - French (fr) - title: Too big: expected string to have <=60 characters
```

Una singola esecuzione di `intlayer build` fallisce se lo schema è sconosciuto o se la validazione fallisce. In modalità watch, Intlayer esclude il dizionario non valido finché il contenuto non viene corretto.

</Step>
</Steps>

## Tipizzare il contenuto a partire dallo schema

I parametri generici di `Dictionary` determinano quanto rigorosamente TypeScript controlla un dizionario:

| Dichiarazione                                           | Campo `schema`                                  | Campo `content`                       |
| ------------------------------------------------------- | ----------------------------------------------- | ------------------------------------- |
| `satisfies Dictionary`                                  | Autocompletato, un nome sconosciuto è un errore | Non controllato da TypeScript         |
| `satisfies Dictionary<undefined, "seo-metadata">`       | Deve essere `"seo-metadata"`                    | Tipizzato dallo schema                |
| `satisfies Dictionary<{ cta: string }, "seo-metadata">` | Deve essere `"seo-metadata"`                    | Tipizzato dallo schema e dal tuo tipo |

Con uno schema tipizzato, ogni campo accetta un valore semplice o un nodo di contenuto che produce quel valore, quindi `t()` resta consentito:

```typescript fileName="src/product/productCard.content.ts"
import { t, type Dictionary } from "intlayer";

const productCardContent = {
  key: "product-card",
  schema: "product-card",
  content: {
    name: t({ en: "Running shoes", fr: "Chaussures de course" }),
    price: "89", // ❌ Type 'string' is not assignable to type 'number'
    tags: ["sport", "outdoor"],
  },
} satisfies Dictionary<undefined, "product-card">;

export default productCardContent;
```

> Intlayer genera questi tipi dai tuoi schemi Zod in `.intlayer/types` ogni volta che costruisce i dizionari. Viene tipizzata solo la forma: i vincoli come `.min()`, `.max()` o `.regex()` vengono controllati al build.

## Cosa viene validato

Intlayer risolve il contenuto per ogni locale in `internationalization.locales`, poi lo valida. Lo schema descrive quindi il valore finale di un campo (`title: string`), non il nodo `t()`.

- **Traduzioni mancanti**: con lo `strictMode` predefinito, una traduzione mancante ripiega sulla locale predefinita prima della validazione. Con `strictMode: "strict"`, una traduzione mancante fa fallire un campo obbligatorio.
- **Altri nodi di contenuto**: `enu()`, `plural()`, `cond()`, `gender()`, `select()` e `insert()` vengono risolti in funzioni, e `md()` o `html()` in nodi. Dichiara questi campi con `z.any()` e mantieni i vincoli sui campi che si risolvono in valori semplici.
- **Non validato**: il contenuto fornito da una funzione o da una Promise ([function fetching](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/function_fetching.md)), e i dizionari recuperati dal [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md).

## Usare un'altra libreria di validazione

Va bene qualsiasi oggetto con un metodo `safeParse(data)` compatibile con Zod, se restituisce `{ success: true }` o `{ success: false, error: { issues } }`, dove ogni errore ha un array `path` e un `message`. I tipi sono generati solo da Zod: con un'altra libreria, il contenuto è tipizzato `any`.

## Domande frequenti

<FAQ>

<Question title="Un errore di schema blocca il mio build?">

Un `intlayer build` singolo fallisce. In modalità watch, Intlayer registra gli errori ed esclude il dizionario finché non lo correggi e salvi.

</Question>
<Question title="Più dizionari possono condividere lo stesso schema?">

Sì. Gli schemi sono referenziati per nome, quindi uno può imporre la stessa struttura a tutti i metadati di pagina, le schede prodotto o i modelli email.

</Question>
<Question title="Cosa succede se il nome dello schema non esiste?">

TypeScript lo segnala non appena viene dichiarato almeno uno schema, perché il campo `schema` accetta solo i nomi dichiarati. Per i file JSON, Intlayer segnala il nome di schema sconosciuto durante la build e rifiuta il dizionario.

</Question>
<Question title="Vengono validate tutte le locale o solo quella predefinita?">

Tutte le locale in `internationalization.locales`. Il report indica quella che fallisce, quindi una traduzione troppo lunga solo in tedesco si individua subito.

</Question>

</FAQ>

## Approfondimenti

- [File di dichiarazione dei contenuti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md)
- [Configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md)
- [Traduzione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/translation.md)
- [CLI di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)
