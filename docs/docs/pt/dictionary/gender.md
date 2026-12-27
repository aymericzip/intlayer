---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Conteúdo por gênero no Intlayer"
description: "Adapte as mensagens ao gênero do leitor com o nó gender() do Intlayer: variantes masculina, feminina e padrão declaradas em um só lugar."
keywords:
  - Conteúdo Baseado em Gênero
  - Renderização Dinâmica
  - Documentação
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - gender
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Os exemplos JSON usam a chave `$gender`, que substitui `nodeType`"
  - version: 5.7.2
    date: 2025-07-27
    changes: "Introdução de conteúdo baseado em gênero"
author: aymericzip
---

# Conteúdo Baseado em Gênero / Gênero no Intlayer

## Como o Gênero Funciona

A função `gender()` associa valores de gênero (`male`, `female`) a conteúdo. Com React Intlayer ou Next Intlayer, o gênero passado em tempo de execução seleciona o conteúdo correspondente.

## Configurando Conteúdo Baseado em Gênero

Declare as variantes de gênero num arquivo de conteúdo:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { gender, type Dictionary } from "intlayer";

const myGenderContent = {
  key: "my-key",
  content: {
    myGender: gender({
      male: "meu conteúdo para usuários do sexo masculino",
      female: "meu conteúdo para usuários do sexo feminino",
      fallback: "meu conteúdo quando o gênero não é especificado", // Opcional
    }),
  },
} satisfies Dictionary;

export default myGenderContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myGender": {
      "$gender": {
        "male": "meu conteúdo para usuários do sexo masculino",
        "female": "meu conteúdo para usuários do sexo feminino",
        "fallback": "meu conteúdo quando o gênero não é especificado", // Opcional
      },
    },
  },
}
```

> Nos arquivos `.content.json` e `.content.yaml`, a chave `$gender` declara um nó de gênero, como `gender()` faz em TypeScript. Veja [Nós de conteúdo em JSON e YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md#nos-de-conteudo-em-json-e-yaml).

> Sem `fallback`, a última chave declarada é usada quando o gênero está ausente ou é desconhecido.

## Usando Conteúdo Baseado em Gênero com React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Chame o nó retornado por `useIntlayer` (de `react-intlayer`) com um gênero:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: my content for male users */
          myGender("male")
        }
      </p>
      <p>
        {
          /* Output: my content for female users */
          myGender("female")
        }
      </p>
      <p>
        {
          /* Output: my content for male users */
          myGender("m")
        }
      </p>
      <p>
        {
          /* Output: my content for female users */
          myGender("f")
        }
      </p>
      <p>
        {
          /* Output: my content when gender is not specified */
          myGender("")
        }
      </p>
      <p>
        {
          /* Output: my content when gender is not specified */
          myGender(undefined)
        }
      </p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Num Client Component, leia-o com `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Leia-o com `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myGender } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myGender("male") }}</p>
    <p>{{ myGender("female") }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Leia-o com `useIntlayer` e acesse a store com `$`:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-key");
</script>

<div>
  <p>{$content.myGender("male")}</p>
  <p>{$content.myGender("female")}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Leia-o com `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Leia-o com `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const GenderComponent: Component = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Leia-o com `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-gender",
  template: `
    <div>
      <p>{{ content().myGender("male") }}</p>
      <p>{{ content().myGender("female") }}</p>
    </div>
  `,
})
export class GenderComponent {
  content = useIntlayer("my-key");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Com `vanilla-intlayer`, leia-o com `useIntlayer`:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("gender-male")!.textContent =
    newContent.myGender("male");
  document.getElementById("gender-female")!.textContent =
    newContent.myGender("female");
});

// Initial render
document.getElementById("gender-male")!.textContent = content.myGender("male");
document.getElementById("gender-female")!.textContent =
  content.myGender("female");
```

  </Tab>
</Tabs>

## Perguntas Frequentes

<FAQ>

<Question title="Como lidar com um gênero não binário ou desconhecido no Intlayer?">

O nó `gender()` conhece `male`, `female` e `fallback`. Escreva uma frase neutra em termos de gênero em `fallback`, e ela será usada quando o gênero estiver ausente ou for desconhecido. Se o seu produto armazena mais valores e cada um precisa de um texto próprio, use um [nó `select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/select.md), que aceita qualquer caso de string.

</Question>

<Question title="Como traduzir mensagens com gênero para francês, espanhol e outros idiomas?">

Coloque `t()` dentro de cada caso de gênero. Os idiomas que não flexionam a frase repetem o mesmo texto:

```ts
welcome: gender({
  male: t({ en: "Welcome", fr: "Bienvenu" }),
  female: t({ en: "Welcome", fr: "Bienvenue" }),
  fallback: t({ en: "Welcome", fr: "Bienvenue à vous" }),
});
```

</Question>

<Question title="Posso combinar gênero com uma variável, como o nome do usuário?">

Sim. Declare cada caso com [`insert()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/insertion.md), por exemplo `female: insert("{{name}} updated her profile")`. No componente, selecione primeiro o gênero e depois passe os valores: `profileUpdate("female")({ name: "Alice" })`. Você também pode envolver `t()` dentro de `insert()` para traduzir cada caso.

</Question>

</FAQ>

## Recursos Adicionais

- [Documentação do Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md)
- [Documentação do React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_create_react_app.md)
- [Documentação do Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_15.md)
