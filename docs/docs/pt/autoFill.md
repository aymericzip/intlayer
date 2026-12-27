---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Auto Fill: traduza automaticamente o conteúdo que falta"
description: "Use o auto fill do Intlayer para gerar as traduções que faltam a partir do seu locale de origem e gravá-las nos arquivos de conteúdo certos."
keywords:
  - Preenchimento Automático
  - Automação de Conteúdo
  - Conteúdo Dinâmico
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - auto-fill
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Substituir `dictionary.fill` pelo `fill` das regras de conteúdo. Os arquivos de mensagens (next-intl, i18next…) também são preenchidos"
  - version: 7.0.0
    date: 2025-10-23
    changes: "Renomear `fill` para `fill` e atualizar comportamento"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Adicionada configuração global. Adicionada variável `{{fileName}}`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Histórico inicial"
author: aymericzip
---

# Traduzir Traduções de Arquivo de Declaração de Conteúdo

Preencha automaticamente seus arquivos de declaração de conteúdo na CI para acelerar o desenvolvimento.

![O comando npx intlayer fill traduzindo um título para inglês, francês e espanhol](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

## Entender o comportamento

O comando `fill` tem dois modos, definidos com `--mode`:

- **Completo** (padrão): preenche apenas o conteúdo faltante de cada localidade, no arquivo atual ou no que você especificar. As traduções existentes são puladas.
- **Revisão**: preenche **todo** o conteúdo de cada localidade, no arquivo atual ou no que você especificar.

O comando `fill` processa seus arquivos locais de declaração de conteúdo, não o conteúdo remoto do Studio, que gerencia as próprias traduções.
Os arquivos de mensagens lidos pelas [regras de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) (next-intl, i18next, vue-i18n, react-intl, Lingui…) também são preenchidos, no próprio formato.

Os arquivos gerados ao lado de uma declaração de conteúdo trazem `filled` nos metadados do dicionário. O Intlayer não traduz esse arquivo novamente.

O Intlayer lê a instrução de autofill nesta ordem:

- Do seu `.content.{ts|js|json}` → instrução `fill`
- Do seu arquivo de configuração `intlayer.config.ts` → `fill` da regra de conteúdo do arquivo
- Será definido como `true` por padrão caso contrário

Para um arquivo de declaração de conteúdo por locale, cada um dos outros locales é escrito ao lado dele: `example.en.content.ts` gera `example.fr.content.json`, `example.es.content.json`…

## Comportamento Padrão

`fill` é `true` por padrão: `intlayer fill` escreve as traduções no próprio arquivo de conteúdo, a menos que a regra de conteúdo dele as envie para outro lugar. Você pode mudar isso:

### Opções de Configuração Global

1. **`fill: true` (padrão)** - Preenche automaticamente todas as localidades e edita o arquivo atual
2. **`fill: false`** - Desabilita preenchimento automático para este arquivo de conteúdo
3. **`fill: "./relative/path/to/file"`** - Escreve neste arquivo, resolvido a partir do arquivo atual, que não é alterado
4. **`fill: "/absolute/path/to/file"`** - Escreve neste arquivo, resolvido a partir da raiz do projeto (`baseDir` em `intlayer.config.ts`)
5. **`fill: "C:\\absolute\\path\\to\\file"`** - Escreve neste caminho absoluto do seu sistema operacional, dentro do projeto
6. **`fill: { [key in Locales]?: string }`** - Cria/atualiza o arquivo especificado para cada localidade

### Mudanças de Comportamento v7

Na v7, `autoFill` foi renomeado para `fill` e seu comportamento mudou:

- **`fill: true`** - Reescreve o arquivo atual com conteúdo preenchido para todas as localidades
- **`fill: "path/to/file"`** - Preenche o arquivo especificado sem modificar o arquivo atual
- **`fill: false`** - Desabilita preenchimento automático completamente

Com um caminho, os arquivos de declaração de conteúdo formam uma relação _mestre-escravo_: o arquivo principal (mestre) é a fonte da verdade. Depois de atualizá-lo, execute `intlayer fill` para aplicar as alterações aos arquivos derivados (preenchidos).

### Customização Por Localidade

Você também pode customizar o comportamento para cada localidade usando um objeto:

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // Recomendado: evita erros de tipo "Property 'pl' is missing" em t()
  },
  content: {
    content: "**/*.content.*",
    fill: {
      en: true, // Preenche e edita o arquivo atual para Inglês
      fr: "./translations/fr.json", // Cria arquivo separado para Francês
      pl: false, // Desativar o fill para polonês
    },
  },
};

export default config;
```

```ts fileName="src/components/example/example.content.ts"
import { Locales, type Dictionary } from "intlayer";

const exampleContent = {
  key: "example",
  locale: Locales.ENGLISH,
  fill: "./example.content.json",
  content: {
    contentExample: "Este é um exemplo de conteúdo",
  },
} satisfies Dictionary;

export default exampleContent;
```

O arquivo acima é um [arquivo de declaração de conteúdo por localidade](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/per_locale_file.md) que usa a instrução `fill`.

- [arquivo de declaração de conteúdo por localidade](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/per_locale_file.md)

Execute:

```bash packageManager="npm"
npx intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="yarn"
yarn intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="pnpm"
pnpm intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="bun"
bun x intlayer fill --file 'src/components/example/example.content.ts'
```

O Intlayer irá gerar automaticamente o arquivo de declaração derivado em `src/components/example/example.content.json`, preenchendo todos os locais que ainda não foram declarados no arquivo principal.

```json5 fileName="src/components/example/example.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "example",
  "content": {
    "contentExample": {
      "$t": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
  "filled": true,
}
```

Posteriormente, ambos os arquivos de declaração serão mesclados em um único dicionário, acessível usando o hook padrão `useIntlayer("example")` (react) / composable (vue).

## Configuração Global

Defina para onde vão as traduções com o campo `fill` das [regras de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) em `intlayer.config.ts`. `fill: true` é o padrão, `fill: false` desativa o fill.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH, Locales.FRENCH],
  },
  content: [
    {
      // Todos os arquivos .content: traduções escritas em outro arquivo
      content: "**/*.content.*",
      fill: ({ fileName }) => `./${fileName}Filled.content.ts`,
    },
    {
      // Arquivos de mensagens de uma biblioteca: um arquivo por locale
      format: "i18next",
      content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
    },
    {
      // Uma fonte somente leitura, com as traduções em outra pasta
      content: ({ key }) => `/vendor/en/${key}.json`,
      readOnly: true,
      fill: {
        fr: ({ key }) => `/locales/fr/${key}.json`,
        es: false, // Sem espanhol
      },
    },
  ],
};

export default config;
```

As traduções vão, nesta ordem, para o `fill` do arquivo de conteúdo, o `fill` da sua regra, o `content` da regra quando depende de `{{locale}}` e, caso contrário, para o mesmo arquivo.

## Formato do Arquivo Preenchido Automaticamente

O formato recomendado para arquivos de declaração preenchidos automaticamente é **JSON**, que ajuda a evitar restrições de formatação. No entanto, o Intlayer também suporta `.ts`, `.js`, `.mjs`, `.cjs` e outros formatos.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "./example.filled.content.ts",
  content: {
    // Seu conteúdo
  },
};
```

Isso irá gerar o arquivo em:

```
src/components/example/example.filled.content.ts
```

> A geração de arquivos `.js`, `.ts` e similares funciona da seguinte forma:
>
> - Se o arquivo já existir, o Intlayer irá analisá-lo usando AST (Árvore de Sintaxe Abstrata) para localizar cada campo e inserir quaisquer traduções faltantes.
> - Se o arquivo não existir, o Intlayer irá gerá-lo usando o template padrão de arquivo de declaração de conteúdo.

## Caminhos Absolutos

O campo `fill` também suporta caminhos absolutos, resolvidos a partir da raiz do projeto (`baseDir`).

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/example.content.json",
  content: {
    // Seu conteúdo
  },
};
```

Isso irá gerar o arquivo em:

```
/messages/example.content.json
```

## Geração Automática de Arquivos de Declaração de Conteúdo Por Localidade

O campo `fill` também suporta a geração de arquivos de declaração de conteúdo **por localidade**.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
    es: "./example.es.content.json",
  },
  content: {
    // Seu conteúdo
  },
};
```

Isso irá gerar dois arquivos separados:

- `src/components/example/example.fr.content.json`
- `src/components/example/example.es.content.json`

> Neste caso, se o objeto não contiver todas as localidades, o Intlayer pula a geração das localidades restantes.

## Filtrar Autofill para Localidade Específica

Usar um objeto para o campo `fill` permite aplicar filtros e gerar apenas arquivos de localidades específicas.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
  },
  content: {
    // Seu conteúdo
  },
};
```

Isso irá gerar apenas o arquivo de tradução em francês.

## Variáveis de Caminho

Você pode usar variáveis dentro do caminho `fill` para resolver dinamicamente os caminhos de destino para os arquivos gerados.

**Variáveis disponíveis:**

- `{{locale}}` – Código da localidade (ex.: `fr`, `es`)
- `{{fileName}}` – Nome do arquivo (ex.: `index`)
- `{{key}}` – Chave do dicionário (ex.: `example`)

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/{{locale}}/{{key}}.content.json",
  content: {
    // Seu conteúdo
  },
};
```

Isso irá gerar:

- `/messages/fr/example.content.json`
- `/messages/es/example.content.json`

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "./{{fileName}}.{{locale}}.content.json",
  content: {
    // Seu conteúdo
  },
};
```

Isso irá gerar:

- `./index.fr.content.json`
- `./index.es.content.json`

## Perguntas Frequentes

<FAQ>

<Question title="O Intlayer consegue traduzir automaticamente arquivos JSON do next-intl ou i18next com IA?">

Sim. Declare os arquivos com uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) e depois execute `npx intlayer fill`. O comando escreve as traduções que faltam no formato da biblioteca e mantém as existentes.

```ts fileName="intlayer.config.ts"
content: {
  format: "i18next",
  content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},
```

</Question>

<Question title="O intlayer fill sobrescreve minhas traduções existentes?">

Não por padrão. O modo `complete` só preenche o que falta em cada locale e ignora as traduções existentes. Passe `--mode review` quando quiser que a IA revise todo o conteúdo de cada locale novamente. Para proteger um arquivo por completo, defina `fill: false` na declaração de conteúdo dele, ou na regra de conteúdo que cobre o arquivo.

</Question>

<Question title="Por que o intlayer fill ignora um dos meus arquivos de conteúdo?">

Verifique três coisas. O arquivo, ou a sua regra de conteúdo, pode definir `fill: false`. Um arquivo gerado por uma execução anterior tem `filled: true` nos metadados, e o Intlayer não o traduz novamente, então edite o arquivo de origem. Por fim, o comando lê apenas arquivos de declaração locais: o conteúdo gerenciado no Studio tem seu próprio fluxo de tradução.

</Question>

</FAQ>
