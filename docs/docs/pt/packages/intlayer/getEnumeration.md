---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: Documentação da Função getEnumeration | intlayer
description: "Use getEnumeration (alias enu) para escolher o conteúdo que corresponde a uma quantidade em um objeto de enumeração, conforme suas condições."
keywords:
  - getEnumeration
  - tradução
  - Intlayer
  - intlayer
  - Internacionalização
  - Documentação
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
    changes: "Histórico inicial"
author: aymericzip
---

# Documentação: Função `getEnumeration` em `intlayer`

## Descrição

A função `getEnumeration` recupera o conteúdo correspondente a uma quantidade específica com base em condições predefinidas em um objeto de enumeração. As condições são definidas como chaves, e sua prioridade é determinada pela ordem no objeto.

Para mais detalhes sobre como declarar enumerações, consulte a [documentação de Enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/enumeration.md).

- [documentação de Enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/enumeration.md)

## Parâmetros

- `enumerationContent: QuantityContent<Content>`
  - **Descrição**: Um objeto onde as chaves representam condições (por exemplo, `<=`, `<`, `>=`, `=`) e os valores representam o conteúdo correspondente. A ordem das chaves define a prioridade de correspondência.
  - **Tipo**: `QuantityContent<Content>`
    - `Content` pode ser qualquer tipo.

- `quantity: number`
  - **Descrição**: O valor numérico usado para corresponder às condições em `enumerationContent`.
  - **Tipo**: `number`

## Retorno

- **Tipo**: `Content`
- **Descrição**: O conteúdo correspondente à primeira condição que coincidir em `enumerationContent`. Se nenhuma correspondência for encontrada, o comportamento padrão dependerá da implementação (por exemplo, erro ou conteúdo alternativo).

## Exemplo de Uso

### Uso Básico

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getEnumeration } from "intlayer";

const content = getEnumeration(
  {
    "<=-2.3": "Você tem menos que -2.3",
    "<1": "Você tem menos que um",
    "2": "Você tem dois",
    ">=3": "Você tem três ou mais",
  },
  2
);

console.log(content); // Saída: "Você tem dois"
```

### Prioridade das Condições

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getEnumeration } from "intlayer";

const content = getEnumeration(
  {
    "<4": "Você tem menos que quatro",
    "=2": "Você tem dois",
  },
  2
);

console.log(content); // Saída: "Você tem menos que quatro"
```

## Casos Especiais

- **Nenhuma Condição Correspondente:**
  - Se nenhuma condição corresponder, a função retorna o conteúdo da chave `fallback`, ou `undefined` quando não houver.

- **Condições Ambíguas:**
  - Se as condições se sobrepuserem, a primeira condição correspondente (com base na ordem do objeto) terá precedência. Chaves inteiras como `"2"` são avaliadas primeiro (ordem de chaves do JavaScript): escreva `"=2"` para manter a sua ordem.

- **Chaves Inválidas:**
  - A função assume que todas as chaves em `enumerationContent` são válidas e podem ser interpretadas como condições. Chaves inválidas ou com formato incorreto podem levar a comportamentos inesperados.

- **Aplicação do TypeScript:**
  - A função garante que o tipo `Content` seja consistente em todas as chaves, permitindo segurança de tipo no conteúdo recuperado.

## Notas

- A utilidade `findMatchingCondition` é usada para determinar a condição apropriada com base na quantidade fornecida.
