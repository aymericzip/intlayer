---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Conteúdo de arquivo: incorporar arquivos externos"
description: "Incorpore arquivos externos como markdown ou texto nos dicionários do Intlayer com a função file(), sincronizados com o arquivo de origem."
keywords:
  - Arquivo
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
  - file
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Os exemplos JSON usam a chave `$file`, que substitui `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Histórico inicial"
author: aymericzip
---

# Conteúdo de Arquivo / Incorporação de Arquivos no Intlayer

A função `file()` incorpora um arquivo externo num dicionário. O Intlayer conhece o arquivo de origem, por isso funciona com o Editor Visual e o Studio do Intlayer.

## Como Funciona a Incorporação de Arquivos

Ao contrário de `import`, `require` ou `fs`, `file` liga o arquivo ao dicionário. O Intlayer rastreia-o e atualiza o conteúdo quando você edita o arquivo, o que se integra melhor com o Editor Visual e o Studio.

## Configurando o Conteúdo do Arquivo

Chame `file()` num arquivo de conteúdo:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, type Dictionary } from "intlayer";

const myFileContent = {
  key: "my-key",
  content: {
    myFile: file("./path/to/file.txt"),
  },
} satisfies Dictionary;

export default myFileContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myFile": {
      "$file": "./path/to/file.txt",
    },
  },
}
```

> Nos arquivos `.content.json` e `.content.yaml`, a chave `$file` contém o caminho do arquivo, como `file()` faz em TypeScript. Veja [Nós de conteúdo em JSON e YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md#nos-de-conteudo-em-json-e-yaml).

## Usando Conteúdo de Arquivo no React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Leia-o com `useIntlayer` de `react-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Num Client Component, leia-o com `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Leia-o com `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myFile } = useIntlayer("my-key");
</script>

<template>
  <div>
    <pre>{{ myFile }}</pre>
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
  <pre>{$content.myFile}</pre>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Leia-o com `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Leia-o com `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const FileComponent: Component = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Leia-o com `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-file",
  template: `
    <div>
      <pre>{{ content().myFile }}</pre>
    </div>
  `,
})
export class FileComponent {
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
  document.getElementById("file-content")!.textContent = newContent.myFile;
});

// Initial render
document.getElementById("file-content")!.textContent = content.myFile;
```

  </Tab>
</Tabs>

## Exemplo de Markdown Multilíngue

Combine `file` com `t()` e `md()` para declarar um arquivo Markdown editável por idioma:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, t, md, type Dictionary } from "intlayer";

const myMultilingualContent = {
  key: "my-multilingual-key",
  content: {
    myContent: md(
      t({
        pt: file("src/components/test.pt.md"),
        en: file("src/components/test.en.md"),
        fr: file("src/components/test.fr.md"),
        es: file("src/components/test.es.md"),
      })
    ),
  },
} satisfies Dictionary;

export default myMultilingualContent;
```

O conteúdo segue o idioma do usuário. O Editor Visual e o Studio reconhecem que ele vem desses arquivos Markdown e os mantêm editáveis.

## Diferentes tipos de caminhos

`file` aceita três tipos de caminho:

- `file("./path/to/file.txt")` - Caminho relativo ao arquivo atual
- `file("path/to/file.txt")` - Caminho relativo ao diretório raiz do projeto
- `file("/users/username/path/to/file.txt")` - Caminho absoluto

## Como o Intlayer Trata o Conteúdo de Arquivos

`file` lê o arquivo com o módulo `fs` do Node.js e o insere no dicionário. Com o Editor Visual ou o Studio, o Intlayer rastreia a ligação entre os dois e assim pode:

- Reconheça que o conteúdo se origina de um arquivo específico.
- Atualize automaticamente o conteúdo do dicionário quando o arquivo vinculado for editado.
- Garantir a sincronização entre o arquivo e o dicionário, preservando a integridade do conteúdo.

## Perguntas Frequentes

<FAQ>

<Question title="A função `file()` do Intlayer funciona no navegador?">

Sim, porque o navegador nunca lê o arquivo. `file()` é executada no Node.js quando o Intlayer gera seus dicionários: ela lê o arquivo como texto UTF-8 e armazena esse texto no dicionário. Seu componente React, Vue ou Svelte recebe uma string, sem módulo `fs` nem loader de bundler no cliente.

</Question>

<Question title="O que acontece se o arquivo passado para `file()` não existir?">

A declaração de conteúdo falha ao carregar com um erro `File not found` na saída do build, e o dicionário dela não é gerado a partir desse arquivo. Verifique como o caminho está escrito: `./` e `../` são resolvidos a partir do arquivo de conteúdo, um caminho sem eles é resolvido a partir da raiz do projeto, e um caminho absoluto só funciona em máquinas com a mesma estrutura de pastas.

</Question>

<Question title="Arquivos grandes carregados com `file()` aumentam o tamanho do meu bundle?">

Sim, o texto do arquivo passa a fazer parte do dicionário, então um artigo longo pesa o mesmo que se você o tivesse escrito inline, uma vez por idioma. Para documentos longos, defina `importMode: 'dynamic'` no dicionário para carregá-lo sob demanda e apenas para o locale atual. Consulte [otimização de bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/bundle_optimization.md).

</Question>

</FAQ>

## Recursos Adicionais

- [Documentação do Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md)
- [Documentação do React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_create_react_app.md)
- [Documentação do Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_15.md)
- [Documentação de Conteúdo Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/markdown.md)
- [Documentação do Conteúdo de Tradução](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/translation.md)
