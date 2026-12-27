---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: Documentazione della funzione getTranslation | intlayer
description: "Usa getTranslation per scegliere il contenuto di una locale da una mappa di traduzioni, con una locale di fallback opzionale."
keywords:
  - getTranslation
  - traduzione
  - Intlayer
  - intlayer
  - Internazionalizzazione
  - Documentazione
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getTranslation
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Rimozione degli export deprecati"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inizializzazione della cronologia"
author: aymericzip
---

# Documentazione: Funzione `getTranslation` in `intlayer`

## Descrizione

La funzione `getTranslation` (l'equivalente a runtime di `t`) recupera il contenuto di una specifica localizzazione da un insieme di contenuti linguistici personalizzabili. Se non la trova, restituisce il contenuto della localizzazione `fallback`, oppure `undefined` se non ne viene passata nessuna.

Per maggiori dettagli su come dichiarare le traduzioni, consulta la [documentazione sulla traduzione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/translation.md).

- [documentazione sulla traduzione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/translation.md)

## Parametri

- `languageContent: CustomizableLanguageContent<Content>`
  - **Descrizione**: Un oggetto contenente traduzioni per varie localizzazioni. Ogni chiave rappresenta una localizzazione e il suo valore è il contenuto corrispondente.
  - **Tipo**: `CustomizableLanguageContent<Content>`
    - `Content` può essere di qualsiasi tipo, con valore predefinito `string`.

- `locale: Locales`
  - **Descrizione**: La localizzazione per cui si desidera recuperare il contenuto.
  - **Tipo**: `Locales`

- `fallback?: Locales`
  - **Descrizione**: La localizzazione da usare quando `locale` non ha contenuto.
  - **Tipo**: `Locales`

## Valore restituito

- **Tipo**: `Content`
- **Descrizione**: Il contenuto della localizzazione specificata, altrimenti di quella `fallback`.

## Esempio di utilizzo

### Utilizzo base

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.FRENCH
);

console.log(content); // Output: "Bonjour"
```

### Localizzazione Mancante:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.SPANISH,
  Locales.ENGLISH
);

console.log(content); // Output: "Hello" (contenuto della locale di fallback)
```

### Uso di Tipi di Contenuto Personalizzati:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const customContent = getTranslation<Record<string, string>>(
  {
    en: { greeting: "Hello" },
    fr: { greeting: "Bonjour" },
  },
  Locales.FRENCH
);

console.log(customContent.greeting); // Output: "Bonjour"
```

## Casi Limite

- **Localizzazione Non Trovata:**
  - Quando la `locale` (né la sua lingua base, `fr` per `fr-CA`) non è in `languageContent`, la funzione restituisce il contenuto della localizzazione `fallback`.
- **Contenuto Linguistico Incompleto:**
  - Gli oggetti parziali vengono uniti in profondità con la lingua base e la localizzazione `fallback`.
- **Applicazione di TypeScript:**
  - Se le localizzazioni in `languageContent` non corrispondono alla configurazione del progetto, TypeScript imporrà che tutte le localizzazioni richieste siano definite, garantendo che il contenuto sia completo e sicuro dal punto di vista del tipo.
