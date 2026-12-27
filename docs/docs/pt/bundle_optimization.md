---
createdAt: 2025-11-25
updatedAt: 2026-12-26
priority: 8
title: Otimizando o Tamanho e a Performance do Bundle i18n
description: Reduza o tamanho do bundle da sua aplicação otimizando o conteúdo de internacionalização (i18n). Aprenda como aproveitar o tree shaking e lazy loading para dicionários usando o Intlayer.
keywords:
  - Otimização de Bundle
  - Automação de Conteúdo
  - Conteúdo Dinâmico
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - bundle-optimization
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "Usar await com `getIntlayer` para aplicar o modo de importação ao conteúdo lido fora dos componentes"
  - version: 9.10.0
    date: 2026-12-03
    changes: "Link para a otimização de carregamento na seção do modo dinâmico"
  - version: 9.2.1
    date: 2026-08-09
    changes: "`purge` e `minify` agora funcionam no Next.js através do `@intlayer/swc`, nenhum `babel.config.js` necessário"
  - version: 8.12.0
    date: 2026-06-24
    changes: "Listar os plugins Babel na ordem de pipeline exigida (extract → purge → minify → optimize) nas tabelas de referência. Adicionado `intlayerPurgeBabelPlugin` e `intlayerMinifyBabelPlugin` para Babel/Webpack; esclarecimento do pipeline de plugins"
  - version: 8.7.0
    date: 2026-04-08
    changes: "Adicionadas opções `minify` e `purge` para configuração de build"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=260s
---

# Otimizando o Tamanho e a Performance do Bundle i18n

<iframe title="Tudo sobre i18n: o guia completo de internacionalização web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=260&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Com bibliotecas i18n baseadas em arquivos JSON, a menos que você divida o conteúdo em namespaces manualmente, os usuários costumam baixar as traduções de todas as páginas, e possivelmente de todos os idiomas, para ver uma única página.

**O Intlayer resolve isso em tempo de build.** Ele detecta quais dicionários cada componente usa e injeta apenas esse conteúdo no seu bundle.

## Índice

<TOC />

## Problemas a ter em mente

Uma solução de i18n adiciona peso ao seu bundle de cinco maneiras. O Intlayer aborda cada uma delas:

1. **Código da biblioteca.** As funções do Intlayer são pequenas, compartilham sua lógica e são tree-shakable: seu bundler descarta as que você não usa.

2. **Conteúdo de outras páginas e locales.** Uma biblioteca i18n comum pesa de 5 KB a 25 KB, enquanto o conteúdo de texto de uma página em um chunk JS pesa de 20 KB a 60 KB. O custo real está no vazamento de conteúdo: um app com 10 páginas em 10 locales pode enviar o conteúdo de 100 páginas quando apenas **uma** é necessária. Em tempo de build (plugins Babel / SWC / Vite), o Intlayer carrega apenas o conteúdo da página atual e, com o modo de importação `dynamic`, apenas o locale atual.

   ![Vazamento de conteúdo teórico por arquitetura](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

   O gráfico estima esse custo para 1 a 10 páginas em 1 a 10 locales, com cerca de 30 KB de texto por página. Os imports dinâmicos eliminam o eixo dos locales, o conteúdo por componente elimina o eixo das páginas, e só a combinação dos dois mantém o payload constante.

3. **Recursos não utilizados.** Cookies, local storage, prefixos de URL, fallback de conteúdo, formato de mensagem ICU: cada um adiciona lógica. Em vez de gerar código na sua codebase (como faz o Paraglide), o Intlayer injeta em tempo de build variáveis de ambiente a partir da sua configuração, e o bundler remove os recursos que você não usa.

4. **Conteúdo não utilizado e verboso.** No Vite e no Next.js, o Intlayer pode fazer o [purge](#purge-dos-campos-nao-usados) dos campos de dicionário que seu código nunca lê e [minificar](#minificacao-das-chaves) as chaves restantes.

5. **Conteúdo duplicado.** Dicionários com a mesma chave, vindos de vários arquivos `.content` ou de fontes locais e remotas ([Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)), são mesclados em um único dicionário.

## Como funciona

O Intlayer usa uma **abordagem por componente**. Ao contrário dos arquivos JSON globais, seu conteúdo é definido ao lado ou dentro dos componentes. Durante o build, o Intlayer:

1. **Analisa** seu código para encontrar as chamadas a `useIntlayer`.
2. **Constrói** o conteúdo do dicionário correspondente.
3. **Substitui** a chamada `useIntlayer` por código otimizado de acordo com sua configuração.

Isso garante que:

- Se um componente não é importado, seu conteúdo não entra no bundle (Dead Code Elimination).
- Se um componente é carregado sob demanda (lazy loading), seu conteúdo também é.

## Configuração por plataforma

<Tabs>
 <Tab value="nextjs">

### Next.js

O Next.js exige o plugin `@intlayer/swc`, pois usa o SWC nos builds. Desde a **v9.2.1**, esse único pacote cobre todo o pipeline: optimize (reescrita de imports), purge e minify.

> Este plugin não é instalado por padrão porque os plugins SWC ainda são experimentais no Next.js. Isso pode mudar no futuro.

> **É necessário Next.js 14.2.x, ou 15.2.0 e superior.** Um plugin Wasm só carrega em uma versão do Next.js cujo SWC fale o seu formato, por isso o `@intlayer/swc` traz um build por faixa de versões e o `withIntlayer` escolhe o correto. Nas outras versões (abaixo de 14.2, 15.0 e 15.1), o plugin não é registrado. Esses builds continuam funcionando, apenas sem otimização de bundle.

<Tabs>
 <Tab value="npm">

```bash packageManager="npm"
npm install -D @intlayer/swc
```

```bash packageManager="yarn"
yarn add -D @intlayer/swc
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/swc
```

```bash packageManager="bun"
bun add -d @intlayer/swc
```

 </Tab>
 <Tab value="Crates.io (rust)">

```toml fileName="Cargo.toml"
[dependencies]
intlayer-swc-plugin = "*"
```

[View on Crates.io](https://crates.io/crates/intlayer-swc-plugin)

 </Tab>
</Tabs>

Depois de instalado, o Intlayer detecta e usa o plugin automaticamente.

Os passos de **purge e minify** (remoção e renomeação de campos) não exigem pacote extra nem `babel.config.js`. Envolva sua configuração com `withIntlayer` e ative as flags em `intlayer.config.ts`:

```typescript fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {/* sua configuração */};

export default withIntlayer(nextConfig);
```

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // remove campos não usados do JSON no bundle
    minify: true, // renomeia as chaves dos campos para aliases curtos
  },
};

export default config;
```

Durante o `next build`, o `withIntlayer` analisa seus fontes, reescreve os dicionários compilados e repassa as tabelas de renomeação de campos ao `@intlayer/swc`, que atualiza os acessos a propriedades correspondentes no seu código.

> Use o `withIntlayer` assíncrono, não o `withIntlayerSync`. A variante síncrona não executa o pipeline de análise, então purge e minify não têm efeito com ela.

> Purge e minify rodam apenas no `next build`, o pipeline de otimização fica desligado durante o `next dev`.

**Versões anteriores (antes da 9.2.1)** exigiam o `@intlayer/babel` e um `babel.config.js` declarando `intlayerPurgeBabelPlugin` e `intlayerMinifyBabelPlugin`. Esse arquivo não é mais necessário e pode ser removido.

 </Tab>
 <Tab value="vite">

### Vite

O Vite usa o `@intlayer/babel`, uma dependência do `vite-intlayer`, então não há plugin para registrar. A reescrita de imports roda por padrão nos builds de produção. Purge e minify ficam desligados até você ativá-los.

Ative purge e minify definindo as flags correspondentes em `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // remove campos não usados do JSON no bundle
    minify: true, // renomeia as chaves dos campos para aliases curtos
  },
};

export default config;
```

 </Tab>
 <Tab value="webpack">

### Webpack (e Next.js com Babel)

Instale o `@intlayer/babel`:

```bash packageManager="npm"
npm install -D @intlayer/babel
```

```bash packageManager="yarn"
yarn add -D @intlayer/babel
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/babel
```

```bash packageManager="bun"
bun add -d @intlayer/babel
```

Adicione os quatro plugins ao `babel.config.js` na ordem correta:

```javascript fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerPurgeBabelPlugin,
  intlayerMinifyBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getPurgePluginOptions,
  getMinifyPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  plugins: [
    // Extract: move o conteúdo hardcoded para dicionários (se compiler.enabled)
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],

    // Purge: remove campos não usados de .intlayer/**/*.json
    //    (lê a flag build.purge de intlayer.config.ts)
    [intlayerPurgeBabelPlugin, getPurgePluginOptions()],

    // Minify: renomeia chaves de campos no JSON + código fonte
    //    (lê a flag build.minify de intlayer.config.ts)
    [intlayerMinifyBabelPlugin, getMinifyPluginOptions()],

    // Optimize: reescreve useIntlayer('key') → useDictionary(hash)
    //    Deve vir por último, pois apaga a chave do dicionário.
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

 </Tab>
</Tabs>

## Referência de plugins

A otimização de build do Intlayer é dividida em vários plugins separados, cada um com uma única responsabilidade. Entender o que cada um faz evita confusão na hora de configurá-los.

### Plugins Babel (`@intlayer/babel`)

São usados diretamente no `babel.config.js` em setups baseados em Webpack (Next.js com Babel, CRA, Webpack personalizado etc.).

A tabela abaixo os lista na ordem de pipeline exigida (a mesma ordem em que devem aparecer no `babel.config.js`):

| Plugin                        | O que faz                                                                                                                                                      |
| :---------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayerExtractBabelPlugin`  | Compiler: extrai o conteúdo hardcoded dos componentes para dicionários (somente quando `compiler.enabled` está definido)                                       |
| `intlayerPurgeBabelPlugin`    | Analisa todos os arquivos fonte e remove os **campos de conteúdo não utilizados** dos dicionários compilados `.intlayer/**/*.json`                             |
| `intlayerMinifyBabelPlugin`   | **Renomeia as chaves dos campos de conteúdo** para aliases alfabéticos curtos (`title` → `a`) no código fonte (o passo de purge as renomeia nos arquivos JSON) |
| `intlayerOptimizeBabelPlugin` | Reescreve `useIntlayer('key')` → `useDictionary(hash)` e injeta o `import` do dicionário correspondente                                                        |

> **A ordem dos plugins importa.** No `babel.config.js`, os plugins de purge e minify devem vir **antes** do plugin de optimize. O passo de optimize substitui `useIntlayer('key')` por uma chamada opaca `useDictionary(hash)`, apagando a chave do dicionário de que o purge e o minify precisam para identificar os campos usados.

Cada plugin Babel tem um helper de opções que lê o `intlayer.config.ts` uma vez, ao carregar a configuração, e retorna valores já resolvidos:

| Helper de opções             | Usado com                     |
| :--------------------------- | :---------------------------- |
| `getExtractPluginOptions()`  | `intlayerExtractBabelPlugin`  |
| `getPurgePluginOptions()`    | `intlayerPurgeBabelPlugin`    |
| `getMinifyPluginOptions()`   | `intlayerMinifyBabelPlugin`   |
| `getOptimizePluginOptions()` | `intlayerOptimizeBabelPlugin` |

### Plugins Vite (`vite-intlayer`)

Usuários de Vite **nunca os configuram diretamente**. Eles são conectados automaticamente quando você chama `intlayer()` no `vite.config.ts`. As flags `build.purge` e `build.minify` do `intlayer.config.ts` ativam o comportamento correspondente sem registro extra de plugins.

| Plugin Vite interno | Comportamento equivalente                                                                         |
| :------------------ | :------------------------------------------------------------------------------------------------ |
| Usage analyzer      | Igual ao passo de análise do `intlayerPurgeBabelPlugin`                                           |
| Dictionary prune    | Igual ao passo de escrita JSON do `intlayerPurgeBabelPlugin`                                      |
| Dictionary minify   | Igual ao passo de renomeação JSON do `intlayerPurgeBabelPlugin`                                   |
| Babel transform     | Igual à renomeação no código fonte do `intlayerMinifyBabelPlugin` + `intlayerOptimizeBabelPlugin` |

### Plugin SWC (`@intlayer/swc`)

Usuários de Next.js também **nunca os configuram diretamente**. Desde a **v9.2.1**, o `withIntlayer()` no `next.config.ts` executa o pipeline completo (purge, minify e reescrita de imports) apenas a partir das flags `build.purge` e `build.minify`.

O trabalho é dividido em dois, porque um plugin SWC Wasm transforma um arquivo por vez, sem acesso ao sistema de arquivos:

| Passo                                        | Onde é executado                 | O que faz                                                                                                    |
| :------------------------------------------- | :------------------------------- | :----------------------------------------------------------------------------------------------------------- |
| Análise de uso + purge/minify do JSON        | Node, dentro do `withIntlayer()` | Lê todos os arquivos fonte de componentes, reescreve `.intlayer/**/*.json` e produz as tabelas de renomeação |
| Reescrita do código (`content.title` → `.a`) | `@intlayer/swc` (Wasm)           | Aplica as tabelas de renomeação aos acessos a propriedades correspondentes no seu código                     |
| Reescrita de imports (`useIntlayer` → dict)  | `@intlayer/swc` (Wasm)           | Igual ao `intlayerOptimizeBabelPlugin`                                                                       |

Decidir _quais_ campos não são usados e _qual_ alias cada um recebe exige estado entre arquivos e I/O, então essa metade roda no Node; o plugin SWC apenas recebe as tabelas resultantes.

## Configuração

Você controla como o Intlayer otimiza o bundle pela propriedade `build` do seu `intlayer.config.ts`.

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  dictionary: {
    importMode: "dynamic",
  },
  build: {
    // Substitui as chamadas useIntlayer() por imports diretos de dicionários no build.
    // undefined = automático (ativo em produção), true = sempre, false = nunca.
    optimize: undefined,

    // Renomeia as chaves dos campos nos dicionários compilados para aliases
    // alfabéticos curtos (ex.: title → a). Reduz o JSON; requer optimize.
    minify: true,

    // Remove campos de conteúdo nunca acessados no código fonte.
    // Requer optimize.
    purge: true,
  },
};

export default config;
```

> Manter o valor padrão (`undefined`) de `optimize` é o recomendado na maioria dos casos.

> Veja todas as opções na referência de configuração: [Configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md)

- [Configurações](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md)

### Opções de build

| Propriedade    | Tipo                  | Padrão      | Descrição                                                                                                                                                                                                          |
| :------------- | :-------------------- | :---------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`optimize`** | `boolean / undefined` | `undefined` | Ativa o passo de reescrita de imports. `undefined` = ativo apenas em builds de produção. `false` também desativa purge e minify.                                                                                   |
| **`minify`**   | `boolean`             | `false`     | Renomeia as chaves dos campos de conteúdo nos JSON compilados para aliases alfabéticos curtos. Também reescreve os acessos a propriedades correspondentes no código fonte. Sem efeito quando `optimize` é `false`. |
| **`purge`**    | `boolean`             | `false`     | Remove dos JSON compilados os campos de conteúdo que nunca são acessados estaticamente. Sem efeito quando `optimize` é `false`.                                                                                    |

### Minificação das chaves

`build.minify` **não** minifica seu bundle JavaScript, disso cuida o bundler. Ele reduz os dicionários JSON compilados substituindo cada chave de campo definida por você por um alias alfabético curto:

```
// Antes da minificação
{ "title": "Hello", "subtitle": "World" }

// Depois da minificação
{ "a": "Hello", "b": "World" }
```

A mesma renomeação é aplicada a todos os acessos a propriedades no seu código fonte, então `content.title` vira `content.a` na saída compilada. O comportamento em runtime é idêntico.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    minify: true,
  },
};

export default config;
```

> A minificação é ignorada quando `optimize` é `false`. Quando `editor.enabled` é `true`, ela ainda roda, mas sem o passo de renomeação: o editor visual resolve as edições por `keyPath`, então os nomes originais precisam ser mantidos.

> No Next.js, a minificação também é ignorada quando o `@intlayer/swc` não está instalado ou não pode ser carregado (Next.js < 14.2, 15.0, 15.1). O plugin é a metade que reescreve os acessos no código: renomear os dicionários sem ele deixaria seu código lendo campos que não existem mais.

> A minificação também é ignorada em dicionários carregados com `importMode: 'fetch'`, pois o JSON deles é servido por uma API remota com os nomes originais; renomear as chaves no cliente quebraria o contrato servidor/cliente.

### Purge dos campos não usados

`build.purge` analisa quais campos de conteúdo são de fato acessados no seu código fonte e remove todos os outros dos JSON compilados.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true,
  },
};

export default config;
```

**Exemplo:** um dicionário com cinco campos dos quais só dois são usados:

```
// Antes do purge
{ "title": "…", "subtitle": "…", "cta": "…", "footer": "…", "badge": "…" }

// Depois do purge (só title + subtitle são acessados no código)
{ "title": "…", "subtitle": "…" }
```

> O purge é ignorado quando `optimize` é `false`. Ele continua ativo quando `editor.enabled` é `true`: um campo removido não é lido por nenhum componente, então o editor nunca o renderiza. No Next.js, também é ignorado quando o `@intlayer/swc` está indisponível. Os callers dos adaptadores de compatibilidade não o desativam.

> Por precaução, o purge também é ignorado quando um arquivo fonte não pode ser analisado, ou quando o resultado de `useIntlayer` é atribuído a uma variável e repassado de formas que a análise estática não consegue seguir (ex.: espalhado em um objeto, passado como prop sem desestruturação). Nesses casos, o dicionário completo é mantido.

### Modo de Importação (Import Mode)

Com várias páginas e locales, o JSON pode ser uma grande parte do seu bundle. A opção `importMode` controla como os dicionários são carregados.

### Definição global

O modo de importação pode ser definido globalmente no arquivo `intlayer.config.ts`.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic", // O padrão é 'static'
  },
};

export default config;
```

### Definição por dicionário

Você pode sobrescrever o modo de importação de dicionários específicos nos arquivos `.content.{{ts|tsx|js|jsx|mjs|cjs|json|jsonc|json5|md|mdx|yaml|yml}}`.

```ts
import { type Dictionary, t } from "intlayer";

const appContent: Dictionary = {
  key: "app",
  importMode: "dynamic", // Sobrescreve o modo de importação padrão
  content: {
    // ...
  },
};

export default appContent;
```

| Propriedade      | Tipo                               | Padrão     | Descrição                                                   |
| :--------------- | :--------------------------------- | :--------- | :---------------------------------------------------------- |
| **`importMode`** | `'static'`, `'dynamic'`, `'fetch'` | `'static'` | Determina como os dicionários são carregados (veja abaixo). |

`importMode` define como o conteúdo do dicionário chega ao seu componente. Defina-o globalmente em `dictionary` no `intlayer.config.ts`, ou por dicionário no respectivo arquivo `.content`.

### 1. Modo estático (`default`)

No modo estático, o Intlayer substitui `useIntlayer` por `useDictionary` e injeta o dicionário diretamente no bundle JavaScript.

- **Prós:** renderização instantânea (síncrona), nenhuma requisição de rede extra durante a hidratação.
- **Contras:** o bundle inclui as traduções de **todos** os idiomas disponíveis daquele componente.
- **Ideal para:** Single Page Applications (SPA).

**Exemplo de código transformado:**

```tsx
// Seu código
const content = useIntlayer("my-key");

// Ilustração do código otimizado após a transformação (estático)
// Apenas ilustrativo: o código real é diferente por motivos de otimização
const content = useDictionary({
  key: "my-key",
  content: {
    $t: {
      en: "My title",
      fr: "Mon titre",
    },
  },
});
```

### 2. Modo dinâmico

No modo dinâmico, o Intlayer substitui `useIntlayer` por `useDictionaryDynamic`. Ele usa `import()` (mecanismo do tipo Suspense) para carregar sob demanda apenas o JSON do locale atual.

- **Prós:** **tree shaking por locale.** Quem vê a versão em inglês baixa _apenas_ o dicionário em inglês. O dicionário em francês nunca é carregado.
- **Contras:** uma requisição de rede por dicionário durante a hidratação (o Vite as agrupa por seção de página).
- **Ideal para:** grandes blocos de texto, artigos ou aplicações com muitos idiomas, em que o tamanho do bundle é crítico.

**Exemplo de código transformado:**

```tsx
// Seu código
const content = useIntlayer("my-key");

// Ilustração do código otimizado após a transformação (dinâmico)
// Apenas ilustrativo: o código real é diferente por motivos de otimização
const content = useDictionaryDynamic(
  {
    en: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/en.json").then(
        (mod) => mod.default
      ),
    fr: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/fr.json").then(
        (mod) => mod.default
      ),
  },
  "my-key"
);
```

> Em builds de produção, o Intlayer inicia esses downloads cedo e espera por eles antes de exibir a página, então o modo dinâmico renderiza sem fallback de carregamento. As exceções são o Next.js 14 e o Next.js 15 com Turbopack. Veja [Otimização de carregamento](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/load_optimization.md).

> Com `importMode: 'dynamic'`, se 100 componentes de uma mesma página usam `useIntlayer`, o navegador fará 100 requisições separadas. Para evitar essa cascata, agrupe o conteúdo em menos arquivos `.content` (ex.: um dicionário por seção da página) em vez de um por componente atômico. Você também pode usar vários arquivos `.content` com a mesma chave: o Intlayer os mescla em um único dicionário.

### 3. Modo fetch

Funciona como o modo dinâmico, mas primeiro tenta buscar os dicionários na Live Content API do Intlayer. Se a chamada falhar ou o conteúdo não estiver marcado para atualizações ao vivo, ele recorre ao import dinâmico.

**Exemplo de código transformado:**

```tsx
// Seu código
const content = useIntlayer("my-key");

// Ilustração do código otimizado (fetch)
const content = useDictionaryDynamic(
  {
    en: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/en"
      ).then((res) => res.json()),
    fr: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/fr"
      ).then((res) => res.json()),
  },
  "my-key"
);
```

> Veja mais detalhes na documentação do Studio: [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)

> O modo fetch não faz purge nem renomeia o JSON servido pela API remota, que mantém os nomes originais dos campos.

### Ler conteúdo fora dos componentes

Para otimizar o conteúdo carregado por funções do lado do cliente, transforme `getIntlayer("my-key", locale)` em uma chamada assíncrona, `await getIntlayer("my-key", locale)`. Nos modos `dynamic` e `fetch`, só o conteúdo necessário é carregado.

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/packages/intlayer/getIntlayer.md#aguardar-o-conteudo-com-await)

## Resumo: estático vs dinâmico

| Característica           | Modo estático                                 | Modo dinâmico                           |
| :----------------------- | :-------------------------------------------- | :-------------------------------------- |
| **Tamanho do bundle JS** | Maior (inclui todos os idiomas do componente) | Mínimo (só código, sem conteúdo)        |
| **Carregamento inicial** | Instantâneo (conteúdo já no bundle)           | Leve atraso (busca o JSON)              |
| **Requisições de rede**  | 0 requisições extras                          | 1 requisição por chave de dicionário    |
| **Tree shaking**         | Por componente                                | Por componente + por locale             |
| **Melhor caso de uso**   | Componentes de UI, apps pequenos              | Páginas com muito texto, muitos idiomas |

## Analise seu bundle

Um bundle analyzer desenha um treemap do seu código compilado. Ele mostra quais arquivos JSON são pesados, quais bibliotecas ocupam mais espaço e onde dividir o código.

<Tabs>
 <Tab value="vite">

### Vite / Rollup

O Vite usa o Rollup por baixo dos panos. O `rollup-plugin-visualizer` gera um arquivo HTML interativo com o tamanho de cada módulo do seu grafo.

```bash
npm install -D rollup-plugin-visualizer
```

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig({
  plugins: [
    visualizer({
      open: true, // Abre o relatório automaticamente no navegador
      filename: "stats.html",
      gzipSize: true,
      brotliSize: true,
    }),
  ],
});
```

 </Tab>
 <Tab value="nextjs (turbopack)">

### Next.js (Turbopack)

Para projetos com App Router e Turbopack, o Next.js oferece um analisador experimental integrado que não exige dependências extras.

```bash packageManager='npm'
npx next experimental-analyze
```

```bash packageManager='yarn'
yarn next experimental-analyze
```

```bash packageManager='pnpm'
pnpm next experimental-analyze
```

```bash packageManager='bun'
bun next experimental-analyze
```

 </Tab>
 <Tab value="nextjs (Webpack)">

### Next.js (Webpack)

Se você faz o build do Next.js com Webpack, use o bundle analyzer oficial, ativado por uma variável de ambiente durante o build.

```bash packageManager='npm'
npm install -D @next/bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D @next/bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D @next/bundle-analyzer
```

```bash packageManager='bun'
bun add -d @next/bundle-analyzer
```

```javascript fileName="next.config.js"
const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
});

module.exports = withBundleAnalyzer({
  // Sua configuração do Next.js
});
```

**Uso:**

```bash
ANALYZE=true npm run build
```

 </Tab>
 <Tab value="Webpack (CRA / Angular / etc)">

### Webpack padrão

Para Create React App (ejetado), Angular ou setups personalizados de Webpack, use o `webpack-bundle-analyzer`, padrão do mercado.

```bash packageManager='npm'
npm install -D webpack-bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D webpack-bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D webpack-bundle-analyzer
```

```bash packageManager='bun'
bun add -d webpack-bundle-analyzer
```

```typescript fileName="webpack.config.ts"
import { BundleAnalyzerPlugin } from "webpack-bundle-analyzer";

export default {
  plugins: [
    new BundleAnalyzerPlugin({
      analyzerMode: "static",
      reportFilename: "bundle-analyzer.html",
      openAnalyzer: false,
    }),
  ],
};
```

 </Tab>
</Tabs>

## Perguntas Frequentes

<FAQ>

<Question title="Como fazer tree-shaking de arquivos JSON de tradução?">

Um bundler não consegue descartar chaves não utilizadas de um arquivo JSON lido por meio de buscas por string. O Intlayer atua no tempo de build: ele substitui cada chamada `useIntlayer('key')` por um import somente daquele dicionário, então componentes que você não importa não trazem conteúdo. Defina `build.purge: true` para remover também os campos não utilizados, e `dictionary.importMode: 'dynamic'` para carregar um locale por vez.

</Question>

<Question title="Por que campos de tradução não utilizados continuam no meu bundle mesmo com o purge ativado?">

Confira se você está olhando um build de produção e se `build.optimize` não é `false`. No Next.js, instale `@intlayer/swc` e use `withIntlayer`, não `withIntlayerSync`. O purge também mantém um dicionário inteiro quando um arquivo de origem não pode ser analisado, ou quando o resultado de `useIntlayer` é repassado de uma forma que a análise estática não consegue acompanhar, como ao ser espalhado em um objeto.

</Question>

<Question title="Como verificar se meu bundle envia traduções de que não precisa?">

Faça o build de produção e abra um analisador de bundle: `rollup-plugin-visualizer` para Vite, `next experimental-analyze` para Turbopack, ou `@next/bundle-analyzer` e `webpack-bundle-analyzer` para Webpack. Depois, procure nos chunks carregados por uma página uma frase de outra página e uma tradução em outro idioma. Encontrar qualquer uma delas significa que há conteúdo vazando.

</Question>

</FAQ>
