---
createdAt: 2025-09-09
updatedAt: 2026-12-26
priority: 8
title: Intlayer 컴파일러 | i18n을 위한 자동화된 콘텐츠 추출
description: "Intlayer 컴파일러로 컴포넌트에서 콘텐츠를 자동 추출해 Vite, Next.js 등에서 더 빠르게 i18n을 적용하세요."
keywords:
  - Intlayer
  - 컴파일러
  - 국제화
  - i18n
  - 자동화
  - 추출
  - 속도
  - Vite
  - Next.js
  - React
  - Vue
  - Svelte
slugs:
  - doc
  - compiler
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: '추출된 콘텐츠가 갈 위치를 콘텐츠 규칙으로 선택. `compiler.output`, `compiler.noMetadata`, `compiler.dictionaryKeyPrefix`는 대체됩니다. 추출은 출력 경로 없이도, 그리고 next-intl, i18next, vue-i18n, react-intl, Lingui 메시지 파일로도 동작합니다. Angular 템플릿과 Vue Pug 템플릿 추출, `translate="no"` 건너뜀, Flow 파일 파싱, `intlayer extract --check` 추가'
  - version: 9.11.0
    date: 2026-12-09
    changes: "`intlayer init --interactive`를 사용한 컴파일러 설정 안내 수정"
  - version: 9.9.7
    date: 2026-12-02
    changes: "기본적으로 `description` 추출, `extractAttributes`, `extractComponentProps` 및 `cache` 추가, 로케일 전환 후 모듈 스코프 문자열 문서화"
  - version: 9.7.4
    date: 2026-11-12
    changes: "Extract single capitalized words, add intlayer-ignore comment directives"
  - version: 8.2.0
    date: 2026-03-09
    changes: "컴파일러 옵션 업데이트, FilePathPattern 지원 추가"
  - version: 8.1.7
    date: 2026-02-25
    changes: "컴파일러 옵션 업데이트"
  - version: 7.3.1
    date: 2025-11-27
    changes: "컴파일러 출시"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# Intlayer 컴파일러: i18n을 위한 자동화된 콘텐츠 추출

<iframe title="i18n의 모든 것: 웹 국제화 완벽 가이드" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Intlayer 컴파일러란?

**Intlayer 컴파일러**는 국제화(i18n)를 자동화합니다. 소스 코드(JSX, TSX, JS, TS, Vue, Svelte, Astro, 그리고 `intlayer extract`를 통한 Angular 템플릿)를 스캔해 콘텐츠를 추출하고 사전 파일을 생성합니다. 콘텐츠는 컴포넌트 옆에 유지되고, Intlayer가 사전을 동기화합니다.

![Intlayer 컴파일러가 Home.tsx의 텍스트를 home.content.ts 파일로 변환합니다](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true)

## Intlayer 컴파일러를 사용하는 이유

- **자동화**: 콘텐츠를 사전에 수동으로 복사하여 붙여넣는 작업을 제거합니다.
- **속도**: 빌드 프로세스가 빠르게 유지되도록 최적화된 콘텐츠 추출을 제공합니다.
- **개발자 경험**: 콘텐츠 선언을 사용되는 위치에 그대로 유지하여 유지보수성을 향상시킵니다.
- **실시간 업데이트**: Hot Module Replacement(HMR)에 연결되어, 개발 중 수정한 컴포넌트를 다시 추출합니다.

더 깊은 비교를 원한다면 [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/compiler_vs_declarative_i18n.md) 블로그 게시물을 참조하세요.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/compiler_vs_declarative_i18n.md)

## Intlayer 컴파일러를 사용하지 않는 이유

컴파일러는 바로 작동하지만 다음과 같은 트레이드오프가 있습니다.

- **휴리스틱 모호성**: 컴파일러는 무엇이 사용자에게 보이는 콘텐츠이고 무엇이 애플리케이션 로직(`className="active"`, 상태 코드, 제품 ID)인지 추측해야 합니다. 복잡한 codebase에서는 오탐이나 누락된 문자열이 생길 수 있으며, 주석과 예외 처리로 바로잡습니다.
- **정적 추출만**: 추출은 정적 분석에 의존합니다. 런타임에만 존재하는 문자열(API 에러 코드, CMS 필드 등)은 발견하거나 번역할 수 없으므로, 이를 위한 런타임 i18n 전략은 여전히 필요합니다.

더 깊은 아키텍처 비교를 위해서는 블로그 게시물 [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/compiler_vs_declarative_i18n.md)을 참조하세요.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/compiler_vs_declarative_i18n.md)

콘텐츠를 완전히 제어하면서 i18n을 자동화하려면, 대신 `intlayer extract` 명령([CLI 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md) 참조)이나 Intlayer VS Code 확장의 `Intlayer: extract content to Dictionary` 명령([VS Code 확장 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md) 참조)을 실행할 수 있습니다.

- [CLI 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md)
- [VS Code 확장 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)

## 사용법

> 컴파일러를 가장 빠르게 연결하는 방법은 `npx intlayer init --interactive`입니다: 콘텐츠를 어떻게 선언하는지 물으면 구조를 고르세요. 그에 맞는 콘텐츠 규칙을 작성해 줍니다. [`init` 명령 레퍼런스](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/init.md)를 참고하세요. Next.js와 Vite에서는 `compiler.enabled`를 설정하면 컴파일러가 활성화됩니다. 규칙이 없으면 추출된 콘텐츠는 각 컴포넌트 옆의 `./{{fileName}}.content.ts`로 갑니다.

<Tabs>
 <Tab value='vite'>

### Vite

Vite 앱(React, Vue, Svelte 등)에서 컴파일러는 `vite-intlayer`의 `intlayer()` 플러그인에 포함되어 있습니다. 따로 등록할 플러그인은 없습니다.

#### 설치

```bash
npm install vite-intlayer
```

#### 구성

`intlayer()` 플러그인에는 이미 컴파일러가 포함되어 있습니다. `intlayer.config.ts`에서 `compiler.enabled`를 설정하면 활성화됩니다(아래 [사용자 정의 설정](#사용자-정의-구성) 참고):

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> 독립형 `intlayerCompiler()` 플러그인은 고급 설정을 위해 여전히 내보내집니다. `intlayer()`와 함께 등록하는 것은 안전합니다. 컴파일러는 자신을 중복 제거하고 한 번만 실행됩니다.

전체 튜토리얼 보기: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+react.md)

#### 프레임워크 지원

Vite 플러그인은 다양한 파일 유형을 자동으로 감지하고 처리합니다:

- **React / JSX / TSX**: 기본적으로 처리됩니다.

- **Vue**: `vue-intlayer`에 포함된 `@intlayer/vue-compiler`가 처리합니다.

- **Svelte**: `svelte-intlayer`에 포함된 `@intlayer/svelte-compiler`가 처리합니다.

- **Pug를 쓰는 Vue** (`<template lang="pug">`): 컴파일을 위해 프로젝트에 이미 설치된 `pug` 패키지로 읽습니다.

추가 패키지는 필요 없습니다. 두 추출기 모두 이미 설치한 프레임워크 패키지에 포함되어 있습니다.

 </Tab>
 <Tab value='nextjs'>

### Next.js

Next.js에서 컴파일러는 번들러 로더 `next-intlayer/extractor-loader`로 실행됩니다. `withIntlayer`가 Turbopack과 webpack **모두**에 등록하므로 `babel.config.js`를 작성할 필요가 없습니다.

#### 설치

```bash
npm install @intlayer/babel
```

#### 구성

`@intlayer/babel`을 설치하고 `next.config.ts`를 `withIntlayer`로 감싸면 로더가 등록됩니다.

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

로더는 `.tsx`, `.jsx`, `.js` 파일에서 실행되며(Next.js 16 이전의 Turbopack에서는 `.tsx`와 `.jsx`만), `.ts`에서는 실행되지 않습니다. `next-swc-loader`보다 먼저 실행되어 원본 JSX를 읽습니다. 각 파일이 컴파일될 때 콘텐츠가 `.content` 파일로 추출되고 `.intlayer`에 빌드됩니다.

</Tab>

 <Tab value="Babel">

### Babel

Next.js 또는 Babel을 사용하는 다른 Webpack 기반 애플리케이션의 경우, `@intlayer/babel` 플러그인을 사용하여 컴파일러를 구성할 수 있습니다.

#### 설치

```bash
npm install @intlayer/babel
```

#### 구성

`babel.config.js`(또는 `babel.config.json`) 파일을 업데이트하여 추출 플러그인을 포함하세요. Intlayer 구성을 자동으로 로드하는 헬퍼 함수 `getExtractPluginOptions`를 제공합니다.

```js fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  presets: ["next/babel"],
  plugins: [
    // 컴포넌트에서 콘텐츠를 추출하여 사전으로 변환
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],
    // useIntlayer를 직접 사전 임포트로 대체하여 임포트 최적화
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

그러면 빌드 중에 컴포넌트의 콘텐츠가 사전으로 추출됩니다.

 </Tab>
</Tabs>

### 사용자 정의 구성

컴파일러 동작을 사용자 정의하려면 프로젝트 루트의 `intlayer.config.ts` 파일을 수정하세요. 각 컴포넌트의 콘텐츠가 갈 위치, 딕셔너리 키, 대상 형식은 [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)으로 설정합니다. 컴포넌트에 적용되는 규칙을 보려면 `npx intlayer config explain <component>`를 실행하세요.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  /**
   * 추출된 콘텐츠를 작성할 위치: 가장 정밀한 `code` glob이 우선합니다.
   * 규칙이 없으면 각 컴포넌트 옆의 `./{{fileName}}.content.ts`.
   */
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // 페이지는 next-intl 메시지 파일로, 컴포넌트마다 키 하나
      code: "src/app/**/*.tsx",
      format: "next-intl",
    },
  ],

  compiler: {
    /**
     * 컴파일러 활성화 여부를 나타냅니다.
     * 개발 중에 컴파일러를 건너뛰고 시작 시간을 단축하려면 'build-only'로 설정하십시오.
     */
    enabled: true,

    /**
     * 변환된 후 컴포넌트를 저장할지 여부를 나타냅니다.
     * 이렇게 하면 컴파일러를 한 번만 실행하여 앱을 변환한 다음 제거할 수 있습니다.
     */
    saveComponents: false,

    /**
     * 내장된 `title`, `description`, `placeholder`, `alt`, `aria-label`, `label` 외에
     * 모든 요소에서 추출할 속성.
     */
    extractAttributes: ["subtitle", "tooltip"],

    /**
     * 컴포넌트의 문장형 문자열 props도 추출합니다
     * (`<SettingsRow hint="Shown in the sidebar" />`).
     */
    extractComponentProps: false,

    /**
     * 변경되지 않은 컴포넌트의 추출 결과를 빌드 간에 재사용합니다.
     */
    cache: true,
  },
};

export default config;
```

### 컴파일러 구성 참조

`intlayer.config.ts`의 `compiler` 블록에서 설정합니다.

- **enabled**:
  - _형식_: `boolean | 'build-only'`
  - _기본값_: `false`
  - _설명_: 컴파일러 활성화 여부를 나타냅니다.

- **saveComponents**:
  - _형식_: `boolean`
  - _기본값_: `false`
  - _설명_: 변환된 후 컴포넌트를 저장할지 여부를 나타냅니다.
    - `true`이면 컴파일러가 디스크의 컴포넌트 파일을 다시 씁니다. 변경은 영구적이므로 이후에는 컴파일러를 제거할 수 있습니다.
    - `false`이면 `useIntlayer()` 호출을 빌드 결과물에만 메모리상에서 주입합니다. 소스 파일은 그대로 유지됩니다.

- **extractAttributes**:
  - _형식_: `string[]`
  - _기본값_: `undefined`
  - _설명_: 내장된 `title`, `description`, `placeholder`, `alt`, `aria-label`, `label` 외에 모든 요소에서 추출할 속성입니다. React, Vue, Svelte, Angular 컴포넌트에 적용됩니다.
  - _예시_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _형식_: `boolean`
  - _기본값_: `false`
  - _설명_: `<SettingsRow hint="Shown in the sidebar" />`처럼 컴포넌트의 문장형 문자열 props도 추출합니다.
  - _참고_: 대문자로 시작하는 요소(`SettingsRow`, `Menu.Item`)와 두 단어 이상의 값에만 적용됩니다. 식별자 및 스타일 props는 절대 추출되지 않습니다: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _형식_: `boolean`
  - _기본값_: `true`
  - _설명_: 마지막 빌드 이후 소스, 컴파일러 설정, 콘텐츠 선언이 바뀌지 않았다면 컴포넌트의 추출 결과를 재사용합니다. 결과는 `.intlayer/cache/compiler`에 저장됩니다.
  - _참고_: 컴포넌트나 그 추출 대상 콘텐츠 파일을 수정하면 해당 컴포넌트만 다시 추출됩니다. 빌드할 때마다 모든 컴포넌트를 추출하려면 `false`로 설정하세요.

### 추출되는 속성

JSX, Vue, Svelte, Angular 템플릿에서 컴파일러는 모든 요소의 다음 속성에서 문자열 값을 추출합니다: `title`, `description`, `placeholder`, `alt`, `aria-label`, `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

`compiler.extractAttributes`로 속성을 더 추가하거나, `compiler.extractComponentProps`로 컴파일러가 컴포넌트의 문장형 props를 선택하도록 할 수 있습니다. 특정 값을 사전에서 제외하려면 `intlayer-ignore-next-line`으로 표시하세요(아래 참조).

### 모듈 수준에서 선언된 문자열

컴포넌트 밖에 선언된 문자열(상수, 설정 배열)은 모듈이 로드될 때 한 번만 읽힙니다. 그래서 컴파일러는 접근할 때마다 사전을 읽어 로케일 전환을 따르게 합니다.

```ts fileName="src/settings/labels.ts"
export const SETTINGS = [{ id: "theme", label: "Theme" }];

// 컴파일 결과:
const content = () => getIntlayer("labels");
export const SETTINGS = [
  {
    id: "theme",
    get label() {
      return content().theme;
    },
  },
];
```

객체 속성은 getter가 되고, 함수는 호출될 때 사전을 읽습니다. 모듈 수준에서 한 번만 계산되는 값(`const LABEL = "Theme"` 또는 배열 안의 문자열)은 그 시점의 로케일을 유지하며, 빌드가 경고에 나열합니다. 로케일을 따르게 하려면 컴포넌트, 함수 또는 객체 속성으로 옮기세요.

### 추출에서 문자열 제외하기

컴파일러는 `Save`, `Settings`, `Counter` 같은 단어 하나라도 사용자용 문구로 보이는 문자열은 모두 추출합니다. 레이블과 고유명사나 브랜드 이름은 구분하지 못하므로 주석 지시어로 표시하세요.

- `intlayer-ignore-next-line`: 다음 줄의 문자열을 건너뜁니다. JSX, Vue, Svelte 요소 위에 두면 해당 요소의 텍스트와 속성도 건너뜁니다.
- `intlayer-ignore-line`: 자신이 있는 줄의 문자열을 건너뜁니다.
- `intlayer-ignore-file`: 파일 전체를 건너뜁니다. 파일 맨 위에 두세요.

```tsx fileName="src/components/Author.tsx"
export const Author = () => {
  const brand = "Intlayer"; // intlayer-ignore-line

  return (
    <div>
      {/* intlayer-ignore-next-line */}
      <p title="John Doe">John Doe</p>
      <p>Written with {brand}</p>
    </div>
  );
};
```

Vue, Svelte, Angular 템플릿에서는 HTML 주석을 사용하세요: `<!-- intlayer-ignore-next-line -->`. Pug 템플릿에서는 `//- intlayer-ignore-next-line`을 사용하세요.

[VS Code 확장](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)이 이 주석을 대신 작성합니다. React, Vue, Svelte, Angular 파일에서 하드코딩된 텍스트가 있는 각 줄 끝에 `Extract · Ignore`가 표시됩니다(`Ignore`는 컴파일러가 활성화된 경우에 표시됩니다).

- [VS Code 확장](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)

`translate="no"`로 표시한 요소는 JSX, Vue, Svelte, Angular 템플릿 모두에서 텍스트와 속성이 그대로 유지됩니다:

```html
<span translate="no">Intlayer</span>
```

ESLint 규칙 `intlayer/no-raw-text`도 같은 지시어를 읽으므로, 건너뛴 문자열은 보고되지 않습니다.

### 누락된 번역 채우기

CLI로 누락된 번역을 찾은 다음 채우세요.

```bash packageManager="npm"
npx intlayer test         # 누락된 번역이 있는지 테스트
```

```bash packageManager="yarn"
yarn intlayer test         # 누락된 번역이 있는지 테스트
```

```bash packageManager="pnpm"
pnpm intlayer test         # 누락된 번역이 있는지 테스트
```

```bash packageManager="bun"
bun x intlayer test         # 누락된 번역이 있는지 테스트
```

```bash packageManager="npm"
npx intlayer fill         # 누락된 번역 채우기
```

```bash packageManager="yarn"
yarn intlayer fill         # 누락된 번역 채우기
```

```bash packageManager="pnpm"
pnpm intlayer fill         # 누락된 번역 채우기
```

```bash packageManager="bun"
bun x intlayer fill         # 누락된 번역 채우기
```

### 추출

코드에서 콘텐츠를 추출하려면 다음을 실행하세요.

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

Angular 프로젝트에서 `intlayer extract`는 각 컴포넌트를 인라인(`template`) 또는 `templateUrl` 파일의 템플릿과 함께 다시 씁니다. 클래스는 signal 필드 `content = useIntlayer('key')`를 통해 콘텐츠를 읽습니다. 템플릿에서는 `content().title`, 메서드에서는 `this.content().title.value`입니다. 텍스트 필드는 로케일을 따르도록 getter가 되고, 코드가 값을 할당하는 필드는 생성 시점의 로케일을 유지합니다.

### CI에서 검사

`intlayer extract --check`는 모든 컴포넌트를 메모리에서 추출하며 아무것도 쓰지 않습니다. 텍스트가 사전에 없거나(빌드 시 추출), 컴포넌트에 추출할 텍스트가 남아 있으면(`compiler.saveComponents`) 종료 코드 1로 끝납니다.

```bash packageManager="npm"
npx intlayer extract --check
```

```bash packageManager="yarn"
yarn intlayer extract --check
```

```bash packageManager="pnpm"
pnpm intlayer extract --check
```

```bash packageManager="bun"
bun x intlayer extract --check
```

> 자세한 내용은 [CLI 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)
> 를 참조하세요.

- [CLI 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)

## 자주 묻는 질문

<FAQ>

<Question title="하드코딩된 문자열을 번역 파일로 자동 추출하려면 어떻게 하나요?">

`npx intlayer extract`를 실행하면 컴포넌트의 텍스트를 콘텐츠 파일로 한 번 옮깁니다. 빌드마다 수행하려면 `intlayer.config.ts`에서 `compiler.enabled: true`를 설정하세요. Vite에서는 `intlayer()` 플러그인이, Next.js에서는 `@intlayer/babel`을 설치한 경우 `withIntlayer`가 추출을 처리합니다. 기본적으로 각 컴포넌트 옆에 `.content.ts` 파일이 생성됩니다.

</Question>

<Question title="Intlayer Compiler가 일부 하드코딩된 텍스트를 추출하지 않는 이유는 무엇인가요?">

추출은 정적 분석에 의존하므로 API 오류 메시지처럼 런타임에만 존재하는 텍스트는 찾을 수 없습니다. 커스텀 속성에는 `compiler.extractAttributes`가 필요하고, 컴포넌트 prop으로 전달하는 문장에는 `compiler.extractComponentProps`가 필요할 수 있습니다. `translate="no"`나 `intlayer-ignore` 주석도 확인하세요. Next.js에서 loader는 `.ts` 파일을 처리하지 않습니다.

</Question>

<Question title="Intlayer Compiler는 콘텐츠를 번역해 주나요?">

추출과 번역은 별개의 두 단계입니다. 컴파일러는 작성한 언어 그대로 텍스트를 dictionary로 옮깁니다. 다른 locale을 추가하려면 `npx intlayer test`로 누락된 번역을 확인한 다음 [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/fill.md)로 AI 번역을 실행하세요. 생성된 번역은 다른 코드 변경처럼 검토하세요.

</Question>

<Question title="Intlayer Compiler가 next-intl이나 i18next JSON 파일에 기록할 수 있나요?">

네. `format`이 있는 content rule은 추출한 텍스트를 `.content.ts` 파일 대신 next-intl, i18next, vue-i18n, react-intl, Lingui의 메시지 파일로 보냅니다. `code` glob으로 컴포넌트를 지정하므로, 앱의 일부에서는 현재 파일 구조를 유지할 수 있습니다. [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)를 참조하세요.

</Question>

</FAQ>
