---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Dokumentacja funkcji getLocale | intlayer
description: "Użyj getLocale, aby wykryć locale żądania na podstawie ciasteczka lub nagłówków, z powrotem do domyślnego locale."
keywords:
  - getLocale
  - tłumaczenie
  - Intlayer
  - intlayer
  - Internacjonalizacja
  - Dokumentacja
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

# Dokumentacja funkcji getLocale

Funkcja `getLocale` wykrywa locale żądania. Odczytuje zapisane locale (ciasteczko lub nagłówek), następnie `Accept-Language`, a w ostateczności używa domyślnego locale. Aby odczytać locale z adresu URL lub ścieżki, użyj [`getLocaleFromPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/intlayer/exports.md).

## Użycie

```ts
import { getLocale } from "intlayer";

const locale = await getLocale({
  getHeader: (name) => request.headers.get(name),
});

// Output: 'fr'
```

## Parametry

| Parametr    | Typ                                             | Opis                                                |
| ----------- | ----------------------------------------------- | --------------------------------------------------- |
| `getHeader` | `(name: string) => string \| null \| undefined` | Odczytuje nagłówek żądania po nazwie. Opcjonalne.   |
| `getCookie` | `(name: string) => string \| null \| undefined` | Odczytuje ciasteczko żądania po nazwie. Opcjonalne. |

## Zwraca

`Promise` zwracający wykryte locale lub domyślne locale.
