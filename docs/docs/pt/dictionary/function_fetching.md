---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 8
title: "Function fetching: carregar conteúdo de funções"
description: "Declare conteúdo do Intlayer a partir de funções síncronas ou assíncronas, por exemplo para buscar traduções de uma API no build."
keywords:
  - Busca por Função
  - Internacionalização
  - Documentação
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - function-fetching
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Histórico inicial"
author: aymericzip
---

# Busca por Função

Um campo de conteúdo pode ser uma função síncrona ou assíncrona. O Intlayer executa-a no build e guarda o resultado, que tem de ser um objeto JSON ou um valor simples, como string ou número.

> Aviso: a busca por função atualmente não está disponível em declarações de conteúdo JSON e em arquivos de declarações de conteúdo remotas.

## Declarações de Função

Uma função síncrona:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const functionContent = {
  key: "function-content",
  content: {
    text: () => "This is the content rendered by a function",
  },
} satisfies Dictionary;

export default functionContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "function-content",
  "content": {
    "text": "Este é o conteúdo renderizado por uma função"
  }
}
```

A função `text` retorna uma string. Renderize-a em React com um pacote interpretador como `react-intlayer`.

## Busca de Função Assíncrona

Uma função assíncrona pode buscar dados de uma fonte externa ou retornar dados simulados.

Esta simula uma requisição ao servidor:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { setTimeout } from "node:timers/promises";
import type { Dictionary } from "intlayer";

const fakeFetch = async (): Promise<string> => {
  // Aguarde 200ms para simular uma busca no servidor
  return await setTimeout(200).then(
    () => "Este é o conteúdo buscado do servidor"
  );
};

const asyncFunctionContent = {
  key: "async-function-content",
  content: { text: fakeFetch },
} satisfies Dictionary;

export default asyncFunctionContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
Não é possível buscar conteúdo de um arquivo JSON, use um arquivo .ts ou .js em vez disso
```

`fakeFetch` espera para imitar o tempo de resposta do servidor. O Intlayer executa-a e usa o resultado como conteúdo de `text`.

## Buscando Conteúdo Remoto

Também pode atribuir uma promise a um campo de conteúdo. O Intlayer aguarda-a ao construir os dicionários e insere o valor resolvido:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const remoteContent = {
  key: "remote-content",
  content: {
    externalContent: fetch("https://example.com").then((res) => res.json()),
  },
} satisfies Dictionary;

export default remoteContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
Não é possível buscar conteúdo de um arquivo JSON, use um arquivo .ts ou .js em vez disso
```

> A requisição é executada em tempo de build, portanto os dados buscados são um instantâneo embutido no dicionário. Reconstrua seus dicionários para atualizá-los.

## Usando Conteúdo Baseado em Função em Componentes React

Num componente React, chame `useIntlayer` de `react-intlayer` com o ID do conteúdo:

```typescript fileName="**/*.jsx" codeFormat={["typescript", "esm", "commonjs"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const functionContent = useIntlayer("function-content");
  const asyncFunctionContent = useIntlayer("async-function-content");

  return (
    <div>
      <p>{functionContent.text}</p>
      {/* Saída: Este é o conteúdo renderizado por uma função */}
      <p>{asyncFunctionContent.text}</p>
      {/* Saída: Este é o conteúdo obtido do servidor */}
    </div>
  );
};

export default MyComponent;
```
