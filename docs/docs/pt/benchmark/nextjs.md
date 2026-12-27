---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: Melhor solução i18n para Next.js em 2027 - Relatório de Benchmark
description: Compare bibliotecas de internacionalização (i18n) para Next.js como next-intl, next-i18next e Intlayer. Relatório detalhado de desempenho sobre tamanho do bundle, vazamento e reatividade.
keywords:
  - benchmark
  - i18n
  - intl
  - nextjs
  - desempenho
  - intlayer
slugs:
  - doc
  - benchmark
  - nextjs
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "Atualização dos resultados do benchmark"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Atualização dos resultados do benchmark"
  - version: 9.5.1
    date: 2026-09-11
    changes: "Atualização dos resultados do benchmark"
  - version: 8.9.8
    date: 2026-05-18
    changes: "Adicionar comparativo de estrelas do GitHub"
  - version: 8.7.5
    date: 2026-01-06
    changes: "Início do benchmark"
---

# Bibliotecas i18n para Next.js - Relatório de Benchmark 2027

Criei a mesma aplicação Next.js (10 páginas, 10 idiomas) com cada biblioteca i18n e medi o que o navegador baixa.

## Índice

<Toc/>

## Benchmark Interativo

<I18nBenchmark framework="nextjs" vertical/>

## Referência de resultados:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md"
width="100%"
height="600px"
style="border:none;"
/>

- [Ver dados completos do benchmark](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md) (5 de dezembro de 2026)
- [Ver o repositório completo do benchmark](https://github.com/intlayer-org/benchmark-i18n)

## Introdução

As bibliotecas de internacionalização têm um impacto pesado na sua aplicação. O principal risco é carregar conteúdo para cada página e cada idioma quando o usuário visita apenas uma página.

Como exemplo, nos piores casos, uma vez internacionalizada, sua página pode acabar ficando quase 2 vezes maior.

Outro impacto das bibliotecas i18n é o desenvolvimento mais lento. Transformar componentes em conteúdo multilíngue em todos os idiomas consome muito tempo.

Como o problema é difícil, existem muitas soluções: algumas focadas na DX (experiência do desenvolvedor), outras no desempenho ou escalabilidade, e assim por diante. O Intlayer tenta otimizar em todas essas dimensões.

> Para entender de onde vêm essas bibliotecas, leia a história do i18n em JavaScript.

- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)

## TL;DR

- **Páginas mais leves**: `next-intlayer` e `next-translate` adicionam de 1 a 2 KB à aplicação sem i18n.
- **A mais em alta**: `next-intl`. É pesada (~2.6× o tamanho de `next-intlayer`) e complexa de otimizar em uma aplicação grande.
- **Popular, com muitos plugins**: `next-i18next`. A biblioteca também é pesada (~4.1× `next-intlayer`).
- **A evitar**: `gt-next` e `lingo.dev`, por problemas graves de desempenho, vendor lock-in e bugs que quebram a build.

![JavaScript baixado por página com 13 setups i18n para Next.js, em static e scoped dynamic: de 145.2 KB com next-intlayer a 281.4 KB com tolgee, contra 144.3 KB sem i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## Teste sua aplicação

O [scanner de SEO i18n](https://intlayer.org/i18n-seo-scanner) gratuito verifica esses problemas nas suas próprias páginas.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## O problema

Existem duas formas principais de limitar o impacto de uma aplicação multilíngue no seu bundle:

- Dividir seu JSON (ou conteúdo) entre arquivos / variáveis / namespaces para que o bundler possa aplicar tree-shaking no conteúdo não utilizado para uma determinada página
- Carregar dinamicamente o conteúdo da sua página apenas no idioma do usuário

Limitações técnicas para essas abordagens:

**Carregamento dinâmico**

O Next.js não trata `locale` como uma constante na build, mesmo com `[locale]/page.tsx` e `generateStaticParams`. O Webpack e o Turbopack podem, portanto, colocar todos os idiomas em cada página. A principal forma de limitar isso é um import dinâmico (ex.: `import(`./locales/${locale}.json`)`).

O Next.js gera então um arquivo JS por idioma, e o navegador o busca com uma requisição HTTP extra.

> `Tolgee` (`fetch()` em arquivos JSON em `/public`) e `next-translate` (`getStaticProps`) também custam uma requisição a mais.

**Divisão de conteúdo (Content splitting)**

Com `t('my-object.my-key')`, a biblioteca geralmente precisa do JSON inteiro para encontrar a chave, então conteúdo não usado também é enviado.

Para mitigar isso, algumas bibliotecas pedem que você declare por página quais namespaces carregar - ex: `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international`.

Em contrapartida, o `Paraglide` adiciona um passo extra antes do build para transformar o JSON em símbolos planos como `const en_my_var = () => 'meu valor'`. Em teoria, isso permite o tree-shaking de conteúdo não utilizado na página. Como veremos, esse método ainda tem seus compromissos.

Finalmente, o `Intlayer` aplica uma otimização no momento do build para que `useIntlayer('minha-chave')` seja substituído diretamente pelo conteúdo correspondente.

## Metodologia

Para este benchmark, comparamos as seguintes bibliotecas:

- `Base App` (Sem biblioteca i18n)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/packages/next-intlayer/exports.md) (v9.5.10)
- [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/next-intl.md) (v9.5.10)
- [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/next-i18next.md) (v9.5.10)
- [`next-i18next`](https://github.com/i18next/next-i18next) (v16.3.0)
- [`next-intl`](https://github.com/amannn/next-intl) (v4.14.2)
- [`@lingui/core`](https://github.com/lingui/js-lingui) (v6.6.0)
- [`next-translate`](https://github.com/aralroca/next-translate) (v3.2.0)
- [`next-international`](https://github.com/QuiiBz/next-international) (v1.3.1)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.15.1)
- [`@tolgee/react`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`@lingo.dev/compiler`](https://github.com/lingodotdev/lingo.dev) (v0.4.12)
- [`wuchale`](https://github.com/wuchalejs/wuchale) (v0.26.6)
- [`gt-next`](https://github.com/generaltranslation/gt) (v11.1.24)

Estas são as versões que avaliei. O relatório de dezembro mediu versões mais recentes.

A aplicação roda em Next.js `16.5.0` com o App Router.

Construí uma aplicação multilíngue com **10 páginas** e **10 idiomas**.

Comparei **quatro estratégias de carregamento**:

| Estratégia                | Sem namespaces (global)                               | Com namespaces (escopado)                                             |
| :------------------------ | :---------------------------------------------------- | :-------------------------------------------------------------------- |
| **Carregamento estático** | **Static**: Tudo na memória ao iniciar.               | **Scoped static**: Dividido por namespace; tudo carregado ao iniciar. |
| **Carregamento dinâmico** | **Dynamic**: Carregamento sob demanda por localidade. | **Scoped dynamic**: Carregamento granular por namespace e localidade. |

![Vazamento teórico de conteúdo para 10 páginas em 10 idiomas: 30 KB quando o conteúdo é scoped e dinâmico, 300 KB com apenas um dos dois, 3000 KB com nenhum](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

## Resumo das estratégias

- **Static**: Simples; sem latência de rede após o carregamento inicial. Desvantagem: tamanho grande do bundle.
- **Dynamic**: Reduz o peso inicial (lazy-loading). Ideal quando se tem muitas localidades.
- **Scoped static**: Mantém o código organizado (separação lógica) sem requisitos complexos de rede extras.
- **Scoped dynamic**: Melhor abordagem para _code splitting_ e desempenho. Minimiza a memória carregando apenas o que a visualização atual e a localidade ativa precisam.

### O que eu medi:

Cada página foi aberta em um navegador real, e os tamanhos são em gzip.

- **Tamanho da biblioteca de internacionalização**: Após o bundling, tree-shaking e minificação, o tamanho da biblioteca i18n é o tamanho dos provedores (ex: `NextIntlClientProvider`) + código dos hooks (ex: `useTranslations`) em um componente vazio. Não inclui o carregamento dos arquivos de tradução.
- **JavaScript por página**: Para cada rota de benchmark, quanto script o navegador puxa para aquela visita, com média entre as páginas da suíte (e entre localidades onde o relatório as agrupa).
- **Vazamento de outras localidades (Leakage)**: É o conteúdo da mesma página, mas em outro idioma, que seria carregado por engano na página auditada. Este conteúdo é desnecessário e deve ser evitado (ex: conteúdo da página `/fr/about` no bundle da página `/en/about`).
- **Vazamento de outras rotas**: A mesma ideia para **outras telas** na aplicação: se os textos delas estão presentes quando você abriu apenas uma página (ex: conteúdo da página `/en/about` no bundle da página `/en/contact`). Uma pontuação alta sugere divisão fraca ou bundles excessivamente amplos.
- **Tamanho médio do bundle por componente**: Peças comuns da UI são medidas **uma por uma** em vez de se esconderem dentro de um número gigante da aplicação. Isso mostra se a internacionalização infla silenciosamente os componentes do dia a dia. Por exemplo, se seu componente renderizar novamente, ele carregará todos esses dados da memória.
- **Responsividade ao trocar de idioma**: Eu troco o idioma usando o controle da própria aplicação e cronometro quanto tempo leva até que a página tenha mudado claramente - o que um visitante notaria, não um micro-passo de laboratório.
- **Trabalho de renderização após uma mudança de idioma**: Um acompanhamento mais específico: quanto esforço a interface levou para redesenhar para o novo idioma uma vez que a mudança está em andamento. Útil quando o tempo "sentido" e o custo do framework divergem.
- **Tempo de carregamento inicial da página**: Da navegação até o navegador considerar a página totalmente carregada para os cenários que testei.
- **Tempo de hidratação (Hydration)**: Quando a aplicação o expõe, quanto tempo o cliente gasta transformando o HTML do servidor em algo que você pode realmente clicar. Um traço nas tabelas significa que aquela implementação não forneceu um valor de hidratação confiável neste benchmark.

## Estrelas do GitHub

As estrelas do GitHub são um forte indicador da popularidade de um projeto, da confiança da comunidade e da relevância a longo prazo. Embora não sejam uma medida direta da qualidade técnica, elas refletem quantos desenvolvedores consideram o projeto útil, acompanham seu progresso e têm probabilidade de adotá-lo.

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

## Atividade de commits

As estrelas mostram popularidade. Os commits mostram quanto trabalho é investido num projeto. No momento em que este texto foi escrito, o Intlayer soma cerca de 8.700 commits, mais do que a maioria das bibliotecas comparadas aqui e cerca de 5 vezes mais do que `next-intl` ou `next-i18next`.

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

> O Intlayer é um monorepo, então o total inclui cada pacote de framework, a CLI e a documentação. Leia os commits como um sinal de atividade, não de qualidade.

## Downloads no npm

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

Os downloads favorecem as bibliotecas mais antigas, ainda instaladas por cada projeto que as escolheu anos atrás e por cada execução de CI.

Os assistentes de IA reforçam isso: sugerem `next-intl` ou `i18next` por padrão porque são as que mais viram no treinamento. Compare pelo benchmark, e não pelos downloads.

## Resultados em detalhe

### 1 - Soluções a evitar

Algumas soluções, como `gt-next` ou `lingo.dev`, devem claramente ser evitadas. Elas combinam o aprisionamento tecnológico (vendor lock-in) com a poluição da sua base de código. Apesar de passar muitas horas tentando implementá-las, nunca consegui fazê-las funcionar - nem no TanStack Start nem no Next.js.

Problemas encontrados:

<Tabs>

<Tab label="gt-next" value="gt-next">

**(General Translation)** (`gt-next@11.1.24`):

- Adiciona cerca de 55 KB a uma página de 144 KB.
- `Quota Exceeded, please upgrade your plan` logo no primeiro build com a General Translation.
- As traduções não são renderizadas: `Error: <T> used on the client-side outside of <GTProvider>`, o que parece ser um bug da biblioteca.
- A aplicação quebrava com `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`. O mantenedor corrigiu em até 24 horas após [o meu relato](https://github.com/generaltranslation/gt/issues/1210#event-24510646961).
- Bloqueia a renderização estática das páginas do Next.js.

</Tab>
<Tab label="lingo.dev" value="lingo.dev">

**(Lingo.dev)** (`@lingo.dev/compiler@0.4.12`):

- Exceder a cota de IA bloqueia a build, então você não consegue ir para produção sem pagar.
- O compilador deixou passar quase 40% do conteúdo. Tive que reescrever cada `.map` em blocos de componentes planos.
- A CLI tem bugs e costumava resetar o arquivo de configuração sem motivo.
- Adicionar conteúdo apagava os arquivos JSON gerados na build: um punhado de chaves novas podia eliminar mais de 300 existentes.

</Tab>
</Tabs>

### 2 - Soluções experimentais

<Tabs>

<Tab label="wuchale" value="wuchale">

**(Wuchale)** (`wuchale@0.26.6`):

A ideia é interessante, mas ainda não é viável. Tive problemas de reatividade e precisei forçar o rerender do provider. A documentação é pouco clara, o que dificulta o começo. O relatório não traz números de Next.js para ela.

</Tab>
<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.15.1`):

A abordagem é inovadora e bem pensada, mas o tree-shaking anunciado não funcionou nos meus setups de Next.js e TanStack Start. O fluxo de trabalho também é mais complexo do que o das outras opções, e a ferramenta parece mais focada em Vite do que em Next.js.

Não gosto de ter que regenerar os arquivos JS antes de cada push: é um risco constante de conflitos de merge.

Todos os idiomas ficam no bundle, sem como fazer lazy loading, então as páginas crescem a cada idioma adicionado.

Não há uma store (como um contexto React) para o locale atual. Cada nó o lê do cookie ou do localStorage, um trabalho desnecessário que prejudica a reatividade dos componentes.

> O tamanho da biblioteca é quase zero porque o código é gerado na sua codebase, só com a lógica que você usa. O Intlayer chega a um resultado parecido com variáveis de ambiente injetadas na build. As duas acabam sendo de 2.6 a 9 vezes mais leves que `next-intl` e `next-i18next`.

</Tab>
</Tabs>

### 3 - Soluções aceitáveis

<Tabs>

<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/react@7.2.0`):

Resolve muitos dos problemas acima, mas achei mais difícil de adotar do que ferramentas semelhantes. Não tem type safety: precisei criar wrappers para detectar chaves ausentes. A biblioteca é relativamente pesada (14.3 KB, ~2.8× `next-intlayer`).

</Tab>
<Tab label="next-intl" value="next-intl">

**(Next Intl)** (`next-intl@4.14.2`):

A opção mais em alta e a que os agentes de IA mais empurram, na minha opinião sem razão. Começar é fácil, mas limitar o vazamento é complexo: combinar carregamento dinâmico, namespaces e tipos TypeScript atrasa muito o desenvolvimento. `NextIntlClientProvider` e `useTranslations` pesam 13.2 KB (~2.6× `next-intlayer`). Ela bloqueava a renderização estática. O helper `setRequestLocale()` parece resolver isso para arquivos centralizados como `en.json`, mas a renderização estática ainda quebra quando o conteúdo é dividido em namespaces como `en/shared.json`.

</Tab>
<Tab label="next-i18next" value="next-i18next">

**(Next I18next)** (`next-i18next@16.3.0`):

Provavelmente a opção mais popular, por ter sido uma das primeiras, com muitos plugins da comunidade. Tem as mesmas grandes desvantagens de `next-intl`, e `I18nProvider` com `useTranslation` pesa 21.3 KB (~4.1× `next-intlayer`).

Os formatos de mensagem também diferem: o `next-intl` usa ICU MessageFormat, enquanto o `i18next` usa seu próprio formato.

</Tab>
<Tab label="next-international" value="next-international">

**(Next International)** (`next-international@1.3.1`):

Não difere muito de `next-intl` ou `next-i18next`. A função `scopedT()`, para as traduções de um namespace, praticamente não tem impacto no tamanho do bundle.

</Tab>
<Tab label="lingui" value="lingui">

**(Lingui)** (`@lingui/core@6.6.0`):

É muito elogiada. Achei o fluxo `lingui extract` / `lingui compile` mais complexo do que as alternativas, sem uma vantagem clara. As sintaxes inconsistentes (`t()`, `t''`, `i18n.t()`, `<Trans>`) também confundem as IAs.

</Tab>
</Tabs>

### 4 - Recomendações

<Tabs>

<Tab label="next-translate" value="next-translate">

**(Next Translate)** (`next-translate@3.2.0`):

Minha principal recomendação se você gosta de uma API no estilo `t()`, e uma das bibliotecas mais leves (3.2 KB). O `next-translate-plugin` carrega os namespaces via `getStaticProps`. Declará-los por página na configuração é mais fácil de manter do que em `next-intl` ou `next-i18next`. Na versão `3.1.2`, a renderização estática não funcionava: o Next.js recorria à renderização dinâmica.

</Tab>
<Tab label="next-intlayer" value="next-intlayer">

**(Intlayer)** (`next-intlayer@9.5.10`):

É a minha própria solução, então não vou avaliá-la.

</Tab>
</Tabs>

### Nota pessoal

Esta nota é pessoal e não afeta os resultados do benchmark. A maioria das bibliotecas i18n converge em `const t = useTranslation('xx')` e `<>{t('xx.xx')}</>`.

No React, injetar uma função como `ReactNode` é, na minha opinião, um antipadrão. Isso adiciona uma complexidade evitável e um pouco de execução de JavaScript, mesmo que quase imperceptível.

## Perguntas Frequentes

<FAQ>

<Question title="Qual é a melhor biblioteca de i18n para o Next.js App Router?">

Depende do que você quer otimizar. No relatório de dezembro de 2026, `next-intlayer` e `next-translate` produzem as páginas mais leves, adicionando de 1 a 2 KB ao mesmo app sem i18n. `next-translate` é uma boa escolha para uma API no estilo `t()`. `next-intl` e `next-i18next` são populares, mas suas bibliotecas são cerca de 2,6 e 4,1 vezes mais pesadas que `next-intlayer`. Vale notar que sou o autor do Intlayer.

</Question>

<Question title="Qual é a diferença entre next-intl e next-i18next?">

Ambas expõem uma função `t()` e dependem de namespaces que você declara por página para limitar o conteúdo não utilizado. As principais diferenças são o formato das mensagens e o peso: `next-intl` usa ICU MessageFormat, enquanto `next-i18next` usa o formato do i18next. O provider e o hook pesam 13,2 KB no `next-intl` e 21,3 KB no `next-i18next` neste benchmark.

</Question>

<Question title="Por que minha página Next.js carrega traduções de todos os idiomas?">

O Next.js não trata `locale` como uma constante de tempo de build, mesmo com `[locale]/page.tsx` e `generateStaticParams`, então o Webpack ou o Turbopack podem empacotar todos os idiomas em cada página. Carregue as mensagens com um import dinâmico do locale atual, ao custo de uma requisição extra. Com o Intlayer, defina `dictionary.importMode` como `'dynamic'` e instale `@intlayer/swc`. Consulte [otimização de bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/bundle_optimization.md).

</Question>

</FAQ>
