---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Documentazione della funzione validatePrefix | intlayer
description: "Usa validatePrefix per verificare se un segmento di URL è un prefisso locale valido secondo la configurazione Intlayer."
keywords:
  - validatePrefix
  - traduzione
  - Intlayer
  - intlayer
  - Internazionalizzazione
  - Documentazione
slugs:
  - doc
  - packages
  - intlayer
  - validatePrefix
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Documentazione iniziale"
author: aymericzip
---

# Documentazione della funzione validatePrefix

La funzione `validatePrefix` verifica se un segmento di URL è un prefisso locale valido secondo la configurazione.

## Utilizzo

```ts
import { validatePrefix } from "intlayer";

validatePrefix("fr");
// Output: { isValid: true, localePrefix: "fr" }

validatePrefix("de");
// Output: { isValid: false, localePrefix: undefined }
```

## Parametri

| Parametro | Tipo     | Descrizione                                                                                                                      |
| --------- | -------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `locale`  | `string` | Il segmento da verificare, senza barre (`'fr'`). Un secondo argomento opzionale sovrascrive `locales`, `defaultLocale` e `mode`. |

## Restituisce

Un oggetto `{ isValid, localePrefix }`. `isValid` è sempre `true` nelle modalità `no-prefix` e `search-params`, e per i segmenti che non somigliano a un codice locale.
