---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 9
title: "next-intl vs next-i18next vs Intlayer (2027 비교)"
description: "Next.js 16 App Router에서 next-intl, next-i18next 16, Intlayer 비교: 서버 컴포넌트, proxy.ts, 번들 크기, 콘텐츠 누출, 타입이 지정된 키."
keywords:
  - next-intl vs i18next
  - next-intl vs next-i18next
  - next-intl
  - next-i18next
  - Intlayer
  - Next.js i18n
  - 서버 컴포넌트
  - 국제화
  - 블로그
  - Next.js
  - React
slugs:
  - blog
  - next-i18next-vs-next-intl-vs-intlayer
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1465s
---

# next-intl vs next-i18next vs Intlayer: 2027년 Next.js i18n 라이브러리, 무엇을 고를까?

![next-intl vs next-i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/compare/next-i18next_vs_next-intl_vs_intlayer.svg?raw=true)

세 라이브러리 모두 서버 컴포넌트와 `proxy.ts`를 포함해 Next.js 16 App Router 앱을 번역할 수 있습니다. 차이는 콘텐츠를 어디에 두는지, 그중 얼마나 브라우저에 도달하는지, 그리고 타입 지정과 분할을 얼마나 직접 연결해야 하는지에 있습니다.

전체 설정은 [next-intl 튜토리얼](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/i18n_using_next-intl.md)이나 [next-i18next 튜토리얼](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/i18n_using_next-i18next.md)을 따라 하세요.

- [next-intl 튜토리얼](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/i18n_using_next-intl.md)
- [next-i18next 튜토리얼](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/i18n_using_next-i18next.md)

<TOC/>

## 요약

- **이미 next-i18next나 i18next를 쓰고 있다면**: next-i18next를 유지하세요. 버전 16은 App Router(서버 컴포넌트의 `getT()`, 클라이언트 컴포넌트의 `useT()`, `proxy.ts`용 `createProxy()`)와 i18next 플러그인 생태계 전체를 지원합니다.
- **새 App Router 앱, 문서가 가장 풍부한 선택지**: next-intl. `useTranslations`가 클라이언트 컴포넌트와 async가 아닌 서버 컴포넌트에서 동작하고, ICU 메시지를 기본으로 읽습니다.
- **페이지와 로케일이 많고, 각 페이지가 무엇을 다운로드하는지 중요하다면**: Intlayer. Next.js 벤치마크에서 메시지를 직접 분할하지 않고도 모든 페이지에서 다른 페이지 콘텐츠 0%, 다른 로케일 콘텐츠 0%를 유지한 것은 `next-intlayer`와 두 compat 어댑터뿐이었습니다. 메시지를 레이아웃에서 로드한 경우, next-intl과 next-i18next는 다른 페이지에 속한 콘텐츠를 약 90% 전송했습니다.
- **관리할 필요 없는 타입이 지정된 키**: Intlayer는 콘텐츠 파일에서 타입을 생성합니다. next-intl(`AppConfig`)과 i18next(`CustomTypeOptions`)는 직접 동기화해야 하는 선언으로부터 키 타입을 만듭니다.
- **TMS나 번역 에이전시가 ICU JSON으로 번역을 납품한다면**: next-intl. next-i18next는 `i18next-icu` 플러그인이 필요합니다. Intlayer는 `format: "icu"`로 ICU를 읽지만, 컴포넌트별 파일을 하나의 카탈로그로 번역가에게 넘기려면 별도 도구가 필요합니다.

Intlayer의 한계: 빌드 플러그인이 필요하고, 생태계가 더 작으며, 컴포넌트 곳곳에 흩어진 콘텐츠는 TMS에 넘기기 더 어렵습니다. compat 어댑터가 next-intl이나 next-i18next API를 그대로 유지하므로, 마이그레이션을 재작성부터 시작할 필요는 없습니다(FAQ 참고).

## 기능 비교

| 기능                           | `next-intl`                                        | `next-i18next` 16              | Intlayer (`next-intlayer`)                       |
| :----------------------------- | :------------------------------------------------- | :----------------------------- | :----------------------------------------------- |
| 콘텐츠 위치                    | 로케일별 JSON 하나                                 | 로케일과 네임스페이스별 JSON   | 컴포넌트 옆의 `.content.ts`(또는 JSON, Markdown) |
| 서버 컴포넌트                  | `useTranslations`(동기), `getTranslations`(비동기) | `getT()`(await)                | `useIntlayer`(동기)                              |
| 클라이언트 컴포넌트            | `useTranslations`                                  | `useT()`                       | `useIntlayer`, 서버와 같은 import                |
| `proxy.ts`에서의 로케일 라우팅 | `createMiddleware(routing)`                        | `createProxy(config)`          | `intlayerProxy`                                  |
| 페이지별 콘텐츠 로딩           | 수동: 라우트마다 메시지 일부를 전달                | 수동: 페이지별 네임스페이스    | 자동, 빌드 플러그인이 처리                       |
| 타입이 지정된 키               | 선택 사항(`AppConfig`)                             | 선택 사항(`CustomTypeOptions`) | 기본으로 생성                                    |
| 누락된 번역                    | 런타임 폴백                                        | 런타임 폴백                    | 빌드 경고, CI에서 `npx intlayer content test`    |
| ICU 메시지                     | 기본 지원                                          | `i18next-icu` 플러그인         | `format: "icu"`                                  |
| 리치 텍스트                    | `t.rich`                                           | `<Trans>`                      | 콘텐츠 안의 JSX, Markdown, HTML                  |
| hreflang / 사이트맵            | 대체 `Link` 헤더, 사이트맵은 직접 작성             | 직접 작성                      | `getMultilingualUrls` 헬퍼                       |
| AI 번역                        | 내장되어 있지 않음                                 | 내장되어 있지 않음             | 자체 API 키로 `intlayer fill`                    |
| 비주얼 편집                    | 외부 TMS를 통해                                    | 외부 TMS를 통해                | 로컬 비주얼 에디터, 선택적 CMS                   |
| 생태계                         | 큼                                                 | 가장 큼(i18next)               | 더 작음                                          |

## 번들 크기와 콘텐츠 누출

[Next.js 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/nextjs.md)는 10개 페이지, 10개 로케일로 된 같은 App Router 앱을 라이브러리별로 빌드하고, 페이지가 다운로드하는 양을 측정합니다. 이번 실행의 버전: Next.js 16.3.4, `next-intl` 4.14.2, `next-i18next` 16.3.0, Intlayer 9.5.10.

- [Next.js 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-i18next,next-intl,next-intlayer" vertical/>

주요 수치(gzip):

| 설정                                | 라이브러리 크기 | 페이지 JS 평균 | 다른 로케일 누출 | 다른 페이지 누출 | 컴포넌트 평균 |
| :---------------------------------- | --------------: | -------------: | ---------------: | ---------------: | ------------: |
| 기본 (i18n 없음)                    |               - |       141.0 KB |             0.0% |             0.0% |        0.9 KB |
| `next-intl` (static)                |         14.7 KB |       153.6 KB |             4.2% |            89.8% |       21.8 KB |
| `next-intl` (dynamic)               |         14.7 KB |       153.6 KB |             9.7% |            89.9% |       21.8 KB |
| `@intlayer/next-intl` (compat)      |          8.0 KB |       148.7 KB |             0.0% |             0.0% |        8.1 KB |
| `next-i18next` (static)             |         19.7 KB |       218.5 KB |             0.0% |            89.8% |       78.5 KB |
| `next-i18next` (dynamic)            |         19.7 KB |       169.5 KB |            50.0% |            89.8% |       26.1 KB |
| `@intlayer/next-i18next` (compat)   |          9.4 KB |       150.7 KB |             0.0% |             0.0% |        9.7 KB |
| `next-intlayer` (네이티브 Intlayer) |          5.5 KB |       141.3 KB |             0.0% |             0.0% |        6.9 KB |

"다른 페이지 누출"은 한 페이지의 번역 콘텐츠 중 다른 라우트에 속한 비율입니다. "다른 로케일 누출"은 다른 언어로 쓰인 콘텐츠의 비율입니다. 10개 페이지, 10개 로케일 앱에서 모든 것을 전송하면, 한 번 방문할 때 렌더링하는 콘텐츠의 최대 100배를 다운로드하게 됩니다.

![아키텍처별 이론적 콘텐츠 누출](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

- **next-intl과 next-i18next**: 메시지를 레이아웃에서 로드하면, 페이지가 받는 콘텐츠의 약 90%가 다른 페이지의 것입니다. 라우트별로 범위를 좁히면(`NextIntlClientProvider` 전에 `pick`, next-i18next에서는 네임스페이스) 이를 없앨 수 있지만, 이를 강제하는 장치는 없습니다. 공유 컴포넌트가 `common` 키를 하나 읽기만 해도 `common`은 모든 라우트의 의존성이 됩니다.
- **동적 로딩을 쓰는 next-i18next**는 이번 실행에서도 다른 로케일 콘텐츠를 50% 전송했습니다. 레이아웃에서 `getResources(i18n, namespaces, languages)`를 명시적인 인자와 함께 호출하세요. 인자가 없으면 모든 언어가 HTML에 직렬화됩니다.
- **Intlayer**는 빌드 시 컴포넌트별로 콘텐츠를 결정하므로, 페이지에는 자신의 로케일로 된 자신의 콘텐츠만 실립니다. 그 대가는 빌드 플러그인(`@intlayer/swc` 또는 `@intlayer/babel`)과 설정의 `importMode: "dynamic"`입니다.

원본 결과는 [벤치마크 저장소](https://github.com/intlayer-org/benchmark-i18n)에 있습니다.

## 서버 컴포넌트와 proxy.ts

세 라이브러리 모두 App Router 서버 컴포넌트를 기본으로 지원합니다. 차이는 API의 형태에 있습니다:

- **next-intl**: `useTranslations`는 async가 아닌 서버 컴포넌트에서 동작합니다. async 컴포넌트와 `generateMetadata`는 `getTranslations`가 담당합니다.
- **next-i18next 16**: 서버 컴포넌트에서는 `next-i18next/server`의 `getT()`를 await하고, 클라이언트 컴포넌트에서는 `next-i18next/client`의 `useT()`를 씁니다. 양쪽 트리에서 공유하는 컴포넌트는 둘 중 하나를 골라야 합니다.
- **Intlayer**: `useIntlayer`는 서버에서 동기적으로 동작합니다. 9.4부터는 `next-intlayer`의 같은 import가 서버와 클라이언트 컴포넌트 모두에서 동작합니다.

각 라이브러리로 작성한 같은 서버 컴포넌트:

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
    label: t({ ko: "카운터", en: "Counter", fr: "Compteur" }),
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

Next.js 16에서 `middleware.ts`의 이름이 `proxy.ts`로 바뀌었습니다. 각 라이브러리의 로케일 감지와 리디렉션:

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

로케일과 라우팅 모드는 `intlayer.config.ts`에서 설정합니다.

  </Tab>
</Tabs>

## 콘텐츠 구성과 TMS 워크플로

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

중앙 카탈로그(next-intl, next-i18next)는 Crowdin, Phrase, Lokalise 같은 TMS로 내보내기 쉽고, 연동도 이미 갖춰져 있습니다. 비용은 앱이 커질수록 드러납니다. 로케일마다 공유 파일 하나, 아무도 감히 지우지 못하는 키, 그리고 직접 관리해야 하는 라우트별 범위 지정이죠.

Intlayer는 각 사전을 컴포넌트 옆에 두므로, 콘텐츠가 코드와 함께 이동하고 함께 삭제됩니다. 대신 TMS에서 트레이드오프가 생깁니다. 로케일마다 평평한 JSON 하나를 기대하는 도구라면 내보내기 단계가 필요합니다. Intlayer는 `intlayer fill`(자체 키로 AI 번역), 비주얼 에디터, CI에서 누락된 번역을 알려 주는 CLI로 이 워크플로를 자체적으로 다룹니다.

## 인기도와 활동

[![Star History Chart](https://api.star-history.com/chart?repos=i18next/next-i18next%2Camannn/next-intl%2Caymericzip/intlayer&type=date&legend=top-left)](https://star-history.com/#i18next/next-i18next&amannn/next-intl&aymericzip/intlayer)

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,aymericzip/intlayer" />

Intlayer는 모노레포이므로 커밋 수에 모든 프레임워크 패키지, CLI, 문서가 포함됩니다. 품질이 아니라 활동의 지표로 보세요.

<NpmDownloads packages="next-i18next,next-intl,next-intlayer" period="last-6-months" />

다운로드 수는 먼저 나온 라이브러리에 유리합니다. 몇 년 전에 그 라이브러리를 고른 프로젝트들이 CI를 돌릴 때마다 여전히 설치하기 때문입니다. AI 어시스턴트도 이를 부추깁니다. 학습 중에 가장 많이 본 라이브러리를 추천하기 때문이죠.

## 결론

세 라이브러리 모두 App Router를 지원합니다. next-i18next는 i18next 생태계와 그에 따른 팀의 습관을 유지합니다. next-intl은 앱이 작거나 중간 규모이고 카탈로그가 중앙에 모여 있을 때, 문서가 잘 갖춰진 가장 단순한 선택지로 남습니다. Intlayer는 페이지별 분할, 키 타입, 누락된 번역 검사를 스스로 처리하는 대신, 빌드 플러그인과 더 젊은 생태계라는 비용이 따릅니다.

## 자주 묻는 질문

<FAQ>

<Question title="Next.js App Router에는 next-intl과 i18next 중 무엇이 좋을까요?">

둘 다 동작합니다. next-intl은 App Router를 위해 설계되었습니다. 요청 설정 하나, 양쪽에서 쓰는 `useTranslations`, ICU 메시지가 특징입니다. i18next는 next-i18next 16을 통해 더 큰 플러그인 생태계와 `react-i18next`와 같은 API를 제공합니다. 팀이나 다른 앱이 이미 i18next를 쓰고 있다면 i18next를 고르세요.

</Question>

<Question title="next-i18next는 서버 컴포넌트를 지원하나요?">

네, 버전 16부터 기본으로 지원합니다. 서버 컴포넌트에서는 `next-i18next/server`의 `getT()`, 클라이언트 컴포넌트에서는 `next-i18next/client`의 `useT()`와 `I18nProvider`, 라우팅에는 `next-i18next/proxy`의 `createProxy()`를 사용하세요. Pages Router API는 `next-i18next/pages`로 옮겨졌습니다. 버전 16 이전에 작성된 가이드는 `i18next`와 `react-i18next`를 직접 연결하는데, 이제는 그럴 필요가 없습니다.

</Question>

<Question title="번들이 가장 작은 것은 무엇인가요?">

위 벤치마크에서 i18n 런타임은 `next-intlayer`가 5.5 KB, next-intl이 14.7 KB, next-i18next가 19.7 KB(gzip)였습니다. 페이지 평균은 가장 좋은 경우 각각 141.3 KB, 153.6 KB, 169.5 KB로, i18n이 없을 때의 141.0 KB와 비교됩니다. 런타임 크기보다 콘텐츠 범위 지정이 더 중요하니, 누출 열을 확인하세요.

</Question>

<Question title="컴포넌트를 다시 작성하지 않고 next-intl이나 next-i18next에서 마이그레이션할 수 있나요?">

대부분은 가능합니다. `@intlayer/next-intl`은 `useTranslations`와 `getTranslations`를, `@intlayer/next-i18next`는 `getT`, `useT`, `createProxy`를 그대로 유지합니다. 둘 다 기존 메시지를 읽으며, 벤치마크에서 원래 라이브러리보다 작은 런타임으로 누출 0%를 달성했습니다.

- [`@intlayer/next-intl` compat 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/next-intl.md)
- [`@intlayer/next-i18next` compat 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/next-i18next.md)

</Question>

<Question title="Next.js 16의 proxy.ts를 지원하는 라이브러리는 무엇인가요?">

세 라이브러리 모두 지원합니다. next-intl의 `createMiddleware`는 `proxy.ts`에서 그대로 export하면 됩니다. next-i18next 16은 `createProxy`를 제공하고, Next.js 15 이하를 위해 `createMiddleware`도 유지합니다. Intlayer는 `intlayerProxy`를 export합니다.

</Question>

</FAQ>

## 더 알아보기

<iframe title="i18n의 모든 것: 웹 국제화 완벽 가이드" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1465&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [i18n 벤치마크 개요, 모든 프레임워크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/index.md)
- [Next.js 16에서 Intlayer 설정하기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_16.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/next-intl_vs_intlayer.md)
- [i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/i18next_vs_intlayer.md)
- [React i18n 라이브러리 고르는 법](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/how_to_pick_react_i18n_library.md)
- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)
