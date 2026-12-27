---
createdAt: 2025-11-25
updatedAt: 2026-12-26
priority: 8
title: i18n 번들 크기 및 성능 최적화
description: 국제화(i18n) 콘텐츠를 최적화하여 애플리케이션 번들 크기를 줄이세요. Intlayer를 통해 사전(dictionary)의 트리 쉐이킹(tree shaking)과 지연 로딩(lazy loading)을 활용하는 방법을 알아봅니다.
keywords:
  - 번들 최적화
  - 콘텐츠 자동화
  - 동적 콘텐츠
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - bundle-optimization
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "컴포넌트 외부에서 읽는 콘텐츠에도 import 모드가 적용되도록 `getIntlayer`를 await"
  - version: 9.10.0
    date: 2026-12-03
    changes: "동적 모드 섹션에 로딩 최적화 문서 링크 추가"
  - version: 9.2.1
    date: 2026-08-09
    changes: "`purge`와 `minify`가 이제 `@intlayer/swc`를 통해 Next.js에서 동작합니다. `babel.config.js`가 필요 없습니다"
  - version: 8.12.0
    date: 2026-06-24
    changes: "참조 표에서 Babel 플러그인을 필수 파이프라인 순서(extract → purge → minify → optimize)로 나열. Babel/Webpack용 `intlayerPurgeBabelPlugin` 및 `intlayerMinifyBabelPlugin` 추가, 플러그인 파이프라인 명확화"
  - version: 8.7.0
    date: 2026-04-08
    changes: "빌드 구성에 `minify` 및 `purge` 옵션 추가"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=260s
---

# i18n 번들 크기 및 성능 최적화

<iframe title="i18n의 모든 것: 웹 국제화 완벽 가이드" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=260&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

JSON 파일에 의존하는 i18n 라이브러리에서는 콘텐츠를 직접 namespace로 나누지 않으면, 사용자가 한 페이지를 보려고 모든 페이지, 심지어 모든 언어의 번역을 다운로드하는 경우가 많습니다.

**Intlayer는 이 문제를 빌드 시점에 해결합니다.** 각 컴포넌트가 사용하는 사전을 감지하여 해당 콘텐츠만 번들에 주입합니다.

## 목차

<TOC />

## 고려해야 할 문제들

i18n 솔루션은 5가지 방식으로 번들 용량을 증가시킵니다. Intlayer는 각각의 문제를 해결합니다:

1. **라이브러리 코드.** Intlayer의 함수는 작고 로직을 공유하며 tree-shaking이 가능합니다. 사용하지 않는 함수는 번들러가 제거합니다.

2. **다른 페이지 및 로케일의 콘텐츠.** 일반적인 i18n 라이브러리의 용량은 5 KB ~ 25 KB인 반면, JS 청크 내 페이지의 텍스트 콘텐츠는 20 KB ~ 60 KB에 달합니다. 실제 비용은 콘텐츠 누수(Content Leakage)에서 발생합니다. 10개 로케일에서 10개 페이지를 가진 앱은 단 **1개**의 페이지만 필요한 상황에서도 100개 페이지 분량의 콘텐츠를 전송할 수 있습니다. 빌드 시점(Babel / SWC / Vite 플러그인)에 Intlayer는 현재 페이지의 콘텐츠만 로드하며, `dynamic` 가져오기 모드에서는 현재 로케일만 로드합니다.

   ![아키텍처별 이론상의 콘텐츠 누수](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

   이 그래프는 페이지당 약 30 KB의 텍스트가 포함된 1~10개 로케일의 1~10개 페이지에 대한 비용을 추정합니다. 동적 가져오기는 로케일 축을 제거하고, 컴포넌트별 콘텐츠는 페이지 축을 제거하며, 이 둘의 조합만이 페이로드를 일정하게 유지합니다.

3. **사용하지 않는 기능.** 쿠키, local storage, URL 접두사, 콘텐츠 fallback, ICU 메시지 형식은 각각 로직을 추가합니다. Paraglide처럼 코드베이스에 코드를 생성하는 대신, Intlayer는 빌드 시점에 설정에서 환경 변수를 주입하므로 번들러가 사용하지 않는 기능을 제거합니다.

4. **사용하지 않거나 장황한 콘텐츠.** Vite와 Next.js에서 Intlayer는 코드가 전혀 읽지 않는 사전 필드를 [purge](#파지-사용하지-않는-필드-제거)하고 남은 키를 [minify](#최소화-필드-키-이름-변경)할 수 있습니다.

5. **중복된 콘텐츠.** 동일한 키를 공유하는 사전은 여러 `.content` 파일에서 가져왔든 로컬 및 원격([Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)) 소스에서 가져왔든 상관없이 단일 사전으로 병합됩니다.

## 작동 방식

Intlayer는 **컴포넌트별 접근 방식(per-component approach)**을 사용합니다. 전역 JSON 파일과 달리 콘텐츠는 컴포넌트 내부나 컴포넌트 옆에 정의됩니다. 빌드 과정에서 Intlayer는 다음과 같은 작업을 수행합니다:

1. **분석**: 코드를 분석하여 `useIntlayer` 호출을 찾습니다.
2. **구축**: 해당하는 사전 콘텐츠를 구축합니다.
3. **대체**: 설정에 따라 최적화된 코드로 `useIntlayer` 호출을 대체합니다.

이를 통해 다음과 같은 효과를 보장합니다:

- 컴포넌트가 가져오기(import) 되지 않은 경우, 해당 콘텐츠는 번들에 포함되지 않습니다 (Dead Code Elimination).
- 컴포넌트가 지연 로드(lazy load) 되는 경우, 해당 콘텐츠도 지연 로드됩니다.

## 플랫폼별 설정

<Tabs>
 <Tab value="nextjs">

### Next.js

Next.js는 빌드에 SWC를 사용하므로 `@intlayer/swc` 플러그인이 필요합니다. **v9.2.1**부터 이 하나의 패키지가 최적화(임포트 재작성), 퍼지, 압축 등 전체 파이프라인을 담당합니다.

> Next.js에서 SWC 플러그인이 아직 실험 단계이므로 이 플러그인은 기본적으로 설치되지 않습니다. 향후 변경될 수 있습니다.

> **Next.js 14.2.x 또는 15.2.0 이상이 필요합니다.** Wasm 플러그인은 해당 형식을 이해하는 SWC가 포함된 Next.js 버전에서만 로드되므로, `@intlayer/swc`는 버전 범위마다 빌드를 하나씩 제공하고 `withIntlayer`가 알맞은 것을 선택합니다. 그 외 버전(14.2 미만, 15.0, 15.1)에서는 플러그인이 등록되지 않습니다. 이 경우에도 빌드는 성공하며, 번들 최적화만 적용되지 않습니다.

<Tabs>
 <Tab value="npm">

```bash packageManager="npm"
npm install -D @intlayer/swc
```

```bash packageManager="yarn"
yarn add -D @intlayer/swc
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/swc
```

```bash packageManager="bun"
bun add -d @intlayer/swc
```

 </Tab>
 <Tab value="Crates.io (rust)">

```toml fileName="Cargo.toml"
[dependencies]
intlayer-swc-plugin = "*"
```

[View on Crates.io](https://crates.io/crates/intlayer-swc-plugin)

 </Tab>
</Tabs>

설치되면 Intlayer가 플러그인을 자동으로 감지하여 사용합니다.

**퍼지와 압축** 패스(필드 제거 및 필드 이름 변경)에는 추가 패키지도 `babel.config.js`도 필요하지 않습니다. 설정을 `withIntlayer`로 감싸고 `intlayer.config.ts`에서 플래그를 켜십시오:

```typescript fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {/* 당신의 설정 */};

export default withIntlayer(nextConfig);
```

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // 번들된 JSON에서 사용되지 않는 콘텐츠 필드를 제거합니다
    minify: true, // 콘텐츠 필드 키를 짧은 별칭으로 변경합니다
  },
};

export default config;
```

`next build` 동안 `withIntlayer`가 소스를 분석하고 컴파일된 사전을 재작성한 뒤, 생성된 필드 이름 변경 테이블을 `@intlayer/swc`에 전달하면 플러그인이 코드의 해당 속성 접근을 갱신합니다.

> `withIntlayerSync`가 아니라 비동기 `withIntlayer`를 사용하십시오. 동기 버전은 분석 파이프라인을 실행하지 않으므로 퍼지와 압축이 적용되지 않습니다.

> 퍼지와 압축은 `next build`에서만 실행됩니다. 최적화 파이프라인은 `next dev` 중에는 꺼져 있습니다.

**이전 버전(9.2.1 이전)** 에서는 `@intlayer/babel`과 `intlayerPurgeBabelPlugin` 및 `intlayerMinifyBabelPlugin`을 선언하는 `babel.config.js`가 필요했습니다. 이 파일은 더 이상 필요하지 않으며 삭제할 수 있습니다.

 </Tab>
 <Tab value="vite">

### Vite

Vite는 `vite-intlayer`의 종속성인 `@intlayer/babel`을 사용하므로 등록할 플러그인이 없습니다. 가져오기 재작성은 프로덕션 빌드에서 기본으로 실행됩니다. purge와 minify는 활성화하기 전까지 꺼져 있습니다.

`intlayer.config.ts`에서 해당하는 플래그를 설정하여 purge와 minify를 활성화합니다:

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // 번들된 JSON에서 사용되지 않는 콘텐츠 필드 제거
    minify: true, // 콘텐츠 필드 키를 짧은 별칭으로 이름 변경
  },
};

export default config;
```

 </Tab>
 <Tab value="webpack">

### Webpack (및 Babel이 포함된 Next.js)

`@intlayer/babel` 설치:

```bash packageManager="npm"
npm install -D @intlayer/babel
```

```bash packageManager="yarn"
yarn add -D @intlayer/babel
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/babel
```

```bash packageManager="bun"
bun add -d @intlayer/babel
```

네 가지 플러그인을 `babel.config.js`에 올바른 순서로 모두 추가합니다:

```javascript fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerPurgeBabelPlugin,
  intlayerMinifyBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getPurgePluginOptions,
  getMinifyPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  plugins: [
    // Extract: 하드코딩된 콘텐츠를 사전으로 이동 (compiler.enabled인 경우)
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],

    // Purge: .intlayer/**/*.json에서 사용되지 않는 필드 제거
    //    (intlayer.config.ts의 build.purge 플래그를 읽습니다)
    [intlayerPurgeBabelPlugin, getPurgePluginOptions()],

    // Minify: JSON + 소스 코드의 필드 키 이름 변경
    //    (intlayer.config.ts의 build.minify 플래그를 읽습니다)
    [intlayerMinifyBabelPlugin, getMinifyPluginOptions()],

    // Optimize: useIntlayer('key') → useDictionary(hash) 재작성
    //    사전 키를 지우기 때문에 마지막에 위치해야 합니다.
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

 </Tab>
</Tabs>

## 플러그인 레퍼런스

Intlayer의 빌드 최적화는 각각 단일 책임을 갖는 여러 개별 플러그인으로 나뉘어 있습니다. 각 플러그인이 어떤 역할을 하는지 이해하면 설정 시의 혼란을 방지할 수 있습니다.

### Babel 플러그인 (`@intlayer/babel`)

이들은 Webpack 기반 설정(Babel을 사용하는 Next.js, CRA, 커스텀 Webpack 등)의 `babel.config.js`에서 직접 사용됩니다.

아래 표는 필수 파이프라인 순서(즉 `babel.config.js`에 나타나야 하는 순서와 동일)로 나열합니다:

| 플러그인                      | 기능                                                                                                                                |
| :---------------------------- | :---------------------------------------------------------------------------------------------------------------------------------- |
| `intlayerExtractBabelPlugin`  | Compiler: 컴포넌트의 하드코딩된 콘텐츠를 사전으로 추출합니다 (`compiler.enabled`를 설정한 경우에만)                                 |
| `intlayerPurgeBabelPlugin`    | 모든 소스 파일을 스캔하여 컴파일된 `.intlayer/**/*.json` 사전 파일에서 **사용되지 않는 콘텐츠 필드**를 제거합니다.                  |
| `intlayerMinifyBabelPlugin`   | 소스 코드에서 **콘텐츠 필드 키의 이름을** 짧은 알파벳 별칭(`title` → `a`)으로 **변경**합니다 (JSON 파일의 키는 purge 단계에서 변경) |
| `intlayerOptimizeBabelPlugin` | `useIntlayer('key')`를 `useDictionary(hash)`로 재작성하고 일치하는 사전의 `import`를 주입합니다.                                    |

> **플러그인 순서가 중요합니다.** `babel.config.js`에서 purge 및 minify 플러그인은 optimize 플러그인 **앞에** 나타나야 합니다. optimize 패스는 `useIntlayer('key')`를 불투명한 `useDictionary(hash)` 호출로 대체하여 purge 및 minify 패스가 어떤 필드가 사용되는지 식별하는 데 필요한 사전 키 정보를 지웁니다.

각 Babel 플러그인에는 구성을 로드할 때 한 번 `intlayer.config.ts`를 읽고 미리 해석된 값을 반환하는 옵션 헬퍼(options helper)가 있습니다:

| 옵션 헬퍼                    | 사용하는 플러그인             |
| :--------------------------- | :---------------------------- |
| `getExtractPluginOptions()`  | `intlayerExtractBabelPlugin`  |
| `getPurgePluginOptions()`    | `intlayerPurgeBabelPlugin`    |
| `getMinifyPluginOptions()`   | `intlayerMinifyBabelPlugin`   |
| `getOptimizePluginOptions()` | `intlayerOptimizeBabelPlugin` |

### Vite 플러그인 (`vite-intlayer`)

Vite 사용자는 **이를 직접 구성하지 않습니다**. `vite.config.ts`에서 `intlayer()`를 호출하면 자동으로 설정됩니다. `intlayer.config.ts`의 `build.purge` 및 `build.minify` 플래그는 추가 플러그인 등록 없이 해당하는 동작을 토글합니다.

| 내부 Vite 플러그인 | 해당하는 동작                                                                            |
| :----------------- | :--------------------------------------------------------------------------------------- |
| Usage analyzer     | `intlayerPurgeBabelPlugin`의 분석 패스와 동일                                            |
| Dictionary prune   | `intlayerPurgeBabelPlugin`의 JSON 작성 패스와 동일                                       |
| Dictionary minify  | `intlayerPurgeBabelPlugin`의 JSON 이름 변경 단계와 동일                                  |
| Babel transform    | `intlayerMinifyBabelPlugin`의 소스 코드 이름 변경 + `intlayerOptimizeBabelPlugin`과 동일 |

### SWC 플러그인 (`@intlayer/swc`)

Next.js 사용자도 **이것들을 직접 설정하지 않습니다**. **v9.2.1**부터 `next.config.ts`의 `withIntlayer()`가 `build.purge`와 `build.minify` 플래그만으로 퍼지, 압축, 임포트 재작성이라는 전체 파이프라인을 실행합니다.

SWC Wasm 플러그인은 한 번에 한 파일만 변환하고 파일 시스템에 접근할 수 없기 때문에 작업이 둘로 나뉩니다:

| 패스                                 | 실행 위치                   | 하는 일                                                                                         |
| :----------------------------------- | :-------------------------- | :---------------------------------------------------------------------------------------------- |
| 사용 분석 + JSON 퍼지/압축           | Node, `withIntlayer()` 내부 | 모든 컴포넌트 소스 파일을 읽고 `.intlayer/**/*.json`을 재작성하며 이름 변경 테이블을 생성합니다 |
| 소스 재작성 (`content.title` → `.a`) | `@intlayer/swc` (Wasm)      | 이름 변경 테이블을 코드의 해당 속성 접근에 적용합니다                                           |
| 임포트 재작성 (`useIntlayer` → dict) | `@intlayer/swc` (Wasm)      | `intlayerOptimizeBabelPlugin`과 동일                                                            |

_어떤_ 필드가 사용되지 않는지, 각 필드가 _어떤_ 별칭을 받을지 결정하려면 파일 간 상태와 파일 I/O가 필요하므로 그 절반은 Node에서 실행되며, SWC 플러그인은 결과 테이블만 전달받습니다.

## 설정

`intlayer.config.ts`의 `build` 속성을 통해 Intlayer가 번들을 최적화하는 방법을 제어할 수 있습니다.

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.KOREAN],
    defaultLocale: Locales.ENGLISH,
  },
  dictionary: {
    importMode: "dynamic",
  },
  build: {
    // 빌드 시 useIntlayer() 호출을 직접적인 사전(dictionary) 가져오기(import)로 대체합니다.
    // undefined = 자동 (프로덕션에서 활성화), true = 항상, false = 비활성화.
    optimize: undefined,

    // 컴파일된 사전에서 콘텐츠 필드 키의 이름을 짧은 알파벳 별칭으로
    // 바꿉니다(예: title → a). JSON 크기를 줄입니다; optimize가 필요합니다.
    minify: true,

    // 소스 코드에서 접근되지 않는 콘텐츠 필드를 제거합니다.
    // optimize가 필요합니다.
    purge: true,
  },
};

export default config;
```

> 대부분의 경우 `optimize`는 기본값(`undefined`)을 유지하는 것이 좋습니다.

> 모든 옵션에 대해서는 설정 레퍼런스를 참조하세요: [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)

- [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)

### 빌드 옵션

| 속성           | 타입                  | 기본값      | 설명                                                                                                                                                                          |
| :------------- | :-------------------- | :---------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`optimize`** | `boolean / undefined` | `undefined` | 가져오기(import) 재작성 패스를 활성화합니다. `undefined` = 프로덕션 빌드에서만 활성화됩니다. `false`는 purge 및 minify도 비활성화합니다.                                      |
| **`minify`**   | `boolean`             | `false`     | 컴파일된 JSON 파일에서 콘텐츠 필드 키의 이름을 짧은 알파벳 별칭으로 바꿉니다. 소스 코드에서 일치하는 속성 접근도 재작성합니다. `optimize`가 `false`이면 아무 효과가 없습니다. |
| **`purge`**    | `boolean`             | `false`     | 컴파일된 JSON 파일에서 소스 코드를 통해 정적으로 접근되지 않는 콘텐츠 필드를 제거합니다. `optimize`가 `false`이면 아무 효과가 없습니다.                                       |

### 최소화 (필드 키 이름 변경)

`build.minify`는 JavaScript 번들을 최소화**하지 않습니다**. (이 작업은 번들러가 수행합니다.) 대신 사용자 정의 콘텐츠 필드 키를 짧은 알파벳 별칭으로 대체하여 컴파일된 사전 JSON 파일을 축소합니다:

```
// 최소화 이전
{ "title": "안녕", "subtitle": "세계" }

// 최소화 이후
{ "a": "안녕", "b": "세계" }
```

소스 코드의 모든 속성 접근에도 동일한 이름 변경이 적용되므로, 컴파일된 출력에서는 `content.title`이 `content.a`가 됩니다. 런타임 동작은 동일합니다.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    minify: true,
  },
};

export default config;
```

> `optimize`가 `false`이면 최소화는 건너뜁니다. `editor.enabled`가 `true`이어도 계속 실행되지만, 필드 이름 변경 단계는 건너뜁니다. 비주얼 에디터는 `keyPath`로 편집 내용을 해석하므로 원본 필드 이름이 그대로 유지되어야 합니다.

> Next.js에서는 `@intlayer/swc`가 설치되지 않았거나 로드할 수 없는 경우(Next.js < 14.2, 15.0, 15.1)에도 압축이 건너뛰어집니다. 소스 접근을 재작성하는 쪽이 바로 이 플러그인이므로, 이것 없이 사전만 이름을 바꾸면 코드가 더 이상 존재하지 않는 필드 이름을 읽게 됩니다.

> `importMode: 'fetch'`를 통해 로드된 사전에서도 최소화는 건너뜁니다. JSON이 원본 필드 이름을 사용하여 원격 API에서 제공되기 때문입니다(클라이언트 측 키의 이름을 변경하면 서버/클라이언트 규약이 깨짐).

### 파지 (사용하지 않는 필드 제거)

`build.purge`는 소스 코드에서 실제로 접근하는 콘텐츠 필드를 분석하고 다른 모든 필드를 컴파일된 JSON 파일에서 제거합니다.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true,
  },
};

export default config;
```

**예시:** 5개의 필드가 있지만 2개만 사용되는 사전:

```
// 파지 이전
{ "title": "…", "subtitle": "…", "cta": "…", "footer": "…", "badge": "…" }

// 파지 이후 (소스에서 title + subtitle만 접근됨)
{ "title": "…", "subtitle": "…" }
```

> `optimize`가 `false`이면 파지(purge)는 건너뜁니다. `editor.enabled`가 `true`일 때도 계속 활성 상태를 유지합니다. 정리된 필드는 어떤 컴포넌트에서도 읽지 않으므로 에디터가 이를 렌더링하는 일은 없습니다. Next.js에서는 `@intlayer/swc`를 사용할 수 없을 때도 건너뜁니다. compat 어댑터의 caller는 purge를 비활성화하지 않습니다.

> 소스 파일을 구문 분석할 수 없거나 `useIntlayer`의 결과가 변수에 할당되고 정적 분석기가 추적할 수 없는 방식으로 전달될 때(예: 객체에 스프레드, 구조 분해 없이 prop으로 전달) 파지도 보수적으로 건너뜁니다. 이런 경우에는 전체 사전이 유지됩니다.

### 가져오기 모드 (Import Mode)

페이지와 로케일이 여러 개면 JSON이 번들의 큰 부분을 차지할 수 있습니다. `importMode` 옵션으로 사전 로드 방식을 제어합니다.

### 전역 정의

가져오기 모드는 `intlayer.config.ts` 파일에서 전역으로 정의할 수 있습니다.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic", // 기본값은 'static'
  },
};

export default config;
```

### 사전별 정의

각각의 `.content.{{ts|tsx|js|jsx|mjs|cjs|json|jsonc|json5|md|mdx|yaml|yml}}` 파일에서 개별 사전의 가져오기 모드를 재정의(override)할 수 있습니다.

```ts
import { type Dictionary, t } from "intlayer";

const appContent: Dictionary = {
  key: "app",
  importMode: "dynamic", // 기본 가져오기 모드를 재정의
  content: {
    // ...
  },
};

export default appContent;
```

| 속성             | 타입                               | 기본값     | 설명                                          |
| :--------------- | :--------------------------------- | :--------- | :-------------------------------------------- |
| **`importMode`** | `'static'`, `'dynamic'`, `'fetch'` | `'static'` | 사전을 로드하는 방법을 결정합니다(아래 참조). |

`importMode`는 사전 콘텐츠가 컴포넌트에 전달되는 방식을 정합니다. `intlayer.config.ts`의 `dictionary`에서 전역으로 설정하거나, 사전별 `.content` 파일에서 설정하세요.

### 1. Static 모드 (`default`)

Static(정적) 모드에서 Intlayer는 `useIntlayer`를 `useDictionary`로 대체하고 사전을 JavaScript 번들에 직접 주입합니다.

- **장점:** 즉각적인 렌더링(동기식), 하이드레이션(hydration) 중에 추가 네트워크 요청 없음.
- **단점:** 해당 컴포넌트에서 사용할 수 있는 **모든** 언어의 번역이 번들에 포함됨.
- **적합한 사례:** 단일 페이지 애플리케이션(SPA).

**변환된 코드 예시:**

```tsx
// 작성한 코드
const content = useIntlayer("my-key");

// 변환 후 최적화된 코드 예시 (Static)
// (설명을 위한 예시이며 최적화를 위해 실제 코드는 다를 수 있습니다)
const content = useDictionary({
  key: "my-key",
  content: {
    $t: {
      en: "My title",
      ko: "나의 제목",
    },
  },
});
```

### 2. Dynamic 모드

Dynamic(동적) 모드에서 Intlayer는 `useIntlayer`를 `useDictionaryDynamic`로 대체합니다. 현재 로케일의 JSON만 특별히 지연 로드하기 위해 `import()`(Suspense와 유사한 메커니즘)를 사용합니다.

- **장점:** **로케일 수준의 트리 쉐이킹.** 영어 버전을 보는 사용자는 영어 사전**만** 다운로드합니다. 한국어 사전은 로드되지 않습니다.
- **단점:** 하이드레이션 중 사전마다 네트워크 요청이 한 번 발생합니다 (Vite는 페이지 섹션별로 묶습니다).
- **적합한 사례:** 번들 크기가 중요한 대용량 텍스트 블록, 기사, 또는 여러 언어를 지원하는 애플리케이션.

**변환된 코드 예시:**

```tsx
// 작성한 코드
const content = useIntlayer("my-key");

// 변환 후 최적화된 코드 예시 (Dynamic)
// (설명을 위한 예시이며 최적화를 위해 실제 코드는 다를 수 있습니다)
const content = useDictionaryDynamic(
  {
    en: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/en.json").then(
        (mod) => mod.default
      ),
    ko: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/ko.json").then(
        (mod) => mod.default
      ),
  },
  "my-key"
);
```

> 프로덕션 빌드에서 Intlayer는 다운로드를 미리 시작하고 완료를 기다린 뒤 페이지를 표시합니다. 따라서 동적 모드에서도 로딩 폴백 없이 렌더링됩니다. Next.js 14와 Turbopack을 사용하는 Next.js 15는 예외입니다. [로딩 최적화](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/load_optimization.md)를 참고하세요.

> `importMode: 'dynamic'`을 사용할 때 단일 페이지에서 `useIntlayer`를 사용하는 컴포넌트가 100개인 경우, 브라우저는 100번의 개별 가져오기(fetch)를 시도합니다. 이러한 요청의 "폭포수(waterfall)" 현상을 피하려면 콘텐츠를 아톰(atom) 컴포넌트별로 나누는 대신, 더 적은 수의 `.content` 파일(예: 페이지 섹션당 하나의 사전)로 그룹화하세요. 동일한 키를 사용하는 여러 개의 `.content` 파일을 사용할 수도 있습니다. Intlayer는 이들을 단일 사전으로 병합합니다.

### 3. Fetch 모드

Dynamic 모드와 유사하게 작동하지만 먼저 Intlayer Live Content API에서 사전을 가져오려고 시도합니다. API 호출이 실패하거나 콘텐츠가 실시간 업데이트용으로 표시되지 않은 경우 동적(dynamic) 가져오기로 폴백(fallback)합니다.

**변환된 코드 예시:**

```tsx
// 작성한 코드
const content = useIntlayer("my-key");

// 최적화된 코드 예시 (Fetch)
const content = useDictionaryDynamic(
  {
    en: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/en"
      ).then((res) => res.json()),
    ko: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/ko"
      ).then((res) => res.json()),
  },
  "my-key"
);
```

> 자세한 내용은 Studio 설명서를 참조하세요: [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

> fetch 모드는 원격 API가 제공하는 JSON을 purge하거나 이름을 변경하지 않으며, JSON은 원래 필드 이름을 유지합니다.

### 컴포넌트 외부에서 콘텐츠 읽기

클라이언트 측 함수가 로드하는 콘텐츠를 최적화하려면 `getIntlayer("my-key", locale)`를 async 호출인 `await getIntlayer("my-key", locale)`로 바꾸세요. `dynamic` 및 `fetch` 모드에서는 필요한 콘텐츠만 로드됩니다.

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/intlayer/getIntlayer.md#콘텐츠-await하기)

## 요약: Static vs Dynamic

| 특징                 | Static 모드                         | Dynamic 모드                         |
| :------------------- | :---------------------------------- | :----------------------------------- |
| **JS 번들 크기**     | 큼 (해당 컴포넌트의 모든 언어 포함) | 최소 크기 (코드만 포함, 콘텐츠 없음) |
| **초기 로드**        | 즉각적 (콘텐츠가 번들에 포함됨)     | 약간의 지연 (JSON을 가져옴)          |
| **네트워크 요청**    | 추가 요청 0번                       | 사전 키당 1번의 요청                 |
| **트리 쉐이킹**      | 컴포넌트 수준                       | 컴포넌트 수준 + 로케일 수준          |
| **적합한 사용 사례** | UI 컴포넌트, 소규모 앱              | 텍스트가 많은 페이지, 다국어 지원 앱 |

## 번들 분석하기

번들 분석기는 컴파일된 코드의 treemap을 그립니다. 어떤 JSON 파일이 무거운지, 어떤 라이브러리가 공간을 가장 많이 차지하는지, 어디에서 코드를 분할할지 보여줍니다.

<Tabs>
 <Tab value="vite">

### Vite / Rollup

Vite는 내부적으로 Rollup을 사용합니다. `rollup-plugin-visualizer` 플러그인은 그래프 내 모든 모듈의 크기를 보여주는 대화형 HTML 파일을 생성합니다.

```bash
npm install -D rollup-plugin-visualizer
```

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig({
  plugins: [
    visualizer({
      open: true, // 브라우저에서 리포트를 자동으로 엽니다
      filename: "stats.html",
      gzipSize: true,
      brotliSize: true,
    }),
  ],
});
```

 </Tab>
 <Tab value="nextjs (turbopack)">

### Next.js (Turbopack)

App Router와 Turbopack을 사용하는 프로젝트의 경우, Next.js는 추가 의존성 없이 사용할 수 있는 내장 실험용 분석기를 제공합니다.

```bash packageManager='npm'
npx next experimental-analyze
```

```bash packageManager='yarn'
yarn next experimental-analyze
```

```bash packageManager='pnpm'
pnpm next experimental-analyze
```

```bash packageManager='bun'
bun next experimental-analyze
```

 </Tab>
 <Tab value="nextjs (Webpack)">

### Next.js (Webpack)

Next.js를 Webpack으로 빌드한다면 공식 번들 분석기를 사용하세요. 빌드 중 환경 변수로 활성화합니다.

```bash packageManager='npm'
npm install -D @next/bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D @next/bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D @next/bundle-analyzer
```

```bash packageManager='bun'
bun add -d @next/bundle-analyzer
```

```javascript fileName="next.config.js"
const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
});

module.exports = withBundleAnalyzer({
  // Next.js 설정
});
```

**사용 방법:**

```bash
ANALYZE=true npm run build
```

 </Tab>
 <Tab value="Webpack (CRA / Angular / etc)">

### 표준 Webpack

Create React App (ejected), Angular, 또는 맞춤형 Webpack 설정의 경우 업계 표준인 `webpack-bundle-analyzer`를 사용합니다.

```bash packageManager='npm'
npm install -D webpack-bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D webpack-bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D webpack-bundle-analyzer
```

```bash packageManager='bun'
bun add -d webpack-bundle-analyzer
```

```typescript fileName="webpack.config.ts"
import { BundleAnalyzerPlugin } from "webpack-bundle-analyzer";

export default {
  plugins: [
    new BundleAnalyzerPlugin({
      analyzerMode: "static",
      reportFilename: "bundle-analyzer.html",
      openAnalyzer: false,
    }),
  ],
};
```

 </Tab>
</Tabs>

## 자주 묻는 질문

<FAQ>

<Question title="번역 JSON 파일을 tree-shaking하려면 어떻게 해야 하나요?">

번들러는 문자열 조회로 읽는 JSON 파일에서 사용하지 않는 키를 제거할 수 없습니다. Intlayer는 대신 빌드 타임에 동작합니다. 각 `useIntlayer('key')` 호출을 해당 dictionary만 가져오는 import로 대체하므로, import하지 않은 컴포넌트의 콘텐츠는 포함되지 않습니다. 사용하지 않는 필드까지 제거하려면 `build.purge: true`를 설정하고, 한 번에 locale 하나만 로드하려면 `dictionary.importMode: 'dynamic'`을 설정하세요.

</Question>

<Question title="purge를 활성화했는데도 사용하지 않는 번역 필드가 번들에 남아 있는 이유는 무엇인가요?">

프로덕션 빌드를 확인하고 있는지, `build.optimize`가 `false`가 아닌지 확인하세요. Next.js에서는 `@intlayer/swc`를 설치하고 `withIntlayerSync`가 아닌 `withIntlayer`를 사용하세요. 또한 purge는 소스 파일을 파싱할 수 없거나, 객체에 spread하는 것처럼 정적 분석이 추적할 수 없는 방식으로 `useIntlayer` 결과가 전달되면 dictionary 전체를 유지합니다.

</Question>

<Question title="번들에 필요 없는 번역이 포함되는지 어떻게 확인하나요?">

프로덕션 빌드를 한 다음 번들 분석기를 여세요. Vite는 `rollup-plugin-visualizer`, Turbopack은 `next experimental-analyze`, Webpack은 `@next/bundle-analyzer`와 `webpack-bundle-analyzer`를 사용합니다. 그런 다음 한 페이지가 로드하는 chunk에서 다른 페이지의 문장과 다른 언어의 번역을 검색하세요. 어느 하나라도 발견되면 콘텐츠가 leak되고 있는 것입니다.

</Question>

</FAQ>
