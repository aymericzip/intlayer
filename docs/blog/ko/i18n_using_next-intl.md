---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "Next.js 16에서 next-intl 사용하기: App Router 설정 가이드"
description: "Next.js 16에 next-intl을 단계별로 설정하기: getRequestConfig, proxy.ts 로케일 라우팅, NextIntlClientProvider, useTranslations vs getTranslations, SEO."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - Next.js i18n
  - Next.js 다국어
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

# Next.js 16(App Router)에서 next-intl 설정하는 방법

`next-intl`은 Next.js App Router를 위해 만들어진 i18n 라이브러리입니다. 로케일 라우팅, ICU 메시지, 그리고 서버 컴포넌트와 클라이언트 컴포넌트 양쪽의 번역을 처리합니다.

이 가이드는 [next-intl 템플릿](https://github.com/aymericzip/next-intl-template)(Next.js 16, next-intl 4)의 코드로 Next.js 16 앱에 next-intl을 설정합니다. 아직 라이브러리를 고르는 중이라면 먼저 [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/next-i18next_vs_next-intl_vs_intlayer.md)를 읽어 보세요.

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/next-i18next_vs_next-intl_vs_intlayer.md)

## 목차

<TOC/>

## 빠른 시작

1. npm에서 `next-intl` 패키지를 설치합니다.
2. 로케일, 요청 설정(`getRequestConfig`), 라우팅 헬퍼를 담은 `src/i18n.ts`를 만듭니다.
3. `next.config.ts`에서 `createNextIntlPlugin("./src/i18n.ts")`로 이 파일을 등록합니다.
4. `src/proxy.ts`에서 next-intl 미들웨어를 export합니다. Next.js 16에서는 `middleware.ts`가 `proxy.ts`로 바뀌었습니다.
5. 라우트를 `app/[locale]` 아래로 옮기고, 레이아웃에서 `setRequestLocale`을 호출한 뒤, 클라이언트 컴포넌트를 `NextIntlClientProvider`로 감쌉니다.

## 단계별 설정

<iframe
  src="https://ide.intlayer.org/aymericzip/next-intl-template?file=src/i18n.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Intlayer를 사용하여 애플리케이션을 국제화하는 방법"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

프로젝트 구조:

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
    │       ├── (home) # / (라우트 그룹, 홈 리소스가 다른 페이지에 섞이지 않게 함)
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
<Step number={1} title="next-intl 설치">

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
<Step number={2} title="getRequestConfig로 요청 설정 만들기">

`src/i18n.ts`에는 로케일, 메시지 로더, 라우팅 헬퍼가 들어갑니다. 이 파일의 default export가 요청 설정입니다. next-intl은 요청마다 이 함수를 호출해 로케일과, 서버 컴포넌트가 읽을 수 있는 메시지를 가져옵니다.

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

// 로케일별 JSON 파일이 각각 별도의 청크가 됩니다
async function loadMessages(locale: Locale) {
  const [common, home, about] = await Promise.all([
    import(`../locales/${locale}/common.json`).then((m) => m.default),
    import(`../locales/${locale}/home.json`).then((m) => m.default),
    import(`../locales/${locale}/about.json`).then((m) => m.default),
  ]);

  return { common, home, about } as const;
}

// 현지화된 URL 생성: 기본 로케일은 /about, 그 외에는 /fr/about
export function localizedPath(locale: string, path: string) {
  return locale === defaultLocale ? path : `/${locale}${path}`;
}

// 요청 설정: 모든 요청마다 실행됩니다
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
    `Max-Age=${60 * 60 * 24 * 365}`, // 1년
    "SameSite=Lax",
  ].join("; ");
}

const routingOptions = {
  locales,
  defaultLocale,
  localePrefix: "as-needed", // /en/about 대신 /about
  // 선택 사항: 현지화된 경로명
  // pathnames: {
  //   '/': '/',
  //   '/about': {en: '/about', fr: '/a-propos', es: '/acerca-de'},
  // }
} as const;

// 로케일을 인식하는 Link, redirect, usePathname, useRouter
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routingOptions);

export const proxy = createMiddleware(routingOptions);
```

> 최신 next-intl 릴리스에서는 `requestLocale`과 `setRequestLocale`이 Next.js의 `next/root-params`로 대체되어 deprecated로 표시됩니다. 둘 다 여전히 동작하며, 템플릿도 이를 사용합니다.

</Step>
<Step number={3} title="next.config.ts에 플러그인 등록">

플러그인은 요청 설정이 어디에 있는지 next-intl에 알려 줍니다. 경로를 지정하지 않으면 `i18n/request.ts` 또는 `src/i18n/request.ts`를 찾습니다.

```ts fileName="next.config.ts"
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n.ts");

const nextConfig: NextConfig = {};

export default withNextIntl(nextConfig);
```

</Step>
<Step number={4} title="proxy.ts로 로케일 라우팅 (createMiddleware)">

Next.js 16에서는 `middleware.ts`가 deprecated되고 `proxy.ts`가 그 자리를 대신합니다. 이 파일은 `proxy`라는 이름의 함수나 default 함수를 export해야 합니다. `src/i18n.ts`에서 export한 `proxy`는 `createMiddleware`로 만든 것입니다. 이 함수는 URL 접두사, `NEXT_LOCALE` 쿠키, `Accept-Language` 헤더, 기본 로케일 순서로 로케일을 정하고, 요청을 해당 로케일로 라우팅합니다. Next.js 15에서는 같은 코드를 `middleware.ts`에 넣으세요.

```ts fileName="src/proxy.ts"
import { proxy } from "@/i18n";

export default proxy;

export const config = {
  // API 라우트, Next.js 내부 경로, 확장자가 있는 파일은 건너뜁니다
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
```

</Step>
<Step number={5} title="[locale] 레이아웃 추가">

모든 라우트가 `app/[locale]` 아래에 있으므로 로케일마다 고유한 URL 세그먼트(`/about`, `/fr/about`)를 갖습니다. 레이아웃은 `<html>`에 `lang`과 `dir`을 설정하고, 모든 로케일을 사전 렌더링합니다.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import { isRTL, locales } from "@/i18n";

// 빌드 시 모든 로케일을 사전 렌더링합니다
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

  // 정적 렌더링 중 getTranslations()가 사용할 로케일을 알려 줍니다
  setRequestLocale(locale);

  return (
    <html lang={locale} dir={isRTL(locale) ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
```

</Step>
<Step number={6} title="번역 파일 만들기">

로케일과 네임스페이스마다 JSON 파일을 하나씩 두면, 각 페이지가 사용하는 것만 로드할 수 있습니다.

<Tabs group="locale">
 <Tab value='en' label='영어'>

```json fileName="locales/en/common.json"
{
  "welcome": "Welcome",
  "greeting": "Hello, world!"
}
```

 </Tab>
 <Tab value='fr' label='프랑스어'>

```json fileName="locales/fr/common.json"
{
  "welcome": "Bienvenue",
  "greeting": "Bonjour le monde!"
}
```

 </Tab>
</Tabs>

<Tabs group="locale">
 <Tab value='en' label='영어'>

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
 <Tab value='fr' label='프랑스어'>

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
<Step number={7} title="NextIntlClientProvider로 필요한 메시지만 보내기">

클라이언트 컴포넌트는 `NextIntlClientProvider`에서 메시지를 읽습니다. 프로바이더를 서버 컴포넌트에서 렌더링하면서 `messages`를 생략하면 요청 설정에서 메시지를 가져오는데, 이 경우 모든 네임스페이스가 브라우저로 전송됩니다. 대신 `pick`으로 일부만 전달하세요. 서버 컴포넌트에는 프로바이더가 필요 없습니다.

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

  // 이 라우트의 클라이언트 컴포넌트가 사용하는 네임스페이스만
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

두 API는 같은 `t` 함수를 반환합니다. 컴포넌트에 맞는 쪽을 쓰세요:

- `getTranslations`(`next-intl/server`)는 비동기 함수입니다. 페이지나 레이아웃 같은 async 서버 컴포넌트, `generateMetadata`, 서버 액션에서 사용합니다.
- `useTranslations`(`next-intl`)는 훅입니다. `NextIntlClientProvider` 안의 클라이언트 컴포넌트와, async가 아닌 서버 컴포넌트에서 사용합니다.

`getFormatter`와 `useFormatter`도 같은 방식으로 나뉩니다.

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
  // NextIntlClientProvider에서 읽으며, 중첩된 키로 범위를 지정합니다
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
// 번역된 문자열을 받으므로 next-intl import가 필요 없습니다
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

템플릿은 `ServerComponent`에 문자열을 props로 전달합니다. 이 컴포넌트는 async가 아니므로 직접 `useTranslations("about.counter")`를 호출할 수도 있습니다.

</Step>
<Step number={9} title="로케일 전환기와 현지화된 링크 추가" isOptional={true}>

전환기는 다른 로케일의 같은 경로로 링크하고, 선택한 로케일을 `NEXT_LOCALE` 쿠키에 저장합니다.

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

  // 로케일 접두사를 제거해 기본 경로를 구합니다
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
    <nav aria-label="언어 선택기">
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

페이지 안의 링크에는 `src/i18n.ts`에서 `createNavigation`이 반환한 `Link`를 쓰세요. 현재 로케일 접두사를 자동으로 붙여 줍니다:

```tsx fileName="src/components/AboutLink.tsx"
import { useTranslations } from "next-intl";
import { Link } from "@/i18n";

export const AboutLink = () => {
  const t = useTranslations("about");

  return <Link href="/about">{t("title")}</Link>;
};
```

</Step>
<Step number={10} title="서버 액션에서 로케일 읽기" isOptional={true}>

`next-intl/server`의 `getLocale`은 서버 액션과 Route Handler에서 동작합니다. 예를 들어 이메일 템플릿을 고를 때 쓸 수 있습니다.

```ts fileName="src/app/actions/contact.ts"
"use server";

import { getLocale } from "next-intl/server";

export async function handleContactForm(formData: FormData) {
  const locale = await getLocale();

  console.log(`Contact form received in locale ${locale}`);
}
```

</Step>
<Step number={11} title="메타데이터, 사이트맵, robots.txt 현지화" isOptional={true}>

검색 엔진에는 번역된 제목과 설명, 그리고 페이지의 모든 로케일 버전을 가리키는 `hreflang` 대체 링크가 필요합니다.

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

// ... 7단계의 AboutLayout
```

사이트맵은 각 페이지를 한 번씩 나열하고, 로케일 버전을 대체 링크로 넣습니다:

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

`robots.txt`는 기본 로케일뿐 아니라 모든 로케일에서 비공개 라우트를 차단해야 합니다:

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
<Step number={12} title="키에 타입 지정하기" isOptional={true}>

next-intl의 `AppConfig`를 확장하면 키 자동 완성과 타입 오류를 얻을 수 있습니다:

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

새 JSON 파일을 추가할 때마다 `loadMessages`와 이 타입 모두에 추가해야 합니다.

</Step>
</Steps>

## 벤치마크로 본 next-intl

[Next.js 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/nextjs.md)는 10개 페이지, 10개 로케일로 된 같은 앱을 각 설정(`next-intl` 4.14.2)으로 빌드하고, 브라우저로 전송되는 양을 측정합니다.

- [Next.js 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

주요 수치(gzip):

| 설정                                | 라이브러리 크기 | 페이지 JS 평균 | 다른 로케일 누출 | 다른 페이지 누출 |
| :---------------------------------- | --------------: | -------------: | ---------------: | ---------------: |
| 기본 (i18n 없음)                    |               - |       141.0 KB |             0.0% |             0.0% |
| `next-intl`                         |         14.7 KB |       153.6 KB |             4.2% |            89.8% |
| `@intlayer/next-intl` (compat)      |          8.0 KB |       148.7 KB |             0.0% |             0.0% |
| `next-intlayer` (네이티브 Intlayer) |          5.5 KB |       141.3 KB |             0.0% |             0.0% |

- 모든 메시지를 공유 레이아웃에서 로드하면, 브라우저로 전송되는 번역 콘텐츠의 약 89.8%가 다른 페이지의 것입니다. 라우트별 `pick`(7단계)으로 이를 없앨 수 있지만, 네임스페이스 목록을 직접 관리해야 합니다.
- `next-intl` 런타임은 페이지마다 약 14.7 KB를 추가합니다.

> 이미 next-intl을 쓰고 있다면, [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/next-intl.md) compat 어댑터가 `useTranslations`, `getTranslations`, `useFormatter`, `next-intl/navigation`을 그대로 유지하면서 그 아래의 런타임을 교체합니다. `npx intlayer init`과 `next.config.ts` 플러그인 하나만 있으면 됩니다. 벤치마크에서는 8.0 KB, 누출 0%였습니다.

- [`@intlayer/next-intl` compat 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/next-intl.md)

## 자주 묻는 질문

<FAQ>

<Question title="next-intl은 Next.js 16과 proxy.ts에서 동작하나요?">

네. Next.js 16에서는 `middleware.ts`가 deprecated되고 `proxy.ts`가 그 자리를 대신합니다. `createMiddleware`로 만든 미들웨어를 `src/proxy.ts`에서 default export나 `proxy`라는 이름의 함수로 export하고, `matcher`는 그대로 두면 됩니다.

</Question>

<Question title="NextIntlClientProvider가 꼭 필요한가요?">

`useTranslations`나 `useFormatter` 같은 next-intl 훅을 호출하는 클라이언트 컴포넌트에만 필요합니다. 서버 컴포넌트는 요청 설정을 직접 읽습니다. 서버 컴포넌트에서 `messages` prop 없이 렌더링하면 프로바이더가 요청의 모든 메시지를 넘기므로, 사용하는 네임스페이스만 `pick`으로 골라 전달하세요.

</Question>

<Question title="useTranslations와 getTranslations 중 무엇을 써야 하나요?">

async 서버 컴포넌트, `generateMetadata`, 서버 액션에서는 `getTranslations`를 씁니다. 클라이언트 컴포넌트와 async가 아닌 서버 컴포넌트에서는 `useTranslations`를 씁니다.

</Question>

<Question title="페이지에 필요한 메시지만 로드하려면 어떻게 하나요?">

JSON을 네임스페이스로 나눈 뒤, 라우트가 사용하는 네임스페이스만 `pick`으로 `NextIntlClientProvider`에 전달하세요. 이렇게 하지 않으면, 벤치마크 결과 브라우저로 전송되는 콘텐츠의 약 89.8%가 다른 페이지의 것이었습니다.

</Question>

<Question title="next-intl과 next-i18next 중 무엇을 고를까요?">

둘 다 App Router에서 동작합니다. next-intl은 ICU 메시지를, next-i18next는 i18next의 형식과 플러그인을 사용합니다. 번들 크기, 타입, 서버 컴포넌트 지원은 [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/next-i18next_vs_next-intl_vs_intlayer.md) 비교 글에서 다룹니다.

</Question>

</FAQ>

## 더 알아보기

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/next-i18next_vs_next-intl_vs_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/next-intl_vs_intlayer-next-intl.md)
- [Next.js에서 next-i18next 설정하기](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/i18n_using_next-i18next.md)
- [Next.js 16에서 Intlayer 사용하기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_16.md)
- [국제화와 SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/internationalization_and_SEO.md)
- [i18n 벤치마크 모음](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/index.md)
- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)
