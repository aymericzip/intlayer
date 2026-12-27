---
createdAt: 2025-04-18
updatedAt: 2026-12-26
priority: 8
title: "Arquivos de declaração de conteúdo por locale"
description: Descubra como declarar conteúdo por localidade no Intlayer. Siga a documentação para entender os diferentes formatos e casos de uso.
keywords:
  - Internacionalização
  - Documentação
  - Intlayer
  - Por-Localidade
  - TypeScript
  - JavaScript
slugs:
  - doc
  - concept
  - per-locale-file
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Histórico inicial"
author: aymericzip
---

# Declaração de Conteúdo `Por Localidade` no Intlayer

O Intlayer suporta duas formas de declarar conteúdo multilíngue:

- Arquivo único com todas as traduções
- Um arquivo por localidade (formato por-localidade)

Isto permite:

- Migração fácil a partir de outras ferramentas de i18n
- Suporte para fluxos de trabalho de tradução automatizados
- Organização clara das traduções em arquivos separados, específicos por localidade

## Arquivo Único com Múltiplas Traduções

Use este formato quando:

- Iteração rápida no código.
- Integração perfeita com o Studio.

Defina o campo `locale` para escrever um ficheiro por idioma:

```tsx fileName="hello-world.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```js fileName="hello-world.content.cjs" contentDeclarationFormat="commonjs"
const { t } = require("intlayer");

/** @type {import('intlayer').Dictionary} */
// Conteúdo do olá mundo com traduções multilíngues
const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
};

module.exports = helloWorldContent;
```

```json5 fileName="hello-world.pt.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "pt", // Importante
  "content": {
    "multilingualContent": "Título do meu componente",
  },
}
```

```json fileName="hello-world.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "en": "Title of my component",
        "es": "Título de mi componente"
      }
    }
  }
}
```

> Importante: o campo `locale` indica ao Intlayer o idioma do ficheiro.

> Nota: em ambos os formatos, o nome do ficheiro tem de corresponder a `*.content.{ts,tsx,js,jsx,mjs,cjs,json}`. O sufixo `.[locale]` é apenas uma convenção opcional.

### Configuração Global para Arquivos por Localidade

Defina o locale padrão dos ficheiros por idioma em `intlayer.config.ts`:

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    locale: Locales.ENGLISH,
  },
};

export default config;
```

Esses ficheiros passam a ser em inglês por padrão, incluindo os `.content` gerados pelo comando `extract` e pelo compilador. (Consulte [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md), [Extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/extract.md).)

- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md)

## Formato Por Localidade

Ideal para:

- Você deseja versionar ou sobrescrever traduções de forma independente.
- Você está integrando fluxos de trabalho de tradução automática ou humana.

Recomendado na maioria dos casos: todas as traduções ficam num só lugar.

```tsx fileName="hello-world.en.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH, // Importante
  content: { multilingualContent: "Título do meu componente" },
} satisfies Dictionary;

export default helloWorldContent;
```

```tsx fileName="hello-world.es.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.SPANISH, // Importante
  content: { multilingualContent: "Título de mi componente" },
} satisfies Dictionary;

export default helloWorldContent;
```

```json5 fileName="hello-world.es.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "es", // Importante
  "content": {
    "multilingualContent": "Título de mi componente",
  },
}
```

> Ideal com o editor visual do Intlayer, ou se gere as traduções no código.

## Misturando Formatos

Pode combinar os dois formatos para a mesma chave de conteúdo. Por exemplo:

- Declare seu conteúdo base estaticamente em um arquivo como index.content.ts.
- Adicione ou substitua traduções específicas em arquivos separados, como index.fr.content.ts ou index.content.json.

Útil quando:

- Você deseja definir a estrutura inicial do conteúdo no código.
- Você planeja enriquecer ou completar traduções posteriormente usando o Studio ou ferramentas automatizadas.

```bash codeFormat="typescript"
.
└── Components
    └── MyComponent
        ├── index.content.ts
        ├── index.content.json
        └── index.ts
```

### Exemplo

Um ficheiro por idioma e um multilingue com a mesma chave:

```tsx fileName="Components/MyComponent/index.content.ts"
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH,
  content: {
    multilingualContent: "Título do meu componente",
    projectName: "Meu projeto",
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```json fileName="Components/MyComponent/index.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "fr": "Titre de mon composant",
        "es": "Título de mi componente"
      }
    }
  }
}
```

O Intlayer mescla automaticamente arquivos multilíngues e por localidade.

```tsx fileName="Components/MyComponent/index.ts"
import { getIntlayer, Locales } from "intlayer";

const intlayer = getIntlayer("hello-world"); // O locale padrão é INGLÊS, então ele retornará o conteúdo em INGLÊS

console.log(JSON.stringify(intlayer, null, 2));
// Resultado:
// {
//  "multilingualContent": "Título do meu componente",
//  "projectName": "Meu projeto"
// }

const spanishContent = getIntlayer("hello-world", Locales.SPANISH);

console.log(JSON.stringify(spanishContent, null, 2));
// Resultado:
// {
//  "multilingualContent": "Título de mi componente",
//  "projectName": "Meu projeto"
// }

const frenchContent = getIntlayer("hello-world", Locales.FRENCH);

console.log(JSON.stringify(frenchContent, null, 2));
// Resultado:
// {
//  "multilingualContent": "Titre de mon composant",
//  "projectName": "Meu projeto"
// }
```

### Geração Automática de Tradução

Use a [CLI do intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md) para preencher traduções em falta com o serviço que preferir.

- [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md)

## Perguntas Frequentes

<FAQ>

<Question title="O que acontece se faltar uma tradução em um arquivo de idioma no Intlayer?">

O campo ausente é lido do seu `defaultLocale`. Para um locale regional como `fr-CA`, o Intlayer tenta `fr` primeiro. Para gerar os valores que faltam em vez de usar o fallback, execute `npx intlayer fill`. Consulte o [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/fill.md).

</Question>

<Question title="Qual arquivo vence quando dois arquivos de conteúdo declaram a mesma chave e o mesmo campo?">

O Intlayer mescla todos os dicionários que compartilham uma chave, então campos diferentes são combinados. Para o mesmo campo, vence o dicionário com `priority` maior, e dicionários escritos à mão sobrescrevem os preenchidos automaticamente. Por padrão, os arquivos locais também sobrescrevem o conteúdo remoto. Consulte [mesclagem de dicionários](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md).

</Question>

</FAQ>
