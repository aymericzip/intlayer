---
createdAt: 2024-08-14
updatedAt: 2026-12-23
priority: 8
title: "왜 Intlayer인가? 다른 i18n 라이브러리 대비 장점"
description: 프로젝트에서 Intlayer를 사용할 때의 이점과 장점을 알아보세요. 다른 프레임워크 중에서 Intlayer가 왜 뛰어난지 이해해보세요.
keywords:
  - 이점
  - 장점
  - Intlayer
  - 프레임워크
  - 비교
slugs:
  - doc
  - why
history:
  - version: 8.11.2
    date: 2026-05-31
    changes: "다른 대안 대신 Intlayer인 이유 섹션 추가"
  - version: 7.3.1
    date: 2025-11-27
    changes: "컴파일러 출시"
  - version: 5.8.0
    date: 2025-08-19
    changes: "비교표 업데이트"
  - version: 5.5.10
    date: 2025-06-29
    changes: "기록 초기화"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1317s
---

# 왜 Intlayer를 고려해야 할까요?

<iframe title="i18n의 모든 것: 웹 국제화 완벽 가이드" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1317&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Intlayer란 무엇인가요?

**Intlayer**는 JavaScript 개발자를 위해 특별히 설계된 국제화(i18n) 라이브러리입니다. 코드 내 어디에서나 콘텐츠를 선언할 수 있도록 해줍니다. 다국어 콘텐츠 선언을 구조화된 사전(dictionaries)으로 변환하여 코드에 쉽게 통합할 수 있게 돕습니다. TypeScript를 활용함으로써, **Intlayer**는 개발 프로세스를 더욱 강력하고 효율적으로 만들어 줍니다.

## 왜 다른 대안 대신 Intlayer인가요?

`next-intl`이나 `i18next`와 비교해 Intlayer에는 다음 최적화가 내장되어 있습니다:

<AccordionGroup>
<Accordion header="번들 크기">

페이지는 JSON 파일 전체가 아니라 사용하는 콘텐츠만 불러옵니다. 이를 통해 **번들과 페이지 크기를 최대 50% 줄입니다**.

![Next.js용 i18n 구성 13가지(static 및 scoped dynamic)의 페이지당 JavaScript 다운로드 크기: next-intlayer 145.2 KB부터 tolgee 281.4 KB까지, i18n이 없으면 144.3 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

</Accordion>
<Accordion header="유지보수성">

콘텐츠가 기능 단위로 분리되어 대규모 앱의 **유지보수가 쉬워집니다**. 전체 콘텐츠를 검토하지 않고 기능 폴더를 복제하거나 삭제할 수 있습니다. 또한 Intlayer는 **완전한 타입**을 지원해 콘텐츠를 정확하게 유지합니다.

</Accordion>
<Accordion header="AI 에이전트">

콘텐츠를 가까이 두면 대규모 언어 모델(LLM)에 필요한 **컨텍스트가 줄어듭니다**. AI 에이전트는 누락된 번역을 찾는 **CLI**, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)**, **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)**도 사용할 수 있습니다.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)

</Accordion>
<Accordion header="기능성">

다른 i18n 솔루션에 없는 기능: [Markdown 지원](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/markdown.md), [외부 콘텐츠 가져오기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/function_fetching.md), [파일 콘텐츠 로딩](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/file.md), [실시간 콘텐츠 업데이트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/live.md), [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md) 등.

- [Markdown 지원](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/markdown.md)
- [외부 콘텐츠 가져오기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/function_fetching.md)
- [파일 콘텐츠 로드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/file.md)
- [실시간 콘텐츠 업데이트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/live.md)
- [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)

</Accordion>
<Accordion header="자동화">

CI/CD 파이프라인에서 원하는 LLM으로, 사용 중인 AI 제공업체 요금으로 번역하세요. **컴파일러**가 콘텐츠를 자동 추출하고 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)가 **백그라운드 번역**을 돕습니다.

- [웹 플랫폼](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

</Accordion>
<Accordion header="성능">

큰 JSON 파일을 컴포넌트에 연결하면 성능과 반응성이 떨어질 수 있습니다. Intlayer는 빌드 시점에 콘텐츠 로딩을 최적화합니다.

</Accordion>
<Accordion header="비개발 팀과의 협업 확장">

셀프 호스팅 **[비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)**와 **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)**로 번역가, 카피라이터, 팀원이 콘텐츠를 **실시간**으로 관리합니다. 콘텐츠는 로컬, 원격 또는 둘 다에 저장됩니다.

- [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

</Accordion>
<Accordion header="크로스 프레임워크 디자인">

여러 프레임워크(React, React Native, Vue, Angular, Svelte 등)를 사용하시나요? Intlayer는 **주요 프런트엔드 프레임워크에서 동일한 문법과 구현**을 제공하며, 디자인 시스템, 앱, 백엔드 간에 콘텐츠 선언을 공유할 수 있습니다.

</Accordion>
</AccordionGroup>

## 왜 Intlayer가 만들어졌나요?

Intlayer는 `next-intl`, `react-i18next`, `react-intl`, `next-i18next`, `vue-i18n` 같은 일반적인 i18n 라이브러리의 공통 문제를 해결합니다. 이들은 콘텐츠를 한곳에서 중앙 관리합니다. 예:

```bash
.
├── locales
│   ├── en.json
│   ├── es.json
│   └── fr.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

또는 아래와 같이 네임스페이스(namespaces)를 구성하기도 합니다:

```bash
.
├── locales
│   ├── en
│   │  ├── footer.json
│   │  └── navbar.json
│   ├── fr
│   │  ├── footer.json
│   │  └── navbar.json
│   └── es
│      ├── footer.json
│      └── navbar.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

이런 아키텍처는 개발을 늦추고 코드베이스 유지보수를 어렵게 합니다:

1. **새로운 컴포넌트를 생성할 때마다 개발자가 매번 수행해야 할 작업:**
   - `locales` 폴더에 새로운 리소스/네임스페이스 파일 생성
   - 해당 네임스페이스를 페이지나 컴포넌트에 직접 임포트
   - 수동으로 콘텐츠 번역 적용 (대개 번역기나 AI 도구에서 수작업으로 복사/붙여넣기)

2. **기존 컴포넌트에 사소한 수정을 가할 때마다 수행해야 할 작업:**
   - 컴포넌트 파일과 멀리 떨어진 해당 리소스/네임스페이스 파일을 탐색
   - 수정 사항 번역
   - 모든 지원 언어에 변경 사항이 일관되게 최신 상태인지 수동 검증
   - 네임스페이스 파일 내에 사용하지 않는 키/값이 방치되어 있는지 확인
   - 모든 언어별 JSON 파일의 구조가 서로 완벽히 대칭을 이루고 있는지 체크

전문 프로젝트에서는 번역 관리를 위해 현지화 플랫폼을 추가하는 경우가 많은데, 프로젝트가 커질수록 비용이 늘어납니다.

Intlayer는 콘텐츠를 컴포넌트 단위로 분리해 컴포넌트 옆에 둡니다. CSS(`styled-components`), 타입, 문서(`storybook`), 단위 테스트(`jest`)에서 흔히 하는 방식과 같습니다.

```bash codeFormat="typescript"
.
└── components
    └── MyComponent
        ├── index.content.ts
        ├── index.test.tsx
        ├── index.stories.tsx
        └── index.tsx
```

```bash codeFormat="commonjs"
.
└── components
    └── MyComponent
        ├── index.content.cjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```bash codeFormat="esm"
.
└── components
    └── MyComponent
        ├── index.content.mjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```tsx fileName="./components/MyComponent/index.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const componentExampleContent = {
  key: "component-example",
  content: {
    myTranslatedContent: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
    }),
  },
} satisfies Dictionary;

export default componentExampleContent;
```

```tsx fileName="./components/MyComponent/index.tsx" codeFormat={["typescript", "esm"]}
import { useIntlayer } from "react-intlayer";

export const ComponentExample = () => {
  const { myTranslatedContent } = useIntlayer("component-example");

  return <span>{myTranslatedContent}</span>;
};
```

이러한 방식을 적용하면 다음과 같은 혁신적인 효과를 얻을 수 있습니다:

1. **개발 생산성의 대폭 향상**
   - `.content.{ts|js|mjs|cjs|json|tsx|jsx|md|mdx|yaml|yml}` 파일 선언을 돕는 VSCode 공식 확장 프로그램 지원
   - IDE의 AI 자동완성 도구(예: GitHub Copilot)가 문맥을 정확히 파악하여 콘텐츠 선언을 도와 복사/붙여넣기 수작업이 극적으로 축소됨

2. **청결한 코드베이스 유지**
   - 개발 복잡성을 최소화
   - 구조 유지보수성을 극대화

3. **컴포넌트 및 관련 다국어 콘텐츠 복제의 편리성 (예: 로그인/회원가입 기능 모듈 복사 등)**
   - 다른 컴포넌트나 글로벌 리소스와의 충돌 위험 배제
   - 외부 의존성 걱정 없이, 개발된 개별 컴포넌트 단위를 손쉽게 복사/붙여넣기하여 다른 애플리케이션으로 마이그레이션 가능

4. **더 이상 사용하지 않는 컴포넌트의 유령 키/값 잔존 원천 차단**
   - 해당 컴포넌트를 임포트하지 않으면 관련 리소스가 앱 빌드 번들에 전혀 로드되지 않음
   - 컴포넌트를 삭제할 때 동일 폴더 내의 콘텐츠 정의가 같이 정리되어 쓰레기 코드가 방치되지 않음

5. **AI 에이전트의 다국어 콘텐츠 구현을 위한 추론(Reasoning) 비용 극대화 축소**
   - AI 개발 에이전트가 코드를 이식하거나 수정하기 위해 코드베이스 전체를 불필요하게 검토하지 않아도 됨
   - IDE 내 AI 보조 도구들이 컴포넌트의 문맥을 토대로 손쉽게 다국어 선언 및 자동 번역을 제안함

6. **로딩 성능 최적화**
   - 컴포넌트가 지연 로딩(lazy-loading)되면 해당 컴포넌트에 매핑된 다국어 사전 콘텐츠도 완벽히 동기화되어 필요한 시점에 함께 지연 로드됨

> 이러한 라이브러리가 어디에서 왔는지 이해하려면 JavaScript i18n의 역사를 읽어보세요.

- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)

## Intlayer의 추가 기능

| 기능                                                                                                                            | 설명                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/frameworks.svg?raw=true)                                | **크로스 프레임워크 범용 지원**<br><br>Next.js, React, Vite, Vue.js, Nuxt, Preact, Express 등 주요 프레임워크와 라이브러리를 지원합니다.                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/content.svg?raw=true)                            | **JavaScript 구문 기반의 동적 콘텐츠 관리**<br><br>JavaScript의 유연함으로 콘텐츠를 정의하고 관리합니다. <br><br> - [콘텐츠 선언 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                               |
| <img src="https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true" alt="Feature" width="700"> | **지능형 컴파일러**<br><br>컴포넌트에서 콘텐츠를 추출해 사전 파일을 생성합니다.<br><br> - [컴파일러 기술 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/per-locale.svg?raw=true)                         | **언어별 독립 선언 파일 기능**<br><br>자동 생성 전에 콘텐츠를 한 번만 선언해 더 빠르게 개발합니다.<br><br> - [언어별 파일 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/per_locale_file.md)                                                                                                                                                                                                                                                                                                                                                              |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)                       | **엄격한 타입 안전성 보장**<br><br>TypeScript가 콘텐츠와 코드의 오류를 잡고 IDE가 자동 완성합니다.<br><br> - [TypeScript 설정 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                            |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/config.svg?raw=true)                             | **직관적인 설정 및 시작**<br><br>최소한의 설정으로 시작합니다. 국제화, 라우팅, AI, 빌드, 콘텐츠 처리를 조정할 수 있습니다. <br><br> - [Next.js 통합 알아보기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                          |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/hook.svg?raw=true)                               | **간편한 콘텐츠 조회**<br><br>hook 하나로 모든 콘텐츠를 가져오며 문자열마다 `t`를 호출할 필요가 없습니다.<br><br> - [React 통합 레퍼런스](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                       |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/server.svg?raw=true)                             | **일관된 서버 컴포넌트 설계**<br><br>클라이언트 컴포넌트와 Next.js 서버 컴포넌트가 같은 코드를 사용하며 `t` 함수를 전달하지 않아도 됩니다. <br><br> - [서버 컴포넌트 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                                       |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)                              | **고도로 조직화된 코드베이스**<br><br>1 컴포넌트 = 같은 폴더의 1 사전. 번역을 찾고 유지하기 쉽습니다. <br><br> - [Intlayer 작동 개념](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                                       |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/routing.svg?raw=true)                            | **강력한 로컬라이즈 라우팅**<br><br>Next.js, React, Vite, Vue.js 등에서 복잡한 구조까지 라우팅을 완전히 지원합니다.<br><br> - [Next.js 통합 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                    |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/markdown.svg?raw=true)                           | **Markdown 기본 연동**<br><br>개인정보 처리방침이나 문서 같은 다국어 페이지를 위해 로컬 파일과 원격 Markdown을 가져오고, 코드에서 Markdown 메타데이터를 읽습니다.<br><br> - [Markdown 활용 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/file.md)                                                                                                                                                                                                                                                                                             |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)                             | **무료 비주얼 에디터 & Intlayer Studio**<br><br>콘텐츠 작성자는 현지화 플랫폼 없이 무료 비주얼 에디터와 Intlayer Studio를 사용합니다. Git으로 동기화하거나 일부 또는 전체를 Intlayer Studio로 옮길 수 있습니다.<br><br> - [비주얼 에디터 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md) <br> - [Intlayer Studio 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)                                                                                                                          |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/bundle.webp?raw=true)                                   | **Tree-shaking 지원을 통한 초경량 배포**<br><br>컴포넌트 단위로 콘텐츠를 불러오고 사용하지 않는 콘텐츠는 번들에서 제외합니다. 지연 로딩을 지원합니다. <br><br> - [빌드 최적화 알아보기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/how_works_intlayer.md#app-build-optimization)                                                                                                                                                                                                                                                                              |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/static-rendering.svg?raw=true)                   | **정적 정밀 렌더링(SSG) 최적화**<br><br>정적 생성(Static Rendering) 모듈 작동을 방해하지 않고 부드럽게 작동합니다. <br><br> - [Next.js 정적 빌드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                      |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)                                 | **원클릭 지능형 AI 번역**<br><br>자체 AI 제공업체와 API 키로 클릭 한 번에 웹사이트를 231개 언어로 번역합니다. <br><br> - [CI/CD 자동 번역](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/CI_CD.md) <br> - [Intlayer CLI 연동](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md) <br> - [자동 채우기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/autoFill.md)                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/mcp.svg?raw=true)                                | **MCP 서버 연동**<br><br>IDE에서 콘텐츠와 i18n 워크플로를 관리하는 MCP(Model Context Protocol) 서버입니다. <br><br> - [MCP 서버 정보](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)                                                                                                                                                                                                                                                                                                                                                               |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)                             | **VSCode 공식 확장 프로그램**<br><br>콘텐츠와 번역 관리, 사전 빌드, 번역 등을 수행합니다. <br><br> - [에디터 확장 프로그램](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                  |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/interoperability.svg?raw=true)                          | **높은 상호 운용성**<br><br>react-i18next, next-i18next, next-intl, react-intl과 함께 동작합니다. <br><br> - [react-intl 연동](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/intlayer_with_react-intl.md) <br> - [next-intl 연동](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/intlayer_with_next-intl.md) <br> - [next-i18next 연동](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/intlayer_with_next-i18next.md) <br> - [Intlayer 호환 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md) |
| 번역 누락 테스트(CLI/CI)                                                                                                        | ✅ CLI: npx intlayer content test (CI 친화적인 자동 진단)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

## Intlayer와 다른 솔루션 비교

| 기능                                     | `intlayer`                                                                                      | `react-i18next`                                                                                         | `react-intl` (FormatJS)                                                                           | `lingui`                                                  | `next-intl`                                                       | `next-i18next`                                                                                          | `vue-i18n`                                                         |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| **컴포넌트 인근 번역 관리**              | ✅ 예, 컴포넌트와 동일한 위치에 콘텐츠 저장                                                     | ❌ 아니오                                                                                               | ❌ 아니오                                                                                         | ❌ 아니오                                                 | ❌ 아니오                                                         | ❌ 아니오                                                                                               | ✅ 예 - `Single File Components` (SFCs) 적용 시                    |
| **TypeScript 밀착 연동**                 | ✅ 고도의 타입 안전, 엄격한 사전 타입 자동 빌드                                                 | ⚠️ 기본 지원; 엄격한 검사를 위해 수동 설정 필수                                                         | ✅ 양호하나 비교적 유연한 편                                                                      | ⚠️ 기본 타입 지원, 별도 구성 필요                         | ✅ 양호                                                           | ⚠️ 기본 지원                                                                                            | ✅ 양호 (타입 사용 가능; 키의 철저한 안전 검사에는 추가 설정 요함) |
| **번역 누락 검출**                       | ✅ TypeScript 코드 경고 및 컴파일/빌드 시점에 에러/경고 표시                                    | ⚠️ 대부분 런타임에 대체(Fallback) 텍스트로 대체 처리                                                    | ⚠️ 런타임 대체 텍스트 처리                                                                        | ⚠️ 별도의 복잡한 도구 설정 요구                           | ⚠️ 런타임 대체 텍스트                                             | ⚠️ 런타임 대체 텍스트                                                                                   | ⚠️ 런타임 대체 텍스트 및 경고 (구성 가능)                          |
| **리ッチ 콘텐츠(JSX/Markdown/컴포넌트)** | ✅ 즉시 직접 결합 지원                                                                          | ⚠️ 제한적 / 변수 보간 기능 중심                                                                         | ⚠️ ICU 마크업 구문 활용, 실제 React JSX 아님                                                      | ⚠️ 제한적                                                 | ❌ 리치 컴포넌트 임베딩을 고려해 설계되지 않음                    | ⚠️ 제한적                                                                                               | ⚠️ 제한적 (컴포넌트는 `<i18n-t>`, 마크다운은 플러그인 이용)        |
| **AI 연동 번역**                         | ✅ 예, 다양한 상용 AI API 탑재 가능. 개발자 키 사용. 앱의 문맥 구조와 컴포넌트 관계를 통합 판단 | ❌ 아니오                                                                                               | ❌ 아니오                                                                                         | ❌ 아니오                                                 | ❌ 아니오                                                         | ❌ 아니오                                                                                               | ❌ 아니오                                                          |
| **비주얼 편집 도구**                     | ✅ 예, 로컬 비주얼 에디터 + 원격 헤드리스 CMS 무료 지원; 사전 딕셔너리 이식 가능                | ❌ 지원 불가 / 유료 외부 번역 대행 플랫폼으로 별도 유도                                                 | ❌ 지원 불가 / 유료 외부 번역 대행 플랫폼으로 별도 유도                                           | ❌ 지원 불가 / 유료 외부 번역 대행 플랫폼으로 별도 유도   | ❌ 지원 불가 / 유료 외부 번역 대행 플랫폼으로 별도 유도           | ❌ 지원 불가 / 유료 외부 번역 대행 플랫폼으로 별도 유도                                                 | ❌ 지원 불가 / 유료 외부 번역 대행 플랫폼으로 별도 유도            |
| **로컬라이즈 라우팅**                    | ✅ 예, 정교한 다국어 주소 라우팅 기본 결합 (Next.js & Vite와 매끄럽게 호환)                     | ⚠️ 기본 내장 없음, 복잡한 플러그인(예: `next-i18next`)이나 별도 커스텀 구현 필수                        | ❌ 지원 안 함, 메시지 포맷만 지원하며 주소 라우팅은 수동 설계 필요                                | ⚠️ 기본 내장 없음, 플러그인 연동 및 복잡한 수동 구성 필요 | ✅ 내장 지원, Next App Router의 `[locale]` 세그먼트 완벽 호환     | ✅ 내장 지원                                                                                            | ❌ 제공되지 않음 (Nuxt i18n 환경은 제공)                           |
| **동적 다국어 경로 생성**                | ✅ 예                                                                                           | ⚠️ 플러그인 생태계 혹은 수동 구현 필수                                                                  | ❌ 제공되지 않음                                                                                  | ⚠️ 플러그인 연동/수동 구현                                | ✅ 예                                                             | ✅ 예                                                                                                   | ❌ 제공되지 않음 (Nuxt i18n 환경은 제공)                           |
| **복수형 처리(Pluralization)**           | ✅ `plural()` (CLDR), `enu()`                                                                   | ✅ 플러그인 결합(i18next-icu 등) 시 가능                                                                | ✅ (ICU 구문 지원)                                                                                | ✅ (ICU/messageformat 규격)                               | ✅ 안정적인 복수형 제어                                           | ✅ 안정적인 복수형 제어                                                                                 | ✅ 기본 제공 복수형 처리 구문                                      |
| **기본 포맷팅 (날짜, 수치, 통화 등)**    | ✅ 네이티브 Intl 기반 최적화 포맷터                                                             | ⚠️ 플러그인 연동 또는 수동으로 Intl 연계 구현                                                           | ✅ ICU 규격 포맷터 제공                                                                           | ✅ ICU 규격 / CLI 제공                                    | ✅ 안정적 지원 (Intl 연계)                                        | ✅ 안정적 지원 (Intl 연계)                                                                              | ✅ 날짜/숫자 포맷터 내장 (Intl)                                    |
| **콘텐츠 포맷 규격**                     | ✅ .tsx, .ts, .js, .json, .md, .txt, .yaml                                                      | ⚠️ .json                                                                                                | ✅ .json, .js                                                                                     | ⚠️ .po, .json                                             | ✅ .json, .js, .ts                                                | ⚠️ .json                                                                                                | ✅ .json, .js                                                      |
| **ICU 문법 지원**                        | ✅ `format: "icu"`, `"next-intl"`, `"react-intl"`                                               | ⚠️ 플러그인 연동 (i18next-icu)                                                                          | ✅ 예                                                                                             | ✅ 예                                                     | ✅ 예                                                             | ⚠️ 플러그인 연동 (`i18next-icu`)                                                                        | ⚠️ 커스텀 포맷터나 번역용 빌더 구성 필요                           |
| **SEO 최적화 도구 (hreflang, sitemap)**  | ✅ 다국어 사이트맵, robots.txt, 메타데이터 연동 헬퍼 기본 탑재                                  | ⚠️ 커뮤니티 플러그인 탐색 및 수동 설계                                                                  | ❌ 코어 미지원                                                                                    | ❌ 코어 미지원                                            | ✅ 양호                                                           | ✅ 양호                                                                                                 | ❌ 코어 미지원 (Nuxt i18n 라이브러리는 헬퍼 제공)                  |
| **커뮤니티 및 개발 생태계**              | ⚠️ 작지만 빠른 릴리즈 및 개발사의 고도로 민첩한 응대                                            | ✅ 극히 거대하고 오랜 기간 성숙됨                                                                       | ✅ 거대함                                                                                         | ⚠️ 소규모                                                 | ✅ 중간 규모, Next.js 프레임워크 타겟 편중                        | ✅ 중간 규모, Next.js 프레임워크 타겟 편중                                                              | ✅ Vue 개발 에코시스템 내 지배적인 점유율                          |
| **SSR 및 React 서버 컴포넌트**           | ✅ 예, SSR 및 RSC 서버/클라이언트 동일 훅으로 매끄럽게 작동 설계                                | ⚠️ 페이지 단위는 지원되나, 하위 서버 컴포넌트 딕셔너리 공유를 위해 t 함수를 수동으로 계속 흘려주어야 함 | ⚠️ 복잡한 구성 수반, 하위 서버 컴포넌트 딕셔너리 공유를 위해 t 함수를 수동으로 계속 흘려주어야 함 | ✅ 지원, 별도 아키텍처 설정 필요                          | ✅ `useTranslations` / `getTranslations` (Server Components)      | ⚠️ 페이지 단위는 지원되나, 하위 서버 컴포넌트 딕셔너리 공유를 위해 t 함수를 수동으로 계속 흘려주어야 함 | ✅ Nuxt/Vue SSR 기반의 SSR 지원 (RSC 미지원)                       |
| **트리 셰이킹 (용량 효율화)**            | ✅ 예, 빌드 시점에 Babel/SWC 컴파일러 플러그인을 통한 컴포넌트별 용량 정밀 제어                 | ⚠️ 대개 전체 언어 사전 로드 (네임스페이스 분할로 일부 대응 가능하나 번거로움)                           | ⚠️ 대개 모든 다국어 정의가 통째로 브라우저에 배포                                                 | ❌ 기본 활성 미지원                                       | ⚠️ 일부 로케일 분리 대응 가능                                     | ⚠️ 일부 로케일 분리 대응 가능                                                                           | ⚠️ 부분 지원 (코드 스플리팅 적용 시 가능)                          |
| **지연 로딩 (Lazy Loading)**             | ✅ 예, 로케일별 / 사전 파일별 정교한 분리 로딩                                                  | ✅ 예 (외부 사전 로더 등 결합 시)                                                                       | ✅ 예 (언어 파일 사전 빌드 분리)                                                                  | ✅ 예 (사전 카탈로그 비동기 임포트)                       | ✅ 예 (경로 단위 분할 가능), 네임스페이스 수동 분할 작업이 복잡함 | ✅ 예 (경로 단위 분할 가능), 네임스페이스 수동 분할 작업이 복잡함                                       | ✅ 예 (로케일 메시지 비동기 임포트)                                |
| **미사용 언어 사전 정리 (Purge)**        | ✅ 예, 빌드 시 컴파일러가 미사용 사전을 전수 파악해 번들 대상서 축출                            | ❌ 지원 불가, 수작업 네임스페이스 격리 필수                                                             | ❌ 지원 불가, 모든 다국어 선언이 빌드 번들에 편입                                                 | ✅ 예, 빌드 시 코드 내 미사용 키를 검사하여 파일서 소거   | ❌ 지원 불가, 네임스페이스 수작업 격리 및 번거로운 구성 수반      | ❌ 지원 불가, 네임스페이스 수작업 격리 및 번거로운 구성 수반                                            | ❌ 지원 불가, 레이지 로딩 직접 구성 외에는 수동 통제 불가          |
| **대규모 프로젝트 확장 제어**            | ✅ 개별 컴포넌트와 사전이 귀속되어 마이크로 아키텍처 및 디자인 시스템 최적화                    | ⚠️ 높은 파일 디렉토리 보존 훈련 요구                                                                    | ⚠️ 중앙화된 대용량 사전 파일이 극단적으로 팽창 가능                                               | ⚠️ 점진적으로 의존성 관리가 꼬이기 쉬움                   | ✅ 폴더 구조 구성 시 일부 대응 가능                               | ✅ 폴더 구조 구성 시 일부 대응 가능                                                                     | ✅ Vue Router 및 Nuxt i18n 모듈과의 아키텍처 연계 필요             |

## GitHub Star 연혁

GitHub 스타는 인기, 커뮤니티 신뢰, 장기적 가치를 보여주는 지표입니다. 기술 품질을 측정하지는 않지만, 얼마나 많은 개발자가 프로젝트를 유용하게 여기고 지켜보며 도입할 수 있는지 보여줘 관심도와 생태계 성장을 비교하는 데 도움이 됩니다.

<GithubStars repositories="aymericzip/intlayer,formatjs/formatjs,i18next/react-i18next,i18next/i18next,i18next/next-i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

## 커밋 활동

스타는 인기를, 커밋은 프로젝트에 투입된 작업량을 보여줍니다. 작성 시점 기준으로 Intlayer의 커밋 수는 약 7,500개로, 여기서 비교한 대부분의 라이브러리보다 많고 `next-intl`이나 `next-i18next`의 약 5배입니다.

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

> Intlayer는 모노레포이므로 이 수치에는 모든 프레임워크 패키지, CLI, 문서가 포함됩니다. 커밋 수는 품질이 아닌 활동의 지표로 읽어 주세요.

## npm 다운로드

<NpmDownloads packages="intlayer,i18next,react-intl,@lingui/core,next-intl,vue-i18n,typesafe-i18n,@inlang/paraglide-js" period="last-6-months" />

다운로드 수는 가장 오래된 솔루션에 유리합니다. 몇 년 전에 나온 라이브러리는 당시 선택한 모든 프로젝트, 모든 CI 실행, 의존하는 모든 package가 여전히 설치합니다. 이 수치는 새로운 선택보다 관성을 측정합니다.

AI 어시스턴트는 이를 증폭합니다. `next-intl`, `i18next`, `vue-i18n`은 학습 코드에 흔해 대안을 비교하지 않고 기본으로 추천하며, 추천이 다음 추천을 낳습니다. 다운로드 수가 아니라 벤치마크로 비교하세요.

## 상호 운용성

`intlayer`는 `react-intl`, `react-i18next`, `next-intl`, `next-i18next`, `vue-i18n` 네임스페이스도 관리할 수 있습니다. 사용 중인 라이브러리 형식으로 콘텐츠를 선언하면 Intlayer가 원하는 위치에 네임스페이스를 생성합니다(예: `/messages/{{locale}}/{{namespace}}.json`).

현재 라이브러리의 API를 유지하려면 **호환 어댑터(compat adapters)**를 사용하세요. `react-i18next`, `next-intl`, `react-intl`, `vue-i18n` 등과 API가 같고 Intlayer 사전으로 동작하는 패키지입니다. 코드를 다시 작성하지 않고 점진적으로 이전합니다. [호환 어댑터 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)를 참고하세요.

- [호환 어댑터 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)

## 자주 묻는 질문

<FAQ>

<Question title="JavaScript 앱을 국제화하는 데 사용할 수 있는 다양한 솔루션은 무엇인가요?">

이 분야는 크게 세 세대로 공존하고 있습니다:

- **런타임 카탈로그 라이브러리**: `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate`, `svelte-i18n`. 메시지가 런타임에 로드되는 JSON 네임스페이스에 존재합니다. 성숙하고 프레임워크에 구애받지 않지만 타입이 없고 번들 전체가 페이지에 전달됩니다.
- **컴파일 타임 메시지 라이브러리**: `Lingui`, `Paraglide`, 그리고 추출 단계를 거치는 `react-intl`, `next-intl`. 더 나은 번들 동작과 일부 타입 검사를 제공하지만 여전히 중앙 집중식 카탈로그에 의존합니다.
- **콘텐츠 레이어 라이브러리**: `Intlayer`. 컴포넌트별로 콘텐츠를 선언하고 컴파일하므로 타입 안전성, 트리 쉐이킹(tree-shaking), 편집 도구 및 AI 번역이 모두 동일한 선언에서 제공됩니다.

</Question>
<Question title="i18n이 번들 크기에 얼마나 영향을 미치나요?">

네임스페이스 방식보다 훨씬 작습니다. 페이지는 렌더링하지 않는 카탈로그를 절대 내려받지 않습니다. 서버에서 렌더링된 마크업은 서버에서 콘텐츠를 해석하고, 컴파일러는 빌드 시 `useIntlayer` 호출을 컴포넌트가 실제로 쓰는 사전 항목으로 바꿔 쓰지 않는 키와 언어를 제거합니다. 나머지는 [동적 사전](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/index.md)이 로케일별로 분할합니다. 일반적인 대안과 비교해 번들과 페이지 크기가 최대 50% 줄어듭니다. [번들 최적화](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/bundle_optimization.md)와 [벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/index.md)를 참고하세요.

- [동적 사전](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/index.md)
- [번들 최적화](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/bundle_optimization.md)
- [벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/index.md)

</Question>
<Question title="컴포넌트를 다시 작성하지 않고 i18next, next-intl 또는 react-i18next에서 마이그레이션할 수 있나요?">

네, 두 가지 방법이 있습니다. [i18next 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_i18next_to_intlayer.md)나 [next-intl 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_next-intl_to_intlayer.md)로 콘텐츠를 점진적으로 이전하거나, 현재 API를 유지하세요. [호환 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)는 `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n`, `Lingui`와 API가 같고 Intlayer 사전으로 동작합니다. import만 바뀌고 컴포넌트 코드는 그대로입니다.

- [i18next 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_i18next_to_intlayer.md)
- [next-intl 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_next-intl_to_intlayer.md)
- [호환 어댑터(compat adapters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)

</Question>
<Question title="기존 JSON 번역 파일을 유지할 수 있나요?">

네. [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)으로 지정하세요. 예: `content: { format: "i18next", content: "/messages/{{locale}}/{{key}}.json" }`. 파일은 계속 단일 진실 공급원이며 번역이 그 파일에 다시 기록됩니다. gettext `.po` 카탈로그도 같은 방식으로 동작하고, [로케일별 파일](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/per_locale_file.md)을 쓰면 모든 로케일을 한 파일에 묶지 않고 언어별로 나눌 수 있습니다. [sync JSON 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-json.md)과 [sync PO 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-po.md)은 v10에서도 동작하지만 지원 중단 예정이며 향후 버전에서 제거됩니다.

- [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)
- [sync JSON 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-json.md)
- [sync PO 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-po.md)
- [로케일별 파일](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/per_locale_file.md)

</Question>
<Question title="콘텐츠를 키 단위로 하나씩 옮겨야 하나요?">

아니요. `npx intlayer extract`가 소스 파일의 사용자 표시 문자열을 각 파일 옆의 `.content` 파일로 추출하므로, 문자열을 직접 복사하지 않고 diff만 검토하면 됩니다. [extract 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md)을 참고하세요.

- [extract 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md)

완전히 자동화하려면 [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)가 JSX, TSX, Vue, Svelte에 대해 빌드 시 같은 작업을 수행하며, 변경할 때마다 사전을 다시 생성해 관리할 키가 없습니다. 정적 분석에 기반하므로 런타임에만 존재하는 문자열은 다룰 수 없고, 사용자 텍스트와 애플리케이션 로직을 구분하는 몇 가지 주석이 필요합니다.

- [Intlayer 컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)

</Question>
<Question title="사용 가능한 에디터 및 AI 에이전트 도구는 무엇이 있나요?">

5가지 도구가 모두 선택 사항으로 제공됩니다:

- **[VS Code 확장 프로그램](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)**: `useIntlayer` 키에서 이를 선언한 콘텐츠 파일로 바로 이동하고, 컴포넌트에서 콘텐츠를 추출하며, 명령 팔레트나 전용 Intlayer 탭에서 build, fill, test, push, pull을 실행할 수 있습니다.
- **[LSP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)**: LSP를 지원하는 모든 에디터에서 정의로 이동, 모든 참조 찾기, 번역 값 마우스 오버 미리보기, 키 및 필드 자동 완성, 선언되지 않은 키에 대한 경고 등 동일한 기능을 제공합니다. 또한 `i18next`, `react-i18next`, `next-intl`, `use-intl` 호출도 해석하므로 마이그레이션 시 유용합니다.
- **[MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)**: Cursor, VS Code, Claude Desktop, Claude Code, ChatGPT에 Intlayer 문서와 CLI를 노출하여 AI 어시스턴트가 최신 문서를 기반으로 정확히 답변하고 `intlayer fill` 등의 명령을 직접 실행할 수 있게 합니다.
- **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)**: `intlayer-config`, `intlayer-cli`, `intlayer-content` 및 각 프레임워크 전용 스킬을 통해 AI 에이전트에게 라우팅 설정과 콘텐츠 노드 타입을 학습시킵니다.
- **[ESLint 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/eslint.md)**: `no-raw-text` 규칙으로 하드코딩된 문자열을 표시하고, 정적 사전 키 및 사용되지 않는 콘텐츠에 대한 추가 규칙을 제공합니다.

</Question>
<Question title="Intlayer는 next-intl과 어떻게 다른가요?">

`next-intl`은 Next.js용 메시지 계층입니다. 로케일별 JSON 파일을 `useTranslations`로 읽습니다. Intlayer는 콘텐츠 계층입니다. 선언이 컴포넌트 옆에 있고, 선언 자체에서 타입이 만들어지며, 컴포넌트별로 컴파일되어 페이지는 렌더링하는 것만 전송합니다. `next-intl`이 직접 해결하도록 남겨 둔 AI 번역, 비주얼 에디터, Intlayer Studio, CI의 번역 누락 검사도 제공합니다. `next-intl` API를 유지하려면 [호환 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)를 사용하세요.

- [호환 어댑터(compat adapter)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)

</Question>
<Question title="Intlayer는 i18next 및 react-i18next와 어떻게 다른가요?">

`i18next`는 런타임에 네임스페이스에서 문자열 키를 해석합니다. 이름을 바꿨거나 잘못 쓴 키는 조용히 실패하고, 페이지가 사용하는 네임스페이스는 통째로 내려받습니다. Intlayer는 빌드 시 생성된 타입으로 콘텐츠를 해석하므로 잘못된 키는 컴파일 오류가 되고 렌더링되는 항목만 번들에 포함됩니다. `i18next`는 플러그인 생태계가 더 크고 역사가 길며, Intlayer는 타입, 번들 크기, 편집 및 자동화 도구를 갖췄습니다. [i18next 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_i18next_to_intlayer.md)나 [호환 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)를 참고하세요.

- [i18next 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_i18next_to_intlayer.md)
- [호환 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)

</Question>
<Question title="Intlayer는 다른 대안들보다 더 빠르고 가볍나요?">

번들과 페이지 크기에서는 그렇습니다. 네임스페이스 방식보다 최대 50% 작습니다. [벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/index.md)는 [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/nextjs.md), [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/vue.md), [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/svelte.md) 등 프레임워크별 방법과 수치를 공개하므로 직접 재현할 수 있습니다.

- [벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/index.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/nextjs.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/vue.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/svelte.md)

</Question>
<Question title="기존 앱을 마이그레이션할 가치가 있나요?">

지금 무엇이 문제인지에 달려 있습니다. 번들 크기, 조용히 누락되는 번역, 개발자 없이는 작업할 수 없는 번역가가 문제라면 마이그레이션할 가치가 있습니다. 카탈로그가 작고 안정적이면 이점은 작습니다. 다시 작성할 필요는 없습니다. [호환 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)가 API를 유지하고, [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)이 두 계층이 공존하는 동안 JSON 파일을 단일 진실 공급원으로 유지합니다([sync JSON 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-json.md)은 v10에서 지원 중단 예정).

- [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)
- [호환 어댑터(compat adapters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)
- [sync JSON 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-json.md)

</Question>
<Question title="다른 i18n 라이브러리에는 없는 Intlayer만의 특별한 기능은 무엇인가요?">

[Markdown 콘텐츠](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/markdown.md), [외부 소스에서 가져온 콘텐츠](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md), 파일 콘텐츠 로딩, [실시간 콘텐츠 업데이트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/live.md), [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md), [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md), 기존 컴포넌트에서 콘텐츠를 추출하는 [컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md), A/B 테스트를 위한 [콘텐츠 변형(content variants)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/variants.md), 콘텐츠 노출 [애널리틱스](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/analytics.md), [MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md) 및 [에이전트 스킬](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)을 제공합니다.

- [Markdown 콘텐츠](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/markdown.md)
- [외부 소스에서 가져온 콘텐츠](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md)
- [실시간 콘텐츠 업데이트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/live.md)
- [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)
- [컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)
- [콘텐츠 변형(content variants)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/variants.md)
- [애널리틱스](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/analytics.md)
- [MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)
- [에이전트 스킬](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)

</Question>
<Question title="현재 사용 중인 라이브러리를 유지하면서 Intlayer를 번역 관리 도구로만 사용할 수 있나요?">

네. Intlayer는 현재 라이브러리가 요구하는 형식과 위치(예: `/messages/{locale}/{namespace}.json`)로 네임스페이스를 생성할 수 있으므로, 애플리케이션 코드는 기존 i18n 라이브러리를 그대로 사용하면서 AI 번역, 비주얼 에디터 및 CI 검사 기능의 혜택을 누릴 수 있습니다.

</Question>
<Question title="Intlayer는 무료이며 오픈 소스인가요?">

네, 상업적 사용을 포함하여 Apache 2.0 라이선스에 따라 제공됩니다. 호스팅형 Studio는 선택적 유료 서비스이며 [자체 호스팅](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)도 가능합니다.

- [자체 호스팅](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)

</Question>

</FAQ>
