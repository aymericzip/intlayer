---
createdAt: 2025-09-09
updatedAt: 2026-12-19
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
    changes: 'Angular 템플릿과 Vue Pug 템플릿 추출, `translate="no"` 건너뜀, Flow 파일 파싱, `intlayer extract --check` 추가'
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

**Intlayer 컴파일러**는 애플리케이션의 국제화(i18n) 프로세스를 자동화하도록 설계된 강력한 도구입니다. 소스 코드(JSX, TSX, Vue, Svelte)에서 콘텐츠 선언을 스캔하고 추출하여 필요한 사전(dictionary) 파일을 자동으로 생성합니다. 이를 통해 콘텐츠를 컴포넌트와 함께 위치시킬 수 있으며, Intlayer가 사전의 관리 및 동기화를 처리합니다.

## Intlayer 컴파일러를 사용하는 이유

- **자동화**: 사전에 콘텐츠를 수동으로 복사-붙여넣기하는 작업을 제거합니다.

- **Speed**: 최적화된 콘텐츠 추출로 빌드 프로세스를 빠르게 유지합니다.

- **개발자 경험**: 콘텐츠 선언을 사용 위치에 가깝게 유지하여 유지보수성을 개선합니다.

- **자동화**: 콘텐츠를 사전에 수동으로 복사하여 붙여넣는 작업을 제거합니다.
- **속도**: 빌드 프로세스가 빠르게 유지되도록 최적화된 콘텐츠 추출을 제공합니다.
- **개발자 경험**: 콘텐츠 선언을 사용되는 위치에 그대로 유지하여 유지보수성을 향상시킵니다.
- **실시간 업데이트**: 개발 중 즉각적인 피드백을 위한 Hot Module Replacement(HMR)를 지원합니다.

더 깊은 비교를 원한다면 [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/compiler_vs_declarative_i18n.md) 블로그 게시물을 참조하세요.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/compiler_vs_declarative_i18n.md)

## Intlayer 컴파일러를 사용하지 않는 이유

컴파일러는 훌륭한 "바로 작동" 경험을 제공하지만, 인지해야 할 몇 가지 트레이드오프도 도입합니다:

- **휴리스틱 모호성**: 컴파일러는 사용자 지향 콘텐츠와 애플리케이션 로직(예: `className="active"`, 상태 코드, 제품 ID)을 추측해야 합니다. 복잡한 코드베이스에서는 이것이 오탐지 또는 누락된 문자열로 이어질 수 있으며, 수동 주석 및 예외 처리가 필요합니다.
- **정적 추출만**: 컴파일러 기반 추출은 정적 분석에 의존합니다. 런타임에만 존재하는 문자열(API 오류 코드, CMS 필드 등)은 컴파일러만으로는 발견하거나 번역할 수 없으므로 여전히 보완적인 런타임 i18n 전략이 필요합니다.

- **정적 전용 추출**: 컴파일러 기반 추출은 정적 분석에 의존합니다. 런타임에만 존재하는 문자열(API 오류 코드, CMS 필드 등)은 컴파일러만으로는 발견하거나 번역할 수 없으므로, 여전히 보완적인 런타임 i18n 전략이 필요합니다.

더 깊은 아키텍처 비교를 위해서는 블로그 게시물 [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/compiler_vs_declarative_i18n.md)을 참조하세요.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/compiler_vs_declarative_i18n.md)

대안으로, 콘텐츠에 대한 완전한 제어를 유지하면서 i18n 프로세스를 자동화하기 위해 Intlayer는 자동 추출 명령 `intlayer extract`([CLI 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md) 참조) 또는 Intlayer VS Code 확장의 `Intlayer: extract content to Dictionary` 명령([VS Code 확장 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md) 참조)도 제공합니다.

- [CLI 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md)
- [VS Code 확장 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)

## 사용법

> 컴파일러를 가장 빠르게 연결하는 방법은 `npx intlayer init --interactive`입니다. 콘텐츠 선언 방식을 물으면 `.content` 파일 구성(다국어 또는 로케일별)을 선택하세요. 그러면 `compiler.output`이 자동으로 설정됩니다. [`init` 명령 레퍼런스](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/init.md)를 참고하세요. Next.js와 Vite에서는 `compiler.enabled`를 설정하고 `compiler.output` 경로를 지정하면 컴파일러가 자동으로 활성화됩니다.

<Tabs>
 <Tab value='vite'>

### Vite

Vite 기반 애플리케이션(React, Vue, Svelte 등)의 경우, 컴파일러를 사용하는 가장 쉬운 방법은 `vite-intlayer` 플러그인을 사용하는 것입니다.

#### 설치

```bash
npm install vite-intlayer
```

#### 구성

`vite.config.ts` 파일을 업데이트하여 `intlayerCompiler` 플러그인을 포함하세요:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> 독립형 `intlayerCompiler()` 플러그인은 고급 설정을 위해 여전히 내보내집니다. `intlayer()`와 함께 등록하는 것은 안전합니다. 컴파일러는 자신을 중복 제거하고 한 번만 실행됩니다.

See complete tutorial: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+react.md)

#### 프레임워크 지원

Vite 플러그인은 다양한 파일 유형을 자동으로 감지하고 처리합니다:

- **React / JSX / TSX**: 기본적으로 처리됩니다.

- **Vue**: `vue-intlayer`에 포함된 `vue-intlayer/compiler`가 처리합니다.

- **Svelte**: `svelte-intlayer`에 포함된 `svelte-intlayer/compiler`가 처리합니다.

- **Pug를 쓰는 Vue** (`<template lang="pug">`): 컴파일을 위해 프로젝트에 이미 설치된 `pug` 패키지로 읽습니다.

추가 패키지는 필요하지 않습니다. Vue 및 Svelte 추출기는 프로젝트에 이미 설치된 `vue-intlayer`와 `svelte-intlayer`에 포함되어 있습니다.

 </Tab>
 <Tab value='nextjs'>

### Next.js

Next.js에서 컴파일러는 번들러 로더인 `next-intlayer/extractor-loader`로 실행됩니다. `withIntlayer`가 Turbopack과 webpack **모두**에 등록하므로 `babel.config.js`를 작성할 필요가 없습니다.

#### 설치

```bash
npm install @intlayer/babel
```

#### 구성

설정할 것이 없습니다. `next.config.ts`가 `withIntlayer`를 거치는 한, `@intlayer/babel`을 설치하는 것만으로 로더가 등록됩니다:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

로더는 `next-swc-loader`보다 먼저 `.tsx` 및 `.jsx` 파일에서 실행되므로 원래의 JSX를 읽습니다. 컴포넌트에 선언된 콘텐츠는 `.content` 파일로 추출되며 파일이 컴파일될 때 `.intlayer`로 빌드됩니다.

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

이 구성은 컴포넌트 내에 선언된 콘텐츠가 자동으로 추출되어 빌드 과정 중에 사전 생성에 사용되도록 보장합니다.

 </Tab>
</Tabs>

### 사용자 정의 구성

컴파일러 동작을 사용자 정의하려면 프로젝트 루트에 있는 `intlayer.config.ts` 파일을 업데이트할 수 있습니다.

````ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  compiler: {
    /**
     * 컴파일러 활성화 여부를 나타냅니다.
     * 개발 중에 컴파일러를 건너뛰고 시작 시간을 단축하려면 'build-only'로 설정하십시오.
     */
    enabled: true,

    /**
     * 출력 파일 경로를 정의합니다. `outputDir`을 대체합니다.
     *
     * - `./` 경로는 컴포넌트 디렉터리를 기준으로 해결됩니다.
     * - `/` 경로는 프로젝트 루트(`baseDir`)를 기준으로 해결됩니다.
     *
     * - 경로에 `{{locale}}` 변수를 넣으면 언어별로 분리된 사전 생성이 활성화됩니다.
     *
     * 예시:
     * ```ts
     * {
     *   // 컴포넌트 옆에 다국어 .content.ts 파일 생성
     *   output: ({ fileName, extension }) => `./${fileName}${extension}`,
     *
     *   // output: './{{fileName}}{{extension}}', // 문자열 템플릿을 사용한 동일한 표현
     * }
     * ```
     *
     * ```ts
     * {
     *   // 프로젝트 루트의 언어별 중앙 집중식 JSON 파일 생성
     *   output: ({ key, locale }) => `/locales/${locale}/${key}.content.json`,
     *
     *   // output: '/locales/{{locale}}/{{key}}.content.json', // 문자열 템플릿을 사용한 동일한 표현
     * }
     * ```
     *
     * 변수 목록:
     *   - `fileName`: 파일 이름.
     *   - `key`: 콘텐츠 키.
     *   - `locale`: 콘텐츠 로케일.
     *   - `extension`: 파일 확장자.
     *   - `componentFileName`: 컴포넌트 파일 이름.
     *   - `componentExtension`: 컴포넌트 파일 확장자.
     *   - `format`: 사전 형식.
     *   - `componentFormat`: 컴포넌트 사전 형식.
     *   - `componentDirPath`: 컴포넌트 디렉터리 경로.
     */
    output: ({ fileName, extension }) => `./${fileName}${extension}`,

    /**
     * 변환된 후 컴포넌트를 저장할지 여부를 나타냅니다.
     * 이렇게 하면 컴파일러를 한 번만 실행하여 앱을 변환한 다음 제거할 수 있습니다.
     */
    saveComponents: false,

    /**
     * 생성된 파일에 콘텐츠만 삽입합니다. 로케일당 i18next 또는 ICU MessageFormat JSON 출력에 유용합니다.
     *
     * - `output: ({ locale, key }) => `./locale/${locale}/${key}.json`,`
     */
    noMetadata: false,

    /**
     * 사전 키 접두사
     */
    dictionaryKeyPrefix: "", // 추출된 사전 키에 선택적 접두사 추가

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
````

### 컴파일러 구성 참조

다음 속성은 `intlayer.config.ts` 파일의 `compiler` 블록에서 구성할 수 있습니다.

- **enabled**:
  - _형식_: `boolean | 'build-only'`
  - _기본값_: `true`
  - _설명_: 컴파일러 활성화 여부를 나타냅니다.

- **dictionaryKeyPrefix**:
  - _형식_: `string`
  - _기본값_: `''`
  - _설명_: 추출된 사전 키의 접두사.

- **transformPattern**:
  - _형식_: `string | string[]`
  - _기본값_: `['**/*.{js,ts,mjs,cjs,jsx,tsx,vue,svelte}', '!**/node_modules/**']`
  - _설명_: (사용 중단됨: 대신 `build.traversePattern`을 사용하세요) 최적화할 코드를 탐색하는 패턴.

- **excludePattern**:
  - _형식_: `string | string[]`
  - _기본값_: `['**/node_modules/**']`
  - _설명_: (사용 중단됨: 대신 `build.traversePattern`을 사용하세요) 최적화에서 제외할 패턴.

- **output**:
  - _형식_: `FilePathPattern`
  - _기본값_: `({ key }) => 'compiler/${key}.content.json'`
  - _설명_: 출력 파일 경로를 정의합니다. `outputDir`을 대체합니다. `{{locale}}`, `{{key}}`, `{{fileName}}`, `{{extension}}`, `{{format}}`, `{{dirPath}}`, `{{componentFileName}}`, `{{componentExtension}}`, `{{componentFormat}}`와 같은 동적 변수를 처리합니다. `'my/{{var}}/path'` 형식을 사용하여 문자열로 설정하거나 함수로 설정할 수 있습니다.
  - _참고_: `./**/*` 경로는 컴포넌트를 기준으로 해결됩니다. `/**/*` 경로는 Intlayer `baseDir`을 기준으로 해결됩니다.
  - _참고_: 로케일이 경로에 정의된 경우 사전은 로케일별로 생성됩니다.
  - _예시_: `output: ({ locale, key }) => 'compiler/${locale}/${key}.json'`

- **noMetadata**:
  - _형식_: `boolean`
  - _기본값_: `false`
  - _설명_: 메타데이터를 파일에 저장할지 여부를 나타냅니다. true인 경우 컴파일러는 사전의 메타데이터(키, 콘텐츠 래퍼)를 저장하지 않습니다. 로케일별 i18next 또는 ICU MessageFormat JSON 출력에 유용합니다.
  - _참고_: `loadJSON` 플러그인과 함께 사용할 때 유용합니다.
  - _예시_:
    `true`인 경우:
    ```json
    {
      "key": "value"
    }
    ```
    `false`인 경우:
    ```json
    {
      "key": "value",
      "content": {
        "key": "value"
      }
    }
    ```

- **saveComponents**:
  - _형식_: `boolean`
  - _기본값_: `false`
  - _설명_: 변환된 후 컴포넌트를 저장할지 여부를 나타냅니다.

- **extractAttributes**:
  - _형식_: `string[]`
  - _기본값_: `undefined`
  - _설명_: 내장된 `title`, `description`, `placeholder`, `alt`, `aria-label`, `label` 외에 모든 요소에서 추출할 속성입니다. React, Vue, Svelte 컴포넌트에 적용됩니다.
  - _예시_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _형식_: `boolean`
  - _기본값_: `false`
  - _설명_: `<SettingsRow hint="Shown in the sidebar" />`처럼 컴포넌트의 문장형 문자열 props도 추출합니다.
  - _참고_: 대문자로 시작하는 요소(`SettingsRow`, `Menu.Item`)와 두 단어 이상의 값에만 적용됩니다. 식별자 및 스타일 props는 절대 추출되지 않습니다: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _형식_: `boolean`
  - _기본값_: `true`
  - _설명_: 마지막 빌드 이후 컴포넌트의 소스, 컴파일러 설정, 콘텐츠 선언이 모두 변경되지 않았다면 해당 컴포넌트의 추출 결과를 재사용하므로, 두 번째 빌드에서 같은 컴포넌트를 다시 추출하지 않습니다. 결과는 `.intlayer/cache/compiler`에 저장됩니다.
  - _참고_: 컴포넌트나 그 추출 대상 콘텐츠 파일을 수정하면 해당 컴포넌트만 다시 추출됩니다. 빌드할 때마다 모든 컴포넌트를 추출하려면 `false`로 설정하세요.

### 추출되는 속성

JSX, Vue, Svelte 템플릿에서 컴파일러는 모든 요소에서 다음 속성의 문자열 값을 추출합니다: `title`, `description`, `placeholder`, `alt`, `aria-label`, `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

`compiler.extractAttributes`로 속성을 더 추가하거나, `compiler.extractComponentProps`로 컴파일러가 컴포넌트의 문장형 props를 선택하도록 할 수 있습니다. 특정 값을 사전에서 제외하려면 `intlayer-ignore-next-line`으로 표시하세요(아래 참조).

### 모듈 수준에서 선언된 문자열

컴포넌트 외부에서 선언된 문자열(상수, 설정 배열)은 모듈이 로드될 때 읽힙니다. 컴파일러는 대신 접근할 때마다 사전을 읽으므로, 이러한 문자열은 로케일 전환을 따릅니다:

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

객체 속성은 getter가 되고, 함수는 호출될 때 사전을 읽습니다. `const LABEL = "Theme"`나 배열 안의 문자열처럼 모듈 수준에서 한 번만 계산되는 값은 그 시점의 로케일을 유지합니다. 빌드는 이러한 문자열을 경고로 나열합니다. 로케일을 따르게 하려면 컴포넌트, 함수 또는 객체 속성으로 옮기세요.

### 추출에서 문자열 제외하기

컴파일러는 사용자에게 보이는 텍스트로 보이는 모든 문자열을 추출합니다. `Save`, `Settings`, `Counter` 같은 단일 단어도 포함됩니다. 레이블과 고유명사나 브랜드 이름을 구분할 수 없으므로, 이런 문자열은 주석 지시어로 표시하세요:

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

[VS Code 확장](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)이 이 주석을 대신 작성해 줍니다. React, Vue, Svelte, Angular 파일에서 하드코딩된 텍스트가 있는 각 줄 끝에 `Extract · Ignore`가 표시됩니다.

- [VS Code 확장](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)

`translate="no"`로 표시한 요소는 JSX, Vue, Svelte, Angular 템플릿 모두에서 텍스트와 속성이 그대로 유지됩니다:

```html
<span translate="no">Intlayer</span>
```

ESLint 규칙 `intlayer/no-raw-text`도 같은 지시어를 읽으므로, 건너뛴 문자열은 보고되지 않습니다.

### 누락된 번역 채우기

Intlayer는 누락된 번역을 채우는 데 도움이 되는 CLI 도구를 제공합니다. `intlayer` 명령을 사용하여 코드에서 누락된 번역을 테스트하고 채울 수 있습니다.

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

Intlayer는 코드에서 콘텐츠를 추출하는 데 도움이 되는 CLI 도구를 제공합니다. `intlayer extract` 명령을 사용하여 코드에서 콘텐츠를 추출할 수 있습니다.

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

Angular 프로젝트에서 `intlayer extract`는 각 컴포넌트를 템플릿과 함께 다시 작성합니다. 템플릿은 인라인(`template`)이든 `templateUrl` 파일이든 상관없습니다. 클래스는 signal 필드 `content = useIntlayer('key')`로 콘텐츠를 읽습니다. 템플릿에서는 `content().title`, 메서드에서는 `this.content().title.value`입니다. 텍스트 필드는 로케일을 따르도록 getter가 되며, 코드가 다시 할당하는 필드는 생성 시점 로케일의 텍스트를 유지합니다.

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
