---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: "Documentação da função validatePrefix | intlayer"
description: "Use validatePrefix para verificar se um segmento de URL é um prefixo de locale válido segundo a sua configuração Intlayer."
keywords:
  - validatePrefix
  - translation
  - Intlayer
  - intlayer
  - Internacionalização
  - Documentação
slugs:
  - doc
  - packages
  - intlayer
  - validatePrefix
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Documentação inicial"
author: aymericzip
---

# Documentação da função validatePrefix

A função `validatePrefix` verifica se um segmento de URL é um prefixo de locale válido segundo a configuração.

## Uso

```ts
import { validatePrefix } from "intlayer";

validatePrefix("fr");
// Saída: { isValid: true, localePrefix: "fr" }

validatePrefix("de");
// Saída: { isValid: false, localePrefix: undefined }
```

## Parâmetros

| Parâmetro | Tipo     | Descrição                                                                                                                 |
| --------- | -------- | ------------------------------------------------------------------------------------------------------------------------- |
| `locale`  | `string` | O segmento a verificar, sem barras (`'fr'`). Um segundo argumento opcional substitui `locales`, `defaultLocale` e `mode`. |

## Retorno

Um objeto `{ isValid, localePrefix }`. `isValid` é sempre `true` nos modos `no-prefix` e `search-params`, e para segmentos que não parecem um código de locale.
