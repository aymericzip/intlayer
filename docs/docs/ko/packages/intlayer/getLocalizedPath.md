---
createdAt: 2026-01-22
updatedAt: 2026-12-25
priority: 5
title: getLocalizedPath 함수 문서 | intlayer
description: "getLocalizedPath로 내부 경로를 현지화된 형태로 바꿉니다. 재작성 규칙과 로케일 접두사를 적용합니다."
keywords:
  - getLocalizedPath
  - 번역
  - Intlayer
  - intlayer
  - 국제화
  - 문서
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getLocalizedPath
history:
  - version: 8.0.0
    date: 2026-01-22
    changes: "커스텀 URL 재작성 구현"
author: aymericzip
---

# 문서: `intlayer`의 `getLocalizedPath` 함수

## 설명

`getLocalizedPath` 함수는 캐노니컬 경로(애플리케이션 내부 경로)를 제공된 로케일 및 리라이트 규칙에 따라 로컬라이즈된 등가 경로로 변환합니다. 언어별로 달라지는 SEO 친화적 URL을 생성할 때 특히 유용합니다.

[`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/intlayer/getLocalizedUrl.md)의 상대 경로 버전입니다. 단일 도메인에서 상대 입력은 두 함수가 같은 값을 반환합니다. `getLocalizedUrl`과 달리 절대 URL은 반환하지 않으며, 자체 도메인에서 제공되는 로케일은 접두사 없는 경로가 됩니다. 절대 입력도 허용되지만 origin은 버려지고 경로, 쿼리 문자열, 해시만 유지됩니다.

- [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/intlayer/getLocalizedUrl.md)

**주요 기능:**

- `[param]` 구문을 사용한 동적 라우트 매개변수를 지원합니다.
- 구성(configuration)에 정의된 커스텀 리라이트(rewrite) 규칙에 따라 경로를 해석합니다.
- 설정된 라우팅 모드의 로케일 접두사를 적용합니다(`prefix-no-default`, `prefix-all` 등).
- 지정된 로케일에 대한 리라이트 규칙이 없으면 자동으로 캐노니컬 경로로 폴백합니다.
- 반환 타입을 좁힙니다. 리터럴 경로는 컴파일 시점에 현지화된 문자열 리터럴로 해석됩니다.

## 함수 시그니처

```typescript
getLocalizedPath(
  canonicalPath: string,     // 필수
  locale?: Locales,          // 선택
  options?: {                // 선택
    locales?: Locales[];
    defaultLocale?: Locales;
    mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params';
    rewrite?: RoutingConfig['rewrite'];
  }
): string
```

## 매개변수

### 필수 매개변수

- `canonicalPath: string`
  - **설명**: 내부 애플리케이션 경로(예: `/about`, `/product/[id]`).
  - **타입**: `string`
  - **필수**: 예

### 선택적 매개변수

- `locale?: Locales`
  - **설명**: 경로를 현지화할 대상 로케일.
  - **유형**: `Locales`
  - **기본값**: 프로젝트 설정의 기본 로케일.

- `options?: object`
  - **Description**: 라우팅 오버라이드. 모든 항목은 프로젝트의 구성으로 기본값이 설정됩니다.
  - **Type**: `object`

  - `options.locales?: Locales[]`: 지원하는 로케일. **기본값**: `configuration.internationalization.locales`
  - `options.defaultLocale?: Locales`: 기본 로케일. **기본값**: `configuration.internationalization.defaultLocale`
  - `options.mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'`: 경로에 로케일이 표시되는 방식. **기본값**: `configuration.routing.mode`
  - `options.rewrite?: RoutingConfig['rewrite']`: 사용자 정의 rewrite 규칙. **기본값**: `configuration.routing.rewrite`

## 반환값

- **타입**: `string`
- **설명**: 지정된 로케일에 대한 로컬라이즈된 경로입니다.

타입은 구성에서 선언된 재작성 규칙으로부터 좁혀지므로, 편집기는 단순 `string`이 아닌 확인된 경로를 표시합니다:

```typescript codeFormat="typescript"
// 설정: mode 'prefix-no-default', defaultLocale 'en',
//                { '/about': { fr: '/a-propos' }, '/product/[id]': { fr: '/produit/[id]' } }
const about = getLocalizedPath("/about", Locales.FRENCH);
//    ^? '/fr/a-propos'
const product = getLocalizedPath("/product/123", Locales.FRENCH);
//    ^? '/fr/produit/123'
const contact = getLocalizedPath("/contact", Locales.FRENCH);
//    ^? '/fr/contact'  (재작성 규칙이 일치하지 않음, 접두사만 적용됨)
const home = getLocalizedPath("/", Locales.FRENCH);
//    ^? '/fr'
```

같은 좁혀진 범위가 [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/intlayer/getLocalizedUrl.md)으로 흐르며, 이는 locale을 prefixing하기 전에 rewrite 규칙을 적용합니다.

- [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/intlayer/getLocalizedUrl.md)

두 가지 경우는 컴파일 타임에 해결할 수 없기 때문에 `string`으로 확대됩니다:

- 문자열 리터럴이 아닌 경로 (예: 변수에서 생성된 경로);
- 다중 세그먼트 또는 선택적 매개변수를 사용하는 규칙과 일치하는 경로 (`[...slug]`, `[[...slug]]`, `:param?`).

## 예시 사용법

### 기본 사용법 (구성 포함)

intlayer.config.ts에 사용자 지정 리라이트 규칙을 구성한 경우:

```typescript codeFormat="typescript"
import { getLocalizedPath, Locales } from "intlayer";

// 구성: { '/about': { en: '/about', fr: '/a-propos' } }
getLocalizedPath("/about", Locales.FRENCH);
// 출력: "/a-propos"

getLocalizedPath("/about", Locales.ENGLISH);
// 출력: "/about"
```

### 동적 라우트 사용법

```typescript codeFormat="typescript"
import { getLocalizedPath, Locales } from "intlayer";

// 구성: { '/product/[id]': { en: '/product/[id]', fr: '/produit/[id]' } }
getLocalizedPath("/product/123", Locales.FRENCH);
// 출력: "/produit/123"
```

### 수동 리라이트 규칙

함수에 수동 리라이트 규칙을 직접 전달할 수도 있습니다:

```typescript codeFormat="typescript"
import { getLocalizedPath, Locales } from "intlayer";

const manualRules = {
  "/contact": {
    en: "/contact-us",
    fr: "/contactez-nous",
  },
};

getLocalizedPath("/contact", Locales.FRENCH, { rewrite: manualRules });
// 출력: "/fr/contactez-nous"
```

### 로케일 생략

로케일이 주어지지 않으면 경로는 구성된 기본 로케일에 대해 로컬화됩니다:

```typescript codeFormat="typescript"
import { getLocalizedPath } from "intlayer";

// Configuration: defaultLocale = Locales.ENGLISH, { '/about': { en: '/about', fr: '/a-propos' } }
getLocalizedPath("/about");
// 출력: "/about"
```

## 관련 함수

- [`getCanonicalPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/intlayer/getCanonicalPath.md)
- [`getPathWithoutLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/intlayer/getPathWithoutLocale.md)
- [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/intlayer/getLocalizedUrl.md)
