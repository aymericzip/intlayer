---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 10
title: "Intlayer 시작하기: 모든 프레임워크를 위한 i18n"
description: "Next.js, React, Vue, Svelte, Angular, Astro 앱이나 Node.js 백엔드를 Intlayer로 번역하세요. 코드가 어떤 모습인지 확인한 다음 사용 중인 프레임워크의 가이드를 여세요."
keywords:
  - 소개
  - 시작하기
  - Intlayer
  - 애플리케이션
  - 패키지
slugs:
  - doc
  - get-started
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Init history"
author: aymericzip
---

# Intlayer 시작하기: 모든 프레임워크를 위한 i18n

Intlayer는 JavaScript 및 TypeScript 앱을 위한 오픈 소스 국제화(i18n) 라이브러리입니다. 컴포넌트의 텍스트를 바로 옆 파일에 모든 언어로 선언하고, 훅 하나로 읽습니다.

## 사용 예시

![컴포넌트 Home.tsx와 콘텐츠 파일 home.content.ts가 들어 있는 Home 폴더](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

컴포넌트의 텍스트를 선언합니다.

```tsx fileName="src/components/Home/home.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
      ko: "안녕 세상",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

```json fileName="src/components/Home/home.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home",
  "content": {
    "title": {
      "$t": {
        "en": "Hello World",
        "fr": "Bonjour le monde",
        "es": "Hola Mundo",
        "ko": "안녕 세상"
      }
    }
  }
}
```

그런 다음 `useIntlayer`로 읽습니다.

```tsx fileName="src/components/Home/Home.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const Home: FC = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

Intlayer는 빌드 시점에 콘텐츠 파일을 타입이 지정된 사전으로 컴파일하므로, 에디터가 각 필드를 자동 완성합니다. 자세한 내용은 [Intlayer 작동 방식](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/how_works_intlayer.md)에 있습니다.

## 프레임워크 선택하기

각 가이드는 설치부터 실제로 동작하는 다국어 앱까지 안내합니다.

### Next.js

- [Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_16.md)
- [Next.js 15](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_15.md)
- [Next.js 14 (App Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_14.md)
- [Next.js Page Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_page_router.md)
- [vinext](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vinext.md)

### React

- [Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_tanstack.md)
- [React Router v7](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_react_router_v7.md)
- [Create React App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_create_react_app.md)
- [React Native + Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_react_native+expo.md)
- [Lynx + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_lynx+react.md)

### Vue, Svelte, Angular, Solid

- [Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nuxt.md)
- [Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+svelte.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_svelte_kit.md)
- [Angular 22](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_angular_21.md)
- [Angular 19](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_angular_19.md)
- [Analog](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_analog.md)
- [Vite + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+solid.md)
- [SolidStart](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_solid_start.md)
- [TanStack Start + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_tanstack+solid.md)

### Astro

- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_astro.md)
- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_astro_svelte.md)
- [Astro + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_astro_solid.md)
- [Astro + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_astro_preact.md)
- [Astro + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_astro_lit.md)

### 기타 프론트엔드 구성

- [Remix 3](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_remix_3.md)
- [Vite + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+preact.md)
- [Vite + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+lit.md)
- [Vite + Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+vanilla.md)
- [Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vanilla.md)
- [htmx](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_htmx.md)
- [Storybook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_storybook.md)

### 백엔드

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_express.md)
- [NestJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nestjs.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_hono.md)
- [AdonisJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_adonisjs.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_elysia.md)

## 왜 다른 대안 대신 Intlayer인가요?

중앙 JSON 카탈로그를 쓰면 페이지가 다른 페이지와 다른 언어의 텍스트까지 다운로드하는 경우가 많습니다. Intlayer는 콘텐츠를 컴포넌트 단위로 컴파일합니다. 페이지는 사용하는 컴포넌트의 텍스트를 받고, [동적 사전](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/index.md)을 쓰면 현재 언어로 한정됩니다. 기능 폴더를 텍스트와 함께 옮기거나 삭제할 수도 있고, AI 에이전트도 둘을 같은 곳에서 찾습니다.

![Next.js에서의 라이브러리 크기(gzip): next-intlayer 5.2 KiB, lingui 12.2, next-intl 13.2, next-i18next 21.3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

다른 프레임워크는 [벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/index.md)에서, 기능별 비교는 [왜 Intlayer인가](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/interest_of_intlayer.md)에서 확인하세요.

## 주요 기능

| 하고 싶은 일                                          | 사용할 도구                                                                                                                                                                                   |
| :---------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 번역가가 앱에서 직접 텍스트를 편집하게 하기           | [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)                                                                                      |
| 새로 배포하지 않고 콘텐츠 변경하기                    | [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)                                                                                           |
| 원하는 LLM으로 누락된 콘텐츠 번역하기                 | [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/fill.md)                                                                                              |
| 로컬이나 CI에서 누락된 번역 찾기                      | [`npx intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/testing.md)                                                                                               |
| 기존 컴포넌트에서 텍스트 추출하기                     | [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md), [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md) |
| `i18next`, `next-intl` 또는 `vue-i18n`의 API 유지하기 | [Compat 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)                                                                                                |
| IDE에서 콘텐츠 파일로 이동하고 번역 미리 보기         | [VS Code 확장 프로그램](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)      |
| AI 에이전트에 문서와 명령어 제공하기                  | [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md), [에이전트 스킬](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)            |
| 하드코딩된 텍스트 찾기                                | [ESLint 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/eslint.md)                                                                                                    |
| 로케일과 라우팅 설정하기, 명령어 찾아보기             | [구성](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md), [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)                     |

| 비주얼 에디터                                                                                                                                                                      | `npx intlayer fill`                                                                                                                                                |
| :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![비주얼 에디터: 앱에서 선택한 텍스트와 사이드 패널에 표시된 영어, 프랑스어, 스페인어 값](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true) | ![npx intlayer fill 명령어가 제목을 영어, 프랑스어, 스페인어로 번역하는 모습](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true) |

## 콘텐츠 유형

[콘텐츠 파일](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md)의 필드에는 번역 외에도 여러 가지를 담을 수 있습니다.

- [시작하기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md)
- [번역(Translation)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/translation.md)
- [복수형(Plural)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/plurial.md)
- [선택(Select)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/select.md)
- [열거(Enumeration)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/enumeration.md)
- [조건(Condition)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/condition.md)
- [성별(Gender)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/gender.md)
- [삽입(Insertion)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/insertion.md)
- [파일 임베딩(File embeddings)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/file.md)
- [중첩(Nesting)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/nesting.md)
- [마크다운(Markdown)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/markdown.md)
- [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/html.md)
- [함수 페칭(Function Fetching)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/function_fetching.md)
- [스키마 검증(Schema)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/schema.md)

## 기여 및 피드백

오류나 빠진 가이드를 발견하셨나요? [GitHub](https://github.com/aymericzip/intlayer)에서 이슈나 풀 리퀘스트를 열어 주세요.

## 자주 묻는 질문

<FAQ>

<Question title="i18n이 번들 크기에 얼마나 영향을 미치나요?">

Next.js에서 라이브러리 크기는 gzip 기준 5.2 KB이며, `next-intl`은 13.2 KB, `next-i18next`는 21.3 KB입니다([Next.js 벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/nextjs.md)). 나머지는 여러분의 텍스트입니다. [동적 사전](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/index.md)으로 한 번에 한 언어만 로드하고, `purge` 옵션으로 사용하지 않는 필드를 제거하세요([번들 최적화](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/bundle_optimization.md)).

</Question>
<Question title="컴포넌트를 다시 작성하지 않고 i18next, next-intl 또는 react-i18next에서 마이그레이션할 수 있나요?">

네. [compat 어댑터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)는 `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n`, `Lingui`와 동일한 API를 제공하면서 Intlayer 사전을 읽습니다. 컴포넌트는 그대로 둡니다. `useIntlayer`로 점진적으로 전환하려면 [마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration.md)를 따르세요.

</Question>
<Question title="기존 JSON 번역 파일을 유지할 수 있나요?">

네. [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)에 JSON이나 gettext PO 파일을 지정하면 Intlayer가 그 자리에서 읽고 씁니다. v9에서는 [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-json.md) 및 [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-po.md) 플러그인을 사용하세요. `.content` 파일도 [언어별로](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/per_locale_file.md) 나눌 수 있습니다.

</Question>
<Question title="콘텐츠를 키 단위로 하나씩 옮겨야 하나요?">

아니요. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md)가 컴포넌트에서 텍스트를 추출해 각 컴포넌트 옆에 `.content` 파일을 작성합니다. [컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)는 빌드할 때마다 같은 작업을 합니다. API 메시지처럼 런타임에만 존재하는 텍스트는 여전히 선언해야 합니다.

</Question>
<Question title="JavaScript 앱을 국제화하는 데 사용할 수 있는 다양한 솔루션은 무엇인가요?">

| 접근 방식         | 라이브러리                                                              | 장단점                                                                                                       |
| :---------------- | :---------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------- |
| 런타임 카탈로그   | `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate` | 성숙했지만 기본적으로 타입이 없고 네임스페이스 전체를 로드함                                                 |
| 컴파일되는 메시지 | `Lingui`, `Paraglide`, `react-intl`, `next-intl`                        | 번들이 더 가볍고 일부 타입을 지원하지만 카탈로그는 여전히 중앙에 모여 있음. `next-intl`은 추출 단계가 필요함 |
| 컴포넌트별 콘텐츠 | `Intlayer`                                                              | 타입, 트리 셰이킹, 편집 도구가 같은 콘텐츠 파일을 사용함                                                     |

자세한 비교는 [왜 Intlayer인가](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/interest_of_intlayer.md)를 참고하세요.

</Question>
<Question title="AI를 사용하여 앱을 자동으로 번역하려면 어떻게 하나요?">

[`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/fill.md)을 실행하세요. 직접 선택한 AI 제공업체와 API 키로 누락된 콘텐츠를 번역합니다. [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/CI_CD.md)에서는 `--git-diff`를 추가해 브랜치에서 변경된 부분만 번역하세요.

</Question>
<Question title="누락된 번역은 어떻게 감지하나요?">

`npx intlayer test`를 실행하세요. 완성되지 않은 언어가 있으면 실패하므로 CI에서 머지를 막을 수 있습니다. [콘텐츠 테스트](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/testing.md)를 참고하세요.

</Question>
<Question title="URL에 로케일을 반드시 포함해야 하나요?">

아니요. `routing.mode`에는 `"prefix-no-default"`(기본값: `/about` 및 `/fr/about`), `"prefix-all"`, `"no-prefix"`, `"search-params"`를 사용할 수 있습니다. 언어마다 [자체 도메인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/custom_domains.md)을 둘 수도 있습니다. 어떤 경우든 `getMultilingualUrls`가 `hreflang` 링크를 만듭니다. [구성](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)을 참고하세요.

</Question>
<Question title="번역가와 콘텐츠 편집자가 코드를 건드리지 않고 작업하려면 어떻게 하나요?">

[비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)에서는 실행 중인 앱의 텍스트를 클릭해 수정하면 변경 사항이 콘텐츠 파일에 기록됩니다. [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)에서는 콘텐츠를 코드 밖에서 관리하고, [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/live-sync.md)가 배포 없이 앱을 업데이트합니다.

</Question>
<Question title="Intlayer는 무료이며 오픈 소스인가요?">

네. Apache 2.0 라이선스이며 상업용 프로젝트에도 사용할 수 있습니다. 라이브러리, CLI, 컴파일러, 비주얼 에디터가 모두 포함됩니다. 호스팅되는 Intlayer Studio는 선택적인 유료 서비스이며, [직접 호스팅](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)할 수도 있습니다.

</Question>

</FAQ>
