---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Documentação da função getLocale | intlayer
description: "Use getLocale para detectar a locale de um pedido a partir do cookie ou dos headers, com fallback para a sua locale padrão."
keywords:
  - getLocale
  - tradução
  - Intlayer
  - intlayer
  - Internacionalização
  - Documentação
slugs:
  - doc
  - packages
  - intlayer
  - getLocale
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Inicialização da documentação"
author: aymericzip
---

# Documentação da função getLocale

A função `getLocale` detecta a locale de um pedido. Lê a locale armazenada (cookie ou header), depois `Accept-Language` e, por fim, usa a locale padrão. Para ler a locale de uma URL ou de um caminho, use [`getLocaleFromPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/packages/intlayer/exports.md).

## Uso

```ts
import { getLocale } from "intlayer";

const locale = await getLocale({
  getHeader: (name) => request.headers.get(name),
});

// Output: 'fr'
```

## Parâmetros

| Parâmetro   | Tipo                                            | Descrição                                   |
| ----------- | ----------------------------------------------- | ------------------------------------------- |
| `getHeader` | `(name: string) => string \| null \| undefined` | Lê um header do pedido pelo nome. Opcional. |
| `getCookie` | `(name: string) => string \| null \| undefined` | Lê um cookie do pedido pelo nome. Opcional. |

## Retorno

Uma `Promise` que resolve a locale detectada, ou a locale padrão.
