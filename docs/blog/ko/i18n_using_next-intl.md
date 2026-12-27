---
createdAt: 2025-11-01
updatedAt: 2026-12-25
priority: 9
title: "Next.js 16에서 next-intl 사용하기: App Router 설정 가이드"
description: "Next.js 16에서 next/root-params와 proxy.ts로 next-intl을 설정하고, Next.js 14와 15의 차이를 확인한 뒤 Intlayer로 번역을 자동화하세요."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - next/root-params
  - setRequestLocale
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

Next.js 16.3부터 next-intl은 `next/root-params`에서 로케일을 읽습니다. `setRequestLocale` 없이도 페이지가 정적으로 유지됩니다. 1부에서는 이를 설정하고, 2부에서는 Intlayer가 같은 앱의 콘텐츠를 추출하고 번역합니다.

## 목차

<TOC/>

## Next.js 버전에 따라 달라지는 점

| Next.js   | 라우팅 파일     | next-intl이 로케일을 읽는 방법     | 페이지를 정적으로 유지하려면                                               |
| :-------- | :-------------- | :--------------------------------- | :------------------------------------------------------------------------- |
| 16.3+     | `proxy.ts`      | `next/root-params`                 | 루트 레이아웃의 `generateStaticParams`                                     |
| 16.0~16.2 | `proxy.ts`      | `next/root-params`, 플래그 필요    | 루트 레이아웃의 `generateStaticParams`                                     |
| 15.5      | `middleware.ts` | `next/root-params`, 플래그 필요    | 루트 레이아웃의 `generateStaticParams`                                     |
| 15.4 이하 | `middleware.ts` | `requestLocale`, middleware가 전달 | `generateStaticParams`, 그리고 모든 레이아웃과 페이지에 `setRequestLocale` |

플래그는 `next.config.ts`의 `experimental: { rootParams: true }`입니다. `requestLocale`과 `setRequestLocale`은 최신 버전에서도 동작하지만, next-intl은 이제 이를 legacy로 분류합니다.

## 1부: next-intl 설정하기

코딩 에이전트가 설정을 작성한다면 이 프롬프트를 전달하고, 아래 단계로 결과를 검토하세요.

```text
Set up next-intl in this Next.js App Router project.
- Locales: en, fr, es. Default: en, without a prefix in the URL.
- Check the installed Next.js version first. From 16.3, read the locale with
  next/root-params in src/i18n/request.ts and do not use setRequestLocale.
- Put the routing config in src/i18n/routing.ts, the middleware in src/proxy.ts
  (src/middleware.ts before Next.js 16) and the messages in messages/{locale}.json.
- Move the routes under src/app/[locale] and add generateStaticParams to its layout.
- Run the build: every page under [locale] must be static.
```

<Steps>
<Step number={1} title="next-intl 설치하기">

```bash packageManager="npm"
npm install next-intl
```

```bash packageManager="pnpm"
pnpm add next-intl
```

```bash packageManager="yarn"
yarn add next-intl
```

그런 다음 플러그인을 등록하세요. 플러그인이 `src/i18n/request.ts`를 스스로 찾습니다.

```ts fileName="next.config.ts"
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

export default withNextIntl({});
```

</Step>
<Step number={2} title="로케일과 proxy.ts 선언하기">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr", "es"],
  defaultLocale: "en",
  localePrefix: "as-needed", // /about, /fr/about
});
```

proxy는 URL, `NEXT_LOCALE` 쿠키, 브라우저 언어 순으로 로케일을 정합니다.

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
```

</Step>
<Step number={3} title="getRequestConfig로 메시지 로드하기">

로케일마다 JSON 파일을 하나씩 만드세요. 키의 첫 번째 단계가 namespace입니다.

```json fileName="messages/en.json"
{
  "about": {
    "title": "About"
  }
}
```

request config가 이 파일들을 로드합니다. Next.js 버전에 따라 달라지는 파일이 바로 이것입니다.

<Tabs>
 <Tab value='root-params' label='Next.js 15.5 이상'>

```ts fileName="src/i18n/request.ts"
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
  const requested = locale ?? (await rootParams.locale());

  if (!hasLocale(routing.locales, requested)) notFound();

  return {
    locale: requested,
    messages: (await import(`../../messages/${requested}.json`)).default,
  };
});
```

`rootParams.locale`의 이름은 `[locale]` 폴더에서 옵니다. 16.3 이전 버전에서는 `rootParams` 플래그를 켜야 합니다. 그러지 않으면 이 import에서 빌드가 실패합니다.

 </Tab>
 <Tab value='request-locale' label='Next.js 15.4 이하'>

```ts fileName="src/i18n/request.ts"
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
```

모든 레이아웃과 페이지에서 next-intl의 다른 함수보다 먼저 `setRequestLocale(locale)`을 호출하세요. 호출을 빠뜨린 페이지는 요청마다 렌더링됩니다.

 </Tab>
</Tabs>

</Step>
<Step number={4} title="라우트를 app/[locale]로 옮기기">

`[locale]/layout.tsx`는 `<html>`을 렌더링하는 루트 레이아웃이어야 합니다. 그렇지 않으면 `locale`은 root param이 아닙니다.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";

export const generateStaticParams = () =>
  routing.locales.map((locale) => ({ locale }));

const LocaleLayout = async ({ children }: { children: ReactNode }) => (
  <html lang={await getLocale()}>
    <body>
      <NextIntlClientProvider>{children}</NextIntlClientProvider>
    </body>
  </html>
);

export default LocaleLayout;
```

`NextIntlClientProvider`는 다른 페이지의 메시지까지 모두 브라우저로 보냅니다. 큰 앱에서는 페이지에 필요한 namespace만 담은 `messages` prop을 전달하세요.

</Step>
<Step number={5} title="메시지 읽기: useTranslations vs getTranslations">

| 위치                                              | API                                                     |
| :------------------------------------------------ | :------------------------------------------------------ |
| async Server Components, `generateMetadata`       | `await getTranslations("about")`                        |
| Client Components, async가 아닌 Server Components | `useTranslations("about")`                              |
| Server Actions, Route Handlers                    | `await getTranslations({ locale, namespace: "about" })` |

Server Actions와 Route Handlers에는 root params가 없으므로 로케일을 직접 전달하세요.

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getTranslations } from "next-intl/server";

const AboutPage = async () => {
  const t = await getTranslations("about");

  return <h1>{t("title")}</h1>;
};

export default AboutPage;
```

</Step>
</Steps>

`next build`를 실행해 결과를 확인하세요. 각 페이지가 로케일마다 한 번씩 `●`와 함께 표시되어야 합니다. `ƒ`는 요청마다 렌더링된다는 뜻입니다.

`hreflang`, 사이트맵, `robots.txt`는 [국제화와 SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/internationalization_and_SEO.md)를 참고하세요.

- [국제화와 SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/internationalization_and_SEO.md)

## 2부: Intlayer로 콘텐츠 자동화하기

next-intl은 메시지를 표시합니다. 키를 작성하고, 문자열을 JSON으로 옮기고, 각 파일을 번역하는 일은 여전히 직접 해야 합니다. Intlayer는 `useTranslations` 호출을 바꾸지 않고 이 작업을 대신합니다.

<Steps>
<Step number={1} title="intlayer init 실행하기">

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

next-intl을 감지하고 네 가지를 변경합니다.

| 대상                 | 변경 내용                                                                                            |
| :------------------- | :--------------------------------------------------------------------------------------------------- |
| 패키지               | `intlayer`, `next-intlayer`, `@intlayer/next-intl`을 추가하고 `next-intl`을 `devDependencies`로 옮김 |
| `next.config.ts`     | 플러그인을 `@intlayer/next-intl/plugin`에서 import                                                   |
| `intlayer.config.ts` | 로케일과 JSON 메시지 경로가 담긴 새 파일                                                             |
| 타입, `.gitignore`   | 생성된 `.intlayer` 폴더를 추가                                                                       |

컴포넌트, 라우트, JSON 파일은 그대로 유지됩니다.

</Step>
<Step number={2} title="라우팅 확인하기">

코드의 `next-intl` import에는 이제 [`@intlayer/next-intl` 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/next-intl.md)가 응답합니다. `init` 이후 확인할 점은 두 가지입니다.

- `intlayer.config.ts`에서 `routing.enableProxy`를 `true`로 설정하세요. 이제 `proxy.ts`는 Intlayer를 거치며, 이 값이 `false`인 동안에는 아무 일도 하지 않습니다.
- 어댑터는 아직 `next/root-params`를 읽지 않습니다. 정적으로 유지하려면 Next.js 15.4에서처럼 레이아웃과 페이지에서 `setRequestLocale`을 호출하세요.

- [`@intlayer/next-intl` 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/next-intl.md)

</Step>
<Step number={3} title="하드코딩된 텍스트 추출하기">

일반 텍스트로 컴포넌트를 작성한 뒤 실행하세요.

```bash
npx intlayer extract -f src/components/Promo.tsx
```

텍스트는 콘텐츠 파일로 옮겨지고, 컴포넌트는 그 파일에서 텍스트를 읽습니다.

```tsx
// Before
<h2>Free shipping</h2>

// After
<h2>{content.freeShipping}</h2>
```

기본적으로 텍스트는 컴포넌트 옆의 `.content.ts` 파일에 저장됩니다. 모든 것을 next-intl JSON 파일에 두려면 [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)을 추가하세요.

```ts fileName="intlayer.config.ts"
content: [
  { format: "next-intl", content: ({ locale }) => `/messages/${locale}.json` },
  { format: "next-intl", code: "src/**/*.tsx" },
],
```

- [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)

</Step>
<Step number={4} title="또는 컴파일러에 맡기기">

[Intlayer 컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)는 Next.js 빌드 중에 텍스트를 추출하며 컴포넌트는 건드리지 않습니다. `@intlayer/babel`을 설치한 뒤 켜세요.

```ts fileName="intlayer.config.ts"
compiler: {
  enabled: true,
  saveComponents: false, // true rewrites the components, like extract
},
```

| 원하는 작업                                      | 사용할 것          |
| :----------------------------------------------- | :----------------- |
| 변경 사항을 하나씩 검토하거나 기존 앱을 정리하기 | `intlayer extract` |
| 일반 텍스트를 쓰고 키는 전혀 관리하지 않기       | 컴파일러           |

- [Intlayer 컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)

</Step>
<Step number={5} title="빠진 번역 채우기">

```bash
npx intlayer fill
```

`fill`은 `intlayer.config.ts`에 설정된 AI 제공자와 키로 빠진 로케일을 번역하고 기존 번역은 유지합니다. 프로덕션 빌드 전에 실행하세요. 새 콘텐츠 파일에는 기본 로케일만 있어서 나머지가 채워질 때까지 TypeScript가 오류를 냅니다. `npx intlayer test`는 빠진 항목을 나열하므로 CI 등에서 쓸 수 있습니다.

- [`fill` 명령어](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/fill.md)
- [`test` 명령어](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/test.md)

</Step>
<Step number={6} title="에디터와 에이전트 설정하기">

```bash
npx intlayer init vscode-extension
npx intlayer init skills
npx intlayer init mcp
```

[VS Code 확장 프로그램](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)은 `useTranslations`와 `getTranslations`를 이해합니다. 키에 마우스를 올리면 번역을 볼 수 있고, 클릭하면 메시지가 열리며, 줄 끝의 힌트에서 텍스트를 추출할 수 있습니다.

[스킬](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)과 [MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)는 코딩 에이전트에 Intlayer 문서와 명령어를 제공합니다. 그래서 "가격 페이지를 추출하고 번역해 줘"라고 요청할 수 있습니다.

- [VS Code 확장 프로그램](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)
- [에이전트 스킬](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)
- [MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)

</Step>
</Steps>

[next-intl 템플릿](https://github.com/aymericzip/next-intl-template)은 어댑터로 동작하는 완전한 앱입니다.

## 번들 크기: next-intl과 어댑터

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

`next-intl` 구성에서는 모든 메시지가 공유 레이아웃에서 로드됩니다. 그래서 한 페이지로 전송되는 텍스트의 89.8%가 다른 페이지의 것입니다.

## 자주 묻는 질문

<FAQ>

<Question title="next-intl에서 setRequestLocale이 아직 필요한가요?">

Next.js 16.3부터는 `src/i18n/request.ts`가 `next/root-params`에서 로케일을 읽는다면 필요 없습니다. 15.5부터 16.2까지는 먼저 `experimental.rootParams`를 켜세요. 그보다 오래된 버전에서는 정적으로 만들 모든 레이아웃과 페이지에서 호출하세요.

</Question>

<Question title="next-intl은 Next.js 16과 proxy.ts에서 동작하나요?">

네. Next.js 16에서 `middleware.ts`의 이름이 `proxy.ts`로 바뀌었습니다. 파일 내용은 달라지지 않습니다.

</Question>

<Question title="NextIntlClientProvider가 꼭 필요한가요?">

next-intl 훅을 호출하는 Client Components에만 필요합니다. Server Components는 request config를 직접 읽습니다.

</Question>

<Question title="Intlayer를 쓰려면 next-intl 코드를 다시 작성해야 하나요?">

아니요. `@intlayer/next-intl`은 API가 같으므로 `useTranslations`와 `getTranslations` 호출은 그대로 남습니다. `useIntlayer`로는 컴포넌트 하나씩 옮겨도 되고, 옮기지 않아도 됩니다.

</Question>

<Question title="next-intl과 next-i18next 중 무엇을 고를까요?">

둘 다 App Router에서 동작합니다. next-intl은 ICU 메시지를, next-i18next는 i18next 형식과 플러그인을 사용합니다. [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/next-i18next_vs_next-intl_vs_intlayer.md)를 참고하세요.

</Question>

</FAQ>

## 더 알아보기

- [next-intl에서 Intlayer로 마이그레이션](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_next-intl_to_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/next-intl_vs_intlayer-next-intl.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/next-i18next_vs_next-intl_vs_intlayer.md)
- [Next.js 16에서 Intlayer 사용하기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_16.md)
- [`intlayer init` 레퍼런스](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/init.md)
- [i18n 벤치마크 모음](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/index.md)
