---
createdAt: 2026-07-08
updatedAt: 2026-12-31
priority: 8
title: "Intlayer Analytics: 콘텐츠 노출과 A/B 테스트"
description: "@intlayer/analytics가 페이지/로케일 뷰와 콘텐츠 노출을 추적하는 방법, 그리고 이를 활용해 Intlayer 콘텐츠에서 A/B 테스트를 실행하는 방법을 알아보세요."
keywords:
  - Analytics (분석)
  - A/B 테스트
  - Audience (오디언스)
  - Internationalization (국제화)
  - Documentation (문서)
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - analytics
history:
  - version: 10.1.0
    date: 2026-12-30
    changes: "`identify()`로 식별하는 로그인한 사용자와 속성, Studio의 언어·사용자 구분·속성 필터, 보고서에서 제외되는 팀 방문, `analytics.deviceSignature`"
  - version: 10.0.0
    date: 2026-12-18
    changes: "`useTracker()`가 `useConversion()`과 `useExperiment()`를 대체합니다. 실험은 플래그에서 정해지고 목표는 자동으로 귀속됩니다. Analytics 내보내기를 `/analytics` 엔트리 포인트로 이동 (예: `react-intlayer/analytics`)하고 패키지 루트에서 제거"
  - version: 9.3.3
    date: 2026-08-22
    changes: "`@intlayer/analytics`가 설치되면 애널리틱스를 기본적으로 활성화"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Init doc, @intlayer/analytics 패키지, 프로바이더/노드 레벨 추적, A/B 테스트, 대시보드"
author: aymericzip
---

# Intlayer Analytics 문서

`@intlayer/analytics`는 방문자에게 **어떤 콘텐츠가 실제로 노출되었는지**(어떤 페이지, 어떤 로케일에서, 번역된 콘텐츠 중 어떤 특정 항목이 노출되었는지)를 알려주는 선택적 보조 패키지입니다. 이를 통해 오디언스를 이해하고 **콘텐츠를 대상으로 A/B 테스트를 실행**할 수 있습니다.

## 목차

<TOC/>

## 추적 대상

`@intlayer/analytics`는 다음 세 가지 종류의 익명 이벤트를 일괄 처리(batch)하여 수집합니다:

| 이벤트 (Event)     | 캡처되는 위치                               | 알 수 있는 정보                                                                                                       |
| ------------------ | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `page_view`        | 프로바이더 레벨 (`IntlayerProvider`)        | 초기 로드, 경로 변경, 또는 로케일 전환 시 세션이 어떤 페이지와 로케일을 조회했는지 확인.                              |
| `content_exposure` | 노드 레벨 (`useIntlayer` / 해석기 플러그인) | 어떤 사전 키(dictionary key) / 키 경로가 실제로 해석되어 표시되었는지, 실험의 일부인 경우 어떤 **변형(variant)**인지. |
| `conversion`       | `track()`을 호출하는 모든 곳                | 달성한 목표(가입, 클릭, 구매 등). 실행 중인 각 실험의 그룹에도 집계됩니다.                                            |

이벤트는 메모리에 수집되어 키 입력이나 렌더링마다 전송되지 않고 **약 20초마다 한 번씩 일괄 요청(batch request)으로 전송**됩니다. 따라서 분석은 첫 렌더링 시간에 영향을 주지 않습니다. 예외는 `track()` 목표로, 즉시 전송됩니다.

## 콘텐츠 A/B 테스트를 지원하는 방법

[실험](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/ab_testing.md)은 각 방문자가 플래그의 어떤 값, 즉 콘텐츠의 어떤 [변형](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/variants.md)을 받을지 결정합니다. Analytics는 추가 코드 없이 흐름을 완성합니다.

1. 페이지 뷰마다 방문자가 참여한 각 실험의 그룹을 기록합니다.
2. `track()` 목표에 도달한 방문자는 페이지와 관계없이 해당 그룹에 한 번 집계됩니다.
3. 대시보드의 실험 페이지가 그룹을 비교하고 승자가 나오면 알려 줍니다.

- [A/B 테스트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/ab_testing.md)

## Google Analytics 대신 Intlayer Analytics를 사용하는 이유

Google Analytics는 트래픽을 셉니다. Intlayer Analytics는 각 방문자가 어떤 콘텐츠와 어떤 번역을 봤는지까지, 그 콘텐츠를 편집하는 바로 그 플랫폼에서 보여줍니다.

<AccordionGroup>
<Accordion header="가벼움">

클라이언트는 **gzip 기준 약 4 KB**이며, 여러분의 번들에서 lazy 로드되고 **약 20초마다 한 번의 배치 요청**만 보냅니다. Google Analytics는 서드파티 도메인에서 `gtag.js`를 불러옵니다. 압축 기준 약 150 KB, 파싱해야 할 JavaScript는 450 KB입니다(2026년 12월 측정).

</Accordion>
<Accordion header="올인원 플랫폼">

콘텐츠, 번역, 변형(variant), A/B 테스트, 전환, 애널리틱스가 **하나의 대시보드와 하나의 API**에 모여 있습니다. Google Analytics는 2023년 9월 Google Optimize 종료 이후 A/B 테스트 기능이 없으므로, 별도의 도구와 둘을 연결하는 코드가 필요합니다.

</Accordion>
<Accordion header="다국어 앱을 위한 설계">

Intlayer는 **앱이 실제로 제공한 로케일**을 기록합니다. 반면 Google Analytics의 언어 측정기준은 브라우저 설정을 반영합니다. 프랑스어 사용자가 모두 프랑스에 사는 것은 아니므로 로케일과 국가는 별도의 보고서로 제공됩니다. 각 노출에는 사전 키, 로케일, 표시된 변형이 담겨 있어 어떤 번역이 성과를 내는지 확인할 수 있습니다.

</Accordion>
<Accordion header="프라이버시">

**쿠키를 사용하지 않습니다.** 반면 Google Analytics는 2년간 유지되는 `_ga` 쿠키를 설정합니다. 세션 ID는 탭마다 따로 발급되고 교체되며, 백엔드는 그 SHA-256 해시만 저장하고 IP 주소는 절대 저장하지 않습니다. 일별 통계에는 국가만 남고, 실시간 보기에는 도시와 약 1km로 반올림한 좌표도 한 시간 동안 보관됩니다. Google과 공유되는 데이터는 없으며, 백엔드를 [셀프 호스팅](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)하면 데이터를 자체 인프라에 보관할 수 있습니다. flag 롤아웃과 실험은 각 방문자를 같은 그룹에 유지하기 위해 익명 쿠키 `INTLAYER_VISITOR` 하나만 추가합니다. 기본적으로 꺼져 있는 [`crossDomain`](#서브도메인-간-방문) 옵션은 `INTLAYER_SESSION` 쿠키를 추가합니다.

</Accordion>
<Accordion header="플러그 앤 플레이">

script 태그도, 태그 매니저도, 이벤트 코드도 필요 없습니다. `@intlayer/analytics`를 설치하면 이미 마운트한 Intlayer 프로바이더가 기존 `auth`, `studio` 설정으로 페이지뷰, 로케일 전환, 콘텐츠 노출을 기록합니다.

</Accordion>
<Accordion header="장기 이력">

페이지뷰, 콘텐츠 노출, 전환의 일별 합계는 **만료되지 않으므로** 전년 대비 비교가 가능합니다. 활성 사용자는 최근 400일을 다룹니다. 표준 Google Analytics 4 속성에서는 탐색 분석에 쓰이는 이벤트 수준 데이터가 최대 14개월까지만 보관됩니다.

</Accordion>
<Accordion header="AI 에이전트">

액세스 키가 있으면 [Intlayer MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)가 AI 에이전트에 애널리틱스와 사전을 함께 제공합니다. 에이전트는 성과가 뒤처진 로케일을 찾아 번역이나 CTA(call to action)를 다시 쓰고, A/B 테스트 결과를 읽을 수 있습니다.

</Accordion>
</AccordionGroup>

## 설치

`@intlayer/analytics`는 모든 프레임워크 패키지(`react-intlayer`, `next-intlayer`, `vue-intlayer` 등)의 **선택적 의존성(optional dependency)**이므로 대부분의 프로젝트에는 이미 설치되어 있습니다. 설정이 선택적 의존성을 건너뛴다면(`npm install --no-optional`, 일부 패키지 매니저의 `NODE_ENV=production` 설치 등) 명시적으로 설치하세요:

```bash packageManager="npm"
npm install @intlayer/analytics
```

```bash packageManager="yarn"
yarn add @intlayer/analytics
```

```bash packageManager="pnpm"
pnpm add @intlayer/analytics
```

```bash packageManager="bun"
bun add @intlayer/analytics
```

`auth.clientId`가 설정되어 있으면 패키지 설치만으로 애널리틱스가 켜집니다: `analytics.enabled`의 기본값은 `true`이며, 프로젝트에서 패키지를 찾을 수 없으면 `@intlayer/config`가 이를 `false`로 해석합니다. 패키지를 설치하지 않으면 모든 통합 지점이 아무 동작도 수행하지 않는(no-op) 상태로 해석됩니다. 아래의 [미설치 시 제로 비용](#미설치-시-제로-비용)을 참고하세요.

## 구성

애널리틱스는 시작하는 데 별도의 구성이 필요하지 않습니다: **기본적으로 활성화**되어 있으며, 엔드포인트와 프로젝트 키로 **기존 `auth`와 `studio` 구성 블록을 그대로 재사용**합니다.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: "https://example.com", // 프로젝트의 도메인만 이벤트를 보낼 수 있습니다
    clientId: "your-client-id", // Analytics 프로젝트 키로도 사용됨
    clientSecret: "your-client-secret",
    backendURL: "https://back.intlayer.org", // Analytics 이벤트 수집 엔드포인트로도 사용됨
  },
};

export default config;
```

- `auth.backendURL`: 분석 이벤트가 전송되는 기본 URL (`POST {backendURL}/api/public/events`).
- `auth.clientId`: **퍼블릭** 프로젝트 키. SDK가 ingest token을 요청할 때 프로젝트를 식별하며 **활성화 스위치** 역할도 합니다: `clientId`가 구성될 때까지 애널리틱스는 완전히 비활성화됩니다(아래 설명처럼 tree-shake 됨).
- `auth.clientSecret`: **애널리틱스에서는 절대 사용하지 않으며 브라우저로 전송되지도 않습니다.** 서버 전용 자격 증명입니다.

이벤트를 보내는 데 액세스 키의 특별한 권한은 필요 없습니다. `analytics:read` 권한은 MCP 서버 등에서 리포트를 읽을 때만 적용됩니다.

`auth.applicationURL`은 필수이며 `npx intlayer config push`로 프로젝트에 전송됩니다. 해당 도메인과 하위 도메인, 또는 [프로젝트의 다른 도메인](#여러-도메인의-사이트)에서 보낸 이벤트만 기록됩니다. `https://example.com`이면 `www.example.com`과 `fr.example.com`이 허용됩니다. `localhost`, 다른 도메인의 프리뷰 배포에서 온 이벤트와 네이티브 앱처럼 `Origin` 헤더가 없는 요청은 무시됩니다. 스테이징이 다른 도메인에 있으면 [환경](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/studio/projects.md#use-environments)을 만들고 `npx intlayer config push --env staging`으로 해당 URL을 전송하세요. 그러면 이벤트가 허용되고 같은 보고서에 집계됩니다.

앱마다 프로젝트를 하나씩 사용하세요. 그러면 프로젝트의 보고서가 하나의 사용자층만 나타내고, 플래그와 액세스 키도 그 앱에만 영향을 줍니다. 프로젝트끼리 [사전을 공유](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md#projectids-string)할 수 있으므로 여러 앱이 같은 콘텐츠를 사용할 수 있습니다.

액세스 키가 거부되면 SDK가 브라우저 콘솔에 오류를 기록합니다. 키가 존재하지 않거나(`auth.clientId` 확인), 페이지가 [프로젝트의 도메인](#여러-도메인의-사이트)에 있지 않은 경우입니다.

직접 Intlayer를 호스팅(self-host)하는 경우, `auth.backendURL`을 공유하므로 분석은 자동으로 사용자 자체 인스턴스를 가리킵니다.

### 옵트아웃하기

선택적 `analytics` 블록으로 수집을 조정하거나 완전히 끌 수 있습니다:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    enabled: false, // 기본값: true, 전체 통합을 번들에서 제외합니다
    flushInterval: 20_000, // 두 번의 배치 전송 사이의 밀리초
    sampleRate: 1, // 기록할 세션 비율, 0(없음)에서 1(전체)까지
  },
};

export default config;
```

`@intlayer/analytics`를 제거하는 것은 `enabled: false`와 동일한 효과를 냅니다. 전체 필드 목록은 [구성 레퍼런스](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md#애널리틱스-구성-(analytics)>)를 참고하세요.

- [구성 레퍼런스](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md#애널리틱스-구성-(analytics)>)

## 사용법

### 자동 프로바이더 레벨 추적

코드를 변경할 필요가 없습니다. `@intlayer/analytics`가 설치되고 `auth.clientId`가 구성되면, `IntlayerProvider`는 자동으로 다음을 수행합니다:

- 마운트 시 Analytics 클라이언트를 초기화,
- 초기 로드 시 `page_view`를 기록,
- 라우트나 로케일이 바뀔 때마다 `page_view`를 기록,
- 약 20초의 플러시 루프(flush loop)를 시작하고, 언마운트 / 탭 닫기 시 남은 이벤트를 플러시합니다 (`fetch(..., { keepalive: true })`을 사용하며, `navigator.sendBeacon`로 폴백).

진입점은 프레임워크마다 다르지만, 어떤 경우든 이미 Intlayer를 설정할 때 사용한 것과 동일한 지점이므로 추가로 할 일은 없습니다:

<Tabs group="framework">
  <Tab label="React" value="react">

    `IntlayerProvider`는 내부적으로 애널리틱스 프로바이더를 마운트합니다.

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "react-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    `next-intlayer`는 React의 `IntlayerProvider`를 재내보내므로, 애널리틱스도 동일한 방식으로 연결됩니다.

    ```tsx fileName="app/[locale]/layout.tsx"
    import { IntlayerProvider } from "next-intlayer";

    const LocaleLayout = ({ children }) => (
      <IntlayerProvider>{children}</IntlayerProvider>
    );

    export default LocaleLayout;
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    `intlayer` 플러그인은 루트 컴포넌트의 라이프사이클에 애널리틱스 훅을 등록합니다.

    ```javascript fileName="main.js"
    import { createApp } from "vue";
    import { intlayer } from "vue-intlayer";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);

    app.mount("#app");
    ```

    > Nuxt에서는 `nuxt-intlayer`가 대신 플러그인을 설치해 주므로 별도로 할 일이 없습니다.

  </Tab>
  <Tab label="Svelte" value="svelte">

    `setupIntlayer()`는 Intlayer를 설정하는 컴포넌트에서 애널리틱스를 시작합니다.

    ```svelte fileName="src/routes/[[locale=locale]]/+layout.svelte"
    <script lang="ts">
      import { setupIntlayer } from "svelte-intlayer";
      import { type Snippet, untrack } from "svelte";
      import type { LayoutData } from "./$types";

      let { children, data }: { children: Snippet, data: LayoutData } = $props();

      const intlayer = setupIntlayer(untrack(() => data.locale));

      // 로케일 간 이동 시 로케일 동기화
      $effect.pre(() => {
        intlayer.setLocale(data.locale);
      });
    </script>

    {@render children()}
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    `IntlayerProvider`는 내부적으로 애널리틱스 프로바이더를 마운트합니다.

    ```tsx fileName="app.tsx"
    import { IntlayerProvider } from "preact-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    `IntlayerProvider`는 애널리틱스 프로바이더를 지연(lazy) 마운트하므로, 해당 청크는 크리티컬 패스에서 벗어나 있습니다.

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "solid-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    `provideIntlayer()`에는 이미 `provideIntlayerAnalytics()`가 포함되어 있습니다.

    ```ts fileName="app.config.ts"
    import { provideIntlayer } from "angular-intlayer";
    import type { ApplicationConfig } from "@angular/core";

    export const appConfig: ApplicationConfig = {
      providers: [provideIntlayer()],
    };
    ```

    > 프로바이더를 개별적으로 관리하는 경우에만 `provideIntlayerAnalytics()` (`angular-intlayer/analytics`)를 단독으로 사용하세요.

  </Tab>
</Tabs>

### 자동 노드 레벨 추적

`useIntlayer`가 표시할 콘텐츠 조각을 해석할 때마다, 해석기(interpreter)는 해당 정확한 `dictionaryKey` + 키 경로 + 로케일에 대해 `content_exposure` 이벤트를 보고합니다. 이 역시 코드를 변경할 필요가 없습니다. 각 노드는 페이지 뷰당 한 번만 집계되므로, 50번 리렌더링되는 리스트는 이벤트를 50개가 아니라 1개 보냅니다.

### 목표 추적

방문자가 목표에 도달하는 곳에서 `track()`을 호출하세요. 가입, call to action 클릭, 구매 등입니다. `useTracker()`는 다음 각 프레임워크 패키지에서 같은 시그니처를 가집니다:

<Tabs group="framework">
  <Tab label="React" value="react">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "react-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    ```tsx fileName="CTAButton.tsx"
    "use client";

    import { useTracker } from "next-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    ```vue fileName="CTAButton.vue"
    <script setup lang="ts">
    import { useTracker } from "vue-intlayer/analytics";

    const { track } = useTracker();
    </script>

    <template>
      <button @click="track('cta_click')">Get started</button>
    </template>
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    ```svelte fileName="CTAButton.svelte"
    <script lang="ts">
      import { useTracker } from "svelte-intlayer/analytics";

      const { track } = useTracker();
    </script>

    <button onclick={() => track("cta_click")}>Get started</button>
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "preact-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "solid-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    ```typescript fileName="cta-button.component.ts"
    import { Component } from "@angular/core";
    import { useTracker } from "angular-intlayer/analytics";

    @Component({
      selector: "app-cta-button",
      template: `<button (click)="tracker.track('cta_click')">Get started</button>`,
    })
    export class CTAButtonComponent {
      tracker = useTracker();
    }
    ```

  </Tab>
</Tabs>

매출처럼 목표별로 합산할 값을 전달하세요: `track("purchase", { value: 49 })`.

각 목표는 Analytics 페이지의 **신호** 섹션에 표시됩니다. 방문자가 [실험](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/ab_testing.md)에 참여 중이면 목표는 그가 받은 그룹에도 집계됩니다. 따로 전달할 것은 없습니다.

- [A/B 테스트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/ab_testing.md)

### 로그인한 사용자

`identify()`는 앱이 이미 사용자에게 발급하는 JWT로 어떤 사용자가 방문 중인지 Intlayer에 알려 줍니다. 그러면 여러 기기를 사용하더라도 사용자는 하루에 한 번만 집계됩니다. 보고서에서 그룹을 비교할 수 있도록 사용자를 설명하는 정보도 전달할 수 있습니다.

토큰에 서명하는 발급자를 선언한 다음 `npx intlayer config push`를 실행하세요. [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_database.md)용으로 `database.auth.jwt`를 이미 설정했다면 이 단계를 건너뛰세요. analytics는 기본적으로 같은 발급자를 사용합니다.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    auth: {
      jwt: {
        jwksURL: "https://auth.example.com/.well-known/jwks.json",
        issuer: "https://auth.example.com",
        audience: "my-app",
      },
    },
  },
};

export default config;
```

사용자가 로그인하면 `identify()`를, 로그아웃하면 `identify(null)`을 호출하세요.

```tsx fileName="AnalyticsUser.tsx"
import { useEffect } from "react";
import { useTracker } from "react-intlayer/analytics";

export const AnalyticsUser = () => {
  const { identify } = useTracker();
  const { user, getToken } = useAuth(); // 사용 중인 인증 라이브러리

  const token: string = getToken(); // 사용자의 JWT

  useEffect(() => {
    if (!user) {
      identify(null);
      return;
    }

    identify({
      token,
      // 선택 사항: 사용자에 대해 알고 있는 정보
      session: {
        age: user.age, // 34
        gender: user.gender, // "female"
        region: user.region, // "Brittany"
      },
    });
  }, [token, user]);

  return null;
};
```

`useTracker()`는 모든 프레임워크 패키지에서 `identify`를 반환합니다. 위의 effect처럼 인증 라이브러리가 토큰을 갱신하면 다시 호출하세요. 토큰이 만료되면 이후 이벤트는 사용자 없이 집계됩니다.

- Intlayer 서버가 토큰의 서명을 검증합니다. 토큰이 거부되어도 아무것도 차단되지 않으며, 방문은 익명으로 집계됩니다.
- `session`에는 `plan`이나 `company_size`처럼 앱이 알고 있는 모든 속성을 넣을 수 있습니다. 필수 속성은 없습니다. 일부 사용자에게만 없더라도 모르는 속성은 생략하세요.
- 속성은 최대 20개, 총 2 KB까지 보관됩니다. 이름은 영문자로 시작하며 영문자, 숫자, `_`, `-`를 포함할 수 있습니다. 값은 텍스트, 숫자 또는 불리언입니다. 이름과 값은 최대 64자입니다. 그 외는 무시됩니다.
- 서버는 `age`를 `25-34` 같은 연령대로 변환하며 정확한 나이는 보관하지 않습니다.
- 숫자로 보낸 `company_size`도 `11-50` 같은 구간으로 변환됩니다. `country`는 `FR` 같은 ISO 코드로 보내세요. Studio에 국가 이름이 표시됩니다.
- 속성은 오디언스의 **로그인한 사용자**, [퍼널](#퍼널)의 **비교** 섹션, [필터](#방문자-필터링)에 표시됩니다.
- 속성은 새 방문에만 적용됩니다. 과거 통계는 바뀌지 않습니다.

> 이메일이나 이름처럼 개인을 식별하는 속성은 절대 보내지 마세요. 나이와 성별은 개인정보입니다. 이를 수집한다는 사실을 방문자에게 알리세요.

### 내 팀

프로젝트 멤버의 방문에는 `team` 프로필이 지정되며, 직접 선택하지 않는 한 보고서에서 제외됩니다. 실험 결과에서도 제외됩니다. 다음 중 하나에 해당하면 팀의 방문입니다.

- **Studio와 같은 기기**: 멤버가 최근 30일 이내에 같은 네트워크와 같은 브라우저로 Studio를 열었습니다.
- **같은 이메일**: `identify()`에 전달된 JWT에 멤버의 이메일이 있고 `email_verified` 클레임이 `true`입니다.

Studio를 연 적이 없는 네트워크에서 사이트를 방문한 멤버는 방문자로 집계됩니다. 반대로 같은 사무실에 있는 경우처럼 네트워크와 정확한 브라우저 버전이 멤버와 같은 방문자는 팀으로 간주됩니다. 둘을 구분하려면 `deviceSignature`를 켜세요.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    deviceSignature: true, // 기본값: false
  },
};

export default config;
```

그러면 SDK가 기기의 화면 크기, 프로세서 코어 수, 플랫폼, 터치 포인트, 시간대, 언어도 비교합니다. 그러면 보고서가 방문자의 화면 크기도 집계하고 iPad와 Mac을 구분합니다.

> 이러한 특성을 읽는 것은 핑거프린팅의 한 형태이며, 유럽 연합에서는 방문자의 동의가 필요합니다. Intlayer provider의 `isCookieEnabled` 옵션이 `false`인 동안에는 SDK가 이를 읽지 않습니다. 이 옵션의 기본값은 `true`입니다. 사이트에 동의 배너가 있다면 방문자가 동의할 때까지 `false`를 전달하세요.

## 여러 도메인의 사이트

앱은 서브도메인(`fr.example.com`)이나 다른 도메인(`example.cn`)에서 언어를 제공할 수 있습니다. 모든 곳에서 같은 액세스 키를 사용하세요. 그러면 방문이 같은 보고서에 집계됩니다.

- `auth.applicationURL`의 **서브도메인**은 항상 허용됩니다.
- [`routing.domains`](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md#라우팅-구성-(routing)>)에 설정한 **로케일의 도메인**도 허용됩니다.
- 사이트의 미러와 같은 **그 밖의 도메인**은 목록을 받을 수 있는 `auth.applicationURL`에 추가합니다. Studio와 비주얼 에디터는 기본적으로 첫 번째 URL을 엽니다. 상단 바에서 다른 URL로 전환할 수 있습니다.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: ["https://example.com", "https://example.app"],
  },
  routing: {
    domains: {
      en: "example.com",
      fr: "fr.example.com",
      zh: "example.cn",
    },
  },
};

export default config;
```

이 도메인을 변경한 후 `npx intlayer config push`를 실행하세요. 백엔드가 프로젝트에서 도메인을 읽습니다. 각 도메인의 서브도메인도 허용됩니다. 그 외 도메인의 방문은 액세스 키를 사용하더라도 거부됩니다.

한 도메인의 방문만 보려면 도메인으로 [보고서를 필터링](#방문자-필터링)하세요. 도메인은 새 방문에만 기록됩니다.

## 서브도메인 간 방문

기본적으로 `example.com`에서 `app.example.com`으로 이동한 방문자는 새 방문을 시작합니다. 같은 방문 ID를 유지하려면 각 애플리케이션의 설정에서 `crossDomain`을 켜세요.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    crossDomain: true, // 기본값: false
  },
};

export default config;
```

SDK는 방문 ID를 브라우저가 허용하는 가장 넓은 도메인의 `INTLAYER_SESSION` 쿠키에 저장하므로 도메인을 입력할 필요가 없습니다. 이 쿠키는 페이지 조회나 목표 없이 30분이 지나면 삭제됩니다. 사이트에서 연 여러 탭은 하나의 방문으로 집계됩니다.

- 서로 다른 도메인(`example.com`과 `example.app`)은 방문이 따로 유지됩니다.
- 보고서와 퍼널은 여전히 한 번에 하나의 프로젝트만 읽습니다.

> 이 쿠키는 특히 유럽 연합에서 방문자의 동의가 필요할 수 있습니다. Intlayer provider의 `isCookieEnabled` 옵션이 `false`인 동안 SDK는 이 쿠키를 쓰지 않고 삭제합니다.

## 프라이버시 & 성능

- **설계상 익명(Anonymous by design)**: 세션은 회전하는(rotating) ID로 식별되며, 백엔드는 해당 ID의 **SHA-256 해시**만 저장합니다. 원시 ID나 IP 주소는 절대 저장하지 않습니다.
- **로그인한 사용자**: [`identify()`](#로그인한-사용자)를 사용하면 데이터가 가명 데이터가 됩니다. 백엔드는 프로젝트마다 다른 사용자 ID의 키 기반 해시와 `session`의 속성을 저장합니다. 토큰이나 이메일은 절대 저장하지 않습니다. 개인정보 처리방침에 이를 명시하세요.
- **팀 기기**: Studio를 여는 멤버의 기기만 키 기반 해시로 30일 동안 저장됩니다. 방문자의 해시는 이와 비교한 뒤 폐기됩니다.
- **실험**: `INTLAYER_VISITOR` id는 실험 노출 및 목표와 함께만 전송되므로 각 방문자는 한 번만 집계됩니다.
- **방문**: [퍼널](#퍼널)을 계산하기 위해 각 세션의 페이지와 목표를 순서대로 91일 동안 보관하며, 해시된 세션 ID, 로케일, 국가 코드도 함께 저장합니다.
- **위치 정보**: 일별 통계와 방문에는 국가 코드만 남습니다. 실시간 보기에는 도시와 약 1km로 반올림한 좌표도 한 시간 동안 보관됩니다. 둘 다 CDN 지리적 위치 헤더 (`cf-ipcountry`, `x-vercel-ip-country`, …)에서 가져옵니다. 헤더에 좌표가 없으면 백엔드가 로컬 데이터베이스에서 IP를 조회한 뒤 버립니다(셀프 호스팅 시 `GEOIP_DISABLED=true`로 끌 수 있습니다).
- **기기**: 일별 통계에는 기기 유형, 운영체제, 브라우저가 버전 없이 남습니다. 백엔드는 이를 `User-Agent` 헤더에서 읽으며 헤더 자체는 저장하지 않습니다. 화면 크기는 `deviceSignature`를 켠 경우에만 추가됩니다.
- **URL은 쿼리 매개변수 제외**: 쿼리 문자열은 절대 캡처되지 않도록 기본 설정되어 있습니다.
- **샘플링**: `sampleRate`는 트래픽이 많은 앱에서 일부 세션만 기록합니다. 목표와 실험 노출은 항상 기록됩니다. 값이 `1`보다 작으면 페이지와 목표를 함께 쓰는 퍼널에서 제외된 방문이 빠집니다.
- **일괄 처리(Batched)**: 약 20초마다 한 번(`flushInterval`), 또는 버퍼에 이벤트가 500개 쌓이면 더 일찍 요청을 보냅니다. `track()` 목표만 즉시 전송됩니다.

### 미설치 시 제로 비용

`@intlayer/analytics`가 설치되지 않았거나, `analytics.enabled: false`이거나, `auth.clientId`가 없으면 통합이 빌드 시 번들에서 제거됩니다. 추가 코드도, 요청도, 오류도 없습니다.

Intlayer 비주얼 에디터 안의 세션은 집계되지 않습니다.

## 작동 확인하기

새 이벤트가 Studio에 표시되기까지는 잠시 걸립니다. 기다리지 않고 설정을 테스트하려면 다음 방법 중 하나를 사용하세요.

- **Studio에서**: **Analytics** 페이지에 아직 데이터가 없으면, 설정을 테스트하는 버튼이 표시됩니다.
- **내 사이트에서**: [Intlayer 확장 프로그램](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/chrome_extension.md#내-사이트의-intlayer-기능-테스트)을 열고 **Intlayer 기능 테스트**를 클릭한 뒤 로그인하고 **애널리틱스 확인**을 클릭합니다.

두 방법 모두 앱에 라우트를 추가할 필요가 없습니다. Intlayer 서버가 방문자처럼 `auth.applicationURL`을 방문해 SDK가 보내는 내용을 살펴봅니다. 다음을 확인합니다.

1. SDK가 페이지에 있는지: `@intlayer/analytics`가 설치되어 있고 빌드 시점에 `auth.clientId`가 설정되어 있어야 합니다.
2. 액세스 키가 존재하며 해당 프로젝트에 속해 있는지.
3. 페이지가 [프로젝트의 도메인](#여러-도메인의-사이트)에 있는지.

이 방문은 통계에 포함되지 않습니다. 사이트는 공개되어 있어야 하며, `localhost`는 테스트할 수 없습니다.

## 대시보드: Analytics 페이지

프로젝트에 이벤트가 수집되기 시작하면, [Intlayer Studio](https://studio.intlayer.org/analytics)의 **Analytics** 페이지(프로젝트 선택 후 사이드바에 표시됨)에서 다음을 확인할 수 있습니다:

- **활성 사용자(Active users)**: 선택한 기간의 순 방문자. 실시간 보기와 최근 1시간부터 3년까지, 또는 전체 기간을 선택할 수 있습니다. 30일이 넘는 기간은 이력이 충분히 쌓이면 나타납니다.
- **오늘의 사용자** 및 **지난 7일간 사용자**.
- 선택된 기간 동안의 **페이지 뷰**.
- 일별 순 방문자의 **변화 추이 그래프**.
- **로케일(Locales)**, **위치(Location)**, **페이지** 분석 탭으로 로케일, 국가, 페이지별 오디언스 순위를 제공.
- **기기**: 기기 유형(데스크톱, 모바일, 태블릿, TV), 운영체제, 브라우저, 화면 크기별 방문자. 화면 크기에는 `deviceSignature`가 필요합니다. 새 방문만 집계됩니다.
- **신호**: `track()`으로 보낸 목표마다 하나씩 표시되는 일별 그래프와 이를 집계한 실험.
- **퍼널**: 한 단계에서 다음 단계로 넘어간 방문의 비율, 로케일별 및 국가별.

기본적으로 [내 팀](#내-팀)을 제외한 모든 방문자가 집계됩니다.

<StudioView page="analytics" />

### 방문자 필터링

오디언스, 신호, 퍼널은 하나의 필터를 공유합니다. 한 곳에서 선택한 내용이 나머지 두 곳에도 적용되며, Studio가 프로젝트별로 기억합니다. 집계할 방문자를 선택하세요.

- **언어**: 프로젝트의 언어입니다. 퍼널에는 첫 단계가 그중 하나의 언어인 방문이 남습니다.
- **도메인**: 앱이 여러 도메인에서 방문되면 표시됩니다. 사용자 구분과 마찬가지로 이 필터는 최대 최근 90일까지 적용됩니다.
- **사용자 구분**: 모든 방문자, [로그인한 사용자](#로그인한-사용자) 또는 익명 방문자.
- **내 팀**: [내 팀](#내-팀)은 기본적으로 제외됩니다. 다른 방문자와 함께 포함하거나 내 팀만 표시하세요.
- **속성**: 최근 90일 동안 앱이 `identify()`로 보낸 속성마다 섹션이 하나씩 있으며, 가장 자주 나온 값 50개가 표시됩니다. **미입력**은 이 속성이 없는 로그인한 사용자를 선택합니다. `age`와 `company_size`는 최솟값과 최댓값 사이로 필터링합니다.

한 속성에서 여러 값을 선택하면 대상이 더해집니다. 여러 속성을 선택하면 범위가 좁아집니다. `plan: pro`와 `region: Brittany`는 둘 다 일치하는 사용자만 남깁니다.

언어만 선택하면 모든 기간을 사용할 수 있지만, 사용자 흐름은 최대 최근 90일까지 표시됩니다. 사용자 구분이나 속성으로 필터링한 보고서는 91일 동안 보관되는 방문을 기준으로 계산됩니다.

- 90일보다 긴 기간은 사용할 수 없습니다.
- `/fr/pricing`은 `/pricing`으로 집계되고 연속으로 새로고침한 페이지는 한 번만 집계되므로, 페이지 조회수가 필터가 없을 때보다 적을 수 있습니다.
- 신호에는 이를 집계한 실험이 표시되지 않습니다.

### 퍼널

퍼널은 홈페이지, 가격, 가입, 구매처럼 순서가 있는 단계 목록입니다. [퍼널 섹션](https://studio.intlayer.org/analytics#funnels)을 열면 모든 퍼널이 그리드로 표시됩니다. 퍼널을 추가하려면 **생성**을 클릭하세요.

- 퍼널을 이름으로 검색하거나, 단계에 포함된 페이지나 목표로 검색하세요. 필터의 **신호**와 **페이지**에서는 선택한 항목을 사용하는 퍼널만 남습니다.
- 카드의 핸들을 드래그해 그리드를 정렬하거나, 핸들에 포커스를 두고 화살표 키를 누르세요. 순서는 브라우저에 저장됩니다.
- 카드에서 **확대**를 클릭하면 세부 정보가 표시됩니다. 목록으로 전환하면 각 퍼널이 전체 너비로 표시됩니다.

열린 퍼널은 **결과**와 **편집** 사이를 전환합니다. 이름은 **편집**에서 바꾸세요. 이름이 없는 퍼널에는 `/pricing → signup`처럼 첫 단계와 마지막 단계의 이름이 붙습니다.

**편집**에서 단계를 구성하세요.

- 페이지나 목표를 두 단계 사이로 드래그하면 삽입되고, 클릭하면 끝에 추가됩니다.
- 단계 위에 놓으면 둘 중 어느 것이든 인정됩니다. `/pricing`이나 `/tarifs`처럼 번역된 경로에 사용하세요.
- 단계를 드래그해 순서를 바꾸거나, 핸들에 포커스를 두고 위아래 화살표 키를 누르세요.
- 검색란에 `/blog/*`처럼 `*`가 포함된 경로를 입력하면 여러 페이지와 일치합니다.

**결과**는 퍼널을 그림으로 보여 주며, 방문이 이탈할수록 좁아집니다. 각 단계 아래에서 이탈한 방문 수, 그다음 이동한 곳, 다음 단계까지 걸린 시간의 중앙값을 확인할 수 있습니다. **비교**를 펼치면 로케일, 국가 또는 [로그인한 사용자](#로그인한-사용자)의 속성별로 순위를 매기고, 다른 항목보다 뚜렷이 낮은 단계를 볼 수 있습니다.

방문 집계 방식:

- 방문 하나는 브라우저 탭 하나입니다. 방문자는 두 단계 사이에 다른 페이지를 열어도 됩니다.
- 로케일 접두사는 무시됩니다. `/fr/pricing`은 `/pricing`으로 집계됩니다.
- 기간은 7일, 30일, 90일입니다. 퍼널 출시 전의 방문은 포함되지 않습니다.

프로젝트 멤버는 퍼널을 저장할 수 있습니다. 리뷰어는 퍼널을 만들고 살펴볼 수 있지만 저장할 수는 없습니다.

### 데이터 삭제

프로젝트 관리자는 [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone)에서 수집된 데이터를 삭제할 수 있습니다. 예를 들어 테스트 기간의 방문을 제거할 때 사용합니다.

- **오디언스 데이터 삭제**: 페이지 조회수, 방문자, 위치, 탐색 경로. 퍼널은 0부터 다시 시작합니다.
- **신호 데이터 삭제**: `track()`으로 전송된 목표.
- **콘텐츠 노출 데이터 삭제**: 각 콘텐츠가 표시된 횟수.
- **모든 실험 결과 삭제**: A/B 테스트의 참여자와 전환.
- **모든 분석 데이터 삭제**: 위의 모든 항목.

삭제는 프로젝트의 모든 환경에 적용되며 되돌릴 수 없습니다. 저장된 퍼널, 실험, 콘텐츠는 유지되고 새로운 방문은 계속 기록됩니다.

## 자주 묻는 질문

<FAQ>

<Question title="localhost에서 Intlayer Analytics에 데이터가 표시되지 않는 이유는 무엇인가요?">

이벤트는 `auth.applicationURL`의 도메인, 그 서브도메인 또는 [프로젝트의 다른 도메인](#여러-도메인의-사이트)에서 발생한 경우에만 기록됩니다. Intlayer는 `localhost`의 이벤트, 다른 도메인의 preview 배포에서 온 이벤트, `Origin` 헤더가 없는 요청을 무시합니다. staging 도메인을 사용하려면 environment를 만들고 `npx intlayer config push --env staging`으로 해당 URL을 push하세요. 공개 사이트를 확인하려면 Studio나 Intlayer 브라우저 확장 프로그램의 설정 테스트를 사용하세요.

</Question>

<Question title="React 또는 Next.js 앱 방문자가 어떤 언어를 사용하는지 어떻게 확인하나요?">

`@intlayer/analytics`를 설치하고 `auth.clientId`를 설정한 뒤 `IntlayerProvider`를 마운트된 상태로 유지하세요. 각 페이지 뷰는 최초 로드, 라우트 변경, locale 전환 시점에 앱이 제공한 locale을 기록합니다. Intlayer Studio의 Analytics 페이지를 열고 **Locales** 탭에서 언어별 사용자 순위를 확인하세요. **Location**은 별도 탭이므로 제공된 언어와 방문자의 국가를 비교할 수 있습니다.

</Question>

<Question title="이벤트 코드를 추가하지 않고 사용자에게 어떤 번역이 표시되는지 추적할 수 있나요?">

네. `useIntlayer`가 표시할 콘텐츠를 해석할 때, 인터프리터가 dictionary 키, 키 경로, locale을 담은 `content_exposure` 이벤트를 전송합니다. 콘텐츠가 experiment에 속하면 variant도 함께 담깁니다. 각 노드는 페이지 뷰당 한 번만 집계되므로 리렌더링으로 수치가 부풀려지지 않습니다. `track()` 호출은 회원가입이나 구매 같은 목표에만 작성하면 됩니다.

</Question>

</FAQ>

## 유용한 링크

- [Dynamic Dictionaries - Collections & Variants](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/index.md)
- [Intlayer Studio SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)
- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
- [Configuration Reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)
- [Self-Hosting Guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)
