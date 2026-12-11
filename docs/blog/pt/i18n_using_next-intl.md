---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-intl no Next.js 16: guia de configuração do App Router"
description: "Configure o next-intl no Next.js 16 passo a passo: getRequestConfig, roteamento por locale com proxy.ts, NextIntlClientProvider, useTranslations vs getTranslations, SEO."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - i18n Next.js
  - internacionalização
slugs:
  - blog
  - nextjs-internationalization-using-next-intl
applicationTemplate: https://github.com/aymericzip/next-intl-template
history:
  - version: 7.0.0
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# Como configurar o next-intl no Next.js 16 (App Router)

O `next-intl` é uma biblioteca de i18n feita para o App Router do Next.js. Ela cuida do roteamento por locale, das mensagens ICU e das traduções tanto em Server Components quanto em Client Components.

Este guia configura a biblioteca em um app Next.js 16 com o código do [template next-intl](https://github.com/aymericzip/next-intl-template) (Next.js 16, next-intl 4). Ainda está escolhendo uma biblioteca? Leia primeiro [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/next-i18next_vs_next-intl_vs_intlayer.md).

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/next-i18next_vs_next-intl_vs_intlayer.md)

## Índice

<TOC/>

## Início rápido

1. Instale o pacote `next-intl` pelo npm.
2. Crie `src/i18n.ts` com seus locales, a request config (`getRequestConfig`) e os helpers de roteamento.
3. Registre esse arquivo no `next.config.ts` com `createNextIntlPlugin("./src/i18n.ts")`.
4. Exporte o middleware do next-intl a partir de `src/proxy.ts`. O Next.js 16 substitui o `middleware.ts` pelo `proxy.ts`.
5. Mova suas rotas para dentro de `app/[locale]`, chame `setRequestLocale` no layout e envolva os Client Components com o `NextIntlClientProvider`.

## Configuração passo a passo

<iframe
  src="https://ide.intlayer.org/aymericzip/next-intl-template?file=src/i18n.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Como internacionalizar sua aplicação usando Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

Estrutura do projeto:

```bash
.
├── global.ts
├── next.config.ts
├── locales
│   ├── en
│   │  ├── common.json
│   │  └── about.json
│   ├── fr
│   │  ├── common.json
│   │  └── about.json
│   └── es
│      ├── common.json
│      └── about.json
└── src
    ├── i18n.ts
    ├── proxy.ts
    ├── app
    │   └── [locale]
    │       ├── layout.tsx
    │       ├── (home) # / (Route Group, mantém os recursos da home fora das outras páginas)
    │       │   ├── layout.tsx
    │       │   └── page.tsx
    │       └── about # /about
    │           ├── layout.tsx
    │           └── page.tsx
    └── components
        ├── ClientComponent.tsx
        └── ServerComponent.tsx
```

<Steps>
<Step number={1} title="Instalar o next-intl">

```bash packageManager="npm"
npm install next-intl
```

```bash packageManager="pnpm"
pnpm add next-intl
```

```bash packageManager="yarn"
yarn add next-intl
```

</Step>
<Step number={2} title="Criar a request config com getRequestConfig">

O `src/i18n.ts` reúne os locales, o carregador de mensagens e os helpers de roteamento. Seu export default é a request config: o next-intl a chama a cada requisição para obter o locale e as mensagens que os Server Components podem ler.

```tsx fileName="src/i18n.ts"
import { notFound } from "next/navigation";
import createMiddleware from "next-intl/middleware";
import { createNavigation } from "next-intl/navigation";

export const locales = ["en", "fr", "es"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export function isRTL(locale: Locale | (string & {})) {
  return /^(ar|fa|he|iw|ur|ps|sd|ug|yi|ckb|ku)(-|$)/i.test(locale);
}

// Os arquivos JSON de cada locale viram um chunk próprio
async function loadMessages(locale: Locale) {
  const [common, home, about] = await Promise.all([
    import(`../locales/${locale}/common.json`).then((m) => m.default),
    import(`../locales/${locale}/home.json`).then((m) => m.default),
    import(`../locales/${locale}/about.json`).then((m) => m.default),
  ]);

  return { common, home, about } as const;
}

// Gera URLs localizadas: /about para o locale padrão, /fr/about para os outros
export function localizedPath(locale: string, path: string) {
  return locale === defaultLocale ? path : `/${locale}${path}`;
}

// Request config: executada a cada requisição
export default async function getRequestConfig({
  requestLocale,
}: {
  requestLocale: Promise<string | undefined>;
}) {
  const requested: Locale = ((await requestLocale) as Locale) ?? defaultLocale;

  if (!locales.includes(requested)) notFound();

  return {
    locale: requested,
    messages: await loadMessages(requested),
  };
}

export function getCookie(locale: Locale) {
  return [
    `NEXT_LOCALE=${locale}`,
    "Path=/",
    `Max-Age=${60 * 60 * 24 * 365}`, // 1 ano
    "SameSite=Lax",
  ].join("; ");
}

const routingOptions = {
  locales,
  defaultLocale,
  localePrefix: "as-needed", // /about em vez de /en/about
  // Opcional: caminhos localizados
  // pathnames: {
  //   '/': '/',
  //   '/about': {en: '/about', fr: '/a-propos', es: '/acerca-de'},
  // }
} as const;

// Link, redirect, usePathname e useRouter com suporte a locale
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routingOptions);

export const proxy = createMiddleware(routingOptions);
```

> As versões atuais do next-intl marcam `requestLocale` e `setRequestLocale` como deprecated em favor do `next/root-params` do Next.js. Os dois continuam funcionando, e o template os usa.

</Step>
<Step number={3} title="Registrar o plugin no next.config.ts">

O plugin informa ao next-intl onde fica a request config. Sem caminho, ele procura `i18n/request.ts` ou `src/i18n/request.ts`.

```ts fileName="next.config.ts"
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n.ts");

const nextConfig: NextConfig = {};

export default withNextIntl(nextConfig);
```

</Step>
<Step number={4} title="Rotear os locales com proxy.ts (createMiddleware)">

O Next.js 16 marca o `middleware.ts` como deprecated em favor do `proxy.ts`. O arquivo precisa exportar uma função chamada `proxy` ou uma função default. O `proxy` exportado de `src/i18n.ts` vem do `createMiddleware`. Ele pega o locale do prefixo da URL, depois do cookie `NEXT_LOCALE`, depois do header `Accept-Language` e, por fim, do locale padrão, e roteia a requisição para esse locale. No Next.js 15, coloque o mesmo código em `middleware.ts`.

```ts fileName="src/proxy.ts"
import { proxy } from "@/i18n";

export default proxy;

export const config = {
  // Ignora as rotas de API, os internos do Next.js e os arquivos com extensão
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
```

</Step>
<Step number={5} title="Adicionar o layout [locale]">

Todas as rotas ficam em `app/[locale]`, então cada locale ganha seu próprio segmento de URL (`/about`, `/fr/about`). O layout define `lang` e `dir` no `<html>` e pré-renderiza todos os locales.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import { isRTL, locales } from "@/i18n";

// Pré-renderiza todos os locales no build
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Informa ao getTranslations() qual locale usar durante a renderização estática
  setRequestLocale(locale);

  return (
    <html lang={locale} dir={isRTL(locale) ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
```

</Step>
<Step number={6} title="Criar os arquivos de tradução">

Um arquivo JSON por locale e por namespace, para que cada página carregue apenas o que usa.

<Tabs group="locale">
 <Tab value='en' label='Inglês'>

```json fileName="locales/en/common.json"
{
  "welcome": "Welcome",
  "greeting": "Hello, world!"
}
```

 </Tab>
 <Tab value='fr' label='Francês'>

```json fileName="locales/fr/common.json"
{
  "welcome": "Bienvenue",
  "greeting": "Bonjour le monde!"
}
```

 </Tab>
</Tabs>

<Tabs group="locale">
 <Tab value='en' label='Inglês'>

```json fileName="locales/en/about.json"
{
  "title": "About",
  "description": "About page description",
  "counter": {
    "label": "Counter",
    "increment": "Increment"
  }
}
```

 </Tab>
 <Tab value='fr' label='Francês'>

```json fileName="locales/fr/about.json"
{
  "title": "À propos",
  "description": "Description de la page À propos",
  "counter": {
    "label": "Compteur",
    "increment": "Incrémenter"
  }
}
```

 </Tab>
</Tabs>

</Step>
<Step number={7} title="Enviar só as mensagens necessárias com NextIntlClientProvider">

Os Client Components leem suas mensagens do `NextIntlClientProvider`. Quando o provider é renderizado a partir de um Server Component e você omite `messages`, ele as pega da request config, o que significa que todos os namespaces vão para o navegador. Em vez disso, passe um subconjunto com `pick`. Os Server Components não precisam do provider.

```tsx fileName="src/app/[locale]/about/layout.tsx"
import pick from "lodash/pick";
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";

export default async function AboutLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = await getMessages();

  // Apenas os namespaces usados pelos Client Components desta rota
  const clientMessages = pick(messages, ["common", "about"]);

  return (
    <NextIntlClientProvider locale={locale} messages={clientMessages}>
      {children}
    </NextIntlClientProvider>
  );
}
```

</Step>
<Step number={8} title="useTranslations vs getTranslations">

As duas APIs retornam a mesma função `t`. Use a que se encaixa no componente:

- `getTranslations` (de `next-intl/server`) é assíncrona. Use em Server Components assíncronos, como páginas e layouts, no `generateMetadata` e nas Server Actions.
- `useTranslations` (de `next-intl`) é um hook. Use em Client Components dentro do `NextIntlClientProvider` e em Server Components que não são assíncronos.

`getFormatter` e `useFormatter` seguem a mesma divisão.

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getFormatter, getTranslations } from "next-intl/server";
import ClientComponent from "@/components/ClientComponent";
import ServerComponent from "@/components/ServerComponent";

export default async function AboutPage() {
  const tAbout = await getTranslations("about");
  const tCounter = await getTranslations("about.counter");
  const format = await getFormatter();

  return (
    <main>
      <h1>{tAbout("title")}</h1>
      <ClientComponent />
      <ServerComponent
        formattedCount={format.number(0)}
        label={tCounter("label")}
        increment={tCounter("increment")}
      />
    </main>
  );
}
```

```tsx fileName="src/components/ClientComponent.tsx"
"use client";

import { useState } from "react";
import { useFormatter, useTranslations } from "next-intl";

const ClientComponent = () => {
  // Lê do NextIntlClientProvider, com escopo em uma chave aninhada
  const t = useTranslations("about.counter");
  const format = useFormatter();
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>{format.number(count)}</p>
      <button aria-label={t("label")} onClick={() => setCount((c) => c + 1)}>
        {t("increment")}
      </button>
    </div>
  );
};

export default ClientComponent;
```

```tsx fileName="src/components/ServerComponent.tsx"
// Recebe strings já traduzidas, então não precisa importar o next-intl
type ServerComponentProps = {
  formattedCount: string;
  label: string;
  increment: string;
};

const ServerComponent = ({
  formattedCount,
  label,
  increment,
}: ServerComponentProps) => (
  <div>
    <p>{formattedCount}</p>
    <button aria-label={label}>{increment}</button>
  </div>
);

export default ServerComponent;
```

O template passa as strings como props para o `ServerComponent`. Como ele não é assíncrono, também poderia chamar `useTranslations("about.counter")` diretamente.

</Step>
<Step number={9} title="Adicionar um seletor de idioma e links localizados" isOptional={true}>

O seletor aponta para o mesmo caminho em outro locale e guarda a escolha no cookie `NEXT_LOCALE`.

```tsx fileName="src/components/LocaleSwitcher.tsx"
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { defaultLocale, getCookie, type Locale, locales } from "@/i18n";

const getLocaleLabel = (locale: Locale): string => {
  try {
    const displayNames = new Intl.DisplayNames([locale], { type: "language" });
    return displayNames.of(locale) ?? locale.toUpperCase();
  } catch {
    return locale.toUpperCase();
  }
};

export default function LocaleSwitcher() {
  const activeLocale = useLocale();
  const pathname = usePathname();

  // Remove o prefixo do locale para obter o caminho base
  const getBasePath = (path: string) => {
    for (const locale of locales) {
      if (path.startsWith(`/${locale}`)) {
        return path.slice(locale.length + 1) || "/";
      }
    }
    return path;
  };

  const basePath = getBasePath(pathname);

  return (
    <nav aria-label="Seletor de idioma">
      {(locales as readonly Locale[]).map((locale) => {
        const href =
          locale === defaultLocale ? basePath : `/${locale}${basePath}`;
        return (
          <Link
            key={locale}
            href={href}
            aria-current={locale === activeLocale ? "page" : undefined}
            onClick={() => {
              document.cookie = getCookie(locale);
            }}
          >
            {getLocaleLabel(locale)}
          </Link>
        );
      })}
    </nav>
  );
}
```

Para os links dentro das suas páginas, use o `Link` retornado pelo `createNavigation` em `src/i18n.ts`. Ele adiciona o prefixo do locale ativo para você:

```tsx fileName="src/components/AboutLink.tsx"
import { useTranslations } from "next-intl";
import { Link } from "@/i18n";

export const AboutLink = () => {
  const t = useTranslations("about");

  return <Link href="/about">{t("title")}</Link>;
};
```

</Step>
<Step number={10} title="Ler o locale nas Server Actions" isOptional={true}>

O `getLocale` de `next-intl/server` funciona em Server Actions e Route Handlers, por exemplo para escolher um template de e-mail.

```ts fileName="src/app/actions/contact.ts"
"use server";

import { getLocale } from "next-intl/server";

export async function handleContactForm(formData: FormData) {
  const locale = await getLocale();

  console.log(`Contact form received in locale ${locale}`);
}
```

</Step>
<Step number={11} title="Localizar metadados, sitemap e robots.txt" isOptional={true}>

Os mecanismos de busca precisam de títulos e descrições traduzidos, além de alternates `hreflang` que apontem para todas as versões de locale da página.

```tsx fileName="src/app/[locale]/about/layout.tsx"
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locales, localizedPath } from "@/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });

  const url = "/about";
  const languages = Object.fromEntries(
    locales.map((locale) => [locale, localizedPath(locale, url)])
  );

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: localizedPath(locale, url),
      languages: { ...languages, "x-default": url },
    },
  };
}

// ... AboutLayout do passo 7
```

O sitemap lista cada página uma vez, com as versões de locale como alternates:

```tsx fileName="src/app/sitemap.ts"
import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/i18n";

const origin = "https://example.com";

const formatterLocalizedPath = (locale: string, path: string) =>
  locale === defaultLocale ? `${origin}${path}` : `${origin}/${locale}${path}`;

// { en: "https://example.com/about", fr: "https://example.com/fr/about", ..., "x-default": ... }
const getLocalizedMap = (path: string) =>
  Object.fromEntries([
    ...locales.map((locale) => [locale, formatterLocalizedPath(locale, path)]),
    ["x-default", formatterLocalizedPath(defaultLocale, path)],
  ]);

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/about"].map((path) => ({
    url: formatterLocalizedPath(defaultLocale, path),
    lastModified: new Date(),
    alternates: { languages: getLocalizedMap(path) },
  }));
}
```

O `robots.txt` precisa bloquear as rotas privadas em todos os locales, não só no padrão:

```tsx fileName="src/app/robots.ts"
import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/i18n";

const origin = "https://example.com";

// /admin, /fr/admin, /es/admin
const withAllLocales = (path: string) => [
  path,
  ...locales
    .filter((locale) => locale !== defaultLocale)
    .map((locale) => `/${locale}${path}`),
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/"],
      disallow: [...withAllLocales("/dashboard"), ...withAllLocales("/admin")],
    },
    host: origin,
    sitemap: `${origin}/sitemap.xml`,
  };
}
```

</Step>
<Step number={12} title="Tipar suas chaves" isOptional={true}>

Estenda o `AppConfig` do next-intl para ter autocompletar e erros de tipo nas chaves:

```ts fileName="global.ts"
import type { locales } from "@/i18n";

type Messages = {
  common: typeof import("./locales/en/common.json");
  home: typeof import("./locales/en/home.json");
  about: typeof import("./locales/en/about.json");
};

declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof locales)[number];
    Messages: Messages;
  }
}
```

Cada novo arquivo JSON precisa ser adicionado ao `loadMessages` e a esse tipo.

</Step>
</Steps>

## O que o benchmark diz sobre o next-intl

O [benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/nextjs.md) constrói o mesmo app de 10 páginas e 10 locales com cada configuração (`next-intl` 4.14.2) e mede o que é enviado ao navegador.

- [Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

Números-chave (gzip):

| Configuração                      | Tamanho da biblioteca | JS médio por página | Vazamento de outros locales | Vazamento de outras páginas |
| :-------------------------------- | --------------------: | ------------------: | --------------------------: | --------------------------: |
| Base (sem i18n)                   |                     - |            141.0 KB |                        0.0% |                        0.0% |
| `next-intl`                       |               14.7 KB |            153.6 KB |                        4.2% |                       89.8% |
| `@intlayer/next-intl` (compat)    |                8.0 KB |            148.7 KB |                        0.0% |                        0.0% |
| `next-intlayer` (Intlayer nativo) |                5.5 KB |            141.3 KB |                        0.0% |                        0.0% |

- Quando todas as mensagens são carregadas em um layout compartilhado, cerca de 89.8% do conteúdo traduzido enviado ao navegador pertence a outras páginas. Um `pick` por rota (passo 7) elimina isso, mas você precisa manter as listas de namespaces atualizadas à mão.
- O runtime do `next-intl` adiciona cerca de 14.7 KB a cada página.

> Se você já usa o next-intl, o adaptador de compatibilidade [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/next-intl.md) mantém `useTranslations`, `getTranslations`, `useFormatter` e `next-intl/navigation`, e substitui o runtime por baixo. Ele precisa de `npx intlayer init` e de um plugin no `next.config.ts`. No benchmark, pesa 8.0 KB com 0% de vazamento.

- [Adaptador de compatibilidade `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/next-intl.md)

## Perguntas frequentes

<FAQ>

<Question title="O next-intl funciona com o Next.js 16 e o proxy.ts?">

Sim. O Next.js 16 marca o `middleware.ts` como deprecated em favor do `proxy.ts`. Exporte o middleware criado pelo `createMiddleware` a partir de `src/proxy.ts`, como export default ou como uma função chamada `proxy`, e mantenha o mesmo `matcher`.

</Question>

<Question title="Preciso do NextIntlClientProvider?">

Só para os Client Components que chamam hooks do next-intl, como `useTranslations` ou `useFormatter`. Os Server Components leem a request config diretamente. Renderizado a partir de um Server Component sem a prop `messages`, o provider repassa todas as mensagens da requisição, então passe um `pick` dos namespaces que você usa.

</Question>

<Question title="Devo usar useTranslations ou getTranslations?">

`getTranslations` em Server Components assíncronos, no `generateMetadata` e nas Server Actions. `useTranslations` em Client Components e em Server Components que não são assíncronos.

</Question>

<Question title="Como carregar só as mensagens de que uma página precisa?">

Divida seu JSON em namespaces e passe ao `NextIntlClientProvider`, com `pick`, apenas os namespaces que uma rota usa. Sem isso, o benchmark constatou que cerca de 89.8% do conteúdo enviado ao navegador pertence a outras páginas.

</Question>

<Question title="next-intl ou next-i18next?">

Os dois funcionam com o App Router. O next-intl usa mensagens ICU, o next-i18next usa o formato e os plugins do i18next. A comparação [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/next-i18next_vs_next-intl_vs_intlayer.md) aborda tamanho do bundle, tipos e Server Components.

</Question>

</FAQ>

## Para ir mais longe

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/next-i18next_vs_next-intl_vs_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/next-intl_vs_intlayer-next-intl.md)
- [Configurar o next-i18next no Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/i18n_using_next-i18next.md)
- [Intlayer com Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_16.md)
- [Internacionalização e SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/internationalization_and_SEO.md)
- [Suíte de benchmarks i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/index.md)
- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)
