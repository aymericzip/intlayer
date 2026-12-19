---
createdAt: 2025-09-09
updatedAt: 2026-12-19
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
    changes: 'Extração de templates Angular e de templates Pug do Vue, `translate="no"` ignorado, análise de arquivos Flow, novo `intlayer extract --check`'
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

O **Intlayer Compiler** é uma ferramenta poderosa projetada para automatizar o processo de internacionalização (i18n) em suas aplicações. Ele escaneia seu código-fonte (JSX, TSX, Vue, Svelte) em busca de declarações de conteúdo, extrai-as e gera automaticamente os arquivos de dicionário necessários. Isso permite que você mantenha seu conteúdo localizado junto aos seus componentes, enquanto o Intlayer gerencia e sincroniza seus dicionários.

## Por que Usar o Intlayer Compiler?

- **Automação**: Elimina a cópia manual de conteúdo para dicionários.

- **Speed**: Extração de conteúdo otimizada garantindo que seu processo de build permaneça rápido.

- **Developer Experience**: Mantenha as declarações de conteúdo onde são usadas, melhorando a manutenibilidade.

- **Automação**: Elimina a cópia manual e colagem de conteúdo nos dicionários.
- **Velocidade**: Extração de conteúdo otimizada garantindo que seu processo de build permaneça rápido.
- **Experiência do Desenvolvedor**: Mantenha as declarações de conteúdo exatamente onde são usadas, melhorando a manutenção.
- **Atualizações em Tempo Real**: Suporta Hot Module Replacement (HMR) para feedback instantâneo durante o desenvolvimento.

Veja o post do blog [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/compiler_vs_declarative_i18n.md) para uma comparação mais aprofundada.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/compiler_vs_declarative_i18n.md)

## Por que não usar o Intlayer Compiler?

Embora o compilador ofereça uma excelente experiência "funciona automaticamente", ele também introduz algumas compensações das quais você deve estar ciente:

- **Ambiguidade heurística**: O compilador deve adivinhar o que é conteúdo voltado para o usuário versus a lógica da aplicação (por exemplo, `className="active"`, códigos de status, IDs de produtos). Em bases de código complexas, isso pode levar a falsos positivos ou strings perdidas que exigem anotações manuais e exceções.
- **Extração apenas estática**: A extração baseada em compilador depende de análise estática. Strings que existem apenas em tempo de execução (códigos de erro de API, campos CMS, etc.) não podem ser descobertas ou traduzidas pelo compilador sozinho, então você ainda precisa de uma estratégia i18n de tempo de execução complementar.

- **Extração estática apenas**: A extração baseada em compilador depende de análise estática. Strings que existem apenas em tempo de execução (códigos de erro de API, campos de CMS, etc.) não podem ser descobertos ou traduzidos pelo compilador sozinho, portanto você ainda precisa de uma estratégia de i18n em tempo de execução complementar.

Para uma comparação arquitetural mais profunda, veja o post do blog [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/compiler_vs_declarative_i18n.md).

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/compiler_vs_declarative_i18n.md)

Como alternativa, para automatizar seu processo i18n mantendo controle total sobre seu conteúdo, o Intlayer também fornece um comando de auto-extração `intlayer extract` (consulte a [documentação CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/extract.md)), ou o comando `Intlayer: extract content to Dictionary` da extensão Intlayer VS Code (consulte a [documentação da extensão VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md)).

- [documentação CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/extract.md)
- [documentação da extensão VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md)

## Uso

> A forma mais rápida de conectar o compilador é `npx intlayer init --interactive`: quando ele perguntar como você declara seu conteúdo, escolha um layout com arquivos `.content` (multilíngue ou por locale) e ele define `compiler.output` para você. Veja a [referência do comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/init.md). No Next.js e no Vite, o compilador é ativado automaticamente assim que `compiler.enabled` está definido e um caminho `compiler.output` está configurado.

<Tabs>
 <Tab value='vite'>

### Vite

Para aplicações baseadas em Vite (React, Vue, Svelte, etc.), a maneira mais fácil de usar o compilador é através do plugin `vite-intlayer`.

#### Instalação

```bash
npm install vite-intlayer
```

#### Configuração

Atualize seu `vite.config.ts` para incluir el plugin `intlayerCompiler`:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> O plugin `intlayerCompiler()` independente ainda é exportado para configurações avançadas. Registrá-lo junto com `intlayer()` é seguro, o compilador se deduplica e é executado apenas uma vez.

See complete tutorial: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+react.md)

#### Suporte a Frameworks

O plugin do Vite detecta e lida automaticamente com diferentes tipos de arquivos:

- **React / JSX / TSX**: Tratado nativamente.

- **Vue**: Tratado por `vue-intlayer/compiler`, incluído em `vue-intlayer`.

- **Svelte**: Tratado por `svelte-intlayer/compiler`, incluído em `svelte-intlayer`.

- **Vue com Pug** (`<template lang="pug">`): lido através do pacote `pug` que seu projeto já instala para compilá-lo.

Não é necessário nenhum pacote adicional: os extratores de Vue e Svelte estão incluídos em `vue-intlayer` e `svelte-intlayer`, que o seu projeto já instala.

 </Tab>
 <Tab value='nextjs'>

### Next.js

No Next.js o compilador é executado como um bundler loader, `next-intlayer/extractor-loader`. O `withIntlayer` o registra para você **tanto** no Turbopack quanto no webpack, não há `babel.config.js` para escrever.

#### Instalação

```bash
npm install @intlayer/babel
```

#### Configuração

Nada a configurar. Desde que seu `next.config.ts` passe pelo `withIntlayer`, instalar `@intlayer/babel` é suficiente para que o loader seja registrado:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

O loader roda em arquivos `.tsx` e `.jsx`, antes do `next-swc-loader`, lendo assim seu JSX original. O conteúdo declarado em seus componentes é extraído para arquivos `.content` e compilado no `.intlayer` conforme o arquivo é compilado.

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

Esta configuração garante que o conteúdo declarado em seus componentes seja automaticamente extraído e usado para gerar dicionários durante o processo de build.

 </Tab>
</Tabs>

### Configuração personalizada

Para personalizar o comportamento do compilador, você pode atualizar o arquivo `intlayer.config.ts` na raiz do seu projeto.

````ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  compiler: {
    /**
     * Indica se o compilador deve ser habilitado.
     * Defina como 'build-only' para ignorar o compilador durante o desenvolvimento e acelerar os tempos de inicialização.
     */
    enabled: true,

    /**
     * Define o caminho dos arquivos de saída. Substitui `outputDir`.
     *
     * - Os caminhos `./` são resolvidos em relação ao diretório do componente.
     * - Os caminhos `/` são resolvidos em relação à raiz do projeto (`baseDir`).
     *
     * - A inserção da variável `{{locale}}` no caminho ativará a geração de dicionários separados por idioma.
     *
     * Exemplo:
     * ```ts
     * {
     *   // Cria arquivos .content.ts multilíngues próximos ao componente
     *   output: ({ fileName, extension }) => `./${fileName}${extension}`,
     *
     *   // output: './{{fileName}}{{extension}}', // Equivalente usando uma string template
     * }
     * ```
     *
     * ```ts
     * {
     *   // Cria arquivos JSON centralizados por idioma na raiz do projeto
     *   output: ({ key, locale }) => `/locales/${locale}/${key}.content.json`,
     *
     *   // output: '/locales/{{locale}}/{{key}}.content.json', // Equivalente usando uma string template
     * }
     * ```
     *
     * Lista de variáveis:
     *   - `fileName`: O nome do arquivo.
     *   - `key`: A chave do conteúdo.
     *   - `locale`: O idioma do conteúdo.
     *   - `extension`: A extensão do arquivo.
     *   - `componentFileName`: O nome do arquivo do componente.
     *   - `componentExtension`: A extensão do arquivo do componente.
     *   - `format`: O formato do dicionário.
     *   - `componentFormat`: O formato do dicionário do componente.
     *   - `componentDirPath`: O caminho do diretório do componente.
     */
    output: ({ fileName, extension }) => `./${fileName}${extension}`,

    /**
     * Se deve guardar as componentes após serem transformadas.
     *
     * - Se `true`, o compilador reescreverá o arquivo do componente no disco. Portanto, a transformação será permanente, e o compilador pulará a transformação para o próximo processo. Dessa forma, o compilador pode transformar o app, e então pode ser removido.
     *
     * - Se `false`, o compilador injetará a chamada da função `useIntlayer()` no código apenas na saída da build, e manterá a base de código original intacta. A transformação será feita apenas em memória.
     */
    saveComponents: false,

    /**
     * Inserir apenas o conteúdo no arquivo gerado. Útil para saídas i18next ou ICU MessageFormat JSON por idioma.
     *
     * - `output: ({ locale, key }) => `./locale/${locale}/${key}.json`,`
     */
    noMetadata: false,

    /**
     * Prefixo da chave do dicionário
     */
    dictionaryKeyPrefix: "", // Adicione um prefixo opcional para as chaves de dicionário extraídas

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
````

### Referência de configuração do compilador

As seguintes propriedades podem ser configuradas no bloco `compiler` do seu arquivo `intlayer.config.ts`:

- **enabled**:
  - _Tipo_: `boolean | 'build-only'`
  - _Padrão_: `true`
  - _Descrição_: Indica se o compilador deve ser habilitado.

- **dictionaryKeyPrefix**:
  - _Tipo_: `string`
  - _Padrão_: `''`
  - _Descrição_: Prefixo para as chaves de dicionário extraídas.

- **transformPattern**:
  - _Tipo_: `string | string[]`
  - _Padrão_: `['**/*.{js,ts,mjs,cjs,jsx,tsx,vue,svelte}', '!**/node_modules/**']`
  - _Descrição_: (Obsoleto: use `build.traversePattern` em seu lugar) Padrões para percorrer o código a ser otimizado.

- **excludePattern**:
  - _Tipo_: `string | string[]`
  - _Padrão_: `['**/node_modules/**']`
  - _Descrição_: (Obsoleto: use `build.traversePattern` em seu lugar) Padrões para excluir da otimização.

- **output**:
  - _Tipo_: `FilePathPattern`
  - _Padrão_: `({ key }) => 'compiler/${key}.content.json'`
  - _Descrição_: Define o caminho dos arquivos de saída. Substitui `outputDir`. Manipula variáveis dinâmicas como `{{locale}}`, `{{key}}`, `{{fileName}}`, `{{extension}}`, `{{format}}`, `{{dirPath}}`, `{{componentFileName}}`, `{{componentExtension}}`, `{{componentFormat}}`. Pode ser definido como uma string usando o formato `'my/{{var}}/path'` ou como uma função.
  - _Nota_: `./**/*` Os caminhos são resolvidos relativamente ao componente. `/**/*` os caminhos são resolvidos relativamente ao `baseDir` do Intlayer.
  - _Nota_: Se o idioma for definido no caminho, os dicionários serão gerados por idioma.
  - _Exemplo_: `output: ({ locale, key }) => 'compiler/${locale}/${key}.json'`

- **noMetadata**:
  - _Tipo_: `boolean`
  - _Padrão_: `false`
  - _Descrição_: Indica se os metadados devem ser salvos no arquivo. Se verdadeiro, o compilador não salvará os metadados dos dicionários (chave, wrapper de conteúdo). Útil para saídas JSON i18next ou ICU MessageFormat por localidade.
  - _Nota_: Útil se usado com o plugin `loadJSON`.
  - _Exemplo_:
    Se `true`:
    ```json
    {
      "key": "value"
    }
    ```
    Se `false`:
    ```json
    {
      "key": "value",
      "content": {
        "key": "value"
      }
    }
    ```

- **saveComponents**:
  - _Tipo_: `boolean`
  - _Padrão_: `false`
  - _Descrição_: Indica se os componentes devem ser salvos após serem transformados.
    - Se `true`, o compilador reescreverá o arquivo do componente no disco. A transformação será permanente, e o compilador poderá ser removido.
    - Se `false`, o compilador injetará a chamada da função `useIntlayer()` no código apenas na saída da build, mantendo a base de código original intacta. A transformação será feita apenas em memória.

- **extractAttributes**:
  - _Tipo_: `string[]`
  - _Padrão_: `undefined`
  - _Descrição_: Atributos extraídos em todos os elementos, além dos nativos `title`, `description`, `placeholder`, `alt`, `aria-label` e `label`. Aplica-se a componentes React, Vue e Svelte.
  - _Exemplo_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _Tipo_: `boolean`
  - _Padrão_: `false`
  - _Descrição_: Também extrai as props de string dos componentes que contêm texto corrido, como `<SettingsRow hint="Shown in the sidebar" />`.
  - _Nota_: Aplica-se apenas a elementos com inicial maiúscula (`SettingsRow`, `Menu.Item`) e a valores de duas palavras ou mais. Props de identificador e de estilo nunca são extraídas: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _Tipo_: `boolean`
  - _Padrão_: `true`
  - _Descrição_: Reutiliza a extração de um componente quando nem o código-fonte, nem a configuração do compilador, nem a declaração de conteúdo dele mudaram desde o último build, para que um segundo build não extraia novamente os mesmos componentes. Os resultados são armazenados em `.intlayer/cache/compiler`.
  - _Nota_: Editar um componente, ou o arquivo de conteúdo para o qual ele foi extraído, extrai novamente apenas esse componente. Defina como `false` para extrair todos os componentes a cada build.

### Atributos extraídos

Em templates JSX, Vue e Svelte, o compilador extrai o valor de string destes atributos em todos os elementos: `title`, `description`, `placeholder`, `alt`, `aria-label` e `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

Adicione mais atributos com `compiler.extractAttributes`, ou deixe o compilador escolher as props de texto dos seus componentes com `compiler.extractComponentProps`. Para manter um valor fora do dicionário, marque-o com `intlayer-ignore-next-line` (veja abaixo).

### Strings declaradas no nível do módulo

Strings declaradas fora de um componente (uma constante, um array de configuração) são lidas quando o módulo é carregado. Em vez disso, o compilador lê o dicionário delas a cada acesso, para que acompanhem uma troca de idioma:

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

Propriedades de objeto viram getters, e funções leem o dicionário quando são chamadas. Um valor calculado uma única vez no nível do módulo, como `const LABEL = "Theme"` ou uma string dentro de um array, mantém o idioma daquele momento. A build lista essas strings em um aviso. Mova-as para um componente, uma função ou uma propriedade de objeto para que acompanhem o idioma.

### Excluir strings da extração

O compilador extrai toda string que pareça texto visível ao usuário, incluindo palavras isoladas como `Save`, `Settings` ou `Counter`. Ele não consegue distinguir um rótulo de um nome próprio ou de uma marca, então marque-os com uma diretiva em comentário:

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

A [extensão do VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md) escreve esses comentários para você: cada linha com texto fixo termina com `Extract · Ignore`, em arquivos React, Vue, Svelte e Angular.

- [extensão do VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md)

Um elemento marcado com `translate="no"` mantém seu texto e seus atributos como estão, em templates JSX, Vue, Svelte e Angular:

```html
<span translate="no">Intlayer</span>
```

A regra ESLint `intlayer/no-raw-text` lê as mesmas diretivas, então as strings ignoradas também não são reportadas.

### Preencher traduções ausentes

Intlayer fornece uma ferramenta CLI para ajudá-lo a preencher as traduções ausentes. Você pode usar o comando `intlayer` para testar e preencher as traduções ausentes do seu código.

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

Intlayer fornece uma ferramenta CLI para extrair conteúdo do seu código. Você pode usar o comando `intlayer extract` para extrair o conteúdo do seu código.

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

Em um projeto Angular, `intlayer extract` reescreve cada componente com seu template, inline (`template`) ou no arquivo `templateUrl`. A classe lê seu conteúdo por um campo signal, `content = useIntlayer('key')`: o template com `content().title`, os métodos com `this.content().title.value`. Um campo de texto vira um getter para acompanhar o idioma; um campo que o código reatribui mantém o texto do idioma em que foi criado.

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
