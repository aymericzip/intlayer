---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "Next.js 16 App Router에서 next-i18next 사용하기: 설정 가이드"
description: "Next.js 16 App Router 앱에 next-i18next v16 설정하기: proxy.ts, 서버 컴포넌트의 getT, 클라이언트 컴포넌트의 useT, 네임스페이스, SEO 메타데이터."
keywords:
  - next-i18next
  - next-i18next app router
  - i18next
  - i18next nextjs
  - nextjs i18n
  - 국제화
  - 블로그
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

# Next.js 16 App Router에서 next-i18next 설정하는 방법

## 목차

<TOC/>

## next-i18next란?

[next-i18next](https://github.com/i18next/next-i18next)는 `i18next`와 `react-i18next` 위에 얹는 얇은 레이어로, Next.js와의 연결 작업을 처리합니다. 프록시에서의 로케일 감지, 서버와 클라이언트 간의 분리, 로드된 번역을 브라우저로 전달하는 일이죠.

버전 16부터 App Router를 지원합니다. 서버 컴포넌트는 `await getT()`를, 클라이언트 컴포넌트는 `useT()`를 호출하고, `createProxy()`가 `proxy.ts`에서 언어를 감지합니다. Pages Router API(`appWithTranslation`, `serverSideTranslations`)는 `next-i18next/pages` 아래에 그대로 남아 있습니다.

React 서버 컴포넌트와 함께 동작합니다. 어떤 서버 컴포넌트, 레이아웃, `generateMetadata`에서든 `t`를 props로 내려보낼 필요 없이 바로 `await getT("namespace")`를 호출할 수 있습니다.

아직 라이브러리를 고르는 중이라면 [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/next-i18next_vs_next-intl_vs_intlayer.md)나 [next-intl 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/i18n_using_next-intl.md)를 읽어 보세요.

## Next.js App Router에 next-i18next 설정하기

이 가이드는 Next.js 16과 next-i18next 16을 사용하며, 로케일을 URL에 넣습니다(`/en/about`, `/fr/about`). 최종적으로 만들어지는 구조는 다음과 같습니다:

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
<Step number={1} title="next-i18next, i18next, react-i18next 설치">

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
<Step number={2} title="네임스페이스별 번역 파일 만들기">

로케일마다 네임스페이스별로 JSON 파일을 하나씩 둡니다. 페이지는 자신이 사용하는 네임스페이스만 로드합니다.

<Tabs group="locale">
 <Tab value='en' label='영어'>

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
 <Tab value='fr' label='프랑스어'>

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

> `public/locales/`에 둔 파일도 동작하지만, 일반 Node 서버에서만 그렇습니다. Vercel이나 다른 서버리스 플랫폼에서는 런타임에 `public/`이 파일 시스템에 없으므로, 파일을 앱 안에 두고 `resourceLoader`(다음 단계)로 로드하세요.

</Step>
<Step number={3} title="next-i18next 설정">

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

타입은 `next-i18next/proxy`에서 import하세요. 그래야 이 설정을 프록시에서 안전하게 로드할 수 있습니다. 기본 언어에 접두사를 붙이지 않으려면(`/en/about` 대신 `/about`) `hideDefaultLocale: true`를 설정하세요.

</Step>
<Step number={4} title="proxy.ts에서 로케일 감지 (Next.js 16 미들웨어)">

Next.js 16에서는 `middleware.ts`가 `proxy.ts`로 바뀌었습니다:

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

프록시는 쿠키, `Accept-Language` 헤더, `fallbackLng` 순서로 언어를 읽고, `/about`을 `/en/about`으로 리디렉션합니다. Next.js 15 이하에서는 `middleware.ts`에서 `next-i18next/middleware`의 `createMiddleware`를 사용하세요.

</Step>
<Step number={5} title="루트 레이아웃에서 번역 로드">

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

`generateI18nStaticParams()`는 각 페이지를 언어별로 하나씩 사전 렌더링합니다. `getResources()`는 클라이언트 컴포넌트에 필요한 번역을 직렬화합니다. 두 번째와 세 번째 인자를 생략하면 지원하는 모든 언어의 모든 네임스페이스를 HTML에 담아 보내므로, 클라이언트 컴포넌트가 사용하는 네임스페이스와 현재 언어 및 폴백 언어를 지정하세요.

</Step>
<Step number={6} title="서버 컴포넌트에서 getT로 번역 사용">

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

Next.js 16.3 이상에서는 `getT()`가 라우트를 동적으로 만들지 않고 `[lng]` 세그먼트에서 언어를 읽으므로, 정적 사전 렌더링이 그대로 동작합니다. Route Handler와 서버 액션에는 라우트 세그먼트가 없으므로 `getT("home", { lng })`로 언어를 직접 전달하세요.

서버 컴포넌트에서 `<Trans>`를 쓰려면 `react-i18next/TransWithoutContext`에서 import하고 `t`와 `i18n`을 모두 전달하세요.

</Step>
<Step number={7} title="클라이언트 컴포넌트에서 useT로 번역 사용">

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

루트 레이아웃이 앱을 `I18nProvider`로 감싸고 있기 때문에 `useT`가 동작합니다. 클라이언트 컴포넌트용 `<Trans>`는 `next-i18next/client`에서 export됩니다.

</Step>
<Step number={8} title="번역 키에 타입 지정하기">

`i18next`가 영어 파일을 가리키도록 하세요. 그러면 TypeScript가 서버와 클라이언트 양쪽에서 `t()`에 전달되는 모든 키를 검사합니다.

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

이렇게 해 두면 `t("counter.increment")`는 컴파일되고 `t("counter.incremnt")`는 실패합니다. 단, 프랑스어 파일에 같은 키가 있는지는 TypeScript가 검사하지 않습니다.

</Step>
<Step number={9} title="언어 전환" isOptional={true}>

로케일이 URL에 있으므로, 언어를 바꾸는 것은 같은 경로를 다른 접두사로 이동하는 것과 같습니다:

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
    <nav aria-label="언어 선택기">
      {supportedLngs.map((locale) => (
        <button key={locale} type="button" onClick={() => switchLocale(locale)}>
          {locale}
        </button>
      ))}
    </nav>
  );
}
```

프록시는 다음 방문을 위해 새 언어를 쿠키에 저장합니다. 로케일을 URL에 넣지 않는 경우(`localeInPath: false`)에는 대신 `next-i18next/client`의 `useChangeLanguage()` 훅을 사용하세요.

</Step>
<Step number={10} title="메타데이터 번역과 hreflang 추가" isOptional={true}>

`getT`는 `generateMetadata`에서도 동작합니다. `alternates.languages`를 추가하면 Next.js가 `hreflang` 링크를 렌더링합니다:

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
<Step number={11} title="사이트맵에 모든 로케일 나열" isOptional={true}>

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

앞에서 본 프록시 matcher가 `sitemap.xml`과 `robots.txt`를 제외하는 이유가 바로 이것입니다. 제외하지 않으면 `/en/sitemap.xml`로 리디렉션됩니다. `robots.txt`에서는 비공개 라우트를 모든 접두사 아래에서 차단하세요(`/dashboard`, `/en/dashboard`, `/fr/dashboard`). 나머지는 [i18n과 SEO 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/internationalization_and_SEO.md)에서 다룹니다.

</Step>
</Steps>

### Pages Router

Pages Router 프로젝트는 `next-i18next/pages`의 v15 API를 그대로 씁니다. `_app`에서는 `appWithTranslation`, `getStaticProps`에서는 `serverSideTranslations`를 사용합니다. 마이그레이션 중에는 두 라우터가 한 앱에 공존할 수 있으며, 설정 방법은 [next-i18next README](https://github.com/i18next/next-i18next)에 나와 있습니다.

## 벤치마크로 본 next-i18next

[Next.js i18n 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/nextjs.md)는 10개 페이지, 10개 로케일로 된 같은 Next.js 앱을 라이브러리별로 빌드하고, 브라우저에 도달하는 양을 측정합니다. `next-i18next`는 16.3.0 버전으로 테스트했습니다.

<I18nBenchmark framework="nextjs" packages="next-i18next,@intlayer/next-i18next,next-intlayer" vertical/>

| 설정 (gzip)                         | 라이브러리 크기 | 페이지 JS 평균 | 다른 로케일 누출 | 다른 페이지 누출 |
| :---------------------------------- | --------------: | -------------: | ---------------: | ---------------: |
| 기본 (i18n 없음)                    |               - |       141.0 KB |             0.0% |             0.0% |
| `next-i18next`                      |         19.7 KB |       169.5 KB |            50.0% |            89.8% |
| `@intlayer/next-i18next` (compat)   |          9.4 KB |       150.7 KB |             0.0% |             0.0% |
| `next-intlayer` (네이티브 Intlayer) |          5.5 KB |       141.3 KB |             0.0% |             0.0% |

정리하면:

- 모든 네임스페이스를 루트에서 로드하면, 페이지가 받는 번역 콘텐츠의 89.8%가 다른 페이지의 것입니다. 페이지마다 `getT("namespace")`를 호출하고, 클라이언트 컴포넌트가 사용하는 네임스페이스만 `getResources()`에 전달하세요.
- 다른 로케일이 HTML에 섞이지 않게 하려면 5단계처럼 현재 언어와 폴백 언어를 `getResources()`에 전달하세요.
- 프로바이더와 훅은 콘텐츠와 상관없이 모든 페이지에서 약 19.7 KB gzip을 차지합니다.

## 이미 next-i18next를 쓰고 있다면?

[`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/next-i18next.md) 어댑터는 `next.config.ts`의 플러그인으로 런타임을 교체하고, 기존 next-i18next import와 컴포넌트는 그대로 둡니다. 위 표의 "compat" 행이 바로 이것입니다. 순수 i18next 코드라면 [`@intlayer/i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/i18next.md)가 있습니다. 전환 과정은 [마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_next-i18next_to_intlayer.md)에서 단계별로 다룹니다.

## 자주 묻는 질문

<FAQ>

<Question title="next-i18next는 Next.js App Router를 지원하나요?">

네, 버전 16부터 지원합니다. 서버 컴포넌트용 `getT()`, 클라이언트 컴포넌트용 `useT()`, 로케일 감지용 `createProxy()`를 제공합니다. Pages Router API는 `next-i18next/pages`로 옮겨졌습니다.

</Question>

<Question title="서버 컴포넌트에서 next-i18next를 어떻게 쓰나요?">

서버 컴포넌트, 레이아웃, `generateMetadata` 어디서든 `const { t } = await getT("namespace")`를 호출하면 됩니다. 그 전에 루트 레이아웃에서 `initServerI18next(config)`를 한 번 호출하세요. Route Handler와 서버 액션에서는 `getT("namespace", { lng })`로 언어를 전달하세요.

</Question>

<Question title="페이지에 필요한 네임스페이스만 로드하려면 어떻게 하나요?">

서버에서는 `getT("home")`이 해당 페이지에 `home` 네임스페이스를 로드합니다. 클라이언트용으로는 `getResources(i18n, namespaces, languages)`에 네임스페이스와 언어 목록을 전달하세요. 그렇지 않으면 전부 직렬화됩니다.

</Question>

<Question title="next-i18next와 next-intl 중 무엇을 써야 하나요?">

둘 다 App Router와 서버 컴포넌트를 지원합니다. next-intl은 ICU 메시지를 읽습니다. next-i18next는 플러그인, 백엔드, `_one` / `_other` 복수형 키 등 i18next 생태계를 그대로 유지합니다. 번들 크기, 타입, 라우팅은 [비교 글](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/next-i18next_vs_next-intl_vs_intlayer.md)에서 살펴봅니다.

</Question>

<Question title="middleware.ts가 아직 필요한가요?">

Next.js 16에서는 `createProxy`와 함께 `proxy.ts`를 사용하세요. `next-i18next/middleware`의 `createMiddleware`는 Next.js 15 이하를 위해 남아 있습니다.

</Question>

</FAQ>

## 더 알아보기

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/next-i18next_vs_next-intl_vs_intlayer.md)
- [Next.js에서 next-intl 설정하기](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/i18n_using_next-intl.md)
- [Next.js 16에서 Intlayer 설정하기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_16.md)
- [i18next vs @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/i18next_vs_intlayer-i18next.md)
- [Next.js i18n 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/nextjs.md)
- [국제화와 SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/internationalization_and_SEO.md)
- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)

<Sponsor startDate="2026-08-24" endDate="2027-08-24">

common.json이나 about.json 같은 네임스페이스를 i18next의 모듈 확장으로 타입 지정했다면, 사실상 콘텐츠 스키마를 정의한 셈입니다. 다음 질문은 그 스키마를 어디에 두고 누가 수정하느냐입니다. Sanity는 이를 핵심 요소로 다룹니다. 필드, 참조, 유효성 검사를 코드로 모델링하고, 편집자는 로케일마다 JSON을 손으로 고치는 대신 Sanity Studio에서 같은 모델을 기반으로 작업합니다.

콘텐츠는 구조화된 JSON 형태로 Content Lake에 저장되고, GROQ로 쿼리하며 API로 제공됩니다. 로케일은 폴더가 아닌 필드로 다룹니다. Next.js App Router 구성에서는 서버에서 네임스페이스를 가져와 이 패턴이 기대하는 그대로 i18n 프로바이더에 전달하고, 같은 소스로 앱, 이메일, 에이전트에 콘텐츠를 공급할 수 있습니다. 로케일과 채널이 늘어나도 스키마는 계약으로 남고, 전달 레이어는 그대로 i18next입니다.

</Sponsor>
