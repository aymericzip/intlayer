---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "next-i18next에서 Intlayer로 마이그레이션"
description: "Next.js 앱을 next-i18next에서 Intlayer로 단계별로 마이그레이션합니다. 먼저 @intlayer/next-i18next 어댑터로 아무것도 깨뜨리지 않고 시작하세요."
keywords:
  - next-i18next
  - react-i18next
  - i18next
  - intlayer
  - 마이그레이션
  - 국제화
  - i18n
  - Next.js
  - React
  - JavaScript
slugs:
  - doc
  - migration
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`syncJSON` / `syncPO` 플러그인 대신 콘텐츠 규칙으로 메시지 파일 읽기"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# next-i18next에서 Intlayer로 마이그레이션하기

## 왜 next-i18next에서 Intlayer로 마이그레이션해야 하나요?

<AccordionGroup>
<Accordion header="번들 크기">

JSON 파일 전체가 아니라 각 페이지에 필요한 콘텐츠만 로드합니다. 정적 Next.js 빌드에서 `next-intlayer` 라이브러리는 gzip 기준 **5.2 KiB**이고 `next-i18next`은 21.3 KiB입니다([벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/nextjs.md)).

![정적 Next.js 빌드의 gzip 라이브러리 크기: next-intlayer 5.2 KiB, lingui 12.2, next-intl 13.2, next-i18next 21.3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="유지보수성">

콘텐츠를 스코프로 나누면 대규모 앱의 **유지 관리가 쉬워집니다**. 전체 콘텐츠 codebase를 검토하지 않고 기능 폴더를 복제하거나 삭제할 수 있습니다. 또한 Intlayer는 **완전한 타입**을 지원해 콘텐츠의 정확성을 유지합니다.

Intlayer는 i18n 생태계에서 **가장 활발하게 개발**되고 있습니다. 빠른 수정, 정기적으로 추가되는 프레임워크 어댑터, 프로덕션 피드백으로 다듬는 core API를 제공합니다.

</Accordion>
<Accordion header="AI 에이전트">

콘텐츠를 가까이 두면 LLM에 필요한 **컨텍스트가 줄어듭니다**. 누락된 번역을 검사하는 **CLI**, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)**, **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)**도 AI 에이전트를 사용하는 개발 경험을 개선합니다.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)

</Accordion>
<Accordion header="자동화">

AI 제공 업체의 비용만으로 원하는 LLM을 사용하여 CI/CD 파이프라인에서 번역을 자동화하세요. Intlayer는 콘텐츠 추출을 자동화하기 위한 **컴파일러**와 **백그라운드 번역**을 지원하는 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)도 제공합니다.

- [웹 플랫폼](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

</Accordion>
<Accordion header="성능">

거대한 JSON 파일을 컴포넌트에 연결하면 성능 및 반응성 문제가 발생할 수 있습니다. Intlayer는 빌드 시간에 콘텐츠를 불러오도록 최적화합니다.

</Accordion>
<Accordion header="비개발자와의 스케일업">

**셀프 호스팅 [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)**와 **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)**로 번역가, 카피라이터, 팀원이 다국어 콘텐츠를 **실시간**으로 관리할 수 있습니다. 콘텐츠는 로컬, 원격 또는 둘 다에 저장할 수 있습니다.

- [시각적 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> 이러한 라이브러리가 어디에서 왔는지 이해하려면 JavaScript i18n의 역사를 읽어보세요.

- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)

## 마이그레이션 전략

`next-i18next`는 내부적으로 `react-i18next`와 `i18next`를 포장(wrapping)하므로, Intlayer로 마이그레이션하기 위한 두 가지 보완적 전략이 있습니다:

1. **호환성 어댑터 (기존 앱에 권장)**: `@intlayer/next-i18next`, `@intlayer/react-i18next`, `@intlayer/i18next`를 설치하세요. 이러한 패키지들은 기존과 **정확히 동일한 API**를 제공하면서 모든 번역 작업을 Intlayer에 위임합니다. `useTranslation`, `appWithTranslation`, `serverSideTranslations` 및 Next.js 페이지 라우팅에 대한 기존 호출은 그대로 유지됩니다. 변경 사항은 초기화 설정뿐입니다.

2. **전체 마이그레이션**: `next-i18next` API를 점진적으로 기본 Intlayer 훅(`useIntlayer`)으로 교체하고 컴포넌트와 함께 `.content.ts` 파일 내에 콘텐츠를 배치합니다.

이 가이드에서는 먼저 **전략 1** (쉽게 도입할 수 있는 호환성 어댑터)에 대해 설명하고, 선택 사항인 전체 마이그레이션에 대해 알아봅니다.

## 목차

<TOC/>

## 빠른 마이그레이션

다음 단계는 페이지와 컴포넌트 코드를 변경하지 않고 기존 Next.js Pages Router 앱을 Intlayer에서 실행하기 위해 필요한 최소한의 작업입니다.

<Steps>
<Step number={1} title="`intlayer init`으로 빠르게 설정하기">

프로젝트 루트에서 `init` 명령을 실행합니다:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

`next-i18next`를 감지하고, 컴포넌트를 변경하지 않은 채 그 뒤에 Intlayer를 연결합니다:

- Intlayer와 `@intlayer/next-i18next`, `@intlayer/react-i18next`, `@intlayer/i18next` 어댑터를 설치합니다
- 번들에서 어댑터가 그 자리를 대신하므로 `next-i18next`를 `devDependencies`로 옮깁니다
- 기존 메시지 파일을 가리키는 [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)으로 `intlayer.config.ts`를 생성합니다
- `next.config.ts`를 어댑터 플러그인으로 감쌉니다
- 라우트, provider, 레이아웃은 그대로 둡니다

`--interactive`를 사용하면 선택 도구도 추가할 수 있습니다: AI 번역, GitHub Actions 워크플로, 에이전트 skills, MCP 서버, VS Code 확장 프로그램, Studio.

> AI 에이전트와 CI 작업은 프롬프트에 응답할 수 없습니다. `--interactive` 없이 `npx intlayer init`을 실행하세요.

이미 설정된 항목은 건너뛰므로 다시 실행해도 안전합니다. 모든 옵션과 하위 명령은 [`init` 명령 레퍼런스](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/init.md)를 참고하세요.

- [`init` 명령 레퍼런스](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/init.md)

`init`을 실행했다면 2~4단계는 이미 완료되었습니다. 생성된 파일을 검토하면 빠른 마이그레이션이 끝납니다.

</Step>
<Step number={2} title="Intlayer 패키지 설치">

Intlayer 핵심 패키지와 호환성 어댑터를 설치합니다:

```bash packageManager="npm"
npm install intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

> `next-i18next`, `react-i18next`, `i18next`는 설치된 상태로 두세요. 어댑터가 이를 peer dependency로 선언하고 타입을 사용합니다(`devDependencies`면 충분합니다).

</Step>
<Step number={3} title="Intlayer 설정">

`intlayer init` 명령은 초기 `intlayer.config.ts`를 만듭니다. 기존 로케일에 맞게 수정하고, 콘텐츠 규칙이 `next-i18next` 메시지 파일(보통 `public/locales` 안)을 가리키게 하세요:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // 기존에 사용하던 모든 로케일을 여기에 추가하세요
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // i18next 플레이스홀더 구문인 {{name}}과 일치시킵니다.
      format: "i18next",
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> **`content`**는 프로젝트 루트 기준으로 로케일과 namespace(`key`)를 해당 JSON 파일 경로에 연결합니다. Intlayer는 개발 중 이 파일들을 감시합니다. `format: 'i18next'` 옵션은 `next-i18next`의 플레이스홀더가 올바르게 파싱되도록 합니다.

</Step>
<Step number={4} title="Next.js 설정 업데이트">

기존 `next.config.ts` (또는 `.js`) 파일을 `@intlayer/next-i18next/plugin`의 `createNextI18nPlugin`으로 래핑하세요. 이 래퍼는 `withIntlayer`를 결합**하면서** 동시에 `next-i18next` / `react-i18next` / `i18next` → `@intlayer/*` 별칭을 주입합니다. 이를 통해 기존의 `import { useTranslation } from 'next-i18next'`와 같은 호출이 빌드 시 자동으로 리디렉션됩니다. 소스 코드를 변경할 필요가 없습니다.

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";
// Pages Router: 로케일 라우팅을 담당하는 내장 i18n 블록은 유지하세요
import { i18n } from "./next-i18next.config";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = { i18n };

export default withIntlayer(nextConfig);
```

> **`next.config.ts`가 `i18n` 블록을 가져오는 동안에는 `next-i18next.config.js`를 유지하세요.** Pages Router는 이 블록으로 로케일을 라우팅하고, 플러그인은 이 파일에서 `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator`, `interpolation.escapeValue`를 읽습니다. 사전 불러오기에는 설정이 필요 없습니다. Intlayer는 모든 사전을 **빌드 시간**에 컴파일합니다.
>
> `next-intlayer/server`의 순수한 `withIntlayer`를 사용하고 싶나요? 이 경우 사전은 컴파일되지만 `next-i18next` / `react-i18next` / `i18next`에 대한 별칭은 추가**되지 않습니다**, 따라서 수동으로 `@intlayer/*`를 참조하도록 가져오기 경로를 이름을 변경해야 합니다(단계 5 참고).

</Step>

</Steps>

이것으로 빠른 마이그레이션이 완료되었습니다. 이제 Next.js 앱은 `useTranslation`, `serverSideTranslations`, `appWithTranslation`에 대한 모든 호출을 그대로 유지한 채 Intlayer에서 작동합니다.

> **번역 키 타입 지정.** 딕셔너리가 컴파일되면 `@intlayer/next-i18next`에서 `useTranslation`, `@intlayer/i18next`에서 i18next 인스턴스(`getFixedT`용)를 가져오세요(5단계 참조). 콘텐츠를 기준으로 타입이 지정되어 IDE가 키를 자동 완성하고, 잘못된 경로는 빌드 시 TypeScript 오류가 됩니다. 변경하지 않은 `next-i18next` / `react-i18next` / `i18next` import는 원래 라이브러리의 타입을 그대로 유지합니다. 그 밖의 설정은 필요 없습니다.
>
> ```tsx
> // Pages Router, 'about'은 등록된 사전 네임스페이스입니다.
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ 자동 완성
> t("does.not.exist"); // ✗ TypeScript 오류
>
> // getStaticProps / getServerSideProps (i18next 인스턴스)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ 타입 적용됨
> ```

## 전체 마이그레이션

아래 단계는 선택 사항이며 점진적으로 수행할 수 있습니다. 이는 시각적 에디터, Intlayer Studio, 타입이 있는 콘텐츠 파일, AI 지원 번역 자동화 등 Intlayer의 전체 기능을 열어줍니다.

<Steps>
<Step number={5} title="명시적으로 가져오기 이름 변경 (선택 사항)" isOptional={true}>

Intlayer 플러그인은 이미 번들러 수준에서 별칭 지정을 처리합니다. 소스 파일에서 명시적으로 의존성을 나타내고 싶다면 수동으로 가져오기 경로를 변경할 수 있습니다:

| 변경 전                                                                        | 변경 후                                                           |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |
| `import { useTranslation } from 'react-i18next'`                               | `import { useTranslation } from '@intlayer/react-i18next'`        |

이는 **드롭인 교체(Drop-in replacements)**이므로 함수 호출 시그니처, 매개변수, 반환 타입을 변경할 필요가 없습니다.

</Step>
<Step number={6} title="AI 기반 번역 자동화 활성화" isOptional={true}>

Intlayer 설정이 완료되면, CLI를 사용하여 누락된 번역을 자동으로 채울 수 있습니다:

```bash packageManager="npm"
# 누락된 번역 테스트 (CI에 추가)
npx intlayer test

# AI를 사용하여 누락된 번역 채우기
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

AI 구성을 `intlayer.config.ts`에 추가하세요:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    apiKey: process.env.OPENAI_API_KEY,
    provider: "openai",
    model: "gpt-5.6-terra",
  },
  content: [
    {
      format: "i18next",
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> 사용할 수 있는 모든 옵션은 [Intlayer CLI 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)에서 확인하세요.

- [Intlayer CLI 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)

</Step>

</Steps>

## 마이그레이션 후 삭제할 수 있는 항목

호환성 어댑터가 제자리에 배치되면 기존에 사용하던 표준 `next-i18next` 상용구를 삭제할 수 있습니다:

| 파일 / 패턴                              | 더 이상 필요 없는 이유                                                                                                            |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `next-i18next.config.js`                 | 사전 불러오기는 `intlayer.config.ts`로 옮겨집니다. `i18n` 라우팅 블록이나 `fallbackNS` 같은 런타임 옵션을 위해 파일은 유지하세요. |
| `package.json` 안의 `next-i18next`       | `devDependencies`로 옮기세요. 번들에서는 `@intlayer/next-i18next`가 대신하지만, 여전히 peer dependency로 선언합니다.              |
| JSON 언어 번들 (`public/locales/*.json`) | JSON 번들은 콘텐츠 규칙이 읽는 동안에만 필요합니다. `.content.ts` 파일로 마이그레이션한 뒤에는 JSON 폴더를 삭제해도 됩니다.       |

또한 Intlayer는 codebase의 **모든 `.content.ts` 및 `.content.json` 파일을 찾습니다**(`node_modules`와 빌드 출력을 제외한 프로젝트의 어디든). `my-component.content.ts`를 `MyComponent.tsx` 옆에 두면 빌드 시 인식됩니다. 구성, 가져오기, 등록, 중앙 인덱스가 필요 없습니다.

## TypeScript 설정

Intlayer는 번역 키에 대해 전체 TypeScript IntelliSense(자동 완성)를 제공하기 위해 모듈 확장을 사용합니다. `tsconfig.json` 파일에 자동으로 생성된 타입이 포함되어 있는지 확인하세요:

```json5 fileName="tsconfig.json"
{
  // ... 기존 TypeScript 설정
  "include": [
    // ... 기존 TypeScript 설정
    ".intlayer/**/*.ts", // 자동으로 생성된 타입 포함
  ],
}
```

## Git 설정

Intlayer가 생성한 디렉토리를 `.gitignore`에 추가하세요:

```plaintext fileName=".gitignore"
# Intlayer에서 생성된 파일 무시
.intlayer
```

## 자주 묻는 질문

<FAQ>

<Question title="App Router로 옮기지 않고 next-i18next에서 마이그레이션할 수 있나요?">

네. Pages Router, `getStaticProps`, `appWithTranslation`을 그대로 두고 `next.config.ts`를 `createNextI18nPlugin()`으로 감싸세요. Next.js의 내장 `i18n` 블록이 계속 라우팅하므로 locale URL은 동일하게 유지됩니다. App Router 마이그레이션은 나중에 별도 프로젝트로 계획할 수 있습니다.

</Question>

<Question title="next-i18next에서 마이그레이션한 후에도 serverSideTranslations가 필요한가요?">

호출은 그대로 두어도 됩니다. 어댑터 버전은 더 이상 JSON 파일을 로드하지 않습니다. `appWithTranslation`이 기대하는 props 구조를 반환하고, config override를 전달하면 적용합니다. 개발 환경에서는 Intlayer에서 해당 호출이 필요 없다는 로그를 남깁니다. 새 페이지는 dictionary를 얻기 위해 이 호출이 필요하지 않습니다.

</Question>

<Question title="Intlayer로 마이그레이션한 후에도 next-i18next.config.js가 동작하나요?">

일부만 동작합니다. 플러그인이 여기서 `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator`, `interpolation.escapeValue`를 읽고, Pages Router는 계속 `i18n` 블록을 사용합니다. 메시지 로딩은 `intlayer.config.ts`로 옮겨지므로, 같은 locale을 선언하고 content rule이 `public/locales`를 가리키게 하세요.

</Question>

</FAQ>

## 더 알아보기

- [Intlayer 시각적 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)
- [Intlayer VS Code 확장](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)
- [Intlayer와 Next.js (Pages Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_page_router.md)
