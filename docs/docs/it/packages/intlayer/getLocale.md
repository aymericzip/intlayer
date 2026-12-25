---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Documentazione della funzione getLocale | intlayer
description: "Usa getLocale per rilevare la locale di una richiesta dal cookie o dagli header, con fallback sulla locale predefinita."
keywords:
  - getLocale
  - traduzione
  - Intlayer
  - intlayer
  - Internazionalizzazione
  - Documentazione
slugs:
  - doc
  - packages
  - intlayer
  - getLocale
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Init doc"
author: aymericzip
---

# Documentazione della funzione getLocale

La funzione `getLocale` rileva la locale di una richiesta. Legge la locale memorizzata (cookie o header), poi `Accept-Language`, altrimenti usa la locale predefinita. Per leggere la locale da un URL o un percorso, usa [`getLocaleFromPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/packages/intlayer/exports.md).

## Utilizzo

```ts
import { getLocale } from "intlayer";

const locale = await getLocale({
  getHeader: (name) => request.headers.get(name),
});

// Output: 'fr'
```

## Parametri

| Parametro   | Tipo                                            | Descrizione                                          |
| ----------- | ----------------------------------------------- | ---------------------------------------------------- |
| `getHeader` | `(name: string) => string \| null \| undefined` | Legge un header della richiesta per nome. Opzionale. |
| `getCookie` | `(name: string) => string \| null \| undefined` | Legge un cookie della richiesta per nome. Opzionale. |

## Restituisce

Una `Promise` che risolve la locale rilevata, o quella predefinita.
