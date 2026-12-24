---
createdAt: 2026-04-20
updatedAt: 2026-12-23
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

## TL;DR

- **Páginas mais leves**: `next-intlayer` e `next-translate` adicionam de 1 a 2 KB à aplicação sem i18n.
- **A mais em alta**: `next-intl`. É pesada (~2.6× o tamanho de `next-intlayer`) e complexa de otimizar em uma aplicação grande.
- **Popular, com muitos plugins**: `next-i18next`. A biblioteca também é pesada (~4.1× `next-intlayer`).
- **A evitar**: `gt-next` e `lingo.dev`, por problemas graves de desempenho, vendor lock-in e bugs que quebram a build.

![JavaScript baixado por página com 13 setups i18n para Next.js, em static e scoped dynamic: de 145.2 KB com next-intlayer a 281.4 KB com tolgee, contra 144.3 KB sem i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## Índice

<Toc/>

## Benchmark interativo

<I18nBenchmark framework="nextjs" vertical/>

Números do relatório de 5 de dezembro de 2026: [dados completos](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md), [código-fonte](https://github.com/intlayer-org/benchmark-i18n).

## Por que o i18n deixa as páginas mais pesadas

Uma página só precisa do próprio texto, no idioma do visitante. Outros dois tipos de texto costumam vazar para o bundle dela:

- **Outros idiomas**: o conteúdo de `/fr/about` quando você abre `/en/about`.
- **Outras páginas**: o conteúdo de `/en/contact` quando você abre `/en/about`.

No pior caso, a página fica quase 2× maior. O quanto vaza depende da estratégia de carregamento:

| Estratégia         | Conteúdo baixado                   | Trade-off                                                 |
| :----------------- | :--------------------------------- | :-------------------------------------------------------- |
| **Static**         | Todas as páginas, todos os idiomas | Simples, nenhuma requisição extra, maior bundle           |
| **Dynamic**        | Todas as páginas, idioma atual     | Uma requisição extra, bom com muitos idiomas              |
| **Scoped static**  | Página atual, todos os idiomas     | Conteúdo dividido por namespace, nenhuma requisição extra |
| **Scoped dynamic** | Página atual, idioma atual         | Menor download, uma requisição extra                      |

![Vazamento teórico de conteúdo para 10 páginas em 10 idiomas: 30 KB quando o conteúdo é scoped e dinâmico, 300 KB com apenas um dos dois, 3000 KB com nenhum](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

### Dividir por idioma

O Next.js não trata `locale` como uma constante na build, mesmo com `[locale]/page.tsx` e `generateStaticParams`. O Webpack e o Turbopack podem, portanto, colocar todos os idiomas em cada página. Um import dinâmico evita isso:

```ts
const messages = await import(`./locales/${locale}.json`);
```

O Next.js gera então um arquivo JS por idioma, e o navegador o busca com uma requisição HTTP extra. `Tolgee` (`fetch()` em arquivos JSON em `/public`) e `next-translate` (`getStaticProps`) também custam uma requisição a mais.

### Dividir por página

Com `t('my-object.my-key')`, a biblioteca geralmente precisa do JSON inteiro para encontrar a chave, então conteúdo não usado também é enviado. As bibliotecas resolvem isso de três formas:

| Abordagem                                                                                 | Bibliotecas                                                                   |
| :---------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| Você declara os namespaces que cada página carrega                                        | `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international` |
| Cada chave vira uma função antes da build, e o bundler pode remover as que não são usadas | `Paraglide`                                                                   |
| A build substitui `useIntlayer('my-key')` pelo conteúdo                                   | `Intlayer`                                                                    |

## Avaliação das bibliotecas

Estas são as minhas opiniões depois de integrar cada biblioteca, na versão indicada no título. Os tamanhos vêm do relatório mais recente.

### Soluções a evitar

As duas combinam vendor lock-in com a poluição da sua codebase. Depois de muitas horas, nunca consegui fazê-las funcionar no Next.js nem no TanStack Start.

#### gt-next (11.1.24)

- Adiciona cerca de 55 KB a uma página de 144 KB.
- `Quota Exceeded, please upgrade your plan` logo na primeira build.
- As traduções não são renderizadas: `Error: <T> used on the client-side outside of <GTProvider>`, o que parece ser um bug da biblioteca.
- A aplicação quebrava com `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`. O mantenedor corrigiu em até 24 horas após [o meu relato](https://github.com/generaltranslation/gt/issues/1210#event-24510646961).
- Bloqueia a renderização estática das páginas do Next.js.

#### @lingo.dev/compiler (0.4.12)

- Exceder a cota de IA bloqueia a build, então você não consegue ir para produção sem pagar.
- O compilador deixou passar quase 40% do conteúdo. Tive que reescrever cada `.map` em blocos de componentes planos.
- A CLI tem bugs e costumava resetar o arquivo de configuração sem motivo.
- Adicionar conteúdo apagava os arquivos JSON gerados na build: um punhado de chaves novas podia eliminar mais de 300 existentes.

### Soluções experimentais

#### wuchale (0.26.6)

A ideia é interessante, mas ainda não é viável. Tive problemas de reatividade e precisei forçar o rerender do provider. A documentação é pouco clara, o que dificulta o começo.

#### @inlang/paraglide-js (2.15.1)

A abordagem é inovadora e bem pensada, mas o tree-shaking anunciado não funcionou nos meus setups de Next.js e TanStack Start. O fluxo de trabalho também é mais complexo do que o das outras opções, e a ferramenta parece mais focada em Vite do que em Next.js.

- Todos os idiomas ficam no bundle, sem como fazer lazy loading, então as páginas crescem a cada idioma adicionado.
- Não há uma store (como um contexto React) para o locale atual. Cada nó o lê do cookie ou do localStorage, um trabalho desnecessário que prejudica a reatividade dos componentes.
- Não gosto de ter que regenerar os arquivos JS antes de cada push: é um risco constante de conflitos de merge.

O tamanho da biblioteca é quase zero porque o código é gerado na sua codebase, só com a lógica que você usa. O Intlayer chega a um resultado parecido com variáveis de ambiente injetadas na build. As duas acabam sendo de 2.6 a 9 vezes mais leves que `next-intl` e `next-i18next`. Veja [O Intlayer é mais leve que o Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/is_intlayer_lighter_than_paraglide.md)

### Soluções aceitáveis

#### @tolgee/react (7.2.0)

Resolve muitos dos problemas acima, mas achei mais difícil de adotar do que ferramentas semelhantes. Não tem type safety: precisei criar wrappers para detectar chaves ausentes. A biblioteca é relativamente pesada (14.3 KB, ~2.8× `next-intlayer`).

#### next-intl (4.14.2)

A opção mais em alta e a que os agentes de IA mais empurram, na minha opinião sem razão. Começar é fácil, mas limitar o vazamento é complexo: combinar carregamento dinâmico, namespaces e tipos TypeScript atrasa muito o desenvolvimento. `NextIntlClientProvider` e `useTranslations` pesam 13.2 KB (~2.6× `next-intlayer`).

Ela bloqueava a renderização estática. O helper `setRequestLocale()` parece resolver isso para arquivos centralizados como `en.json`, mas a renderização estática ainda quebra quando o conteúdo é dividido em namespaces como `en/shared.json`.

#### next-i18next (16.3.0)

Provavelmente a opção mais popular, por ter sido uma das primeiras, com muitos plugins da comunidade. Tem as mesmas grandes desvantagens de `next-intl`, e `I18nProvider` com `useTranslation` pesa 21.3 KB (~4.1× `next-intlayer`). Usa um formato de mensagens próprio, enquanto `next-intl` usa ICU MessageFormat.

#### next-international (1.3.1)

Não difere muito de `next-intl` ou `next-i18next`. A função `scopedT()`, para as traduções de um namespace, praticamente não tem impacto no tamanho do bundle.

#### @lingui/core (6.6.0)

É muito elogiada. Achei o fluxo `lingui extract` / `lingui compile` mais complexo do que as alternativas, sem uma vantagem clara. As sintaxes inconsistentes (`t()`, `t''`, `i18n.t()`, `<Trans>`) também confundem as IAs.

### Recomendações

#### next-translate (3.2.0)

Minha principal recomendação se você gosta de uma API no estilo `t()`, e uma das bibliotecas mais leves (3.2 KB). O `next-translate-plugin` carrega os namespaces via `getStaticProps`. Declará-los por página na configuração é mais fácil de manter do que em `next-intl` ou `next-i18next`.

Na versão `3.1.2`, a renderização estática não funcionava: o Next.js recorria à renderização dinâmica.

#### next-intlayer (9.5.10)

É a minha própria solução, então não vou avaliá-la.

### Nota pessoal sobre t()

A maioria das bibliotecas i18n converge em `const t = useTranslation('xx')` e `<>{t('xx.xx')}</>`. No React, injetar uma função como `ReactNode` é, na minha opinião, um antipadrão. Isso adiciona uma complexidade evitável e um pouco de execução de JavaScript, mesmo que quase imperceptível.

## Popularidade e atividade

### Estrelas no GitHub

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

### Commits

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

O Intlayer é um monorepo: a contagem inclui os pacotes de todos os frameworks, a CLI e a documentação.

### Downloads no npm

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

Os downloads favorecem as bibliotecas mais antigas, ainda instaladas por cada projeto que as escolheu anos atrás e por cada execução de CI. Os assistentes de IA reforçam isso: sugerem `next-intl` ou `i18next` por padrão porque são as que mais viram no treinamento. Compare pelo benchmark, e não pelos downloads.

## Metodologia

A aplicação roda em Next.js `16.5.0` com o App Router. Cada página foi aberta em um navegador real, e os tamanhos são em gzip. O tamanho da biblioteca é o custo do provider e dos hooks em um componente vazio, antes de qualquer tradução.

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

`wuchale` é avaliada acima, mas não tem números de Next.js no relatório. Quando falta o tempo de hidratação, a biblioteca não forneceu um valor confiável.

## Teste sua aplicação

O [scanner de SEO i18n](https://intlayer.org/i18n-seo-scanner) gratuito verifica esses problemas nas suas próprias páginas.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

Mais benchmarks: [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/vue.md), [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/solid.md), [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/svelte.md). Para saber de onde vêm essas bibliotecas, leia [a história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md).
