---
createdAt: 2024-08-11
updatedAt: 2026-12-21
priority: 5
title: Documentazione della funzione getTranslation | intlayer
description: "Usa getTranslation (alias t) per scegliere il contenuto di una locale da una mappa di traduzioni, con fallback sulla locale predefinita."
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

La funzione `getTranslation` recupera il contenuto corrispondente a una specifica localizzazione da un insieme di contenuti linguistici personalizzabili. Se la localizzazione specificata non viene trovata, restituisce per impostazione predefinita il contenuto della localizzazione predefinita configurata nel progetto.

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

## Valore restituito

- **Tipo**: `Content`
- **Descrizione**: Il contenuto corrispondente alla localizzazione specificata. Se la localizzazione non viene trovata, viene restituito il contenuto della localizzazione predefinita.

## Esempio di utilizzo

### Utilizzo base

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.ENGLISH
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
  Locales.SPANISH
);

console.log(content); // Output: "Hello" (contenuto della localizzazione predefinita)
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
  - Quando la `locale` non è trovata in `languageContent`, la funzione restituisce il contenuto per la localizzazione predefinita.
- **Contenuto Linguistico Incompleto:**
  - Se una localizzazione è definita parzialmente, la funzione non unisce i contenuti. Recupera strettamente il valore della localizzazione specificata o ricade su quella predefinita.
- **Applicazione di TypeScript:**
  - Se le localizzazioni in `languageContent` non corrispondono alla configurazione del progetto, TypeScript imporrà che tutte le localizzazioni richieste siano definite, garantendo che il contenuto sia completo e sicuro dal punto di vista del tipo.
