---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "react-i18next에서 Intlayer로 마이그레이션"
description: "React 또는 Next.js 앱을 react-i18next에서 Intlayer로 단계별로 마이그레이션합니다. 먼저 호환 어댑터로 아무것도 깨뜨리지 않고 시작하세요."
keywords:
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
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`syncJSON` / `syncPO` 플러그인 대신 콘텐츠 규칙으로 메시지 파일 읽기"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# react-i18next / i18next에서 Intlayer로 마이그레이션하기

## 왜 react-i18next / i18next에서 Intlayer로 마이그레이션해야 하나요?

<AccordionGroup>
<Accordion header="번들 크기">

JSON 파일 전체가 아니라 각 페이지에 필요한 콘텐츠만 로드합니다. 정적 TanStack Start(React) 빌드에서 `react-intlayer` 라이브러리는 gzip 기준 **4.8 KiB**이고 `react-i18next`는 20.0 KiB입니다([벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/tanstack.md)).

![TanStack Start(React)의 라이브러리 크기(gzip): react-intlayer 4.8 KiB, lingui 3.7, use-intl 13.0, react-i18next 20.0](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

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

`react-i18next` / `i18next`에서 Intlayer로 마이그레이션하기 위한 두 가지 보완적 전략이 있습니다:

1. **호환성 어댑터 (기존 앱에 권장)**: `@intlayer/react-i18next` (React 컴포넌트용) 및/또는 `@intlayer/i18next` (핵심 `i18n` 인스턴스용)를 설치하세요. 이러한 패키지들은 `react-i18next` / `i18next`와 **정확히 동일한 API**를 제공하면서 모든 번역 작업을 Intlayer에 위임합니다. `useTranslation`, `Trans`, `withTranslation`, `i18next.t()`에 대한 기존 호출은 그대로 유지됩니다. 변경 사항은 가져오기 경로뿐입니다.

2. **전체 마이그레이션**: `react-i18next` API를 점진적으로 기본 Intlayer 훅(`useIntlayer`, `IntlayerProvider`)으로 교체하고 컴포넌트와 함께 `.content.ts` 파일 내에 콘텐츠를 배치합니다.

이 가이드에서는 먼저 **전략 1** (쉽게 도입할 수 있는 호환성 어댑터)에 대해 설명하고, 선택 사항인 전체 마이그레이션에 대해 알아봅니다.

## 목차

<TOC/>

## 빠른 마이그레이션

다음 단계는 코드를 변경하지 않고 기존 `react-i18next` 앱을 Intlayer에서 실행하기 위해 필요한 최소한의 작업입니다.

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

`react-i18next`를 감지하고, 컴포넌트를 변경하지 않은 채 그 뒤에 Intlayer를 연결합니다:

- Intlayer와 `@intlayer/react-i18next`, `@intlayer/i18next` 어댑터를 설치합니다
- 번들에서 어댑터가 그 자리를 대신하므로 `react-i18next`를 `devDependencies`로 옮깁니다
- 기존 메시지 파일을 가리키는 [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)으로 `intlayer.config.ts`를 생성합니다
- `vite.config.ts` 또는 `next.config.ts`에 어댑터 플러그인을 추가합니다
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
npm install intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

> `react-i18next`와 `i18next`는 설치된 상태로 두세요. 어댑터가 이를 peer dependency로 선언하고 타입을 사용합니다(`devDependencies`면 충분합니다).

</Step>
<Step number={3} title="Intlayer 설정">

`intlayer init` 명령은 초기 `intlayer.config.ts`를 만듭니다. 기존 로케일에 맞게 수정하고, 콘텐츠 규칙이 메시지 파일을 가리키게 하세요:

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
      // react-i18next 플레이스홀더 구문인 {{name}}과 일치시킵니다.
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> **`content`**는 프로젝트 루트 기준으로 로케일을 해당 JSON 파일 경로에 연결합니다. Intlayer는 개발 중 이 파일들을 감시합니다. `format: 'i18next'` 옵션은 `{{name}}` 같은 플레이스홀더가 올바르게 파싱되도록 합니다.

</Step>
<Step number={4} title="번들러에 Intlayer 플러그인 추가하기">

기존 번들러 구성을 호환성 플러그인으로 래핑하세요. 이는 핵심 Intlayer 플러그인을 결합하고 콘텐츠 관찰을 연결하며, 가장 중요하게는 **모듈 별칭을 주입**합니다. 따라서 기존의 `import … from 'react-i18next'` (및 `'i18next'`) 호출이 빌드 시 자동으로 `@intlayer/react-i18next` / `@intlayer/i18next`로 리디렉션됩니다. 소스 코드를 변경할 필요가 없습니다.

**Vite의 경우:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactI18nextVitePlugin } from "@intlayer/react-i18next/plugin";

export default defineConfig({
  plugins: [react(), reactI18nextVitePlugin()],
});
```

> `reactI18nextVitePlugin()`은 `vite-intlayer`의 `intlayer()` 플러그인을 래핑하며, `react-i18next` / `i18next` 별칭을 자동으로 추가합니다. 일반적인 `vite-intlayer`의 `intlayer()` 플러그인을 사용하면 사전은 컴파일되지만 별칭은 추가**되지 않습니다**, 이 경우 수동으로 `@intlayer/*`를 참조하도록 가져오기 경로를 이름을 변경해야 합니다(단계 5 참고).

**Next.js의 경우:**

`next-i18next` (Pages Router 통합)를 사용하는 경우 `@intlayer/next-i18next`와 `next-intlayer`를 설치하세요:

```bash packageManager="npm"
npm install @intlayer/next-i18next next-intlayer
```

그런 다음 `next.config.ts`에 호환성 플러그인을 추가합니다 (`next-i18next` / `react-i18next` / `i18next` 별칭이 주입됩니다):

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {/* 귀하의 설정 옵션 */};

export default withIntlayer(nextConfig);
```

> **`i18next.init()`나 수동 Provider 부트스트래핑이 더 이상 필요하지 않습니다.** Intlayer는 모든 사전을 **빌드 시간**에 컴파일하므로 런타임에 메시지를 불러오는 단계가 없습니다. 별칭으로 적용된 Provider가 초기화를 담당합니다.

</Step>

</Steps>

이것으로 빠른 마이그레이션이 완료되었습니다. 이제 앱은 모든 가져오기와 `react-i18next` API를 그대로 유지한 채 Intlayer에서 작동합니다.

> **번역 키 타입 지정.** 딕셔너리가 컴파일되면 `@intlayer/react-i18next`에서 `useTranslation`, `@intlayer/i18next`에서 i18next 인스턴스(`getFixedT`용)를 가져오세요(5단계 참조). 콘텐츠를 기준으로 타입이 지정되어 IDE가 키를 자동 완성하고, 잘못된 경로는 빌드 시 TypeScript 오류가 됩니다. 변경하지 않은 `react-i18next` / `i18next` import는 원래 라이브러리의 타입을 그대로 유지합니다. 그 밖의 설정은 필요 없습니다.
>
> ```tsx
> // 'about'은 등록된 사전 키입니다 → t()는 유효한 경로만 수용합니다.
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ 자동 완성
> t("does.not.exist"); // ✗ TypeScript 오류
>
> // 서버 측 (i18next 인스턴스)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ 타입 적용됨
> ```

## 전체 마이그레이션

아래 단계는 선택 사항이며 점진적으로 수행할 수 있습니다. 이는 시각적 에디터, Intlayer Studio, 타입이 있는 콘텐츠 파일, AI 지원 번역 자동화 등 Intlayer의 전체 기능을 열어줍니다.

<Steps>
<Step number={5} title="명시적으로 가져오기 이름 변경 (선택 사항)" isOptional={true}>

Intlayer 플러그인은 이미 번들러 수준에서 별칭 지정을 처리합니다. 소스 파일에서 명시적으로 의존성을 나타내고 싶다면 수동으로 가져오기 경로를 변경할 수 있습니다:

| 변경 전                                            | 변경 후                                                      |
| -------------------------------------------------- | ------------------------------------------------------------ |
| `import { useTranslation } from 'react-i18next'`   | `import { useTranslation } from '@intlayer/react-i18next'`   |
| `import { Trans } from 'react-i18next'`            | `import { Trans } from '@intlayer/react-i18next'`            |
| `import { withTranslation } from 'react-i18next'`  | `import { withTranslation } from '@intlayer/react-i18next'`  |
| `import { I18nextProvider } from 'react-i18next'`  | `import { I18nextProvider } from '@intlayer/react-i18next'`  |
| `import { initReactI18next } from 'react-i18next'` | `import { initReactI18next } from '@intlayer/react-i18next'` |
| `import i18next from 'i18next'`                    | `import i18next from '@intlayer/i18next'`                    |
| `import { createInstance } from 'i18next'`         | `import { createInstance } from '@intlayer/i18next'`         |
| `import { t } from 'i18next'`                      | `import { t } from '@intlayer/i18next'`                      |

Next.js (`next-i18next`)의 경우:

| 변경 전                                                                        | 변경 후                                                           |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |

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
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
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

호환성 어댑터가 제자리에 배치되면 기존에 사용하던 표준 `react-i18next` / `i18next` 상용구를 삭제할 수 있습니다:

| 파일 / 패턴                            | 더 이상 필요 없는 이유                                                                                                      |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `i18next.init()` 호출                  | Intlayer Provider는 모든 것을 자동으로 초기화하며 런타임에 불러오는 단계가 없습니다.                                        |
| `I18nextProvider` / `initReactI18next` | Intlayer 플러그인이 내부적으로 의존성 주입(injection) 및 부트스트래핑을 담당합니다.                                         |
| JSON 언어 번들 (`locales/*.json`)      | JSON 번들은 콘텐츠 규칙이 읽는 동안에만 필요합니다. `.content.ts` 파일로 마이그레이션한 뒤에는 JSON 폴더를 삭제해도 됩니다. |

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

<Question title="react-i18next에서 마이그레이션한 후 번역을 lazy load하려면 어떻게 하나요?">

`i18next-http-backend`는 더 이상 필요 없으며, 어댑터에서 `loadNamespaces()`는 아무 동작도 하지 않습니다. Intlayer는 빌드 타임에 dictionary 단위로 콘텐츠를 분할합니다. locale을 필요할 때 로드하려면 `intlayer.config.ts`에서 `dictionary.importMode`를 `'dynamic'`으로 설정하세요. dynamic 모드는 Suspense를 사용하므로, 번역 컴포넌트를 `<Suspense>` boundary로 감싸세요.

</Question>

<Question title="같은 앱에서 useIntlayer와 react-i18next의 useTranslation을 함께 사용할 수 있나요?">

네. 어댑터를 적용하면 두 hook 모두 Intlayer dictionary를 읽으므로 컴포넌트를 하나씩 마이그레이션할 수 있습니다. 기존 컴포넌트는 `useTranslation`을 유지하고, 새 컴포넌트는 `.content.ts` 파일을 선언해 `react-intlayer`의 `useIntlayer`를 호출합니다. namespace를 옮길 때는 각 키를 한 곳에서만 선언하도록 JSON 항목을 제거하세요.

</Question>

<Question title="AI 번역이 기존 react-i18next JSON 파일을 덮어쓰나요?">

`intlayer fill`은 기본적으로 `complete` 모드로 실행되며, 누락된 항목만 추가하고 기존 번역은 그대로 둡니다. JSON 파일에 기록할 때 키 순서, 중첩 구조, 들여쓰기를 유지합니다. `--mode review`는 기존 키도 다시 검토합니다. [`fill` 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/fill.md)을 참조하세요.

</Question>

</FAQ>

## 더 알아보기

- [Intlayer 시각적 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)
- [Intlayer VS Code 확장](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)
- [Intlayer와 React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+react.md)
- [Intlayer와 Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_16.md)
