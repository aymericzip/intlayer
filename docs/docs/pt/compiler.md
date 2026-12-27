---
createdAt: 2025-09-09
updatedAt: 2026-12-26
priority: 8
title: Intlayer Compiler | Extração Automática de Conteúdo para i18n
description: "Extraia automaticamente o conteúdo dos seus componentes com o compilador do Intlayer, para uma i18n mais rápida no Vite, Next.js e mais."
keywords:
  - Intlayer
  - Compiler
  - Internacionalização
  - i18n
  - Automação
  - Extração
  - Velocidade
  - Vite
  - Next.js
  - React
  - Vue
  - Svelte
slugs:
  - doc
  - compiler
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: 'Escolher para onde vai o conteúdo extraído com regras de conteúdo. `compiler.output`, `compiler.noMetadata` e `compiler.dictionaryKeyPrefix` são substituídos. A extração funciona sem caminho de saída, e para arquivos de mensagens do next-intl, i18next, vue-i18n, react-intl ou Lingui. Extração de templates Angular e de templates Pug do Vue, `translate="no"` ignorado, análise de arquivos Flow, novo `intlayer extract --check`'
  - version: 9.11.0
    date: 2026-12-09
    changes: "Correção da dica de configuração do compilador com `intlayer init --interactive`"
  - version: 9.9.7
    date: 2026-12-02
    changes: "Extract `description` by default, add `extractAttributes`, `extractComponentProps` and `cache`, document module-scope strings after a locale switch"
  - version: 9.7.4
    date: 2026-11-12
    changes: "Extract single capitalized words, add intlayer-ignore comment directives"
  - version: 8.2.0
    date: 2026-03-10
    changes: "Update compiler options, add FilePathPattern support"
  - version: 8.1.7
    date: 2026-02-25
    changes: "Atualizar opções do compilador"
  - version: 7.3.1
    date: 2025-11-27
    changes: "Lançamento do Compiler"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# Intlayer Compiler: Extração Automática de Conteúdo para i18n

<iframe title="Tudo sobre i18n: o guia completo de internacionalização web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## O que é o Intlayer Compiler?

O **Intlayer Compiler** automatiza a internacionalização (i18n). Ele analisa seu código-fonte (JSX, TSX, JS, TS, Vue, Svelte, Astro, além de templates Angular via `intlayer extract`), extrai o conteúdo e gera os arquivos de dicionário. O conteúdo fica junto dos seus componentes, e o Intlayer mantém os dicionários sincronizados.

![O Intlayer Compiler transforma o texto de Home.tsx num arquivo home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true)

## Por que Usar o Intlayer Compiler?

- **Automação**: Elimina a cópia manual e colagem de conteúdo nos dicionários.
- **Velocidade**: Extração de conteúdo otimizada garantindo que seu processo de build permaneça rápido.
- **Experiência do Desenvolvedor**: Mantenha as declarações de conteúdo exatamente onde são usadas, melhorando a manutenção.
- **Atualizações em Tempo Real**: integra-se ao Hot Module Replacement (HMR), então um componente editado é extraído novamente durante o desenvolvimento.

Veja o post do blog [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/compiler_vs_declarative_i18n.md) para uma comparação mais aprofundada.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/compiler_vs_declarative_i18n.md)

## Por que não usar o Intlayer Compiler?

O compilador funciona de imediato, mas tem contrapartidas:

- **Ambiguidade heurística**: o compilador precisa adivinhar o que é conteúdo visível ao usuário e o que é lógica da aplicação (`className="active"`, códigos de status, IDs de produto). Em uma codebase complexa, espere falsos positivos ou strings não detectadas, corrigidos com anotações e exceções.
- **Extração apenas estática**: a extração se baseia em análise estática. Strings que só existem em tempo de execução (códigos de erro de API, campos de CMS etc.) não podem ser descobertas nem traduzidas, então você ainda precisa de uma estratégia de i18n em runtime para elas.

Para uma comparação arquitetural mais profunda, veja o post do blog [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/compiler_vs_declarative_i18n.md).

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/compiler_vs_declarative_i18n.md)

Para automatizar a i18n mantendo controle total do conteúdo, você pode, em vez disso, executar o comando `intlayer extract` (veja a [documentação da CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/extract.md)), ou o comando `Intlayer: extract content to Dictionary` da extensão Intlayer para VS Code (veja a [documentação da extensão VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md)).

- [documentação CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/extract.md)
- [documentação da extensão VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md)

## Uso

> O jeito mais rápido de conectar o compilador é `npx intlayer init --interactive`: quando ele perguntar como você declara seu conteúdo, escolha uma organização e ele escreve a regra de conteúdo correspondente. Veja a [referência do comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/init.md). No Next.js e no Vite, o compilador é ativado assim que `compiler.enabled` é definido. Sem nenhuma regra, o conteúdo extraído vai para `./{{fileName}}.content.ts` ao lado de cada componente.

<Tabs>
 <Tab value='vite'>

### Vite

Em aplicações Vite (React, Vue, Svelte etc.), o compilador faz parte do plugin `intlayer()` do `vite-intlayer`. Não há plugin separado para registrar.

#### Instalação

```bash
npm install vite-intlayer
```

#### Configuração

O plugin `intlayer()` já inclui o compilador. Ele é ativado assim que `compiler.enabled` é definido no seu `intlayer.config.ts` (veja [Configuração personalizada](#configuracao-personalizada) abaixo):

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> O plugin `intlayerCompiler()` independente ainda é exportado para configurações avançadas. Registrá-lo junto com `intlayer()` é seguro, o compilador se deduplica e é executado apenas uma vez.

Veja o tutorial completo: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+react.md)

#### Suporte a Frameworks

O plugin do Vite detecta e lida automaticamente com diferentes tipos de arquivos:

- **React / JSX / TSX**: Tratado nativamente.

- **Vue**: Tratado por `@intlayer/vue-compiler`, incluído em `vue-intlayer`.

- **Svelte**: Tratado por `@intlayer/svelte-compiler`, incluído em `svelte-intlayer`.

- **Vue com Pug** (`<template lang="pug">`): lido através do pacote `pug` que seu projeto já instala para compilá-lo.

Nenhum pacote extra é necessário: os dois extratores vêm com o pacote do framework que você já instalou.

 </Tab>
 <Tab value='nextjs'>

### Next.js

No Next.js, o compilador roda como um loader do bundler, `next-intlayer/extractor-loader`. O `withIntlayer` o registra em **ambos**, Turbopack e webpack, então não há `babel.config.js` para escrever.

#### Instalação

```bash
npm install @intlayer/babel
```

#### Configuração

Instale `@intlayer/babel` e envolva seu `next.config.ts` com `withIntlayer`, que então registra o loader:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

O loader roda em arquivos `.tsx`, `.jsx` e `.js` (apenas `.tsx` e `.jsx` com Turbopack antes do Next.js 16), não em `.ts`. Ele roda antes do `next-swc-loader`, portanto lê seu JSX original. Conforme cada arquivo é compilado, seu conteúdo é extraído para arquivos `.content` e construído em `.intlayer`.

</Tab>

 <Tab value="Babel">

### Babel

Para Next.js ou outras aplicações baseadas em Webpack que usam Babel, você pode configurar o compilador usando o plugin `@intlayer/babel`.

#### Instalação

```bash
npm install @intlayer/babel
```

#### Configuração

Atualize seu `babel.config.js` (ou `babel.config.json`) para incluir o plugin de extração. Fornecemos um helper `getExtractPluginOptions` para carregar automaticamente sua configuração do Intlayer.

```js fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  presets: ["next/babel"],
  plugins: [
    // Extract content from components into dictionaries
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],
    // Optimize imports by replacing useIntlayer with direct dictionary imports
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

O conteúdo dos seus componentes é então extraído para dicionários durante o build.

 </Tab>
</Tabs>

### Configuração personalizada

Para personalizar o comportamento do compilador, atualize o arquivo `intlayer.config.ts` na raiz do seu projeto. Para onde vai o conteúdo de cada componente, sua chave de dicionário e o formato de destino são definidos pelas [regras de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md). Execute `npx intlayer config explain <component>` para ver a regra aplicada a um componente.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  /**
   * Onde o conteúdo extraído é escrito: vence o glob `code` mais preciso.
   * Sem regra, `./{{fileName}}.content.ts` ao lado de cada componente.
   */
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // As páginas vão para os arquivos de mensagens do next-intl, uma chave por componente
      code: "src/app/**/*.tsx",
      format: "next-intl",
    },
  ],

  compiler: {
    /**
     * Indica se o compilador deve ser habilitado.
     * Defina como 'build-only' para ignorar o compilador durante o desenvolvimento e acelerar os tempos de inicialização.
     */
    enabled: true,

    /**
     * Se deve guardar as componentes após serem transformadas.
     *
     * - Se `true`, o compilador reescreverá o arquivo do componente no disco. Portanto, a transformação será permanente, e o compilador pulará a transformação para o próximo processo. Dessa forma, o compilador pode transformar o app, e então pode ser removido.
     *
     * - Se `false`, o compilador injetará a chamada da função `useIntlayer()` no código apenas na saída da build, e manterá a base de código original intacta. A transformação será feita apenas em memória.
     */
    saveComponents: false,

    /**
     * Atributos extraídos em todos os elementos, além dos nativos
     * `title`, `description`, `placeholder`, `alt`, `aria-label` e `label`.
     */
    extractAttributes: ["subtitle", "tooltip"],

    /**
     * Também extrair as props de string dos componentes que contêm texto corrido
     * (`<SettingsRow hint="Shown in the sidebar" />`).
     */
    extractComponentProps: false,

    /**
     * Reutilizar a extração dos componentes inalterados entre builds.
     */
    cache: true,
  },
};

export default config;
```

### Referência de configuração do compilador

Defina estas opções no bloco `compiler` do `intlayer.config.ts`:

- **enabled**:
  - _Tipo_: `boolean | 'build-only'`
  - _Padrão_: `false`
  - _Descrição_: Indica se o compilador deve ser habilitado.

- **saveComponents**:
  - _Tipo_: `boolean`
  - _Padrão_: `false`
  - _Descrição_: Indica se os componentes devem ser salvos após serem transformados.
    - Se `true`, o compilador reescreve o arquivo do componente no disco. A alteração é permanente, então depois você pode remover o compilador.
    - Se `false`, ele injeta a chamada `useIntlayer()` apenas na saída do build, em memória. Seus arquivos-fonte permanecem intactos.

- **extractAttributes**:
  - _Tipo_: `string[]`
  - _Padrão_: `undefined`
  - _Descrição_: atributos extraídos em todos os elementos, além dos nativos `title`, `description`, `placeholder`, `alt`, `aria-label` e `label`. Aplica-se a componentes React, Vue, Svelte e Angular.
  - _Exemplo_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _Tipo_: `boolean`
  - _Padrão_: `false`
  - _Descrição_: Também extrai as props de string dos componentes que contêm texto corrido, como `<SettingsRow hint="Shown in the sidebar" />`.
  - _Nota_: Aplica-se apenas a elementos com inicial maiúscula (`SettingsRow`, `Menu.Item`) e a valores de duas palavras ou mais. Props de identificador e de estilo nunca são extraídas: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _Tipo_: `boolean`
  - _Padrão_: `true`
  - _Descrição_: reutiliza a extração de um componente se o código-fonte, a configuração do compilador e a declaração de conteúdo não mudaram desde o último build. Os resultados são armazenados em `.intlayer/cache/compiler`.
  - _Nota_: Editar um componente, ou o arquivo de conteúdo para o qual ele foi extraído, extrai novamente apenas esse componente. Defina como `false` para extrair todos os componentes a cada build.

### Atributos extraídos

Em templates JSX, Vue, Svelte e Angular, o compilador extrai o valor de texto destes atributos em todos os elementos: `title`, `description`, `placeholder`, `alt`, `aria-label` e `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

Adicione mais atributos com `compiler.extractAttributes`, ou deixe o compilador escolher as props de texto dos seus componentes com `compiler.extractComponentProps`. Para manter um valor fora do dicionário, marque-o com `intlayer-ignore-next-line` (veja abaixo).

### Strings declaradas no nível do módulo

Strings declaradas fora de um componente (uma constante, um array de configuração) são lidas uma única vez, quando o módulo é carregado. Por isso o compilador lê o dicionário delas a cada acesso, e elas acompanham a troca de locale:

```ts fileName="src/settings/labels.ts"
export const SETTINGS = [{ id: "theme", label: "Theme" }];

// Compilado para:
const content = () => getIntlayer("labels");
export const SETTINGS = [
  {
    id: "theme",
    get label() {
      return content().theme;
    },
  },
];
```

Propriedades de objeto viram getters, e funções leem o dicionário quando chamadas. Um valor calculado uma única vez no nível do módulo (`const LABEL = "Theme"`, ou uma string dentro de um array) mantém a locale daquele momento, e o build o lista em um aviso. Mova-o para um componente, uma função ou uma propriedade de objeto para que acompanhe a locale.

### Excluir strings da extração

O compilador extrai toda string que pareça texto para o usuário, até palavras isoladas (`Save`, `Settings`, `Counter`). Ele não distingue um rótulo de um nome próprio ou de uma marca, então marque esses casos com uma diretiva em comentário:

- `intlayer-ignore-next-line`: ignora as strings da linha seguinte. Colocada acima de um elemento JSX, Vue ou Svelte, também ignora o texto e os atributos do elemento.
- `intlayer-ignore-line`: ignora as strings da sua própria linha.
- `intlayer-ignore-file`: ignora o arquivo inteiro. Coloque-a no topo do arquivo.

```tsx fileName="src/components/Author.tsx"
export const Author = () => {
  const brand = "Intlayer"; // intlayer-ignore-line

  return (
    <div>
      {/* intlayer-ignore-next-line */}
      <p title="John Doe">John Doe</p>
      <p>Written with {brand}</p>
    </div>
  );
};
```

Nos templates Vue, Svelte e Angular, use um comentário HTML: `<!-- intlayer-ignore-next-line -->`. Em um template Pug, use `//- intlayer-ignore-next-line`.

A [extensão VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md) escreve esses comentários para você: em arquivos React, Vue, Svelte e Angular, cada linha com texto hardcoded termina com `Extract · Ignore` (`Ignore` aparece quando o compilador está ativado).

- [extensão do VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md)

Um elemento marcado com `translate="no"` mantém seu texto e seus atributos como estão, em templates JSX, Vue, Svelte e Angular:

```html
<span translate="no">Intlayer</span>
```

A regra ESLint `intlayer/no-raw-text` lê as mesmas diretivas, então as strings ignoradas também não são reportadas.

### Preencher traduções ausentes

Use a CLI para encontrar traduções ausentes e depois preenchê-las:

```bash packageManager="npm"
npx intlayer test         # Testa se há traduções ausentes
```

```bash packageManager="yarn"
yarn intlayer test         # Testa se há traduções ausentes
```

```bash packageManager="pnpm"
pnpm intlayer test         # Testa se há traduções ausentes
```

```bash packageManager="bun"
bun x intlayer test         # Testa se há traduções ausentes
```

```bash packageManager="npm"
npx intlayer fill         # Preencher traduções ausentes
```

```bash packageManager="yarn"
yarn intlayer fill         # Preencher traduções ausentes
```

```bash packageManager="pnpm"
pnpm intlayer fill         # Preencher traduções ausentes
```

```bash packageManager="bun"
bun x intlayer fill         # Preencher traduções ausentes
```

### Extração

Para extrair o conteúdo do seu código, execute:

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

Em um projeto Angular, `intlayer extract` reescreve cada componente com seu template, inline (`template`) ou no arquivo `templateUrl`. A classe lê o conteúdo por um campo signal, `content = useIntlayer('key')`: `content().title` no template, `this.content().title.value` nos métodos. Um campo de texto vira um getter para acompanhar a locale; um campo que o código atribui mantém a locale em que foi construído.

### Verificar na CI

`intlayer extract --check` extrai todos os componentes em memória e não escreve nada. Termina com código 1 quando um texto está ausente do seu dicionário (extração no build), ou quando um componente ainda contém texto a extrair (`compiler.saveComponents`).

```bash packageManager="npm"
npx intlayer extract --check
```

```bash packageManager="yarn"
yarn intlayer extract --check
```

```bash packageManager="pnpm"
pnpm intlayer extract --check
```

```bash packageManager="bun"
bun x intlayer extract --check
```

> Para mais detalhes, consulte a [documentação da CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md)

- [documentação da CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md)

## Perguntas Frequentes

<FAQ>

<Question title="Como extrair automaticamente strings hardcoded para arquivos de tradução?">

Execute `npx intlayer extract` para mover uma vez o texto dos seus componentes para arquivos de conteúdo. Para fazer isso a cada build, defina `compiler.enabled: true` em `intlayer.config.ts`: no Vite, o plugin `intlayer()` passa a cuidar da extração, e no Next.js é o `withIntlayer`, desde que `@intlayer/babel` esteja instalado. Por padrão, cada componente ganha um arquivo `.content.ts` ao lado.

</Question>

<Question title="Por que algum texto hardcoded não é extraído pelo Intlayer Compiler?">

A extração depende de análise estática, então um texto que só existe em tempo de execução, como uma mensagem de erro de API, não pode ser encontrado. Um atributo personalizado precisa de `compiler.extractAttributes`, e texto passado como prop de componente pode precisar de `compiler.extractComponentProps`. Verifique também se há `translate="no"` ou um comentário `intlayer-ignore`. No Next.js, o loader não processa arquivos `.ts`.

</Question>

<Question title="O Intlayer Compiler traduz meu conteúdo?">

Extração e tradução são duas etapas. O compilador move seu texto para dicionários, no idioma em que você o escreveu. Para adicionar os outros locales, execute `npx intlayer test` para listar as traduções que faltam e depois [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/fill.md) para traduzi-las com IA. Revise as traduções geradas como qualquer outra mudança de código.

</Question>

<Question title="O Intlayer Compiler pode gravar em arquivos JSON do next-intl ou i18next?">

Sim. Uma regra de conteúdo com um `format` envia o texto extraído para os arquivos de mensagens do next-intl, i18next, vue-i18n, react-intl ou Lingui em vez de arquivos `.content.ts`. Você seleciona os componentes com um glob `code`, então pode manter seu layout de arquivos atual em uma parte do app. Consulte [regras de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md).

</Question>

</FAQ>
