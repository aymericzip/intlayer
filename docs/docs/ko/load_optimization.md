---
createdAt: 2026-12-03
updatedAt: 2026-12-03
priority: 8
title: "로딩 최적화 - 기다림 없이 동적 번역 렌더링하기"
description: "Intlayer가 동적 사전을 미리 로드해 첫 로딩, 클라이언트 탐색, 로케일 전환 시 로딩 폴백 없이 텍스트를 표시하는 방법을 알아보세요."
keywords:
  - 로딩 최적화
  - 동적 사전
  - Suspense
  - 하이드레이션
  - 프리로드
  - Intlayer
  - Next.js
  - Vite
  - React
slugs:
  - doc
  - concept
  - load-optimization
history:
  - version: 9.10.0
    date: 2026-12-03
    changes: "문서 생성: 청크 그룹화, 조기 프리로드, 탐색 대기 및 Next.js 서버-클라이언트 전송"
author: aymericzip
---

# 로딩 최적화: 기다림 없이 동적 번역 렌더링하기

[번들 최적화](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/bundle_optimization.md)는 사용자가 **무엇을** 다운로드할지 결정합니다. 현재 페이지의 현재 로케일 콘텐츠만 받습니다. 로딩 최적화는 콘텐츠가 **언제** 도착할지 결정해 페이지가 기다리지 않도록 합니다.

- [번들 최적화](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/bundle_optimization.md)

**설정할 것이 없습니다.** 이 페이지의 모든 동작은 프로덕션 빌드에 자동으로 적용됩니다. 같은 import에서 동일하게 `useIntlayer`를 호출하면 되며, 페이지에 필요한 사전을 나열할 필요가 없습니다.

## 목차

<TOC />

## 동적 모드에서 로딩이 중요한 이유

`importMode: 'static'`(기본값)에서는 컴포넌트 콘텐츠가 JavaScript 청크에 인라인으로 포함됩니다. 렌더링할 때 텍스트가 이미 준비되어 있습니다.

`importMode: 'dynamic'`에서는 사전을 로케일별 작은 JSON 청크로 분할합니다. 영어 사이트 방문자는 프랑스어 콘텐츠를 다운로드하지 않습니다. 대신 텍스트를 표시하기 전에 청크를 다운로드해야 합니다.

최적화하지 않으면 컴포넌트 렌더링 시에야 다운로드가 시작됩니다. 페이지는 다음 단계를 거칩니다.

<Steps spacing="sm">
<Step number={1}>

라우트의 JavaScript를 다운로드하고 실행합니다.

</Step>
<Step number={2}>

컴포넌트가 렌더링되며 사전을 요청합니다.

</Step>
<Step number={3}>

아직 사전이 없어 컴포넌트가 일시 중단되고 로딩 폴백이 표시됩니다(또는 아무것도 표시되지 않습니다).

</Step>
<Step number={4}>

사전이 도착하면 컴포넌트가 다시 렌더링되어 텍스트를 표시합니다.

</Step>
</Steps>

3단계는 사용자에게 보입니다. React 19에서는 최소 **300 ms**가 걸립니다. Suspense 폴백을 표시하면 깜빡임을 막기 위해 콘텐츠 표시를 300 ms 늦추므로, 사전이 10 ms 뒤에 도착해도 기다립니다.

이 대기는 세 시점에 발생할 수 있습니다.

| 시점                            | 로딩 최적화가 없을 때                                                                                               |
| :------------------------------ | :------------------------------------------------------------------------------------------------------------------ |
| **첫 로딩(SSR + 하이드레이션)** | 서버가 HTML에 텍스트를 렌더링했어도 브라우저가 하이드레이션 전에 같은 사전을 다시 다운로드해 상호작용이 늦어집니다. |
| **클라이언트 탐색**             | 링크를 클릭하면 사전 도착 전에 새 페이지가 렌더링되어 폴백이 표시됩니다.                                            |
| **로케일 전환**                 | 새 로케일 사전을 다운로드한 뒤에야 텍스트를 바꿀 수 있습니다.                                                       |

로딩 최적화는 앞의 두 대기를 없애고 세 번째를 최소화합니다.

## Intlayer가 하는 일

프레임워크와 관계없이 세 가지 원칙을 적용합니다.

1. **다운로드를 일찍 시작**합니다. 렌더링을 기다리지 않고 사전을 사용하는 코드가 로드되면 시작합니다.
2. **콘텐츠를 기다린 뒤 페이지를 표시**해 텍스트 없이 렌더링하지 않습니다.
3. **서버가 보낸 콘텐츠를 재사용**해 중복 다운로드를 피합니다.

기반은 동적 사전마다 생성하는 파일입니다. 로케일별 JSON 파일과 로케일을 로더에 연결하는 진입 파일이 있습니다.

```js fileName=".intlayer/dynamic_dictionary/about-page.mjs (generated, simplified)"
const content = {
  en: () =>
    import("./json/about-page/en.json").then((module) => module.default),
  fr: () =>
    import("./json/about-page/fr.json").then((module) => module.default),
};

export default content;
```

빌드 시 `useIntlayer` 호출을 이 진입 파일을 읽도록 변환합니다.

```tsx
// Your code
const content = useIntlayer("about-page");

// After the build (simplified)
import aboutPage from ".intlayer/dynamic_dictionary/about-page.mjs";

const content = useDictionaryDynamic(aboutPage, "about-page");
```

이후 프레임워크가 로더 호출 시점과 페이지 렌더링 시점을 결정합니다. 여기서 방식이 달라집니다.

<Tabs>
 <Tab label="Vite" value="vite">

### Vite(단일 페이지 앱)

Vite로 빌드한 React, Vue, Svelte, Solid, Preact, Lit 및 바닐라 앱에 적용됩니다.

**1. 페이지 섹션당 요청 하나.** 빌드 시 지연 로딩되는 각 페이지의 사전을 로케일별 청크 하나로 묶습니다. 여러 페이지가 공유하는 사전은 메인 청크나 해당 페이지끼리 공유하는 청크에 들어가므로 다른 페이지의 콘텐츠를 다운로드하지 않습니다.

```bash
# Without grouping: one request per dictionary
assets/about-page.en-a1b2.js
assets/about-hero.en-c3d4.js
assets/about-team.en-e5f6.js

# With grouping: one request for the whole page
assets/about.en-g7h8.js
```

**2. 페이지 코드와 함께 다운로드 시작.** 각 사전 진입 모듈은 평가되는 즉시 방문자의 로케일을 로드합니다.

```js fileName="about-page.mjs (after the Intlayer build, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// Starts loading the current locale now, without blocking the module
registerDictionaryPreload(import.meta.url, content);

export default content;
```

**3. 라우터가 콘텐츠를 기다림.** Intlayer는 앱의 `import()` 호출을 감싸 페이지와 사전을 함께 로드하고, 사전이 메모리에 준비된 후에만 Promise를 완료합니다.

```tsx
// Your code
const AboutPage = lazy(() => import("./pages/AboutPage"));

// After the build (simplified)
const AboutPage = lazy(() =>
  awaitDictionaryPreloads(
    import("./pages/AboutPage"), // the page code
    aboutPageDictionaryChunks // its dictionary chunks, per locale
  )
);
```

사전 청크와 페이지 코드를 동시에 요청하고 둘 다 준비되면 폴백 없이 렌더링합니다. 라우터가 호버 시 페이지를 프리페치하면 사전도 함께 가져옵니다.

**4. HTML에서 첫 페이지 프리로드.** Intlayer는 `index.html`에 작은 스크립트를 추가해 로케일을 감지하고, 메인 JavaScript와 병렬로 첫 페이지 사전을 미리 로드합니다.

```html fileName="dist/index.html (simplified)"
<script>
  // Resolves the locale (URL, cookie, browser language), then:
  // <link rel="modulepreload" href="/assets/home.fr-k9l0.js">
</script>
<script type="module" src="/assets/index-m1n2.js"></script>
```

 </Tab>
 <Tab label="TanStack Start" value="tanstack-start">

### TanStack Start

TanStack Start는 Vite 기반이므로 **Vite** 탭의 최적화를 그대로 받습니다. 청크 그룹화, 코드와 동시에 시작하는 다운로드, 사전을 기다리는 `import()`가 적용됩니다.

TanStack Router는 라우트를 개별 청크로 분리해 `import()`로 로드합니다. Intlayer가 이를 감싸 사전 로딩이 끝난 뒤에만 라우트를 준비합니다.

```tsx fileName="src/routes/{-$locale}/about.tsx"
export const Route = createFileRoute("/{-$locale}/about")({
  component: AboutPage,
});

const AboutPage = () => {
  const content = useIntlayer("about-page"); // read synchronously, no Suspense
  return <h1>{content.title}</h1>;
};
```

```tsx fileName="Generated by the router, after the Intlayer build (simplified)"
const AboutPage = lazyRouteComponent(() =>
  awaitDictionaryPreloads(
    import("./about.tsx?tsr-split=component"),
    aboutRouteDictionaryChunks
  )
);
```

**클라이언트 탐색.** `defaultPreload: "intent"`를 사용하면 링크 호버 시 라우트 코드와 사전이 프리로드되어 클릭 즉시 페이지가 표시됩니다.

```tsx fileName="src/router.tsx"
export const getRouter = () =>
  createRouter({
    routeTree,
    defaultPreload: "intent", // preloads code and dictionaries on hover
  });
```

**첫 로딩.** 서버가 텍스트를 포함한 페이지를 렌더링합니다. 브라우저 라우터는 하이드레이션 전에 일치하는 라우트 청크를 로드하고, 청크는 사전을 기다립니다. 따라서 하이드레이션에 폴백이 나타나지 않습니다. 브라우저는 여전히 라우트 코드와 병렬로 사전을 다운로드합니다. 서버가 렌더링한 콘텐츠를 클라이언트로 전송하는 기능은 아직 없습니다.

 </Tab>
 <Tab label="Next.js" value="nextjs">

### Next.js

`withIntlayer`가 모두 설정합니다. 컴포넌트나 레이아웃에 추가할 것은 없습니다.

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({/* your config */});
```

**1. 클라이언트 탐색.** 브라우저 번들에서만 각 사전 진입 모듈이 현재 로케일을 기다린 후 로딩을 완료하게 합니다.

```js fileName="about-page.mjs (browser bundle, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// The module finishes loading once the current locale is in memory
await awaitDynamicEntry(content, "about-page");

export default content;
```

Next.js는 프리페치에서도 다음 페이지의 모듈을 기다린 뒤 페이지를 표시합니다. 텍스트가 준비되어 폴백이 없습니다. `<Link>` 프리페치를 사용하면 클릭 전에 사전이 다운로드됩니다.

**2. 첫 로딩(서버-클라이언트 전송).** 서버는 HTML을 만들기 위해 클라이언트 컴포넌트의 사전을 읽습니다. Intlayer는 이를 HTML 스트림으로 보내 브라우저의 재다운로드를 막습니다.

1. 서버 렌더링 중 클라이언트 컴포넌트가 읽는 현재 로케일의 동적 사전을 기록합니다.
2. 사용하는 마크업보다 앞에 작은 인라인 스크립트로 기록합니다.
3. 브라우저의 컴포넌트가 스크립트에서 콘텐츠를 읽어 사전 요청 없이 하이드레이션을 시작합니다.

```html fileName="HTML sent by the server (simplified)"
<script>
  (self.__INTLAYER_DICTIONARIES__ ||= []).push({
    "about-page.fr": { title: "À propos", description: "..." },
  });
</script>
<h1>À propos</h1>
```

스크립트에는 페이지가 실제로 읽은 현재 로케일 콘텐츠만 들어갑니다. 서버 컴포넌트의 사전은 텍스트가 이미 HTML에 있으므로 제외됩니다. 줄어드는 것은 요청 수이며 바이트 수는 아닙니다.

> Next.js 14와 15에서는 webpack이 필요합니다. Intlayer가 사용하는 브라우저 전용 규칙은 Next.js 16부터 Turbopack에서 지원됩니다.

 </Tab>
</Tabs>

## 프레임워크별 지원

| 프레임워크                                               | 그룹화 | 조기 다운로드 | 폴백 없는 탐색 | 서버-클라이언트 전송 |
| :------------------------------------------------------- | :----: | :-----------: | :------------: | :------------------: |
| **Vite**(React, Vue, Svelte, Solid, Preact, Lit, 바닐라) |   ✅   |      ✅       |       ✅       |          ➖          |
| **TanStack Start**                                       |   ✅   |      ✅       |       ✅       |          ❌          |
| **Next.js 16**(Turbopack 및 webpack)                     |   ➖   |      ✅       |       ✅       |          ✅          |
| **Next.js 14 및 15**(webpack)                            |   ➖   |      ✅       |       ✅       |          ✅          |
| **Next.js 14 및 15**(Turbopack)                          |   ➖   |      ❌       |       ❌       |          ❌          |

- ➖: 해당 없음. Vite SPA에는 서버 렌더링이 없고 Next.js는 자체적으로 청크를 묶습니다.
- 다른 Vite 기반 서버 프레임워크(Nuxt, SvelteKit, SolidStart)에도 동일한 클라이언트 탐색 최적화가 적용됩니다. TanStack Start처럼 하이드레이션에서는 서버가 사용한 사전을 여전히 다운로드합니다.

## 측정 결과

네트워크 지연 50 ms인 프로덕션 빌드에서 측정했습니다.

| 시나리오                            | 이전                    | 이후               |
| :---------------------------------- | :---------------------- | :----------------- |
| Next.js 16, 클라이언트 탐색         | 307 ms, 폴백 있음       | 4~10 ms, 폴백 없음 |
| Next.js 16, SSR 페이지 하이드레이션 | ~345 ms, 사전 요청 있음 | ~262 ms, 요청 없음 |
| Vite SPA, 클라이언트 탐색           | 361 ms, 폴백 있음       | 58 ms, 폴백 없음   |

런타임 비용은 동적 모드에서 페이지당 JavaScript 약 **100~170바이트**, 정적 모드에서는 **없습니다**.

## 로케일 전환

방문자가 로케일을 바꾸면 현재 페이지의 새 로케일 사전을 섹션당 요청 하나로 다운로드한 뒤 텍스트를 업데이트합니다.

다른 로케일은 미리 로드하지 않습니다. 대부분의 방문자는 언어를 바꾸지 않습니다. 모든 로케일을 프리로드하면 방문자의 로케일만 다운로드한다는 동적 모드의 장점이 사라집니다.

Next.js에서 이전 로케일의 전송 콘텐츠는 HTML에 남지만 전환 후 표시되지 않습니다. 각 사전은 키**와** 로케일(`about-page.fr`, `about-page.es`)로 저장되므로 스페인어 컴포넌트는 스페인어 콘텐츠만 읽습니다.

## 모범 사례

- **작은 컴포넌트가 아닌 페이지 섹션별로 묶으세요.** 헤더, 가격표, FAQ 등 섹션당 사전 하나면 요청을 줄이고 의미 있는 청크를 만듭니다. 같은 키의 `.content` 파일은 합쳐집니다.
- **작고 공통적인 콘텐츠는 정적으로 유지하세요.** 모든 페이지의 탐색 막대와 푸터에는 동적 모드의 이점이 적습니다. `importMode: 'static'`을 사용하고 긴 콘텐츠나 다국어 앱에 `'dynamic'`을 사용하세요.
- **라우터의 프리페치를 허용하세요.** 호버나 화면 진입 시 페이지와 사전을 가져오면 클릭 즉시 렌더링됩니다.
- **네트워크 탭을 확인하세요.** 프로덕션 탐색에서 사전 청크와 페이지 JavaScript가 함께 다운로드되어야 합니다. 서버 렌더링된 Next.js 페이지는 사전 요청 없이 하이드레이션되어야 합니다.

## 자주 묻는 질문

<FAQ>

<Question title="코드나 설정을 변경해야 하나요?">

아니요. 동일한 package에서 `useIntlayer`를 호출하세요. Next.js에서는 설정을 `withIntlayer`로 감싸면 모든 기능이 설치됩니다.

</Question>
<Question title="개발 환경에도 적용되나요?">

아니요. 프로덕션 빌드에서만 실행됩니다. 개발 환경에서는 빠른 리빌드를 위해 사전을 필요할 때 로드합니다.

</Question>
<Question title="서버-클라이언트 전송으로 HTML이 커지나요?">

조금 커지지만 브라우저가 어차피 다운로드할 콘텐츠입니다. 서버 렌더링 중 클라이언트 컴포넌트가 읽은 현재 로케일의 동적 사전만 포함합니다. Next.js 서버 컴포넌트의 사전은 텍스트가 이미 HTML에 있어 제외합니다.

</Question>
<Question title="`getStaticProps`와 같은 방식인가요?">

원리는 같습니다. 서버가 사용한 데이터를 브라우저에 전달해 재요청을 피합니다. 다만 코드를 작성할 필요가 없습니다. Intlayer가 렌더링 중 읽은 사전을 감지해 정확히 그것만 전송합니다.

</Question>
<Question title="정적 모드에도 도움이 되나요?">

정적 모드는 콘텐츠가 컴포넌트 JavaScript에 이미 있어 기다릴 필요가 없습니다. 로딩 최적화는 적은 다운로드량을 유지하면서 동적 모드를 정적 모드처럼 화면에 표시합니다.

</Question>

</FAQ>
