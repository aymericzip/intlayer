---
createdAt: 2024-08-11
updatedAt: 2026-12-26
priority: 8
title: "Conteúdo traduzido: a função t()"
description: "Declare traduções por locale com a função t() do Intlayer, com tipagem que aponta os locales ausentes no build."
keywords:
  - Tradução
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
  - translation
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Os exemplos JSON usam a chave `$t`, que substitui `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Histórico inicial"
author: aymericzip
---

# Tradução

## Definindo Traduções

`t` declara conteúdo em vários idiomas. O TypeScript gera um erro se faltar uma tradução.

Exemplo:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

interface Content {
  welcomeMessage: string;
}

export default {
  key: "multi-lang",
  content: {
    welcomeMessage: t({
      en: "Welcome to our application",
      fr: "Bienvenue dans notre application",
      es: "Bienvenido a nuestra aplicación",
    }),
  },
} satisfies Dictionary<Content>;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "multi-lang",
  "content": {
    "welcomeMessage": {
      "$t": {
        "en": "Welcome to our application",
        "fr": "Bienvenue dans notre application",
        "es": "Bienvenido a nuestra aplicación"
      }
    }
  }
}
```

> Nos arquivos `.content.json` e `.content.yaml`, a chave `$t` declara uma tradução, como `t()` faz em TypeScript. Veja [Nós de conteúdo em JSON e YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md#nos-de-conteudo-em-json-e-yaml).

## Configuração para Locales

Defina os idiomas suportados em `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

## Usando Traduções em Componentes React

<Tabs group="framework">
  <Tab label="React" value="react">

Em componentes React, com `react-intlayer`:

```jsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

O componente renderiza a tradução do locale atual.

  </Tab>
  <Tab label="Next.js" value="nextjs">

Com `next-intlayer`, em React Server Components ou Client Components. Exemplo de Client Component:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Em componentes Vue, com `vue-intlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const content = useIntlayer("multi-lang");
</script>

<template>
  <div>
    <p>{{ content.welcomeMessage }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

O hook retorna uma store do Svelte. Em componentes Svelte, com `svelte-intlayer`:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("multi-lang");
</script>

<div>
  <p>{$content.welcomeMessage}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Em componentes Preact, com `preact-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Em componentes SolidJS, com `solid-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const MyComponent: Component = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Em componentes Angular, com `angular-intlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-my-component",
  template: `
    <div>
      <p>{{ content().welcomeMessage }}</p>
    </div>
  `,
})
export class MyComponent {
  content = useIntlayer("multi-lang");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Com `vanilla-intlayer`, inscreva-se nas mudanças de conteúdo:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("multi-lang").onChange((newContent) => {
  document.getElementById("welcome-message")!.textContent = String(
    newContent.welcomeMessage
  );
});

// Initial render
document.getElementById("welcome-message")!.textContent = String(
  content.welcomeMessage
);
```

  </Tab>
</Tabs>

## Perguntas Frequentes

<FAQ>

<Question title="O que acontece se faltar uma tradução para um locale no Intlayer?">

O TypeScript aponta um erro para qualquer locale obrigatório ausente. Por padrão, todos os locales em `locales` são obrigatórios, e você pode reduzir a lista com `requiredLocales` ou afrouxar a verificação com `strictMode`. Em tempo de execução, o Intlayer recorre ao locale padrão, então o usuário continua vendo conteúdo. Consulte a [referência de configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md).

</Question>

<Question title="A função `t()` do Intlayer consegue traduzir objetos e arrays, e não só strings?">

Sim. Cada locale de um nó `t()` pode conter uma string, um objeto, um array ou outro nó de conteúdo como `plural()` ou `gender()`. Mantenha o mesmo formato em todos os locales para que o valor lido no componente continue tipado. Em objetos parcialmente traduzidos, o Intlayer preenche as chaves que faltam a partir do locale de fallback.

</Question>

<Question title="Como lidar com variantes regionais como `en-GB` ou `fr-CA` no Intlayer?">

Declare o locale regional em `locales` e adicione a chave dele em `t()`. O Intlayer procura primeiro o locale exato (`en-GB`), depois o idioma base (`en`) e por fim o locale padrão. Com conteúdo em objeto, uma entrada regional pode listar apenas as chaves que diferem, e as demais vêm de `en`. Se a variante for um locale obrigatório, o TypeScript continua esperando a chave dela.

</Question>

</FAQ>
