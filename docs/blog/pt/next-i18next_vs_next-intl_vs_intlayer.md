---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 9
title: "next-intl vs next-i18next vs Intlayer (comparação 2027)"
description: "next-intl, next-i18next 16 e Intlayer no App Router do Next.js 16: Server Components, proxy.ts, tamanho do bundle, vazamento de conteúdo e chaves tipadas."
keywords:
  - next-intl vs i18next
  - next-intl vs next-i18next
  - next-intl
  - next-i18next
  - Intlayer
  - i18n Next.js
  - Server Components
  - internacionalização
  - blog
  - Next.js
  - React
slugs:
  - blog
  - next-i18next-vs-next-intl-vs-intlayer
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1465s
---

# next-intl vs next-i18next vs Intlayer: qual biblioteca i18n para Next.js em 2027?

![next-intl vs next-i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/compare/next-i18next_vs_next-intl_vs_intlayer.svg?raw=true)

As três bibliotecas traduzem um app Next.js 16 com App Router, incluindo Server Components e `proxy.ts`. Elas diferem em onde o conteúdo fica, em quanto dele chega ao navegador e em quanto da tipagem e da divisão você precisa configurar por conta própria.

Para uma configuração completa, siga o [tutorial do next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/i18n_using_next-intl.md) ou o [tutorial do next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/i18n_using_next-i18next.md).

- [Tutorial do next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/i18n_using_next-intl.md)
- [Tutorial do next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/i18n_using_next-i18next.md)

<TOC/>

## Em resumo

- **Já usa next-i18next ou i18next**: fique com o next-i18next. A versão 16 suporta o App Router (`getT()` em Server Components, `useT()` em Client Components, `createProxy()` para o `proxy.ts`), junto com todo o ecossistema de plugins do i18next.
- **Novo app com App Router, opção mais documentada**: next-intl. Seu `useTranslations` funciona em Client Components e em Server Components não assíncronos, e ele lê mensagens ICU nativamente.
- **Muitas páginas e locales, e você se importa com o que cada página baixa**: Intlayer. No benchmark Next.js, só o `next-intlayer` e seus dois adaptadores de compatibilidade mantiveram todas as páginas com 0% de conteúdo de outras páginas e 0% de outros locales, sem dividir as mensagens à mão. Com as mensagens carregadas no layout, o next-intl e o next-i18next enviaram cerca de 90% de conteúdo pertencente a outras páginas.
- **Chaves tipadas que você não precisa manter**: o Intlayer gera seus tipos a partir dos arquivos de conteúdo. O next-intl (via `AppConfig`) e o i18next (via `CustomTypeOptions`) tipam as chaves a partir de uma declaração que você mantém sincronizada.
- **Traduções entregues em JSON ICU por um TMS ou uma agência**: next-intl. O next-i18next precisa do plugin `i18next-icu`. O Intlayer lê ICU com `format: "icu"`, mas seus arquivos por componente precisam de tooling antes que um tradutor possa receber um único catálogo.

Os limites do Intlayer: ele precisa de um plugin de build, seu ecossistema é menor e o conteúdo espalhado pelos componentes é mais difícil de entregar a um TMS. Seus adaptadores de compatibilidade mantêm a API do next-intl ou do next-i18next, então uma migração não começa com uma reescrita (veja as perguntas frequentes).

## Comparação de funcionalidades

| Funcionalidade                      | `next-intl`                                                  | `next-i18next` 16              | Intlayer (`next-intlayer`)                                |
| :---------------------------------- | :----------------------------------------------------------- | :----------------------------- | :-------------------------------------------------------- |
| Onde fica o conteúdo                | Um JSON por locale                                           | JSON por locale e namespace    | `.content.ts` (ou JSON, Markdown) ao lado dos componentes |
| Server Components                   | `useTranslations` (síncrono), `getTranslations` (assíncrono) | `getT()` (com await)           | `useIntlayer` (síncrono)                                  |
| Client Components                   | `useTranslations`                                            | `useT()`                       | `useIntlayer`, mesmo import que no servidor               |
| Roteamento por locale no `proxy.ts` | `createMiddleware(routing)`                                  | `createProxy(config)`          | `intlayerProxy`                                           |
| Carregamento do conteúdo por página | Manual: passar um subconjunto de mensagens por rota          | Manual: namespaces por página  | Automático, feito pelo plugin de build                    |
| Chaves tipadas                      | Opcional (`AppConfig`)                                       | Opcional (`CustomTypeOptions`) | Geradas por padrão                                        |
| Traduções ausentes                  | Fallback em runtime                                          | Fallback em runtime            | Avisos no build, `npx intlayer content test` na CI        |
| Mensagens ICU                       | Nativo                                                       | Plugin `i18next-icu`           | `format: "icu"`                                           |
| Rich text                           | `t.rich`                                                     | `<Trans>`                      | JSX, Markdown e HTML no conteúdo                          |
| hreflang / sitemap                  | Header `Link` alternate, sitemap à mão                       | À mão                          | Helper `getMultilingualUrls`                              |
| Tradução com IA                     | Não integrada                                                | Não integrada                  | `intlayer fill` com sua própria API key                   |
| Edição visual                       | Via um TMS externo                                           | Via um TMS externo             | Editor visual local, CMS opcional                         |
| Ecossistema                         | Grande                                                       | O maior (i18next)              | Menor                                                     |

## Tamanho do bundle e vazamento de conteúdo

O [benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/nextjs.md) constrói o mesmo app de 10 páginas e 10 locales com App Router usando cada biblioteca e mede o que uma página baixa. Versões nesta execução: Next.js 16.3.4, `next-intl` 4.14.2, `next-i18next` 16.3.0, Intlayer 9.5.10.

- [Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-i18next,next-intl,next-intlayer" vertical/>

Números-chave (gzip):

| Configuração                      | Tamanho da biblioteca | JS médio por página | Vazamento de outros locales | Vazamento de outras páginas | Média por componente |
| :-------------------------------- | --------------------: | ------------------: | --------------------------: | --------------------------: | -------------------: |
| Base (sem i18n)                   |                     - |            141.0 KB |                        0.0% |                        0.0% |               0.9 KB |
| `next-intl` (static)              |               14.7 KB |            153.6 KB |                        4.2% |                       89.8% |              21.8 KB |
| `next-intl` (dynamic)             |               14.7 KB |            153.6 KB |                        9.7% |                       89.9% |              21.8 KB |
| `@intlayer/next-intl` (compat)    |                8.0 KB |            148.7 KB |                        0.0% |                        0.0% |               8.1 KB |
| `next-i18next` (static)           |               19.7 KB |            218.5 KB |                        0.0% |                       89.8% |              78.5 KB |
| `next-i18next` (dynamic)          |               19.7 KB |            169.5 KB |                       50.0% |                       89.8% |              26.1 KB |
| `@intlayer/next-i18next` (compat) |                9.4 KB |            150.7 KB |                        0.0% |                        0.0% |               9.7 KB |
| `next-intlayer` (Intlayer nativo) |                5.5 KB |            141.3 KB |                        0.0% |                        0.0% |               6.9 KB |

"Vazamento de outras páginas" é a parte do conteúdo traduzido de uma página que pertence a outras rotas. "Vazamento de outros locales" é a parte escrita em outros idiomas. Em um app de 10 páginas e 10 locales, enviar tudo significa que uma visita baixa até 100 vezes o conteúdo que renderiza.

![Vazamento teórico de conteúdo por arquitetura](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

- **next-intl e next-i18next**: com as mensagens carregadas no layout, cerca de 90% do conteúdo que uma página recebe pertence a outras páginas. Limitar o escopo por rota elimina isso (`pick` antes do `NextIntlClientProvider`, namespaces no next-i18next), mas nada garante que isso seja feito. Um componente compartilhado que lê uma chave de `common` transforma `common` em dependência de todas as rotas.
- **next-i18next com carregamento dinâmico** ainda enviou 50% de conteúdo de outros locales nesta execução. No layout, chame `getResources(i18n, namespaces, languages)` com argumentos explícitos: sem eles, todos os idiomas são serializados no HTML.
- **Intlayer** resolve o conteúdo por componente no build, então uma página carrega o próprio conteúdo, no próprio locale, e nada mais. O custo é o plugin de build (`@intlayer/swc` ou `@intlayer/babel`) e `importMode: "dynamic"` na config.

Os resultados brutos estão no [repositório do benchmark](https://github.com/intlayer-org/benchmark-i18n).

## Server Components e proxy.ts

As três bibliotecas suportam nativamente os Server Components do App Router. Elas diferem no formato da API:

- **next-intl**: `useTranslations` funciona em Server Components não assíncronos. `getTranslations` cobre os assíncronos e o `generateMetadata`.
- **next-i18next 16**: `getT()` de `next-i18next/server` é usado com await nos Server Components, e `useT()` de `next-i18next/client` atende os Client Components. Um componente compartilhado pelas duas árvores precisa escolher um dos dois.
- **Intlayer**: `useIntlayer` é síncrono no servidor. Desde a 9.4, o mesmo import de `next-intlayer` funciona em componentes de servidor e de cliente.

O mesmo componente de servidor em cada biblioteca:

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```json fileName="messages/en.json"
{
  "about": {
    "counter": { "label": "Counter" }
  }
}
```

```tsx fileName="src/components/CounterLabel.tsx"
import { useTranslations } from "next-intl";

export const CounterLabel = () => {
  const t = useTranslations("about.counter");

  return <p>{t("label")}</p>;
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```json fileName="app/i18n/locales/en/about.json"
{
  "counter": { "label": "Counter" }
}
```

```tsx fileName="app/[lng]/about/CounterLabel.tsx"
import { getT } from "next-i18next/server";

export const CounterLabel = async () => {
  const { t } = await getT("about");

  return <p>{t("counter.label")}</p>;
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/components/CounterLabel/counter.content.ts"
import { t, type Dictionary } from "intlayer";

const counterContent = {
  key: "counter",
  content: {
    label: t({ pt: "Contador", en: "Counter", fr: "Compteur" }),
  },
} satisfies Dictionary;

export default counterContent;
```

```tsx fileName="src/components/CounterLabel/index.tsx"
import { useIntlayer } from "next-intlayer";

export const CounterLabel = () => {
  const { label } = useIntlayer("counter");

  return <p>{label}</p>;
};
```

  </Tab>
</Tabs>

O Next.js 16 renomeou o `middleware.ts` para `proxy.ts`. Detecção de locale e redirecionamentos em cada biblioteca:

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr"],
  defaultLocale: "en",
});
```

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```ts fileName="proxy.ts"
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";

export const proxy = createProxy(i18nConfig);

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/proxy.ts"
export { intlayerProxy as proxy } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|_next|.*\\..*).*)",
};
```

Os locales e o modo de roteamento são definidos no `intlayer.config.ts`.

  </Tab>
</Tabs>

## Organização do conteúdo e fluxo com TMS

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```bash
.
├── messages
│   ├── en.json
│   └── fr.json
└── src
    ├── proxy.ts
    ├── i18n
    │   ├── routing.ts
    │   └── request.ts
    └── app
        └── [locale]
            ├── layout.tsx
            └── about
                └── page.tsx
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```bash
.
├── i18n.config.ts
├── proxy.ts
└── app
    ├── i18n
    │   └── locales
    │       ├── en
    │       │   ├── common.json
    │       │   └── about.json
    │       └── fr
    │           ├── common.json
    │           └── about.json
    └── [lng]
        ├── layout.tsx
        └── about
            └── page.tsx
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```bash
.
├── intlayer.config.ts
└── src
    ├── proxy.ts
    ├── app
    │   └── [locale]
    │       ├── layout.tsx
    │       └── about
    │           ├── page.tsx
    │           └── page.content.ts
    └── components
        └── Navbar
            ├── index.tsx
            └── index.content.ts
```

  </Tab>
</Tabs>

Catálogos centrais (next-intl, next-i18next) são fáceis de exportar para um TMS como Crowdin, Phrase ou Lokalise, e as integrações já existem. O custo aparece à medida que o app cresce: um arquivo compartilhado por locale, chaves que ninguém tem coragem de apagar e escopo por rota mantido à mão.

O Intlayer coloca cada dicionário ao lado do seu componente, então o conteúdo é movido e apagado junto com o código. A contrapartida é o TMS: uma ferramenta que espera um JSON plano por locale precisa de uma etapa de exportação. O próprio Intlayer cobre esse fluxo com `intlayer fill` (tradução com IA usando a sua própria chave), um editor visual e uma CLI que aponta as traduções ausentes na CI.

## Popularidade e atividade

[![Gráfico do histórico de estrelas](https://api.star-history.com/chart?repos=i18next/next-i18next%2Camannn/next-intl%2Caymericzip/intlayer&type=date&legend=top-left)](https://star-history.com/#i18next/next-i18next&amannn/next-intl&aymericzip/intlayer)

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,aymericzip/intlayer" />

O Intlayer é um monorepo, então seu número de commits inclui todos os pacotes de framework, a CLI e a documentação. Leia isso como um sinal de atividade, não de qualidade.

<NpmDownloads packages="next-i18next,next-intl,next-intlayer" period="last-6-months" />

Os downloads favorecem as bibliotecas que chegaram primeiro: todo projeto que as escolheu anos atrás continua instalando-as a cada execução da CI. Os assistentes de IA também contribuem, já que sugerem as bibliotecas que mais viram no treinamento.

## Conclusão

As três bibliotecas cobrem o App Router. O next-i18next mantém o ecossistema do i18next e os hábitos de equipe que vêm com ele. O next-intl continua sendo a escolha simples e bem documentada quando o app é pequeno ou médio e os catálogos são centralizados. O Intlayer faz por conta própria a divisão por página, a tipagem das chaves e as verificações de traduções ausentes, ao custo de um plugin de build e de um ecossistema mais jovem.

## Perguntas frequentes

<FAQ>

<Question title="next-intl ou i18next para o App Router do Next.js?">

Os dois funcionam. O next-intl foi projetado para o App Router: uma única request config, `useTranslations` dos dois lados e mensagens ICU. O i18next, via next-i18next 16, traz um ecossistema de plugins maior e a mesma API do `react-i18next`. Escolha-o se a sua equipe ou seus outros apps já usam i18next.

</Question>

<Question title="O next-i18next suporta Server Components?">

Sim, nativamente desde a versão 16. Use `getT()` de `next-i18next/server` nos Server Components, `useT()` e `I18nProvider` de `next-i18next/client` nos Client Components, e `createProxy()` de `next-i18next/proxy` para o roteamento. A API do Pages Router foi movida para `next-i18next/pages`. Os guias escritos antes da versão 16 configuram `i18next` e `react-i18next` à mão, o que não é mais necessário.

</Question>

<Question title="Qual tem o menor bundle?">

No benchmark acima, o runtime de i18n pesou 5.5 KB para o `next-intlayer`, 14.7 KB para o next-intl e 19.7 KB para o next-i18next (gzip). As páginas tiveram, no melhor caso, uma média de 141.3 KB, 153.6 KB e 169.5 KB, contra 141.0 KB sem i18n. O escopo do conteúdo pesa mais do que o tamanho do runtime: confira as colunas de vazamento.

</Question>

<Question title="Dá para migrar do next-intl ou do next-i18next sem reescrever os componentes?">

Em grande parte. O `@intlayer/next-intl` mantém `useTranslations` e `getTranslations`, e o `@intlayer/next-i18next` mantém `getT`, `useT` e `createProxy`. Os dois leem suas mensagens existentes e, no benchmark, ambos chegaram a 0% de vazamento com um runtime menor que o da biblioteca original.

- [Adaptador de compatibilidade `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/next-intl.md)
- [Adaptador de compatibilidade `@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/next-i18next.md)

</Question>

<Question title="Quais bibliotecas suportam o proxy.ts do Next.js 16?">

As três. O `createMiddleware` do next-intl é exportado do `proxy.ts` tal como está. O next-i18next 16 oferece o `createProxy` e mantém o `createMiddleware` para o Next.js 15 e anteriores. O Intlayer exporta o `intlayerProxy`.

</Question>

</FAQ>

## Para ir mais longe

<iframe title="Tudo sobre i18n: o guia completo de internacionalização web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1465&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [Visão geral do benchmark i18n, todos os frameworks](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/index.md)
- [Configurar o Intlayer no Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_16.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/next-intl_vs_intlayer.md)
- [i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/i18next_vs_intlayer.md)
- [Como escolher uma biblioteca i18n para React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/how_to_pick_react_i18n_library.md)
- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)
