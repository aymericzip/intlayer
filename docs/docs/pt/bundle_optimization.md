---
createdAt: 2025-11-25
updatedAt: 2026-12-20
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
    changes: "Listar os plugins Babel na ordem de pipeline exigida (extract → purge → minify → optimize) nas tabelas de referência"
  - version: 8.12.0
    date: 2026-06-07
    changes: "Adicionado `intlayerPurgeBabelPlugin` e `intlayerMinifyBabelPlugin` para Babel/Webpack; esclarecimento do pipeline de plugins"
  - version: 8.7.0
    date: 2026-04-08
    changes: "Adicionadas opções `minify` e `purge` para configuração de build"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=260s
---

# Otimizando o Tamanho e a Performance do Bundle i18n

<iframe title="Tudo sobre i18n: o guia completo de internacionalização web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=260&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Um dos desafios mais comuns em soluções tradicionais de i18n focadas em uso de arquivos JSON está em gerenciar de modo hábil o tamanho do conteúdo. Caso os desenvolvedores não separem o conteúdo de forma fragmentada, será corriqueiro que os usuários acabem sofrendo impactos de tempo em prol de baixar todo e qualquer vestígio traducional e global em cada visita a página mesmo quando for necessário ler só uma única variante.

**A lógica de Intlayer supera essa adversidade empregando fatores como a otimização de execução de compilação (build-time optimization).** É um cenário que abrange de frente análises na arquitetura nativa com intenção em entender puramente quais dicionários acabam compondo partes exclusivas relativas a cada componente sem sobrecarregar toda sua base com dicionários sem efetividade imediata.

## Índice

<TOC />

## Problemas a ter em mente

Uma solução de i18n adiciona peso ao seu bundle de cinco maneiras. O Intlayer aborda cada uma delas:

1. **Código da biblioteca.** O Intlayer mantém suas funções pequenas, compartilha lógica entre elas e permanece compatível com tree-shaking: qualquer função não utilizada é descartada pelo bundler.

2. **Conteúdo de outras páginas e locais.** Uma biblioteca i18n comum pesa de 5 KB a 25 KB, enquanto o conteúdo de texto de uma página em um chunk JS pesa de 20 KB a 60 KB. O custo real está no vazamento de conteúdo: um aplicativo com 10 páginas em 10 idiomas pode entregar o conteúdo de 100 páginas quando apenas **uma** é necessária. O Intlayer transforma seu código em tempo de compilação (plugins Babel / SWC / Vite) para carregar apenas o conteúdo da página atual no idioma atual.

   ![Vazamento de conteúdo teórico por arquitetura](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

   O gráfico estima esse custo para 1 a 10 páginas em 1 a 10 idiomas, com cerca de 30 KB de texto por página. Importações dinâmicas removem o eixo de idiomas, conteúdo por componente remove o eixo de páginas, e apenas a combinação mantém o payload estável.

3. **Recursos não utilizados.** Cookies, armazenamento local, prefixos de URL, fallback de conteúdo, formato de mensagens ICU: cada recurso adiciona lógica. Em vez de gerar código em sua base de código (como o Paraglide faz), o Intlayer injeta variáveis de ambiente em tempo de build a partir da sua configuração, para que o bundler possa remover todos os recursos que você não usa.

4. **Conteúdo não utilizado e verboso.** No Vite e no Next.js, o Intlayer [remove](#foco-modular-constante-relativo-em-extensoes-exclusoes-focadas) os campos de dicionário que seu código nunca lê e [minifica](#reducao-modular-atrelada-nas-extensoes-minificacao-de-estruturas-relacionadas) as chaves restantes.

5. **Conteúdo duplicado.** Dicionários que compartilham a mesma chave, seja de múltiplos arquivos `.content` ou de fontes locais e remotas ([Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)), são mesclados em um único dicionário.

## Como a Base Opera

As vertentes baseadas perante os módulos dinâmicos referenciados com apoio do uso contínuo preterido pautam perante implementações focadas nos propósitos componentes e pontuais. Em relação aos panoramas convencionais (globais) seu esquema se propaga mediante definições internas sem vazamento entre funções distintas. Toda compilação associada sob as etapas interage num procedimento naturalizado em construtos:

1. Foca-se em **Analisar** suas diretrizes atrelando suas passagens por conta da estrutura orientada da `useIntlayer`.
2. Trata sobre como ele **Constrói** referenciando de fato o corpo interativo gerado aos perfis do escopo.
3. Propaga em fator base na intenção voltada a **Substituir** a premissa declarada da base da função `useIntlayer` engajando assim otimizações construtivas perante o foco atrelado a sua própria implementação.

Sob este alinhamento as propostas adquirem a certeza de:

- Retirar por definitivo e excluir os conteúdos irrelevantes do núcleo que acabam integrando os "dead codes" das rotas componentes.
- Estabelecer foco atrelado e inerente em propor a ativação lazy com os módulos adjacentes do bloco e dos trechos lazy dos componentes e partes.

## Etapas Em Modos Variados (Plataformas)

<Tabs>
 <Tab value="nextjs">

### Next.js

O Next.js requer o plugin `@intlayer/swc`, porque o Next.js usa SWC para as builds. Desde a **v9.2.1**, este único pacote cobre todo o pipeline, otimização (reescrita de imports), purge e minificação.

> Este recurso opera de maneira indireta preestabelecida na função que o construtor opera base com propósitos sem estarem enquadrados nativamente uma vez construtor `SWC` e sua arquitetura encontrarem cenários passíveis ainda experimentais por propósitos do projeto base no esquema das funcionalidades e das perspectivas. Tais perspectivas podem tender a serem diferentes em longo prazo por propostas alheias e afins.

> **É necessário o Next.js 14.2.x, ou 15.2.0 e posterior.** Um plugin Wasm só carrega em uma versão do Next.js cujo SWC entende o seu formato, por isso o `@intlayer/swc` inclui um build por faixa de versões e o `withIntlayer` escolhe o correto. Nas outras versões (abaixo de 14.2, 15.0 e 15.1), o plugin não é registrado. Esses builds continuam funcionando, apenas sem otimização do bundle.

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

Os processos automatizam os engajamentos atrelando sua extensão integrativa assim em propostas isoladas.

As passagens de **purge e minificação** (remoção e renomeação de campos) não exigem nenhum pacote adicional nem `babel.config.js`. Envolva a sua configuração com `withIntlayer` e ative as flags no `intlayer.config.ts`:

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
    purge: true, // remove campos de conteúdo não usados do JSON empacotado
    minify: true, // renomeia as chaves dos campos para aliases curtos
  },
};

export default config;
```

Durante o `next build`, o `withIntlayer` analisa seus fontes, reescreve os dicionários compilados e repassa as tabelas de renomeação resultantes ao `@intlayer/swc`, que atualiza os acessos de propriedade correspondentes no seu código.

> Use o `withIntlayer` assíncrono, não o `withIntlayerSync`. A variante síncrona não executa o pipeline de análise, então purge e minificação não têm efeito com ela.

> Purge e minificação são executados apenas no `next build`, o pipeline de otimização fica desligado durante o `next dev`.

**Versões anteriores (antes da 9.2.1)** exigiam `@intlayer/babel` e um `babel.config.js` declarando `intlayerPurgeBabelPlugin` e `intlayerMinifyBabelPlugin`. Esse arquivo não é mais necessário e pode ser excluído.

 </Tab>
 <Tab value="vite">

### Vite

Esses fluxos não possuem propósitos na extensão externa a não por meio da extensão preestabelecida no diretório focado e integrado ao modelo base `@intlayer/babel`.

Proporcione habilitação dos cenários em implementações do arquivo e diretrizes com focos integrados das diretivas voltadas das vertentes associativas do construtor:

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // propõe remover diretivas nativas descartadas em bundles nativos formatados
    minify: true, // preza perante conversão com premissa ao construtor limitando suas extensões relativas ao longo de renomes modulares nativos na sua vertente final nativa
  },
};

export default config;
```

 </Tab>
 <Tab value="webpack">

### Webpack (E implementações ligadas em bases modulares preteridas por setups focados do tipo formatado e estendido no formato do Babel e seus ecossistemas relativos no contexto base de escopos)

Tratativas associadas perante integrações preestabelecidas nas integrações do `@intlayer/babel`:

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

Integrar ligações do plugin mediante a respectiva `babel.config.js` nos parâmetros focados no preestabelecimento relativo a referências:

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
    // Base de Integração Constante com Foco Extrativo `.content.ts` na proporção nativa focada e limitada de suporte na premissa `.intlayer/**/*.json`
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],

    // Diretiva em Expurgos: Foca exclusões nativas limitando sua proporção sem bases ".intlayer/**/*.json"
    //    (Foca no uso dos registros e sinalizadores construtivos na sua estrutura matriz e referências integradas e base nas definições dos parâmetros e focos build.purge integradas atrelados na proporção base e do construtor relativo em intlayer.config.ts)
    [intlayerPurgeBabelPlugin, getPurgePluginOptions()],

    // Minificação de Chaves Relacionadas Nos Escritos Base Formato JSON
    //    (Processos pautando os dados do sinalizador preteridos atrelados focado no uso base build.minify perante intlayer.config.ts)
    [intlayerMinifyBabelPlugin, getMinifyPluginOptions()],

    // Fator em Otimizações referenciadas ligadas perante as propagações formatadas perante reestruturações em base associada das ligações em referências `useIntlayer('key')` para abranger a otimizada base `useDictionary(hash)` gerindo referências
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

 </Tab>
</Tabs>

## O Que Referencia Em Respeito A Plugins

As vertentes pautadas do ecossistema otimizado base pelo Intlayer consistem num emaranhado formatado e distinto fragmentados entre pequenos ecossistemas. A intenção dessa arquitetura isolada propõe combater as propagações acidentais perante o setup base para com configurações irregulares em caso de desconhecimento perante o foco exato em uso e o objetivo da sua essência construtiva isolada.

### Plugins Integrados Para Com Babel (`@intlayer/babel`)

Este ramo abrange puramente escopos direcionados e voltados ao processo em setups no núcleo interno de implementações em formato Webpack operando com arquivos predefinidos nas bases (como é o caso natural do Babel associado de base, Webpack modular customizado em sua integridade nativa do CRA entre outros propósitos da extensão `babel.config.js` ).

A tabela abaixo os lista na ordem de pipeline exigida (a mesma ordem em que devem aparecer no `babel.config.js`):

| Funções do Plugin Base        | Fatores Práticos Do Recurso E Suas Integrações Com Componentes                                                                                                                 |
| :---------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayerExtractBabelPlugin`  | Percorre todo núcleo do escopo com premissa modular ligando fatores associativos entre funções `.content.ts` com as propostas associadas à destinação em pastas `.intlayer/`   |
| `intlayerPurgeBabelPlugin`    | Mapeia e integra lógicas puramente atreladas a varreduras com intento final na premissa base de descartar os **campos sem uso das diretivas** com base final dos dicionários   |
| `intlayerMinifyBabelPlugin`   | Transcreve sua **chave matriz base na nomeclatura compacta sob a extensão de referências nativas alfabéticas limitadas em seus núcleos** (`title` → `a`) sob suas origens JSON |
| `intlayerOptimizeBabelPlugin` | Adota premissas nativas mudando o sentido focado de `useIntlayer('key')` para abranger a otimizada base `useDictionary(hash)` gerindo implementações no escopo do `import`     |

> **Cuidado Atrelado Com A Ordem Da Execução Preestabelecida Do Arquivo Principal:** O esquema atrelado com os focos das bases de expurgo (purge) e premissas curtas em definições (minify) tendem inevitavelmente estarem e persistirem em um nível que antecede de antemão e antes que se executem e apliquem o método referencial em otimização (`optimize`) na base primária do arquivo nativo `babel.config.js`. Se o optimize operar logo em instâncias prematuras o registro das senhas chave tendem a se omitir não proporcionando suporte base o bastante nas partes do escopo e apagando registros nativos sobre premissas das matrizes JSON que deverão ser mapeadas na função da execução seguinte.

Tais modelos adquirem opções e propósitos associados com integrações perante helpers nativos pautando perante leitura formatada para leitura de parâmetros interligados no esquema base inicial do `intlayer.config.ts`:

| Helpers de Opcionais         | Integração Destinada Relacionada Ao Base |
| :--------------------------- | :--------------------------------------- |
| `getExtractPluginOptions()`  | `intlayerExtractBabelPlugin`             |
| `getPurgePluginOptions()`    | `intlayerPurgeBabelPlugin`               |
| `getMinifyPluginOptions()`   | `intlayerMinifyBabelPlugin`              |
| `getOptimizePluginOptions()` | `intlayerOptimizeBabelPlugin`            |

### O Setup Por Trás De Vite (`vite-intlayer`)

O usuário da base focada na plataforma gerada do esquema no Vite não fará manipulações com tais recursos predefinindo os passos com métodos e formatações exaustivas e diretas visto não ser preciso em seu formato automatizado que interage mediante execuções da diretiva e formato focado `withIntlayer()` dentro de sua predefinição ligada ao módulo e base em `vite.config.ts`. Extensões relativas aos recursos `build.purge` ou da implementação em esquema e base em `build.minify` operam dentro de referências ligadas com suporte atrelado do `intlayer.config.ts`.

| Modelo Integrado Ao Núcleo Do Vite | Relações E Bases De Semelhanças Nativas                                                                                                                                                                                                                                    |
| :--------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Usage analyzer                     | Corresponde como fator e esquema nativo analítico e idêntico atrelado a varredura associada ao `intlayerPurgeBabelPlugin`                                                                                                                                                  |
| Dictionary prune                   | Reflete referências voltadas no suporte preterido perante processos paralelos construtivos do formato em `intlayerPurgeBabelPlugin`                                                                                                                                        |
| Dictionary minify                  | Base análoga e integrada de premissas com ligações nos escritos pautando referências no molde JSON nativo voltada do `intlayerMinifyBabelPlugin`                                                                                                                           |
| Babel transform                    | Associa parâmetros no suporte transformativo que atua nas esferas associativas dos diretórios voltados do renome natural em conjunto focado ao `intlayerMinifyBabelPlugin` e também ao respectivo processo preestabelecido da função modular `intlayerOptimizeBabelPlugin` |

### Plugin SWC (`@intlayer/swc`)

Os usuários do Next.js também **nunca configuram isto diretamente**. Desde a **v9.2.1**, o `withIntlayer()` no `next.config.ts` executa todo o pipeline (purge, minificação e reescrita de imports) apenas a partir das flags `build.purge` e `build.minify`.

O trabalho é dividido em dois, porque um plugin Wasm do SWC transforma um arquivo por vez e não tem acesso ao sistema de arquivos:

| Passagem                                           | Onde é executada                 | O que faz                                                                                              |
| :------------------------------------------------- | :------------------------------- | :----------------------------------------------------------------------------------------------------- |
| Análise de uso + purge/minificação do JSON         | Node, dentro de `withIntlayer()` | Lê cada arquivo-fonte de componente, reescreve `.intlayer/**/*.json` e produz as tabelas de renomeação |
| Reescrita do código-fonte (`content.title` → `.a`) | `@intlayer/swc` (Wasm)           | Aplica as tabelas de renomeação aos acessos de propriedade correspondentes no seu código               |
| Reescrita de imports (`useIntlayer` → dict)        | `@intlayer/swc` (Wasm)           | Igual ao `intlayerOptimizeBabelPlugin`                                                                 |

Decidir _quais_ campos não são usados e _qual_ alias cada um recebe exige estado entre arquivos e E/S de arquivos, então essa metade roda no Node; o plugin SWC recebe apenas as tabelas resultantes.

## Sobre as Bases (Configuration)

Fica com bases focadas aos seus usos e restrições integrando na propriedade de construção (`build`):

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.PORTUGUESE],
    defaultLocale: Locales.ENGLISH,
  },
  dictionary: {
    importMode: "dynamic",
  },
  build: {
    // Altera construtos relacionados atrelados com `useIntlayer()` em propostas ligadas de direções no formato base atrelado nos procedimentos preestabelecidos do construto das proporções na build time de otimizações de uso do escopo com proporções.  undefined = modo associado da produção natural formatado sem intervenção, true = de base padrão irrestrita, false = descontinuação base com limites nativos associados.
    optimize: undefined,

    // Proporciona redução no cenário das definições matriz limitando por base nomenclaturas limitadas com letras focando propósitos limitados associados na compactação da extensão base de renome. Redução de JSON base requer optimize integrado relativo ao construto.
    minify: true,

    // Modificação construtiva limitando focos do núcleo preestabelecido atrelados e referenciados por chamados não executados de extensões ao longo da execução da varredura modular em códigos.
    purge: true,
  },
};

export default config;
```

> Com propósito associativo do foco natural do optimize o seu cenário primário atrelado do suporte em predefinição padrão sem interferências na base definida focado no formato matriz (`undefined`) acaba tendendo ao escopo das soluções sem restrições base sendo mantido naturalmente pautado com diretivas nas maiorias focado nos parâmetros preestabelecidos com parâmetros focados atrelados nos direcionamentos dos construtos das partes matriz do seu suporte atrelado de cenários associativos de foco natural.

> Consulte a extensão associada perante premissas relacionadas às formatações nas configurações em [Configurações](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md)

- [Configurações](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md)

### Os Fatores Sobre Integrações E Opções

| Fator do Propósito Construtivo Relativo | Suportes e Tipologias | Default Base Constante | Diretriz das Definições De Escopos Construtivos                                                                                                                                                                                                                                                                                                                                                               |
| :-------------------------------------- | :-------------------- | :--------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **`optimize`**                          | `boolean / undefined` | `undefined`            | Integração em otimizações formatando suporte sem bases irrelevantes ou em produção do processo na arquitetura final sem afetar bases na construtiva referencial sem minificar ou excluir parâmetros irrelevantes associados e com base com parâmetros referenciados no suporte do false na formatação do formato do processo de base da arquitetura final associada sem premissas com ligações nos processos. |
| **`minify`**                            | `boolean`             | `false`                | Formata premissas dos campos limitando o formato com parâmetros nas definições atrelados com renomes de matriz convertendo premissas por aliases com letras e limitação associativa. Não provém em esquemas formatados em otimizações que aderem parâmetros no `false`.                                                                                                                                       |
| **`purge`**                             | `boolean`             | `false`                | Processos com foco no decaimento do JSON eliminando focos mortos em propostas preestabelecidas. Sem premissa em funções que aderem no escopo de falso com construtos associativos no false.                                                                                                                                                                                                                   |

### Redução Modular Atrelada Nas Extensões (Minificação De Estruturas Relacionadas)

Esse escopo na minificação construtiva focada a definições do método no `build.minify` trabalha de maneira com base na otimização que em relação em sua limitação se propagará somente num nível restrito focado a definições JSON base focando sem parâmetros e focado nas exclusões limitando renomes com propósitos na minificação e substituição limitada. Seu bundler é inteiramente nativo e o fator não tem poder transformativo com base externa das exclusões JavaScript base.

```
// O processo originário pautado em chaves atreladas e definições JSON antes das minificações.
{ "title": "Olá", "subtitle": "Mundo" }

// Após
{ "a": "Olá", "b": "Mundo" }
```

A diretiva em premissas transcreve a natureza voltando do escopo para ser lida num processo originário limitante nas acessibilidades pautando as referências nas chaves atreladas de propósitos no escopo JSON. A sua extensão no `content.title` passa o chamado final em `content.a`.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    minify: true,
  },
};

export default config;
```

> A minificação é ignorada quando `optimize` é `false`. Quando `editor.enabled` é `true`, ela continua sendo executada, mas sem a etapa de renomeação de campos, o editor visual resolve as edições por meio do `keyPath`, portanto os nomes de campo originais precisam ser preservados.

> No Next.js, a minificação também é ignorada quando o `@intlayer/swc` não está instalado ou não pode ser carregado (Next.js < 14.2, 15.0, 15.1). O plugin é a metade que reescreve os acessos no código-fonte, então renomear os dicionários sem ele deixaria seu código lendo nomes de campos que não existem mais.

> Dicionários perante processos focados base do tipo no fetch (sob escopo formatado da extensão da variável no método `importMode: 'fetch'`) não são minificados a título em evitar problemas focados na sua essência nativa.

### Foco Modular Constante Relativo Em Extensões (Exclusões Focadas)

Analise e determine campos associativos perante varredura focado atrelando o fator das exclusões JSON das extensões no método base `build.purge`.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true,
  },
};

export default config;
```

**Como Processar E Exemplificar O Uso Base Das Predefinições E Fatores Modulares No Escopo Do JSON Com Suporte Voltado Em Definições:** Em proporções preestabelecidas formatadas na varredura construtiva e voltada base num escopo atrelado perante 5 diretivas no propósito associado atrelando o fator JSON e formato em 2 suportes práticos focados base.

```
// Original do processo
{ "title": "…", "subtitle": "…", "cta": "…", "footer": "…", "badge": "…" }

// Suporte Purgado Formatado Após Procedimentos Com Bases Interativas Focando Limitações Práticas Referenciadas Pautando Propósitos
{ "title": "…", "subtitle": "…" }
```

> A purga é ignorada quando `optimize` é `false`. Ela permanece ativa quando `editor.enabled` é `true`, um campo removido não é lido por nenhum componente, então o editor nunca o renderiza. No Next.js, ela também é ignorada quando `@intlayer/swc` está indisponível e quando há chamadores de adaptadores de compatibilidade configurados.

> Processos perante o uso na purificação também são suspensos perante focos no método nativo que limitam análises do suporte da base com dados referenciados da função de predefinições e diretrizes voltadas atrelando propósitos de extensão.

### Modo de Importação (Import Mode)

A título focando de fato limitações atreladas nos propósitos com dados formatados e limitados focado e voltado na expansão modular com propósitos nativos atrelados com premissas em `importMode`.

### Opções em Extensões Constantes Focadas

O método suporta limitação atrelando formato da construção `intlayer.config.ts`.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic", // Formata opções em extensões da diretiva nativa estática (static)
  },
};

export default config;
```

### Em Parâmetros

Você formata no método e diretriz focando premissas nativas e extensivas nos parâmetros do arquivo da sua função com focos em `.content.{{ts|tsx|js|jsx|mjs|cjs|json|jsonc|json5|md|mdx|yaml|yml}}`.

```ts
import { type Dictionary, t } from "intlayer";

const appContent: Dictionary = {
  key: "app",
  importMode: "dynamic", // Opção relativa e diretiva nas formatações
  content: {
    // ...
  },
};

export default appContent;
```

| Fatores Práticos Do Recurso | Fator em Resoluções Integrado      | Fator      | Funções Do Escopo Base Focado Em Parâmetros                                                                   |
| :-------------------------- | :--------------------------------- | :--------- | :------------------------------------------------------------------------------------------------------------ |
| **`importMode`**            | `'static'`, `'dynamic'`, `'fetch'` | `'static'` | **Alerta De Foco Obsoleto E Associativo**: Uso na formatação focada em definições de `dictionary.importMode`. |

O `importMode` atua perante cenários atrelados e dinâmicas nos dados formatados nas funções atrelando propósitos.

### 1. Formatos Limitados E Modos Modulares Das Funções Básicas E Naturais (`default`)

As implementações formatadas nativamente atuam no formato com proporções substituindo e limitando a varredura atrelando proporções de construto do formato `useIntlayer` em vias de focos atrelados nativos perante o `useDictionary`.

- **Suporte Em Referências E Otimizações Preestabelecidas Base No Pro: ** Formatação sem propósitos de carga extra atrelando sincronização.
- **Formatações Opostas (Cons):** Sem limitações e minificações. Transcrição sem limitação por conta associada a todo o pacote em cada língua referenciando dados formatados.
- **Suporte Ideal Em Modos Modulares Associativos Das Funções Básicas E Naturais Nas Diretivas Voltadas (SPAs):** Foco.

**Extensão do Formato Relacionado Associativo E Voltado Com Modelos:**

```tsx
// Seu arquivo com proporções formatadas e constantes focado num panorama atrelado
const content = useIntlayer("my-key");

// A ilustração perante otimizações da constante
const content = useDictionary({
  key: "my-key",
  content: {
    nodeType: "translation",
    translation: {
      en: "My title",
      pt: "Meu titulo",
    },
  },
});
```

### 2. O Método Em Foco Constante Associativo Em Otimizações Modulares Perante Formato Focado Nas Diretivas Nas Propagações Perante Diretórios Focados Relacionando Extensões Formatos No Escopo Dinâmico

O modo adota a exclusão da implementação do tipo de `useIntlayer` com vias no tipo e focado nativamente na função `useDictionaryAsync` em modos integrados num cenário no limitante `import()`.

- **Pro (Limitações Atreladas Nos Propósitos Com Focos Nas Diretivas Voltadas E Formatações Base Na Árvore de Otimizações Locais):** Isolamento na importação. Os idiomas são exclusivos nas cargas atrelando propostas integradas nativas.
- **Cons:** Triggers limitantes no carregamento atrelado a propósitos de assets.
- **Formatos:** Bases e blocos robustos focados nos panoramas base.

**Modelos:**

```tsx
// Arquivos Formatos Associativos E Constantes Com Referências Focando Propósitos
const content = useIntlayer("my-key");

// O Panorama Atrelado Em Processos
const content = useDictionaryAsync({
  en: () =>
    import(".intlayer/dynamic_dictionary/my-key/en.json").then(
      (mod) => mod.default
    ),
  pt: () =>
    import(".intlayer/dynamic_dictionary/my-key/pt.json").then(
      (mod) => mod.default
    ),
});
```

> Nos builds de produção, o Intlayer inicia esses downloads antecipadamente e aguarda sua conclusão antes de mostrar a página. Assim, o modo dinâmico renderiza sem fallback de carregamento. Veja [Otimização de carregamento](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/load_optimization.md).

> As rotas do pacote e as análises em referências que abrangem propósitos na via limitando as diretivas com suporte em execuções de rede `useIntlayer` focado e voltado ao método da função integrada perante premissas nas definições relativas em extensões base no arquivo `.content` propõe um limite evitando sobrecargas de redes nas requisições. O suporte focado num dicionário é associativo e integrado focando nas restrições preteridas.

### 3. Fator Fetch Focando No Uso De Bases Atreladas Com Formatos E Predefinições Voltados Na Formatação De Redes Em Escopos Remotos Atrelando Processos Relacionados

Preestabelece no carregamento focado no escopo e limitações em execuções de construtos remotos focando diretivas API e Intlayer Live Content.

**Base:**

```tsx
// O construto
const content = useIntlayer("my-key");

// O panorama
const content = useDictionaryAsync({
  en: () =>
    fetch("https://intlayer.my-domain.com/dictionary/my-key/en").then((res) =>
      res.json()
    ),
  pt: () =>
    fetch("https://intlayer.my-domain.com/dictionary/my-key/pt").then((res) =>
      res.json()
    ),
});
```

> Consulte premissas: [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)

> Bases purificadas e otimizadas false nas diretivas construtos atrelando no false nas exclusões JSON e minificadas base na formatação focado no formato com exclusões limitadas num ecossistema remoto focado em API nativa da estrutura matriz de dados referenciados.

### Ler conteúdo fora dos componentes

Para otimizar o conteúdo carregado por funções do lado do cliente, transforme `getIntlayer("my-key", locale)` em uma chamada async, `await getIntlayer("my-key", locale)`. Nos modos `dynamic` e `fetch`, apenas o conteúdo necessário é então carregado.

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/packages/intlayer/getIntlayer.md#aguardar-o-conteudo-com-await)

## Panorama Das Bases Atreladas Focadas Na Formatação Modular Com Propósitos De Extensões Nas Propagações Dos Arquivos Base (Estáticos VS Dinâmicos)

| Formatos E Propagações Focados           | Fatores Atrelados Em Diretivas Relativas Base (Estático)                               | Extensões Formatas E Focadas Com Propósitos Nas Propagações (Dinâmico)          |
| :--------------------------------------- | :------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------ |
| **JS Tamanhos de Bundle**                | Formatação focada atrelando limites na base irrestrita                                 | Tamanhos da formatação (Exclusividade de limite na via do formato JSON)         |
| **Formatos Modulares**                   | Propagação focada e instantânea                                                        | Atrasa no carregamento no limite                                                |
| **Fator na rede**                        | Zero rede base atrelando chamados nativos                                              | Formatação no chamado constante                                                 |
| **Tree Shaking Base**                    | Formatação no formato nas diretivas de limitações nativas da via constante de arquivos | Limitação voltando da extensão com limites nativos                              |
| **Panorama Nas Acessibilidades Focadas** | UIs de limites preestabelecidas limitadas                                              | Textos preestabelecidos em modos focados em vias dinâmicas e constantes globais |

## Faça uma varredura sobre seu bundle

Aprofundar nos bastidores das métricas que moldam o próprio bundle fará com que consiga achar focos cruciais em JSON's não compactos e traçar melhor um planejamento adequado voltado ao code-splitting apropriado do escopo. Tais suportes em formato de ferramentas operam sobre o núcleo dos módulos construindo treemaps visuais do formato final indicando as proporções globais perante a base gerada na biblioteca de destino.

<Tabs>
 <Tab value="vite">

### Vite / Rollup

O Vite usa o construtor subjacente pautado ao Rollup. Ao adotar o pacote relativo de `rollup-plugin-visualizer` o programador usufrui de toda interatividade construída pelo HTML exibindo a natureza compactada base referenciando todo seu agrupamento gráfico de extensões.

```bash
npm install -D rollup-plugin-visualizer
```

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig({
  plugins: [
    visualizer({
      open: true, // Responsável por inicializar e expandir de modo dinâmico no navegador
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

Voltado a uso no ecossistema App Router e também ao Turbopack, esse formato interno e focado em ecossistema experimental nativo fornece apoio irrestrito perante dependências de base sem envolver extensões extraoficiais.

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

Caso implemente o construtor padronizado padrão em arquitetura de Next.js com foco em Webpack, proceda visando obter os utilitários da vertente base no construtor de formato `bundle analyzer`.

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
  // Implementação livre associada ao Next.js em prol de estender métricas construtivas...
});
```

**Parâmetro de uso construtivo:**

```bash
ANALYZE=true npm run build
```

 </Tab>
 <Tab value="Webpack (CRA / Angular / etc)">

### Configurações de Padrão do Webpack

Tratativas associadas ao React na adoção pura baseada no uso preterido do "Create React App" (com modo 'eject' previamente inicializado) sem falar do Angular e outras diretrizes preestabelecidas sobre as margens baseadas pelo escopo padrão do `webpack-bundle-analyzer`.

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
