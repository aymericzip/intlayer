---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: Documentação da Função getTranslation | intlayer
description: "Use getTranslation para escolher o conteúdo de um locale em um mapa de traduções, com um locale de fallback opcional."
keywords:
  - getTranslation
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
  - getTranslation
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Remoção dos exports obsoletos"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Histórico inicial"
author: aymericzip
---

# Documentação: Função `getTranslation` em `intlayer`

## Descrição

A função `getTranslation` (o equivalente em tempo de execução de `t`) recupera o conteúdo de um local específico de um conjunto de conteúdo de idioma personalizável. Se não o encontrar, retorna o conteúdo do local `fallback`, ou `undefined` quando nenhum é passado.

Para mais detalhes sobre como declarar traduções, consulte a [documentação de Tradução](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/translation.md).

- [documentação de Tradução](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/translation.md)

## Parâmetros

- `languageContent: CustomizableLanguageContent<Content>`
  - **Descrição**: Um objeto contendo traduções para vários locais. Cada chave representa um local, e seu valor é o conteúdo correspondente.
  - **Tipo**: `CustomizableLanguageContent<Content>`
    - `Content` pode ser qualquer tipo, com padrão `string`.

- `locale: Locales`
  - **Descrição**: O local para o qual o conteúdo deve ser recuperado.
  - **Tipo**: `Locales`

- `fallback?: Locales`
  - **Descrição**: O local a usar quando `locale` não tem conteúdo.
  - **Tipo**: `Locales`

## Retorno

- **Tipo**: `Content`
- **Descrição**: O conteúdo do local especificado ou, na falta dele, do local `fallback`.

## Exemplo de Uso

### Uso Básico

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.FRENCH
);

console.log(content); // Saída: "Bonjour"
```

### Localização Ausente:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.SPANISH,
  Locales.ENGLISH
);

console.log(content); // Saída: "Hello" (conteúdo do locale de fallback)
```

### Usando Tipos de Conteúdo Personalizados:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const customContent = getTranslation<Record<string, string>>(
  {
    en: { greeting: "Hello" },
    fr: { greeting: "Bonjour" },
  },
  Locales.FRENCH
);

console.log(customContent.greeting); // Saída: "Bonjour"
```

## Casos Especiais

- **Localização Não Encontrada:**
  - Quando o `locale` (nem o idioma base, `fr` para `fr-CA`) não está em `languageContent`, a função retorna o conteúdo do local `fallback`.
- **Conteúdo de Idioma Incompleto:**
  - Objetos parciais são mesclados em profundidade com o idioma base e o local `fallback`.
- **Aplicação do TypeScript:**
  - Se os locales em `languageContent` não corresponderem à configuração do projeto, o TypeScript exigirá que todos os locales necessários sejam definidos, garantindo que o conteúdo seja completo e seguro em termos de tipos.
