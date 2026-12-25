---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Documentación de la función validatePrefix | intlayer
description: "Usa validatePrefix para comprobar si un segmento de URL es un prefijo de locale válido según tu configuración de Intlayer."
keywords:
  - validatePrefix
  - traducción
  - Intlayer
  - intlayer
  - Internacionalización
  - Documentación
slugs:
  - doc
  - packages
  - intlayer
  - validatePrefix
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Documento inicial"
author: aymericzip
---

# Documentación de la función validatePrefix

La función `validatePrefix` comprueba si un segmento de URL es un prefijo de locale válido según la configuración.

## Uso

```ts
import { validatePrefix } from "intlayer";

validatePrefix("fr");
// Output: { isValid: true, localePrefix: "fr" }

validatePrefix("de");
// Output: { isValid: false, localePrefix: undefined }
```

## Parámetros

| Parámetro | Tipo     | Descripción                                                                                                                  |
| --------- | -------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `locale`  | `string` | El segmento a comprobar, sin barras (`'fr'`). Un segundo argumento opcional sobrescribe `locales`, `defaultLocale` y `mode`. |

## Devuelve

Un objeto `{ isValid, localePrefix }`. `isValid` es siempre `true` en los modos `no-prefix` y `search-params`, y para segmentos que no parecen un código de locale.
