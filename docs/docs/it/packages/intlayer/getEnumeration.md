---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: Documentazione della funzione getEnumeration | intlayer
description: "Usa getEnumeration (alias enu) per scegliere il contenuto corrispondente a una quantità da un oggetto di enumerazione, in base alle sue condizioni."
keywords:
  - getEnumeration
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
  - getEnumeration
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Storia iniziale"
author: aymericzip
---

# Documentazione: Funzione `getEnumeration` in `intlayer`

## Descrizione

La funzione `getEnumeration` recupera il contenuto corrispondente a una quantità specifica basata su condizioni predefinite in un oggetto di enumerazione. Le condizioni sono definite come chiavi e la loro priorità è determinata dall'ordine nell'oggetto.

Per maggiori dettagli su come dichiarare le enumerazioni, consulta la [documentazione Enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/enumeration.md).

- [documentazione Enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/enumeration.md)

## Parametri

- `enumerationContent: QuantityContent<Content>`
  - **Descrizione**: Un oggetto in cui le chiavi rappresentano condizioni (es. `<=`, `<`, `>=`, `=`) e i valori rappresentano il contenuto corrispondente. L'ordine delle chiavi definisce la priorità di corrispondenza.
  - **Tipo**: `QuantityContent<Content>`
    - `Content` può essere di qualsiasi tipo.

- `quantity: number`
  - **Descrizione**: Il valore numerico usato per confrontarsi con le condizioni in `enumerationContent`.
  - **Tipo**: `number`

## Ritorna

- **Tipo**: `Content`
- **Descrizione**: Il contenuto corrispondente alla prima condizione corrispondente in `enumerationContent`. Se non viene trovata alcuna corrispondenza, il comportamento predefinito dipende dall'implementazione (ad esempio, errore o contenuto di fallback).

## Esempio di utilizzo

### Utilizzo base

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getEnumeration } from "intlayer";

const content = getEnumeration(
  {
    "<=-2.3": "Hai meno di -2.3",
    "<1": "Hai meno di uno",
    "2": "Hai due",
    ">=3": "Hai tre o più",
  },
  2
);

console.log(content); // Output: "Hai due"
```

### Priorità delle condizioni

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getEnumeration } from "intlayer";

const content = getEnumeration(
  {
    "<4": "Hai meno di quattro",
    "=2": "Hai due",
  },
  2
);

console.log(content); // Output: "Hai meno di quattro"
```

## Casi limite

- **Nessuna condizione corrispondente:**
  - Se nessuna condizione corrisponde, la funzione restituisce il contenuto della chiave `fallback`, oppure `undefined` se non esiste.

- **Condizioni ambigue:**
  - Se le condizioni si sovrappongono, la prima condizione corrispondente (in base all'ordine dell'oggetto) ha la precedenza. Le chiavi intere come `"2"` vengono valutate per prime (ordine delle chiavi JavaScript): scrivi `"=2"` per mantenere il tuo ordine.

- **Chiavi non valide:**
  - La funzione presume che tutte le chiavi in `enumerationContent` siano valide e analizzabili come condizioni. Chiavi non valide o formattate in modo errato possono portare a comportamenti imprevisti.

- **Applicazione di TypeScript:**
  - La funzione garantisce che il tipo `Content` sia coerente tra tutte le chiavi, permettendo la sicurezza del tipo nel contenuto recuperato.

## Note

- L'utility `findMatchingCondition` viene utilizzata per determinare la condizione appropriata in base alla quantità fornita.
