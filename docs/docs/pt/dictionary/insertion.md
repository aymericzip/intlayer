---
createdAt: 2025-03-13
updatedAt: 2026-12-25
priority: 8
title: "Inserção: variáveis no conteúdo traduzido"
description: "Insira valores dinâmicos em textos traduzidos com o nó insert() do Intlayer e {{placeholders}}, tipados a partir da sua declaração de conteúdo."
keywords:
  - Inserção
  - Conteúdo Dinâmico
  - Espaços Reservados
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - insertion
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Os exemplos JSON usam a chave `$insert`, que substitui `nodeType`"
  - version: 8.0.0
    date: 2026-01-18
    changes: "Decoração automática do conteúdo de inserção"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Histórico inicial"
author: aymericzip
---

# Conteúdo de Inserção / Inserção no Intlayer

## Como a Inserção Funciona

A função `insert` marca placeholders numa string, como `{{name}}` ou `{{age}}`, que a sua aplicação preenche em runtime.

Com React Intlayer ou Next Intlayer, passe um objeto com um valor para cada placeholder. O Intlayer renderiza a string com eles substituídos.

## Configurando Conteúdo de Inserção

Declare as inserções num módulo de conteúdo.

<Tabs>
  <Tab label="Envolvimento Manual" value="manual-wrapping">
    Declare a inserção com a função `insert`.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { insert, type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: insert(
          "Hello, my name is {{name}} and I am {{age}} years old!"
        ),
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": {
          "$insert": "Hello, my name is {{name}} and I am {{age}} years old!",
        },
      },
    }
    ```

  </Tab>
  <Tab label="Detecção Automática" value="automatic-detection">
    O Intlayer transforma automaticamente strings com indicadores de inserção como `{{name}}`.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: "Hello, my name is {{name}} and I am {{age}} years old!",
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": "Hello, my name is {{name}} and I am {{age}} years old!",
      },
    }
    ```

  </Tab>
</Tabs>

> Nos arquivos `.content.json` e `.content.yaml`, a chave `$insert` declara uma inserção, como `insert()` faz em TypeScript. O valor dela é uma string ou um nó que produz uma, como `{ "$insert": { "$t": { … } } }`. Veja [Nós de conteúdo em JSON e YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md#nos-de-conteudo-em-json-e-yaml).

## Usando Conteúdo de Inserção com React Intlayer

Num componente React, leia a chave com `useIntlayer` de `react-intlayer` e chame a inserção com um objeto que associe cada placeholder ao seu valor.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const InsertionComponent: FC = () => {
  const { myInsertion } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Saída: "Hello, my name is John and I am 30 years old!" */
          myInsertion({ name: "John", age: "30" })
        }
      </p>
      <p>
        {
          /* Você pode reutilizar a mesma inserção com valores diferentes */
          myInsertion({ name: "Alice", age: "25" })
        }
      </p>
    </div>
  );
};

export default InsertionComponent;
```

## Recursos Adicionais

Documentação relacionada:

- [Documentação do Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md)
- [Documentação React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_create_react_app.md)
- [Documentação Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_15.md)
