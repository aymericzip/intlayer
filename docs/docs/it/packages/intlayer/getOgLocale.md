---
createdAt: 2027-01-01
updatedAt: 2027-01-01
priority: 5
title: Documentazione della funzione getOgLocale | intlayer
description: "Usa getOgLocale per convertire un locale come en-GB o fr nel formato og:locale richiesto da Open Graph: en_GB, fr_FR."
keywords:
  - getOgLocale
  - og:locale
  - Open Graph
  - SEO
  - Intlayer
  - intlayer
  - Internazionalizzazione
  - Documentazione
  - JavaScript
slugs:
  - doc
  - packages
  - intlayer
  - getOgLocale
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "Storia iniziale"
author: aymericzip
---

# Documentazione: Funzione `getOgLocale` in `intlayer`

## Descrizione

La funzione `getOgLocale` converte un locale nel valore del meta tag `og:locale`. Open Graph richiede il formato `language_TERRITORY`: `en_GB` è valido, `en-GB` ed `en` non lo sono.

Quando il locale non ha un paese, la funzione aggiunge il paese più probabile della lingua.

## Parametri

- `locale?: LocalesValues`
  - **Descrizione**: Il locale da convertire (ad esempio, `Locales.ENGLISH_UNITED_KINGDOM`, `"fr"`).
  - **Tipo**: `LocalesValues` (opzionale)

## Ritorna

- **Tipo**: `string`
- **Descrizione**: Il locale Open Graph. Se il locale manca o non è valido, restituisce `en_US`, il valore predefinito di Open Graph.

## Esempio di utilizzo

### Convertire i locale

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, Locales } from "intlayer";

getOgLocale(Locales.ENGLISH_UNITED_KINGDOM); // Output: "en_GB"
getOgLocale(Locales.ENGLISH); // Output: "en_US"
getOgLocale(Locales.FRENCH); // Output: "fr_FR"
getOgLocale(Locales.JAPANESE); // Output: "ja_JP"
```

### Aggiungere i locale alternativi

`og:locale:alternate` elenca le altre lingue della pagina, nello stesso formato:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, locales, type LocalesValues } from "intlayer";

const getOgLocaleTags = (currentLocale: LocalesValues) => [
  { property: "og:locale", content: getOgLocale(currentLocale) },
  ...locales
    .filter((locale) => locale !== currentLocale)
    .map((locale) => ({
      property: "og:locale:alternate",
      content: getOgLocale(locale),
    })),
];
```

### Metadata di Next.js

```typescript fileName="app/[locale]/layout.tsx" codeFormat="typescript"
import { getOgLocale, locales } from "intlayer";
import type { Metadata } from "next";
import type { LocalPromiseParams } from "next-intlayer";

export const generateMetadata = async ({
  params,
}: LocalPromiseParams): Promise<Metadata> => {
  const { locale } = await params;

  return {
    openGraph: {
      locale: getOgLocale(locale),
      alternateLocale: locales
        .filter((alternateLocale) => alternateLocale !== locale)
        .map((alternateLocale) => getOgLocale(alternateLocale)),
    },
  };
};
```

## Casi limite

- **Lingue parlate in più paesi:**
  - Una lingua senza paese ne riceve uno solo: `pt` restituisce `pt_BR` e `zh` restituisce `zh_CN`. Per indicare un altro paese, passa il locale completo, come `pt-PT`.

- **Codici specifici di Open Graph:**
  - `ar` restituisce `ar_AR` e `es-419` restituisce `es_LA`.

- **Locale con un sistema di scrittura:**
  - Il sistema di scrittura viene rimosso dal risultato: `zh-Hant` restituisce `zh_TW`.
