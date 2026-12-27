---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "next-intl에서 Intlayer로 마이그레이션"
description: "Next.js 앱을 next-intl에서 Intlayer로 단계별로 마이그레이션합니다. 먼저 @intlayer/next-intl 어댑터로 아무것도 깨뜨리지 않고 시작하세요."
keywords:
  - next-intl
  - intlayer
  - 마이그레이션
  - 국제화
  - i18n
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - migration
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`syncJSON` / `syncPO` 플러그인 대신 콘텐츠 규칙으로 메시지 파일 읽기"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# next-intl에서 Intlayer로 마이그레이션하기

## 왜 next-intl에서 Intlayer로 마이그레이션해야 하나요?

<AccordionGroup>
<Accordion header="번들 크기">

JSON 파일 전체가 아니라 각 페이지에 필요한 콘텐츠만 로드합니다. 정적 Next.js 빌드에서 `next-intlayer` 라이브러리는 gzip 기준 **5.2 KiB**이고 `next-intl`은 13.2 KiB입니다([벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/nextjs.md)).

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

기존 앱에는 **호환 어댑터**를 사용하세요. `@intlayer/next-intl`는 `next-intl`와 **완전히 동일한 API**를 제공하며, 번역 작업은 내부에서 Intlayer가 처리합니다.

`useTranslations`, `getTranslations`, `NextIntlClientProvider` 등은 그대로 두세요. **가져오기 경로만 바뀌며**, 호출 시그니처, props, 컴포넌트 구조는 바뀌지 않습니다.

나중에 파일을 하나씩 더 풍부한 `.content.ts` 형식으로 옮기면 비주얼 에디터, Intlayer Studio, 컴포넌트별 콘텐츠를 사용할 수 있습니다. 이 단계는 선택 사항입니다.

## 목차

<TOC/>

## 빠른 마이그레이션

다음 단계는 코드를 변경하지 않고 기존 `next-intl` 앱을 Intlayer에서 실행하기 위해 필요한 최소한의 작업입니다.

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

`next-intl`를 감지하고, 컴포넌트를 변경하지 않은 채 그 뒤에 Intlayer를 연결합니다:

- Intlayer와 `@intlayer/next-intl` 어댑터를 설치합니다
- 번들에서 어댑터가 그 자리를 대신하므로 `next-intl`를 `devDependencies`로 옮깁니다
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

Intlayer 핵심 패키지와 `@intlayer/next-intl` 호환성 어댑터를 설치합니다:

```bash packageManager="npm"
npm install intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="bun"
bun add intlayer next-intlayer @intlayer/next-intl
```

> `next-intl`는 설치된 상태로 두세요. 어댑터가 peer dependency로 선언하고 그 타입을 사용합니다(`devDependencies`면 충분합니다). **URL 라우팅**(`createNavigation`, `createMiddleware`, `Link`, `redirect`, `usePathname`, `useRouter`)도 어댑터가 제공합니다.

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
      // 'icu'는 next-intl의 ICU 플레이스홀더 구문인 {name}, {count, plural, ...}과 일치시킵니다.
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`**는 로케일을 프로젝트 루트 기준의 JSON 파일에 매핑합니다. 개발 중에 Intlayer는 이 파일들을 감시합니다. `format: 'next-intl'`는 `{name}`, `{count, plural, one {# item} other {# items}}` 같은 ICU 플레이스홀더를 파싱합니다.

> 가능한 모든 구성 옵션은 [설정 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)를 참조하세요.

- [설정 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)

</Step>
<Step number={4} title="Next.js에 Intlayer 플러그인 통합">

기존 Next.js 설정을 `@intlayer/next-intl/plugin`의 `createNextIntlPlugin`으로 래핑하세요. 이 래퍼는 `withIntlayer`를 결합**하면서** 동시에 `next-intl` → `@intlayer/next-intl` 별칭을 등록합니다:

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {/* 기존 설정 옵션들 */};

export default withIntlayer(nextConfig);
```

> `createNextIntlPlugin()`은 `withIntlayer`를 감쌉니다. **Webpack** 또는 **Turbopack**을 감지하고, 콘텐츠를 감시하고, 딕셔너리를 컴파일하며, `/server`, `/routing`, `/navigation`, `/middleware`를 포함한 `import … from 'next-intl'` 호출을 빌드 시 `@intlayer/next-intl`로 연결하는 **별칭을 주입**합니다. 소스 변경은 필요 없습니다.
>
> `next-intlayer/server`의 기본 `withIntlayer`를 쓰면 딕셔너리는 컴파일되지만 `next-intl` 별칭은 추가되지 **않습니다**. 가져오기를 직접 바꾸세요(5단계).

> **`getRequestConfig`나 `loadMessages`는 더 이상 필요 없습니다.** Intlayer는 모든 딕셔너리를 **빌드 시점**에 컴파일하므로, 요청마다 JSON 번들을 로드하던 `src/i18n.ts`를 삭제할 수 있습니다(`createNavigation`을 계속 쓴다면 라우팅 부분만 남기세요).

</Step>

</Steps>

이것으로 빠른 마이그레이션이 완료되었습니다. 이제 앱은 모든 가져오기와 `next-intl` API를 그대로 유지한 채 Intlayer에서 작동합니다.

> **번역 키 타입 지정.** 딕셔너리가 컴파일되면 `@intlayer/next-intl`에서 `useTranslations`, `@intlayer/next-intl/server`에서 `getTranslations`를 가져오세요(5단계 참조). 콘텐츠를 기준으로 타입이 지정되어 IDE가 키를 자동 완성하고, 잘못된 경로는 빌드 시 TypeScript 오류가 됩니다. 변경하지 않은 `next-intl` import는 원래 라이브러리의 타입을 그대로 유지합니다. 그 밖의 설정은 필요 없습니다.
>
> ```tsx
> // 클라이언트 컴포넌트, 'about'은 등록된 사전 키입니다.
> const t = useTranslations("about");
> t("counter.label"); // ✓ 자동 완성
> t("does.not.exist"); // ✗ TypeScript 오류
>
> // 서버 컴포넌트
> const t = await getTranslations("about");
> t("counter.label"); // ✓ 타입 적용됨
> ```

## 전체 마이그레이션

아래 단계는 선택 사항이며 점진적으로 수행할 수 있습니다. 이는 시각적 에디터, Intlayer Studio, 타입이 있는 콘텐츠 파일, AI 지원 번역 자동화 등 Intlayer의 전체 기능을 열어줍니다.

<Steps>
<Step number={5} title="명시적으로 가져오기 이름 변경 (선택 사항)" isOptional={true}>

`createNextIntlPlugin()`은 번들러에서 이미 `next-intl` → `@intlayer/next-intl` 별칭을 설정합니다. 소스에서 의존성을 명시하고 기본 `withIntlayer` 플러그인을 사용하려면 가져오기를 바꾸세요.

| 변경 전                                               | 변경 후                                                         |
| ----------------------------------------------------- | --------------------------------------------------------------- |
| `import { useTranslations } from 'next-intl'`         | `import { useTranslations } from '@intlayer/next-intl'`         |
| `import { useLocale } from 'next-intl'`               | `import { useLocale } from '@intlayer/next-intl'`               |
| `import { NextIntlClientProvider } from 'next-intl'`  | `import { NextIntlClientProvider } from '@intlayer/next-intl'`  |
| `import { getTranslations } from 'next-intl/server'`  | `import { getTranslations } from '@intlayer/next-intl/server'`  |
| `import { getLocale } from 'next-intl/server'`        | `import { getLocale } from '@intlayer/next-intl/server'`        |
| `import { setRequestLocale } from 'next-intl/server'` | `import { setRequestLocale } from '@intlayer/next-intl/server'` |
| `import { getMessages } from 'next-intl/server'`      | `import { getMessages } from '@intlayer/next-intl/server'`      |

> 라우팅 가져오기에도 어댑터 버전이 있으므로 같은 방식으로 바꾸세요. `createMiddleware`는 `intlayer.config.ts`에서 로케일을 읽고 인수는 무시합니다.
>
> ```ts
> // next-intl 라우팅 가져오기의 어댑터 버전
> import { createNavigation } from "@intlayer/next-intl/navigation";
> import createMiddleware from "@intlayer/next-intl/middleware";
> import { defineRouting } from "@intlayer/next-intl/routing";
> ```
>
> `@intlayer/next-intl/routing`의 `defineRouting`은 `intlayer.config.ts`의 로케일 설정을 자동으로 병합합니다.

</Step>
<Step number={6} title="AI 기반 번역 자동화 활성화" isOptional={true}>

Intlayer 설정이 완료되면, CLI를 사용하여 원하는 LLM을 이용해 누락된 번역을 자동으로 채울 수 있습니다:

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

`.env` 파일에 `OPENAI_API_KEY`(또는 선호하는 제공 업체의 키)를 추가하고, `intlayer.config.ts`를 확장하세요:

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
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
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

`@intlayer/next-intl`이 적용되면, 다음의 기존 `next-intl` 표준 상용구를 삭제할 수 있습니다:

| 파일 / 패턴                                             | 더 이상 필요 없는 이유                                                                                                                                        |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/i18n.ts` 내의 `getRequestConfig` 내보내기          | Intlayer는 빌드 시간에 사전을 컴파일합니다. 리퀘스트 단위의 메시지 로딩은 없습니다. 파일이 `createNavigation` 라우팅 유틸리티도 내보내는 경우에만 유지하세요. |
| 레이아웃 내에서 `loadMessages()` / `getMessages()` 호출 | `@intlayer/next-intl`의 `NextIntlClientProvider`는 컴파일된 출력을 읽습니다; `messages` 속성은 불필요합니다.                                                  |
| 레이아웃에서 `locales/{locale}/*.json` 불러오기         | JSON 번들은 콘텐츠 규칙이 읽는 동안에만 필요합니다. `.content.ts` 파일로 마이그레이션한 뒤에는 JSON 폴더를 삭제해도 됩니다.                                   |

또한 Intlayer는 codebase의 **모든 `.content.ts` 및 `.content.json` 파일을 찾습니다**(`node_modules`와 빌드 출력을 제외한 프로젝트의 어디든). `about.content.ts`를 `about/page.tsx` 옆에 두면 빌드 시 인식됩니다. 구성, 가져오기, 등록, 중앙 인덱스가 필요 없습니다.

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

<Question title="next-intl에서 Intlayer로 마이그레이션하면 URL이 바뀌나요?">

바뀔 수 있습니다. 어댑터의 middleware와 navigation API는 `intlayer.config.ts`의 `routing.mode`를 따릅니다. 기본값 `'prefix-no-default'`는 `localePrefix: 'as-needed'`에 해당합니다. next-intl의 기본값은 `'always'`이므로 `/en/about`을 유지하려면 `mode: 'prefix-all'`로 설정하세요. `'never'`에는 `'no-prefix'`를 사용합니다.

</Question>

<Question title="intlayer init 실행 후 next-intl locale 리디렉션이 작동하지 않는 이유는 무엇인가요?">

이미 i18n 라이브러리가 있는 앱의 새 설정에는 `intlayer init`이 `routing.enableProxy: false`를 기록합니다. 어댑터의 `createMiddleware`는 Intlayer 프록시를 사용하는데, 이 경우 모든 요청을 그대로 통과시킵니다. 해당 줄을 제거하거나 `true`로 설정하세요:

```typescript fileName="intlayer.config.ts"
routing: {
  mode: "prefix-all",
  enableProxy: true,
},
```

</Question>

<Question title="next-intl의 localized pathnames는 어떻게 마이그레이션하나요?">

`routing.rewrite`로 옮기세요. 어댑터는 API 호환성을 위해 `pathnames`를 받지만 적용하지 않습니다. 패턴에 `[locale]` segment를 사용해 `intlayer/routing`의 `nextjsRewrite`로 번역 경로를 선언하세요. [custom URL rewrites](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/custom_url_rewrites.md)를 참조하세요.

</Question>

<Question title="next-intl 마이그레이션 후에도 방문자가 저장한 언어가 유지되나요?">

기본적으로는 그렇지 않습니다. next-intl은 선택을 `NEXT_LOCALE` 쿠키에 저장하지만 Intlayer는 `INTLAYER_LOCALE`을 읽습니다. 어댑터의 middleware는 여전히 `NEXT_LOCALE`을 기록하지만, 기존 쿠키를 읽으려면 storage 설정에 이름을 지정하세요: `routing: { storage: [{ type: 'cookie', name: 'NEXT_LOCALE' }, 'header'] }`.

</Question>

</FAQ>

## 더 알아보기

- [Intlayer 시각적 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)
- [Intlayer VS Code 확장](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)
- [Intlayer와 Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_16.md)
