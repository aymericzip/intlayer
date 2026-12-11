---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-i18next no App Router do Next.js 16: guia de configuração"
description: "Configure o next-i18next v16 em um app Next.js 16 com App Router: proxy.ts, getT em Server Components, useT em Client Components, namespaces e metadados de SEO."
keywords:
  - next-i18next
  - next-i18next app router
  - i18next
  - i18next nextjs
  - nextjs i18n
  - internacionalização
  - blog
  - Next.js
  - JavaScript
  - React
slugs:
  - blog
  - nextjs-internationalization-using-next-i18next
applicationTemplate: https://github.com/aymericzip/next-i18next-template
history:
  - version: 7.0.6
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# Como configurar o next-i18next com o App Router do Next.js 16

## Índice

<TOC/>

## O que é o next-i18next?

O [next-i18next](https://github.com/i18next/next-i18next) é uma camada fina sobre o `i18next` e o `react-i18next` que cuida da integração com o Next.js: detecção do locale no proxy, divisão entre servidor e cliente e envio das traduções carregadas para o navegador.

Desde a versão 16, ele suporta o App Router. Os Server Components chamam `await getT()`, os Client Components chamam `useT()`, e o `createProxy()` detecta o idioma no `proxy.ts`. A API do Pages Router (`appWithTranslation`, `serverSideTranslations`) continua existindo em `next-i18next/pages`.

Ele funciona com React Server Components: qualquer Server Component, layout ou `generateMetadata` pode fazer `await getT("namespace")` diretamente, sem passar `t` adiante como prop.

Ainda está escolhendo uma biblioteca? Leia [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/next-i18next_vs_next-intl_vs_intlayer.md) ou o [guia do next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/i18n_using_next-intl.md).

## Configurar o next-i18next no App Router do Next.js

O guia usa o next-i18next 16 com o Next.js 16 e o locale na URL (`/en/about`, `/fr/about`). Esta é a estrutura a que você chega:

```bash
.
├── i18n.config.ts
├── proxy.ts
├── types
│   └── i18next.d.ts
├── components
│   ├── Counter.tsx
│   └── LanguageSwitcher.tsx
└── app
    ├── sitemap.ts
    ├── i18n
    │   └── locales
    │       ├── en
    │       │   ├── common.json
    │       │   └── home.json
    │       └── fr
    │           ├── common.json
    │           └── home.json
    └── [lng]
        ├── layout.tsx
        └── page.tsx
```

<Steps>
<Step number={1} title="Instalar o next-i18next, o i18next e o react-i18next">

```bash packageManager="npm"
npm install next-i18next i18next react-i18next
```

```bash packageManager="pnpm"
pnpm add next-i18next i18next react-i18next
```

```bash packageManager="yarn"
yarn add next-i18next i18next react-i18next
```

</Step>
<Step number={2} title="Criar os arquivos de tradução por namespace">

Cada locale recebe um arquivo JSON por namespace. Uma página carrega apenas os namespaces que usa.

<Tabs group="locale">
 <Tab value='en' label='Inglês'>

```json fileName="app/i18n/locales/en/common.json"
{
  "appTitle": "Next.js i18n App"
}
```

```json fileName="app/i18n/locales/en/home.json"
{
  "title": "Home",
  "description": "Home page description",
  "counter": {
    "label": "Counter",
    "increment": "Increment"
  }
}
```

 </Tab>
 <Tab value='fr' label='Francês'>

```json fileName="app/i18n/locales/fr/common.json"
{
  "appTitle": "Application Next.js i18n"
}
```

```json fileName="app/i18n/locales/fr/home.json"
{
  "title": "Accueil",
  "description": "Description de la page d'accueil",
  "counter": {
    "label": "Compteur",
    "increment": "Incrémenter"
  }
}
```

 </Tab>
</Tabs>

> Arquivos em `public/locales/` também funcionam, mas só em um servidor Node comum. Na Vercel ou em outras plataformas serverless, o `public/` não está no sistema de arquivos em runtime, então mantenha os arquivos dentro do app e carregue-os com o `resourceLoader` (próximo passo).

</Step>
<Step number={3} title="Configurar o next-i18next">

```ts fileName="i18n.config.ts"
import type { I18nConfig } from "next-i18next/proxy";

const i18nConfig: I18nConfig = {
  supportedLngs: ["en", "fr"],
  fallbackLng: "en",
  defaultNS: "common",
  ns: ["common", "home"],
  resourceLoader: (language, namespace) =>
    import(`./app/i18n/locales/${language}/${namespace}.json`),
};

export default i18nConfig;
```

Importe o tipo de `next-i18next/proxy` para que a config possa ser carregada com segurança no proxy. Defina `hideDefaultLocale: true` se o idioma padrão não deve ter prefixo (`/about` em vez de `/en/about`).

</Step>
<Step number={4} title="Detectar o locale no proxy.ts (middleware do Next.js 16)">

O Next.js 16 substitui o `middleware.ts` pelo `proxy.ts`:

```ts fileName="proxy.ts"
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";

export const proxy = createProxy(i18nConfig);

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|assets|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
```

O proxy lê o idioma do cookie, depois do header `Accept-Language` e, por fim, do `fallbackLng`, e redireciona `/about` para `/en/about`. No Next.js 15 ou anterior, use o `createMiddleware` de `next-i18next/middleware` no `middleware.ts`.

</Step>
<Step number={5} title="Carregar as traduções no layout raiz">

```tsx fileName="app/[lng]/layout.tsx"
import {
  initServerI18next,
  getT,
  getResources,
  generateI18nStaticParams,
} from "next-i18next/server";
import { I18nProvider } from "next-i18next/client";
import i18nConfig from "../../i18n.config";

initServerI18next(i18nConfig);

export async function generateStaticParams() {
  return generateI18nStaticParams();
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lng: string }>;
}) {
  const { lng } = await params;
  const { i18n } = await getT();
  const resources = getResources(i18n, ["common", "home"], [lng, "en"]);

  return (
    <html lang={lng} dir={i18n.dir(lng)}>
      <body>
        <I18nProvider language={lng} resources={resources}>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
```

O `generateI18nStaticParams()` pré-renderiza uma versão de cada página por idioma. O `getResources()` serializa as traduções de que os Client Components precisam. Sem o segundo e o terceiro argumentos, ele envia no HTML todos os namespaces de todos os idiomas suportados, então liste os namespaces que seus Client Components usam e o idioma atual mais o de fallback.

</Step>
<Step number={6} title="Usar as traduções em Server Components com getT">

```tsx fileName="app/[lng]/page.tsx"
import { getT } from "next-i18next/server";
import Counter from "../../components/Counter";

export default async function HomePage() {
  const { t } = await getT("home");

  return (
    <main>
      <h1>{t("title")}</h1>
      <Counter />
    </main>
  );
}
```

A partir do Next.js 16.3, o `getT()` lê o idioma do segmento `[lng]` sem tornar a rota dinâmica, então a pré-renderização estática continua funcionando. Route Handlers e Server Actions não têm segmento de rota: passe o idioma você mesmo com `getT("home", { lng })`.

Para usar `<Trans>` em um Server Component, importe-o de `react-i18next/TransWithoutContext` e passe tanto `t` quanto `i18n`.

</Step>
<Step number={7} title="Usar as traduções em Client Components com useT">

```tsx fileName="components/Counter.tsx"
"use client";

import { useState } from "react";
import { useT } from "next-i18next/client";

export default function Counter() {
  const { t, i18n } = useT("home");
  const [count, setCount] = useState(0);

  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      {t("counter.increment")}:{" "}
      {new Intl.NumberFormat(i18n.language).format(count)}
    </button>
  );
}
```

O `useT` funciona porque o layout raiz envolve o app com o `I18nProvider`. O `<Trans>` para Client Components é exportado de `next-i18next/client`.

</Step>
<Step number={8} title="Tipar as chaves de tradução">

Aponte o `i18next` para os seus arquivos em inglês. O TypeScript passa então a verificar cada chave passada para `t()`, no servidor e no cliente.

```ts fileName="types/i18next.d.ts"
import "i18next";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    resources: {
      common: typeof import("../app/i18n/locales/en/common.json");
      home: typeof import("../app/i18n/locales/en/home.json");
    };
  }
}
```

Com isso, `t("counter.increment")` compila e `t("counter.incremnt")` falha. O TypeScript não verifica se o arquivo em francês tem as mesmas chaves.

</Step>
<Step number={9} title="Trocar o idioma" isOptional={true}>

Com o locale na URL, trocar de idioma significa navegar para o mesmo caminho com outro prefixo:

```tsx fileName="components/LanguageSwitcher.tsx"
"use client";

import { usePathname, useRouter } from "next/navigation";

export default function LanguageSwitcher({
  supportedLngs,
}: {
  supportedLngs: string[];
}) {
  const pathname = usePathname();
  const router = useRouter();

  const switchLocale = (locale: string) => {
    const segments = pathname.split("/");
    segments[1] = locale;
    router.push(segments.join("/"));
  };

  return (
    <nav aria-label="Seletor de idioma">
      {supportedLngs.map((locale) => (
        <button key={locale} type="button" onClick={() => switchLocale(locale)}>
          {locale}
        </button>
      ))}
    </nav>
  );
}
```

O proxy guarda o novo idioma em um cookie para a próxima visita. Sem o locale na URL (`localeInPath: false`), use o hook `useChangeLanguage()` de `next-i18next/client`.

</Step>
<Step number={10} title="Traduzir os metadados e adicionar hreflang" isOptional={true}>

O `getT` também funciona no `generateMetadata`. Adicione `alternates.languages` para que o Next.js renderize os links `hreflang`:

```tsx fileName="app/[lng]/page.tsx"
import type { Metadata } from "next";
import { getT } from "next-i18next/server";
import i18nConfig from "../../i18n.config";

const origin = "https://example.com";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lng: string }>;
}): Promise<Metadata> {
  const { lng } = await params;
  const { t } = await getT("home", { lng });

  const languages = Object.fromEntries(
    i18nConfig.supportedLngs.map((language) => [
      language,
      `${origin}/${language}`,
    ])
  );

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `${origin}/${lng}`,
      languages: {
        ...languages,
        "x-default": `${origin}/${i18nConfig.fallbackLng}`,
      },
    },
  };
}
```

</Step>
<Step number={11} title="Listar todos os locales no sitemap" isOptional={true}>

```ts fileName="app/sitemap.ts"
import type { MetadataRoute } from "next";
import i18nConfig from "../i18n.config";

const origin = "https://example.com";
const paths = ["", "/about"];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({
    url: `${origin}/${i18nConfig.fallbackLng}${path}`,
    lastModified: new Date(),
    alternates: {
      languages: Object.fromEntries(
        i18nConfig.supportedLngs.map((language) => [
          language,
          `${origin}/${language}${path}`,
        ])
      ),
    },
  }));
}
```

É por isso que o matcher do proxy acima exclui `sitemap.xml` e `robots.txt`: caso contrário, eles seriam redirecionados para `/en/sitemap.xml`. No `robots.txt`, bloqueie as rotas privadas em todos os prefixos (`/dashboard`, `/en/dashboard`, `/fr/dashboard`). O [guia de i18n e SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/internationalization_and_SEO.md) cobre o resto.

</Step>
</Steps>

### Pages Router

Projetos com Pages Router mantêm a API da v15 em `next-i18next/pages`: `appWithTranslation` no `_app`, `serverSideTranslations` no `getStaticProps`. Os dois routers podem conviver no mesmo app durante uma migração; a configuração está descrita no [README do next-i18next](https://github.com/i18next/next-i18next).

## O que o benchmark diz sobre o next-i18next

O [benchmark i18n de Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/nextjs.md) constrói o mesmo app Next.js de 10 páginas e 10 locales com cada biblioteca e mede o que chega ao navegador. O `next-i18next` foi testado na versão 16.3.0.

<I18nBenchmark framework="nextjs" packages="next-i18next,@intlayer/next-i18next,next-intlayer" vertical/>

| Configuração (gzip)               | Tamanho da biblioteca | JS médio por página | Vazamento de outros locales | Vazamento de outras páginas |
| :-------------------------------- | --------------------: | ------------------: | --------------------------: | --------------------------: |
| Base (sem i18n)                   |                     - |            141.0 KB |                        0.0% |                        0.0% |
| `next-i18next`                    |               19.7 KB |            169.5 KB |                       50.0% |                       89.8% |
| `@intlayer/next-i18next` (compat) |                9.4 KB |            150.7 KB |                        0.0% |                        0.0% |
| `next-intlayer` (Intlayer nativo) |                5.5 KB |            141.3 KB |                        0.0% |                        0.0% |

O que levar em conta:

- Quando todos os namespaces são carregados na raiz, 89.8% do conteúdo traduzido que uma página recebe pertence a outras páginas. Chame `getT("namespace")` em cada página e passe ao `getResources()` apenas os namespaces que seus Client Components usam.
- Para manter os outros locales fora do HTML, passe o idioma atual e o de fallback ao `getResources()`, como no passo 5.
- O provider e o hook pesam cerca de 19.7 KB gzip em cada página, seja qual for o conteúdo.

## Já usa o next-i18next?

O adaptador [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/next-i18next.md) troca o runtime por meio de um plugin no `next.config.ts` e mantém seus imports e componentes do next-i18next como estão. É a linha "compat" da tabela acima. Para código i18next puro, existe o [`@intlayer/i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/i18next.md). O [guia de migração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_next-i18next_to_intlayer.md) mostra a troca passo a passo.

## Perguntas frequentes

<FAQ>

<Question title="O next-i18next suporta o App Router do Next.js?">

Sim, desde a versão 16. Ele oferece `getT()` para Server Components, `useT()` para Client Components e `createProxy()` para a detecção do locale. A API do Pages Router foi movida para `next-i18next/pages`.

</Question>

<Question title="Como usar o next-i18next em Server Components?">

Chame `const { t } = await getT("namespace")` em qualquer Server Component, layout ou `generateMetadata`. Antes, chame `initServerI18next(config)` uma vez no layout raiz. Em Route Handlers e Server Actions, passe o idioma com `getT("namespace", { lng })`.

</Question>

<Question title="Como carregar só os namespaces de que uma página precisa?">

No servidor, `getT("home")` carrega o namespace `home` para aquela página. Para o cliente, passe a lista de namespaces e de idiomas ao `getResources(i18n, namespaces, languages)`, senão ele serializa todos.

</Question>

<Question title="Devo usar o next-i18next ou o next-intl?">

Os dois suportam o App Router e os Server Components. O next-intl lê mensagens ICU. O next-i18next mantém o ecossistema do i18next: seus plugins, backends e chaves de plural `_one` / `_other`. A [comparação](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/next-i18next_vs_next-intl_vs_intlayer.md) analisa tamanho do bundle, tipos e roteamento.

</Question>

<Question title="Ainda preciso do middleware.ts?">

No Next.js 16, use o `proxy.ts` com `createProxy`. O `createMiddleware` de `next-i18next/middleware` foi mantido para o Next.js 15 e anteriores.

</Question>

</FAQ>

## Para ir mais longe

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/next-i18next_vs_next-intl_vs_intlayer.md)
- [Configurar o next-intl no Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/i18n_using_next-intl.md)
- [Configurar o Intlayer no Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_16.md)
- [i18next vs @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/i18next_vs_intlayer-i18next.md)
- [Benchmark i18n de Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/nextjs.md)
- [Internacionalização e SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/internationalization_and_SEO.md)
- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)

<Sponsor startDate="2026-08-24" endDate="2027-08-24">

Depois que você tem namespaces como common.json e about.json tipados pela module augmentation do i18next, você na prática definiu um schema de conteúdo. A próxima pergunta é onde esse schema fica e quem o edita. O Sanity o trata como elemento de primeira classe: você modela campos, referências e validação no código, e os editores trabalham sobre esse mesmo modelo no Sanity Studio, em vez de editar JSON à mão para cada locale.

O conteúdo fica no Content Lake como JSON estruturado, consultável via GROQ e servido por API, com o locale como um campo e não como uma pasta. Em um setup com o App Router do Next.js, você pode buscar um namespace no servidor, passá-lo ao seu provider de i18n exatamente como esse padrão espera e deixar a mesma fonte alimentar apps, e-mails e agentes. À medida que os locales e as superfícies crescem, o schema continua sendo o contrato, e a camada de entrega continua sendo o i18next.

</Sponsor>
