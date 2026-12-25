---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Dokumentacja funkcji validatePrefix | intlayer
description: "Użyj validatePrefix, aby sprawdzić, czy segment adresu URL jest poprawnym prefiksem locale według konfiguracji Intlayer."
keywords:
  - validatePrefix
  - tłumaczenie
  - Intlayer
  - intlayer
  - Internacjonalizacja
  - Dokumentacja
slugs:
  - doc
  - packages
  - intlayer
  - validatePrefix
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Init doc"
author: aymericzip
---

# Dokumentacja funkcji validatePrefix

Funkcja `validatePrefix` sprawdza, czy segment adresu URL jest poprawnym prefiksem locale według konfiguracji.

## Użycie

```ts
import { validatePrefix } from "intlayer";

validatePrefix("fr");
// Output: { isValid: true, localePrefix: "fr" }

validatePrefix("de");
// Output: { isValid: false, localePrefix: undefined }
```

## Parametry

| Parametr | Typ      | Opis                                                                                                                 |
| -------- | -------- | -------------------------------------------------------------------------------------------------------------------- |
| `locale` | `string` | Sprawdzany segment, bez ukośników (`'fr'`). Opcjonalny drugi argument nadpisuje `locales`, `defaultLocale` i `mode`. |

## Zwraca

Obiekt `{ isValid, localePrefix }`. `isValid` ma zawsze wartość `true` w trybach `no-prefix` i `search-params` oraz dla segmentów, które nie wyglądają na kod locale.
