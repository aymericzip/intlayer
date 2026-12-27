---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Locale Mapper: localeMap, localeFlatMap, localeRecord"
description: "localeMap, localeFlatMap, localeRecord로 로케일 데이터를 변환해 라우트, 정적 파라미터, 로케일별 객체를 생성합니다."
keywords:
  - 로케일 매퍼
  - 시작하기
  - Intlayer
  - 애플리케이션
  - 패키지
slugs:
  - doc
  - locale-mapper
history:
  - version: 5.7.2
    date: 2025-07-27
    changes: "로케일 매퍼 문서 추가"
author: aymericzip
---

# 로케일 매퍼

로케일 매퍼는 `localeMap`, `localeFlatMap`, `localeRecord` 세 함수로 각 로케일의 데이터를 생성합니다.

## 로케일 매퍼 작동 방식

로케일 매퍼는 로케일에 관한 모든 필요한 정보를 포함하는 `LocaleData` 객체를 기반으로 작동합니다:

```typescript
type LocaleData = {
  locale: LocalesValues; // 현재 로케일 코드 (예: 'en', 'fr')
  defaultLocale: LocalesValues; // 기본 로케일 코드
  isDefault: boolean; // 이 로케일이 기본 로케일인지 여부
  locales: LocalesValues[]; // 사용 가능한 모든 로케일 배열
  urlPrefix: string; // 이 로케일의 URL 접두사 (예: '/fr' 또는 '')
};
```

매퍼 함수는 구성에 있는 각 로케일에 대해 이 데이터를 자동으로 생성하며, 다음 사항을 고려합니다:

- 구성된 로케일 목록
- 기본 로케일 설정
- 기본 로케일이 URL에 접두사로 붙어야 하는지 여부

## 핵심 함수

### `localeMap`

매퍼 함수를 사용하여 각 로케일을 단일 객체로 변환합니다.

```typescript
localeMap<T>(
  mapper: (locale: LocaleData) => T,
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**예제: 라우트 객체 생성하기**

```typescript
import { localeMap } from "intlayer";

const routes = localeMap((localizedData) => ({
  path: localizedData.urlPrefix,
  name: localizedData.locale,
  isDefault: localizedData.isDefault,
  locales: localizedData.locales,
  defaultLocale: localizedData.defaultLocale,
}));

// 결과:
// [
//   { path: '', name: 'en', isDefault: true, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/fr', name: 'fr', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/es', name: 'es', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' }
// ]
```

### `localeFlatMap`

`localeMap`과 유사하지만, 매퍼 함수가 객체 배열을 반환하며 이 배열이 단일 배열로 평탄화됩니다.

```typescript
localeFlatMap<T>(
  mapper: (locale: LocaleData) => T[],
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**예제: 로케일별로 여러 경로 생성하기**

```typescript
import { localeFlatMap } from "intlayer";

const routes = localeFlatMap((localizedData) => [
  {
    path: localizedData.urlPrefix,
    name: localizedData.locale,
    isDefault: localizedData.isDefault,
  },
  {
    path: `${localizedData.urlPrefix}/about`,
    name: `${localizedData.locale}-about`,
    isDefault: localizedData.isDefault,
  },
]);

// 결과:
// [
//   { path: '', name: 'en', isDefault: true },
  { path: '/about', name: 'en-about', isDefault: true },
  { path: '/fr', name: 'fr', isDefault: false },
  { path: '/fr/about', name: 'fr-about', isDefault: false },
  { path: '/es', name: 'es', isDefault: false },
  { path: '/es/about', name: 'es-about', isDefault: false }
]
```

### `localeRecord`

각 로케일이 키가 되고, 매퍼 함수에 의해 변환된 값을 매핑하는 레코드 객체를 생성합니다.

```typescript
localeRecord<T>(
  mapper: (locale: LocaleData) => T,
  locales?: Locales[],
  defaultLocale?: Locales,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): Record<Locales, T>
```

**예제: 번역 파일 로딩하기**

```typescript
import { localeRecord } from "intlayer";

const translations = localeRecord(({ locale }) =>
  require(`./translations/${locale}.json`)
);

// 결과:
// {
//   en: { welcome: 'Welcome', hello: 'Hello' },
//   fr: { welcome: 'Bienvenue', hello: 'Bonjour' },
//   es: { welcome: 'Bienvenido', hello: 'Hola' }
// }
```

## 로케일 매퍼 설정하기

로케일 매퍼는 자동으로 Intlayer 설정을 사용하지만, 매개변수를 전달하여 기본값을 재정의할 수 있습니다:

### 기본 설정 사용하기

```typescript
import { localeMap } from "intlayer";

// intlayer.config.ts의 설정을 사용합니다
const routes = localeMap((data) => ({
  path: data.urlPrefix,
  locale: data.locale,
}));
```

### 설정 재정의하기

```typescript
import { localeMap } from "intlayer";

// 로케일과 기본 로케일을 재정의합니다
const customRoutes = localeMap(
  (data) => ({ path: data.urlPrefix, locale: data.locale }),
  ["en", "fr", "de"], // 사용자 지정 로케일
  "en", // 사용자 지정 기본 로케일
  "prefix-all" // 라우팅 모드: 기본 로케일을 포함한 모든 로케일에 접두사 추가
);
```

## 고급 사용 예제

### 내비게이션 메뉴 생성

```typescript
import { localeMap } from "intlayer";

const navigationItems = localeMap((data) => ({
  label: data.locale.toUpperCase(), // 로케일을 대문자로 표시
  href: data.urlPrefix || "/", // URL 접두사 또는 기본 경로
  isActive: data.isDefault, // 기본 로케일 여부
  flag: `/flags/${data.locale}.svg`, // 로케일에 해당하는 국기 아이콘 경로
}));
```

### 사이트맵 데이터 생성

```typescript
import { localeFlatMap } from "intlayer";

const sitemapUrls = localeFlatMap((data) => [
  {
    url: `${data.urlPrefix}/`, // URL 경로
    lastmod: new Date().toISOString(), // 마지막 수정 날짜
    changefreq: "daily", // 변경 빈도
    priority: data.isDefault ? 1.0 : 0.8, // 우선순위
  },
  {
    url: `${data.urlPrefix}/about`,
    lastmod: new Date().toISOString(),
    changefreq: "monthly",
    priority: data.isDefault ? 0.8 : 0.6,
  },
]);
```

### 동적 번역 로딩

```typescript
import { localeRecord } from "intlayer";

const translationModules = localeRecord(({ locale }) => ({
  messages: import(`./locales/${locale}/messages.json`),
  validation: import(`./locales/${locale}/validation.json`),
  metadata: {
    locale,
    direction: ["ar", "he", "fa"].includes(locale) ? "rtl" : "ltr", // 오른쪽에서 왼쪽으로 읽는 언어인지 여부
  },
}));
```

## 구성 통합

Locale Mapper는 Intlayer 구성을 읽습니다:

- **Locales**: `configuration.internationalization.locales`를 자동으로 사용합니다
- **기본 로케일**: `configuration.internationalization.defaultLocale`를 사용합니다
- **URL 접두사**: `configuration.routing.mode`를 준수합니다

## 자주 묻는 질문

<FAQ>

<Question title="Next.js App Router에서 모든 locale의 static params는 어떻게 생성하나요?">

`[locale]` layout이나 page에서 `next-intlayer`의 기본 제공 함수를 re-export하세요:

```ts
export { generateStaticParams } from "next-intlayer";
```

설정된 locale마다 `{ locale }` 객체 하나를 반환합니다. 목록을 필터링하거나 다른 라우트 파라미터와 결합해야 한다면 `intlayer`의 `localeMap(({ locale }) => ({ locale }))`을 사용하세요.

</Question>

<Question title="앱의 모든 언어를 원어 이름과 함께 나열하려면 어떻게 하나요?">

`localeMap`과 `getLocaleName`을 함께 사용하세요. 인자를 하나만 전달하면 `getLocaleName`은 해당 언어로 작성된 locale 이름을 반환합니다:

```ts
import { getLocaleName, localeMap } from "intlayer";

const languages = localeMap(({ locale }) => ({
  locale,
  label: getLocaleName(locale), // "English", "Français", "Español"
}));
```

</Question>

<Question title="다국어 sitemap에는 localeFlatMap과 generateSitemap 중 무엇을 사용해야 하나요?">

XML sitemap에는 `intlayer`의 `generateSitemap`을 사용하세요. canonical 경로와 `siteUrl`을 받아 라우팅 모드, rewrite, 도메인에 따라 `hreflang` 대체 링크와 `x-default` 항목을 작성합니다. `localeFlatMap`은 라우트 테이블이나 프레임워크 고유 형식의 sitemap 객체처럼 커스텀 구조에 적합합니다. [Next.js 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_16.md)를 참조하세요.

</Question>

<Question title="기본 locale의 urlPrefix가 비어 있는 이유는 무엇인가요?">

기본 라우팅 모드인 `prefix-no-default`는 기본 locale을 prefix 없이 제공하므로 `urlPrefix`가 `''`입니다. `/en`을 얻으려면 `routing.mode`를 `prefix-all`로 설정하거나 mapper 함수의 네 번째 인자로 전달하세요. `no-prefix`와 `search-params` 모드에서는 모든 locale의 `urlPrefix`가 비어 있습니다.

</Question>

</FAQ>
