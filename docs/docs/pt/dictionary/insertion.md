---
createdAt: 2025-03-13
updatedAt: 2026-12-22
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

No Intlayer, o conteúdo de inserção é realizado através da função `insertion`, que identifica campos de espaço reservado em uma string (como `{{name}}` ou `{{age}}`) que podem ser substituídos dinamicamente em tempo de execução. Essa abordagem permite criar strings flexíveis, semelhantes a templates, onde partes específicas do conteúdo são determinadas pelos dados fornecidos pela sua aplicação.

Quando integrado com React Intlayer ou Next Intlayer, você pode simplesmente fornecer o objeto de dados contendo os valores para cada espaço reservado, e o Intlayer renderizará automaticamente o conteúdo com os espaços substituídos.

## Configurando Conteúdo de Inserção

Para configurar conteúdo de inserção no seu projeto Intlayer, crie um módulo de conteúdo que inclua suas definições de inserção.

<Tabs>
  <Tab label="Envolvimento Manual" value="manual-wrapping">
    Use a função `insert` para declarar explicitamente o conteúdo de inserção.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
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
    Se a string contiver indicadores de inserção comuns (como `{{name}}`), o Intlayer irá transformá-la automaticamente.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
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

Para utilizar conteúdo de inserção dentro de um componente React, importe e use o hook `useIntlayer` do pacote `react-intlayer`. Este hook recupera o conteúdo para a chave especificada e permite que você passe um objeto que mapeia cada placeholder no seu conteúdo para o valor que deseja exibir.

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

Para informações mais detalhadas sobre configuração e uso, consulte os seguintes recursos:

- [Documentação do Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md)
- [Documentação React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_create_react_app.md)
- [Documentação Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_15.md)

Estes recursos oferecem mais informações sobre a configuração e uso do Intlayer em diversos ambientes e frameworks.
