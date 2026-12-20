---
createdAt: 2026-12-19
updatedAt: 2026-12-20
priority: 8
title: "Regras de conteúdo: onde o Intlayer lê e escreve suas traduções"
description: "Configure onde fica seu conteúdo com regras de conteúdo: arquivos .content, arquivos de mensagens do next-intl, i18next, vue-i18n, react-intl ou Lingui, destinos de extração e destinos do fill por IA."
keywords:
  - Regras de conteúdo
  - Configuração
  - Arquivos de mensagens
  - next-intl
  - i18next
  - Lingui
  - Compilador
  - Fill
slugs:
  - doc
  - concept
  - content-rules
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Adicionar as regras de conteúdo, que substituem `content.contentDir`, `compiler.output`, `dictionary.fill` e os plugins sync"
author: aymericzip
---

# Regras de conteúdo

O campo `content` de `intlayer.config.ts` diz ao Intlayer onde fica seu conteúdo. Ele substitui `content.contentDir`, `compiler.output`, `dictionary.fill` e os plugins `syncJSON` / `syncPO` da v9.

Cada regra responde a até três perguntas:

- **`code`**: a quais componentes ela se aplica, quando o [compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md) ou o `intlayer extract` extrai as strings deles?
- **`content`**: onde fica o conteúdo desses componentes, ou quais arquivos devem ser lidos?
- **`fill`**: para onde vão as traduções por IA?

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ componentName }) => `./${componentName}.content.ts`,
    },
    {
      code: "src/pages/**/*.tsx",
      format: "i18next",
      content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

## Índice

<TOC/>

## Talvez você não precise de nenhuma regra

Sem `content`, o Intlayer lê todos os arquivos `.content.*` do projeto (`.ts`, `.tsx`, `.js`, `.json`, `.jsonc`, `.json5`, `.md`, `.mdx`, `.yaml`…) e o compilador escreve `./{{fileName}}.content.ts` ao lado de cada componente (`.content.js` em um projeto sem TypeScript).

Os arquivos `.content.*` são sempre lidos, quaisquer que sejam as regras adicionadas.

## Formas aceitas

| Você escreve              | O Intlayer lê                |
| ------------------------- | ---------------------------- |
| nada                      | o comportamento padrão       |
| `{ format: 'next-intl' }` | uma regra                    |
| `[{ … }, { … }]`          | várias regras                |
| `[]`                      | apenas arquivos `.content.*` |

O `content` de um projeto substitui o do seu [preset](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md). Para estendê-lo, importe o preset e faça spread do array dele.

## Campos de uma regra

| Campo       | Descrição                                                                                                                             | Padrão                         |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| `code`      | Glob (ou lista de globs) dos componentes cujo conteúdo extraído segue esta regra.                                                     | nenhum: a regra é apenas lida  |
| `content`   | Caminho ou glob do conteúdo.                                                                                                          | convenção do `format`          |
| `fill`      | Para onde vão as traduções por IA. `false` desativa o fill, para a regra ou para um locale.                                           | `content`, ou o mesmo arquivo  |
| `key`       | Chave do dicionário, como `` ({ key }) => `shop-${key}` `` ou `'common'`.                                                             | com base no nome do componente |
| `format`    | Biblioteca para a qual os arquivos são escritos: `next-intl`, `react-intl`, `i18next`, `vue-i18n`, `lingui`, `icu`, `po`, `intlayer`. | `intlayer`                     |
| `locale`    | Locale de um arquivo cujo caminho não tem `{{locale}}`.                                                                               | `defaultLocale`                |
| `readOnly`  | Nunca reescrever esses arquivos. As traduções precisam então de um caminho `fill`.                                                    | `false`                        |
| `priority`  | Ordem de mesclagem quando várias fontes declaram a mesma chave.                                                                       | `0`                            |
| `name`      | Nome da fonte nos logs e no Studio.                                                                                                   | derivado do caminho            |
| `splitKeys` | Se cada chave de primeiro nível de um arquivo é um dicionário próprio. `'key-prefix'` divide os ids do Lingui pelo primeiro segmento. | convenção do `format`          |

## Caminhos e variáveis

Um caminho é uma função ou um template `{{variable}}`. Os dois são equivalentes. Em TypeScript, prefira a função: as variáveis são tipadas.

<Tabs>
  <Tab label="Função (TypeScript)">

```ts
content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
```

  </Tab>
  <Tab label="Template (JSON, JavaScript)">

```json
"content": "/locales/{{locale}}/{{key}}.json"
```

  </Tab>
</Tabs>

Valores para `src/pages/home/HeroBanner.tsx`:

| Variável             | Valor            | Em `key` |
| -------------------- | ---------------- | -------- |
| `componentName`      | `HeroBanner`     | sim      |
| `fileName`           | `heroBanner`     | sim      |
| `key`                | `hero-banner`    | sim      |
| `componentDirPath`   | `src/pages/home` | sim      |
| `componentFileName`  | `HeroBanner`     | sim      |
| `componentExtension` | `.tsx`           | sim      |
| `locale`             | `fr`             | não      |
| `extension`          | `.content.ts`    | não      |
| `format`             | `ts`             | não      |

Com `format: 'i18next'`, os templates também aceitam `{{lng}}` e `{{ns}}`.

De onde parte um caminho:

| O caminho começa com | Regra com `code`      | Regra sem `code`  |
| -------------------- | --------------------- | ----------------- |
| `./`, `../`          | a pasta do componente | a raiz do projeto |
| `/` ou nada          | a raiz do projeto     | a raiz do projeto |

A função de caminho de um arquivo de mensagens deve apenas interpolar suas variáveis: o Intlayer lê a chave de volta a partir do caminho do arquivo.

## Quando regras se sobrepõem

A ordem das regras não importa: a mais precisa se aplica. O Intlayer compara, nesta ordem, o número de segmentos literais, o número de caracteres literais e, por fim, a menor quantidade de `**` e curingas.

| Arquivo                   | Regras                                                | Aplicada                  |
| ------------------------- | ----------------------------------------------------- | ------------------------- |
| `src/pages/home/Hero.tsx` | `src/**/*.tsx`, `src/pages/home/**/*.tsx`             | `src/pages/home/**/*.tsx` |
| `src/components/Hero.tsx` | `src/components/**/*.tsx`, `src/components/Hero.tsx`  | `src/components/Hero.tsx` |
| `locales/fr/home.json`    | `…/{{locale}}/{{key}}.json`, `…/{{locale}}/home.json` | `…/{{locale}}/home.json`  |

Quando duas regras são igualmente precisas, a última se aplica e o Intlayer avisa você. Para ver qual regra se aplica a um arquivo e por quê:

```bash
npx intlayer config explain src/pages/home/Hero.tsx
```

## Formatos

`format` escolhe a sintaxe das mensagens, como os arquivos são divididos em dicionários e um caminho padrão:

| `format`                  | Sintaxe        | Um dicionário é                                                                         | `content` padrão                       |
| ------------------------- | -------------- | --------------------------------------------------------------------------------------- | -------------------------------------- |
| nenhum, `.content.*`      | intlayer       | um arquivo                                                                              | `./{{fileName}}.content.ts`            |
| `next-intl` (e use-intl)  | ICU            | uma chave de primeiro nível                                                             | `/messages/{{locale}}.json`            |
| `react-intl`              | ICU            | o primeiro segmento do id                                                               | `/src/i18n/{{locale}}.json`            |
| `i18next` (react-, next-) | i18next        | um arquivo (namespace)                                                                  | `/src/locales/{{locale}}/{{key}}.json` |
| `vue-i18n` (e Nuxt)       | vue-i18n       | um arquivo com `{{key}}`, senão uma chave de primeiro nível                             | `/locales/{{locale}}/{{key}}.json`     |
| `lingui`                  | ICU ou gettext | o catálogo inteiro                                                                      | `/src/locales/{{locale}}/{{key}}.po`   |
| `icu`, `po`               | ICU, gettext   | um arquivo com `{{key}}`, senão uma chave de primeiro nível (`icu`) ou o arquivo (`po`) | nenhum: defina `content`               |

Um formato com o nome de uma biblioteca é um contrato: a biblioteca lê sem o Intlayer os arquivos que o Intlayer escreve, uma tradução ausente continua ausente para que o fallback da biblioteca se aplique, e nenhum metadado do Intlayer é adicionado.

Conteúdo que a biblioteca não consegue ler é um erro, nunca uma escrita aproximada. O Intlayer informa o dicionário, o campo e uma alternativa. Verificado com as próprias bibliotecas:

| Conteúdo                                 | ICU (next-intl, react-intl) | Lingui                      | vue-i18n | i18next |
| ---------------------------------------- | --------------------------- | --------------------------- | -------- | ------- |
| texto, `insert()`, `md()`                | sim                         | sim                         | sim      | sim     |
| `html()` com tags                        | sim (rich text)             | sim (bruto, para `<Trans>`) | sim      | sim     |
| `html()` com atributos                   | não                         | sim                         | sim      | sim     |
| `plural()` em `count`                    | sim                         | sim                         | sim      | sim     |
| `plural()` com um `#` literal            | sim                         | não                         | sim      | sim     |
| `plural()` em outra variável             | sim                         | sim                         | sim      | não     |
| `enu()` com números exatos               | sim                         | sim                         | sim      | não     |
| `enu()` com intervalos (`<=3`), `cond()` | não                         | não                         | não      | não     |
| `gender()`, `select()`                   | sim                         | sim                         | não      | sim     |
| `nest()` de um campo                     | não                         | não                         | não      | sim     |
| texto ao redor de um `plural()` (array)  | sim                         | sim                         | não      | não     |
| números, booleanos                       | não                         | não                         | não      | sim     |

O texto extraído é escapado para a sintaxe de destino (`{`, `}`, `'`, `<` em ICU, `{`, `}`, `@`, `|` em vue-i18n). O i18next não tem escape para `{{` e `$t(`: a extração para neles e sugere um comentário `intlayer-ignore-next-line`.

## Receitas

<Tabs>
  <Tab label="Biblioteca existente">

Mantenha os arquivos de mensagens da sua biblioteca como estão. O caminho padrão do formato se aplica:

```ts
content: { format: "next-intl" },
```

  </Tab>
  <Tab label="Caminho personalizado">

```ts
content: {
  format: "i18next",
  content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
},
```

O `loadPath` do i18next é uma URL: `/locales/…` costuma ser o arquivo `/public/locales/…`.

  </Tab>
  <Tab label="Migração progressiva">

Os arquivos existentes ficam, o código novo passa para arquivos `.content`:

```ts
content: [
  { format: "i18next" },
  {
    code: "src/features/**/*.tsx",
    content: ({ fileName }) => `./${fileName}.content.ts`,
  },
],
```

  </Tab>
  <Tab label="Extrair para o next-intl">

O compilador escreve cada componente como uma chave de `messages/{{locale}}.json`:

```ts
content: { code: "src/**/*.tsx", format: "next-intl" },
```

  </Tab>
</Tabs>

Mais casos:

```ts
// Um JSON por área, ainda um dicionário por componente no bundle
content: [
  {
    code: "src/components/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/common.json`,
  },
  {
    code: "src/pages/home/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/home.json`,
  },
],

// Lingui com extração, dividido pelo primeiro segmento dos ids
content: { code: "src/**/*.tsx", format: "lingui", splitKeys: "key-prefix" },

// Um JSON por locale ao lado de cada componente
content: {
  code: "src/**/*.tsx",
  content: ({ locale, componentName }) => `./${locale}/${componentName}.json`,
},

// Fonte somente leitura, traduções escritas em outro lugar
content: {
  content: ({ key }) => `/vendor/en/${key}.json`,
  readOnly: true,
  fill: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},

// Restringir onde os arquivos .content são procurados (`contentDir` na v9)
content: [
  { content: "/src/**/*.content.*" },
  { content: "@my-company/design-system/**/*.content.*" },
],
```

## Onde o conteúdo é escrito

Tudo o que escreve (o compilador, `intlayer extract`, `intlayer fill`, `intlayer pull`, o editor visual e a extensão do VS Code) segue as mesmas regras:

- uma chave existente é gravada de volta no arquivo que a declara;
- uma nova chave extraída de um componente vai para o `content` da sua regra mais precisa;
- as traduções vão para o `fill` do arquivo `.content`, depois o `fill` da regra, depois `content` quando depende de `{{locale}}` e, caso contrário, para o mesmo arquivo.

Os arquivos mantêm a ordem das chaves, o formato plano ou aninhado, a indentação, `$schema` e os comentários. Em um arquivo compartilhado, só as chaves alteradas são reescritas.

## Migrar da v9

Atualize os pacotes e migre a configuração, TypeScript, JavaScript ou JSON, com um único comando:

```bash
npx intlayer@latest upgrade
```

Se seus pacotes já estão na v10, `npx intlayer config migrate` migra apenas a configuração. Uma configuração sem `content` não precisa de regra: todos os arquivos `.content.*` são lidos por padrão.

| v9                                                          | v10                                                   |
| ----------------------------------------------------------- | ----------------------------------------------------- |
| `content.contentDir`                                        | uma regra sem `code`, com um glob                     |
| `content.fileExtensions`                                    | removido: todas as extensões são lidas                |
| `content.codeDir`, `excludedPath`, `watch`, `formatCommand` | `build.codeDir`, `build.excludedPath`…                |
| `compiler.output`                                           | `{ code: '**/*', content }`                           |
| `compiler.dictionaryKeyPrefix`                              | `` key: ({ key }) => `prefix-${key}` ``               |
| `compiler.noMetadata`                                       | removido: arquivos de mensagens não guardam metadados |
| `dictionary.fill`                                           | `fill` de uma regra                                   |
| `syncJSON({ source, format })`                              | `{ content, format }`                                 |
| `syncPO({ source })`                                        | `{ content }` com um caminho `.po`                    |
| `loadJSON`, `loadPO`                                        | `{ content, readOnly: true }`                         |
| `location` de um plugin                                     | `name`                                                |

Os plugins sync ainda funcionam na v10, com um aviso, e serão removidos na v11. Veja as [notas de versão da v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/releases/v10.md).

## Relacionados

- [Configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md)
- [Compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md)
- [Auto fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/autoFill.md)
- [Adaptadores de compatibilidade](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat)
