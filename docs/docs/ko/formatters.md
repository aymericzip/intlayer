---
createdAt: 2024-08-13
updatedAt: 2027-01-01
priority: 8
title: "포매터: 로케일별 숫자, 날짜, 통화"
description: "Intlayer의 캐시된 Intl 헬퍼로 숫자, 백분율, 통화, 날짜, 상대 시간, 단위를 로케일에 맞게 포맷합니다."
keywords:
  - 포매터
  - Intl
  - 숫자
  - 통화
  - 백분율
  - 날짜
  - 상대 시간
  - 단위
  - 축약
  - 리스트
  - 국제화
slugs:
  - doc
  - formatters
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "getOgLocale 추가"
  - version: 10.0.0
    date: 2026-12-21
    changes: "포매터는 `intlayer/format`에서 import하세요. `intlayer`의 export는 deprecated되었습니다"
  - version: 9.6.0
    date: 2026-10-02
    changes: "로케일이 전달되지 않으면 포매터가 요청의 로케일, 그다음 저장된 로케일을 사용"
  - version: 9.4.0
    date: 2026-08-22
    changes: "Next.js >= 9.4.0 아키텍처로 업데이트"
  - version: 8.0.0
    date: 2026-01-20
    changes: "useIntl 추가"
  - version: 6.2.0
    date: 2025-10-14
    changes: "포매터에서 getIntlayerAsync 제거"
  - version: 5.8.0
    date: 2025-08-20
    changes: "Vue 포매터 추가. 포매터 문서 추가. 리스트 포매터 문서 추가. 추가 Intl 유틸리티 추가 (DisplayNames, Collator, PluralRules). 로케일 유틸리티 추가 (getLocaleName, getLocaleLang, getLocaleFromPath 등). 콘텐츠 처리 유틸리티 추가 (getContent, getTranslation, getIntlayer 등)"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=864s
---

# Intlayer 포매터

<iframe title="i18n의 모든 것: 웹 국제화 완벽 가이드" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## 목차

<TOC/>

## 개요

Intlayer는 네이티브 `Intl` API를 바탕으로 숫자, 통화, 날짜, 목록을 현재 로케일에 맞게 포맷합니다. 로케일을 전달할 필요가 없습니다.

**프레임워크에서는** 앱의 로케일에 연결된 hooks 또는 composables를 import하세요.

| Framework                   | Import                              |
| --------------------------- | ----------------------------------- |
| **React** (클라이언트)      | `react-intlayer/format`             |
| **React** (서버)            | `react-intlayer/server/format`      |
| **Next.js** (클라이언트)    | `next-intlayer/format`              |
| **Next.js** (서버)          | `next-intlayer/server/format`       |
| **React Native**            | `react-native-intlayer/format`      |
| **Vue**                     | `vue-intlayer/format`               |
| **Preact**                  | `preact-intlayer/format`            |
| **Solid**                   | `solid-intlayer/format`             |
| **Svelte**                  | `svelte-intlayer/format`            |
| **Angular**                 | `angular-intlayer/format`           |
| **Lit**                     | `lit-intlayer/format`               |
| **Astro**                   | `astro-intlayer/format`             |
| **Remix**                   | `remix-intlayer/format`             |
| **Vanilla JS** (클라이언트) | `vanilla-intlayer/format`           |
| **Vanilla JS / Node.js**    | `intlayer/format` (provider 불필요) |

hook의 반환값은 프레임워크에 따라 다릅니다. 함수(React, Next.js, Preact, Solid, Astro, Remix, Vanilla JS), computed ref(Vue), store(Svelte), signal(Angular) 또는 `.value`를 제공하는 controller(Lit, host를 전달: `useNumber(this)`)입니다. `useIntl`은 Solid에서는 accessor를, Astro, Remix, Vanilla JS에서는 `{ intl, subscribe }`를 반환합니다.

## 어떤 로케일이 사용되나요?

`locale` 옵션이 항상 우선합니다. 없으면 포매터와 그 hooks(`useNumber`, `useDate`, `useList`…), `useIntl`은 다음 순서로 로케일을 결정합니다.

1. **provider의 로케일**(`IntlayerProvider`). hooks와 composables에 적용됩니다.
2. **현재 요청의 로케일**. 서버에서 Intlayer 통합이 요청을 처리할 때입니다(`express-intlayer`, `fastify-intlayer`, `hono-intlayer`, `remix-intlayer`, `astro-intlayer`…).
3. **브라우저에 저장된 로케일**(cookie, `localStorage`, `sessionStorage`). 언어 전환기가 저장하는 값입니다.
4. 설정의 **`defaultLocale`**.

```ts
import { number, list } from "intlayer/format";

// 저장된 로케일: fr
number(1234.5); // "1 234,5"
list(["pomme", "banane"]); // "pomme et banane"
```

provider나 서버 통합 밖에서는 서버는 `defaultLocale`로, 브라우저는 저장된 로케일로 포맷하므로 hydration 불일치가 발생할 수 있습니다. 서버 렌더링 페이지에서는 provider를 사용하거나 `locale`을 명시적으로 전달하세요.

- [전역 provider 없이 Intlayer를 사용할 수 있나요?](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/ko/use_without_provider.md)

## React 포매터

### 빠른 시작

```tsx
import {
  useNumber,
  useCurrency,
  useDate,
  usePercentage,
  useCompact,
  useList,
  useRelativeTime,
  useUnit,
  useIntl,
} from "react-intlayer/format";
// Next.js 클라이언트: "next-intlayer/format"
// Next.js 서버: "next-intlayer/server/format"
// Preact: "preact-intlayer/format"

const PriceDisplay = () => {
  const currency = useCurrency();
  const percentage = usePercentage();

  return (
    <div>
      <p>가격: {currency(1234.5, { currency: "EUR" })}</p>
      <p>할인: {percentage(0.25)}</p>
    </div>
  );
};
```

### 사용 가능한 hooks

모든 hooks는 `IntlayerProvider`(또는 `IntlayerClientProvider` / `IntlayerServerProvider`)의 로케일을 사용합니다.

| Hook                | 설명                                 | 출력 예                       |
| ------------------- | ------------------------------------ | ----------------------------- |
| `useNumber()`       | 자릿수 구분을 적용한 숫자 포맷       | `"123,456.789"`               |
| `useCurrency()`     | 통화 값 포맷                         | `"€1,234.50"`                 |
| `usePercentage()`   | 백분율 포맷                          | `"25%"`                       |
| `useDate()`         | 날짜와 시간 포맷                     | `"Aug 2, 2025"`               |
| `useRelativeTime()` | 상대 시간 포맷                       | `"in 3 days"`                 |
| `useUnit()`         | 단위가 있는 값 포맷                  | `"5 km"`                      |
| `useCompact()`      | 숫자를 축약 표기로 포맷              | `"1.2K"`                      |
| `useList()`         | 배열을 목록으로 포맷                 | `"apple, banana, and orange"` |
| `useIntl()`         | 로케일에 연결된 `Intl` 객체 가져오기 | `Intl` API 전체 접근          |

### 전체 예제

```tsx
import {
  useNumber,
  useCurrency,
  useDate,
  usePercentage,
  useCompact,
  useList,
  useRelativeTime,
  useUnit,
} from "react-intlayer/format";

const MyComponent = () => {
  const number = useNumber();
  const currency = useCurrency();
  const date = useDate();
  const percentage = usePercentage();
  const compact = useCompact();
  const list = useList();
  const relativeTime = useRelativeTime();
  const unit = useUnit();

  return (
    <div>
      <p>{number(123456.789)}</p>
      <p>{currency(1234.5, { currency: "EUR" })}</p>
      <p>{date(new Date(), "short")}</p>
      <p>{percentage(0.25)}</p>
      <p>{compact(1200)}</p>
      <p>{list(["apple", "banana", "orange"])}</p>
      <p>{relativeTime(new Date(), new Date(Date.now() + 86400000))}</p>
      <p>{unit(5, { unit: "kilometer" })}</p>
    </div>
  );
};
```

### `useIntl` hook

`useIntl`은 로케일에 연결된 `Intl` 객체를 반환합니다. `DisplayNames`, `Collator`, `PluralRules` 같은 API에 사용합니다. React server components에서는 `react-intlayer/server` 또는 `next-intlayer/server/format`에서 import하세요.

```tsx
import { useIntl } from "react-intlayer/format";

const MyComponent = () => {
  const intl = useIntl(); // 컨텍스트 로케일 사용

  // 표준 Intl API이며, undefined이면 로케일이 자동 주입됩니다
  const formatted = new intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(123.45);

  // 필요하면 로케일을 덮어쓸 수 있습니다
  const date = new intl.DateTimeFormat("fr-FR").format(new Date());

  // 다른 Intl 기능 사용
  const displayNames = new intl.DisplayNames(undefined, { type: "language" });
  const languageName = displayNames.of("fr"); // "French" (또는 번역된 이름)

  return (
    <div>
      <p>{formatted}</p>
      <p>{date}</p>
      <p>{languageName}</p>
    </div>
  );
};
```

## Vue 포매터

### 빠른 시작

```vue
<script setup>
import {
  useNumber,
  useCurrency,
  useDate,
  usePercentage,
  useCompact,
  useList,
  useRelativeTime,
  useUnit,
  useIntl,
} from "vue-intlayer/format";

const currency = useCurrency();
const percentage = usePercentage();
</script>

<template>
  <div>
    <p>가격: {{ currency(1234.5, { currency: "EUR" }) }}</p>
    <p>할인: {{ percentage(0.25) }}</p>
  </div>
</template>
```

### 사용 가능한 composables

모든 composables는 주입된 `IntlayerProvider`의 로케일을 따르는 computed ref를 반환합니다. `<script>`에서는 `.value`를 읽고, 템플릿에서는 자동으로 언랩됩니다.

| Composable          | 설명                                 | 출력 예                       |
| ------------------- | ------------------------------------ | ----------------------------- |
| `useNumber()`       | 자릿수 구분을 적용한 숫자 포맷       | `"123,456.789"`               |
| `useCurrency()`     | 통화 값 포맷                         | `"€1,234.50"`                 |
| `usePercentage()`   | 백분율 포맷                          | `"25%"`                       |
| `useDate()`         | 날짜와 시간 포맷                     | `"Aug 2, 2025"`               |
| `useRelativeTime()` | 상대 시간 포맷                       | `"in 3 days"`                 |
| `useUnit()`         | 단위가 있는 값 포맷                  | `"5 km"`                      |
| `useCompact()`      | 숫자를 축약 표기로 포맷              | `"1.2K"`                      |
| `useList()`         | 배열을 목록으로 포맷                 | `"apple, banana, and orange"` |
| `useIntl()`         | 로케일에 연결된 `Intl` 객체 가져오기 | `Intl` API 전체 접근          |

### 전체 예제

```vue
<script setup>
import {
  useNumber,
  useCurrency,
  useDate,
  usePercentage,
  useCompact,
  useList,
  useRelativeTime,
  useUnit,
} from "vue-intlayer/format";

const number = useNumber();
const currency = useCurrency();
const date = useDate();
const percentage = usePercentage();
const compact = useCompact();
const list = useList();
const relativeTime = useRelativeTime();
const unit = useUnit();
</script>

<template>
  <div>
    <p>{{ number(123456.789) }}</p>
    <p>{{ currency(1234.5, { currency: "EUR" }) }}</p>
    <p>{{ date(new Date(), "short") }}</p>
    <p>{{ percentage(0.25) }}</p>
    <p>{{ compact(1200) }}</p>
    <p>{{ list(["apple", "banana", "orange"]) }}</p>
    <p>{{ relativeTime(new Date(), new Date(Date.now() + 86400000)) }}</p>
    <p>{{ unit(5, { unit: "kilometer" }) }}</p>
  </div>
</template>
```

### `useIntl` composable

`useIntl`은 `Intl` API 전체가 필요할 때 로케일에 연결된 `Intl` 객체의 computed ref를 반환합니다.

```vue
<script setup>
import { useIntl } from "vue-intlayer/format";

const intl = useIntl(); // 컨텍스트 로케일 사용

// 표준 Intl API이며, undefined이면 로케일이 자동 주입됩니다
const formatted = new intl.value.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
}).format(123.45);

// 필요하면 로케일을 덮어쓸 수 있습니다
const date = new intl.value.DateTimeFormat("fr-FR").format(new Date());

// 다른 Intl 기능 사용
const displayNames = new intl.value.DisplayNames(undefined, {
  type: "language",
});
const languageName = displayNames.of("fr");
</script>

<template>
  <div>
    <p>{{ formatted }}</p>
    <p>{{ date }}</p>
    <p>{{ languageName }}</p>
  </div>
</template>
```

## Vanilla JS / Node.js 포매터

프레임워크 없이 사용할 때는 `intlayer/format`에서 포매터를 import하세요. `locale` 옵션은 선택 사항입니다. [사용되는 로케일](#어떤-로케일이-사용되나요?)을 참고하세요.

### Import

```ts
import {
  number,
  percentage,
  currency,
  date,
  relativeTime,
  units,
  compact,
  list,
  Intl,
} from "intlayer/format";
```

### 포매터 함수

#### `number(value, options?)`

로케일의 자릿수 구분과 소수점으로 숫자를 포맷합니다.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
number(123456.789); // "123,456.789" (en-US)
number("1000000", { locale: "fr" }); // "1 000 000"
number(1234.5, { minimumFractionDigits: 2 }); // "1,234.50"
```

#### `percentage(value, options?)`

숫자를 백분율로 포맷합니다. 1보다 큰 값은 이미 백분율로 간주합니다(`25`와 `0.25` 모두 `25%`).

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
percentage(0.25); // "25%"
percentage(25); // "25%"
percentage(0.237, { minimumFractionDigits: 1 }); // "23.7%"
```

#### `currency(value, options?)`

값을 통화로 포맷합니다. 기본값은 `USD`이며 소수점 두 자리입니다.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - 주요 옵션: `currency`, `currencyDisplay` (`"symbol" | "code" | "name"`)

```ts
currency(1234.5, { currency: "EUR" }); // "€1,234.50"
currency("5000", { locale: "fr", currency: "CAD", currencyDisplay: "code" }); // "5 000,00 CAD"
```

#### `date(date, optionsOrPreset?)`

날짜 또는 시간을 포맷합니다.

- **date**: `Date | string | number`
- **optionsOrPreset**: `Intl.DateTimeFormatOptions & { locale?: LocalesValues }` 또는 프리셋: `"short" | "long" | "dateOnly" | "timeOnly" | "full"`

```ts
date(new Date(), "short"); // 예: "08/02/25, 02:30 PM"
date("2025-08-02T14:30:00Z", { locale: "fr", month: "long", day: "numeric" }); // "2 août"
```

#### `relativeTime(from, to?, options?)`

두 시점 사이의 시간을 포맷합니다. 첫 번째에 현재 시점, 두 번째에 대상을 전달하세요.

- **from**: `Date | string | number`
- **to**: `Date | string | number` (기본값 `new Date()`)
- **options**: `{ locale?, unit?, numeric?, style? }`
  - `unit`의 기본값은 `"second"`입니다.

```ts
const now = new Date();
const in3Days = new Date(now.getTime() + 3 * 864e5);
relativeTime(now, in3Days, { unit: "day" }); // "in 3 days"

const twoHoursAgo = new Date(now.getTime() - 2 * 3600e3);
relativeTime(now, twoHoursAgo, { unit: "hour", numeric: "auto" }); // "2 hours ago"
```

#### `units(value, options?)`

숫자를 단위와 함께 포맷합니다.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - `unit`(기본값 `"day"`, 예: `"kilometer"`, `"byte"`), `unitDisplay`(`"short" | "narrow" | "long"`, 기본값 `"short"`), `useGrouping`(기본값 `false`)만 적용됩니다.

```ts
units(5, { unit: "kilometer", unitDisplay: "long", locale: "en-US" }); // "5 kilometers"
units(1024, { unit: "byte", unitDisplay: "narrow" }); // "1024B"
```

#### `compact(value, options?)`

숫자를 축약 표기로 포맷합니다.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
compact(1200); // "1.2K"
compact("1000000", { locale: "fr", compactDisplay: "long" }); // "1 million"
```

#### `list(values, options?)`

배열을 현지화된 목록으로 포맷합니다.

- **values**: `(string | number)[]`
- **options**: `Intl.ListFormatOptions & { locale?: LocalesValues }`
  - 주요 옵션: `type` (`"conjunction" | "disjunction" | "unit"`), `style` (`"long" | "short" | "narrow"`)

```ts
list(["apple", "banana", "orange"]); // "apple, banana, and orange"
list(["rouge", "vert", "bleu"], { locale: "fr", type: "disjunction" }); // "rouge, vert ou bleu"
list([1, 2, 3], { type: "unit" }); // "1, 2, 3"
```

## 캐시된 Intl

`intlayer/format`의 `Intl`은 전역 `Intl`을 감싸고 포매터 인스턴스(`NumberFormat`, `DateTimeFormat`, `RelativeTimeFormat`, `ListFormat`, `DisplayNames`, `Collator`, `PluralRules`, `Segmenter`)를 캐시하므로 호출할 때마다 다시 만들지 않습니다.

> 엔진에 `Intl.DisplayNames`, `ListFormat`, `Segmenter`가 없으면(예: React Native의 Hermes) 기본 fallback을 사용하고 개발 중에 경고를 한 번 출력합니다. polyfill을 로드하세요.

```ts
import { Intl } from "intlayer/format";

// 숫자 포맷
const numberFormat = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});
numberFormat.format(1234.5); // "£1,234.50"

// 언어, 지역 등의 표시 이름
const displayNames = new Intl.DisplayNames("fr", { type: "language" });
displayNames.of("en"); // "anglais"

// 정렬용 비교
const collator = new Intl.Collator("fr", { sensitivity: "base" });
collator.compare("é", "e"); // 0 (같음)

// 복수형 규칙
const pluralRules = new Intl.PluralRules("fr");
pluralRules.select(1); // "one"
pluralRules.select(2); // "other"
```

### 추가 Intl 기능

#### `Intl.DisplayNames`

언어, 지역, 통화, 문자 체계의 현지화된 이름:

```ts
import { Intl } from "intlayer/format";

const languageNames = new Intl.DisplayNames("en", { type: "language" });
languageNames.of("fr"); // "French"

const regionNames = new Intl.DisplayNames("fr", { type: "region" });
regionNames.of("US"); // "États-Unis"
```

#### `Intl.Collator`

로케일을 고려한 문자열 비교와 정렬:

```ts
import { Intl } from "intlayer/format";

const collator = new Intl.Collator("de", {
  sensitivity: "base",
  numeric: true,
});

const words = ["äpfel", "zebra", "100", "20"];
words.sort(collator.compare); // ["20", "100", "äpfel", "zebra"]
```

#### `Intl.PluralRules`

로케일별 복수형:

```ts
import { Intl } from "intlayer/format";

const pluralRules = new Intl.PluralRules("ar");
pluralRules.select(0); // "zero"
pluralRules.select(1); // "one"
pluralRules.select(2); // "two"
pluralRules.select(3); // "few"
pluralRules.select(11); // "many"
```

## 로케일 유틸리티

### `getLocaleName(displayLocale, targetLocale?)`

로케일의 현지화된 이름을 가져옵니다.

```ts
import { getLocaleName } from "intlayer";

getLocaleName("fr", "en"); // "French"
getLocaleName("en", "fr"); // "Anglais"
getLocaleName("de", "es"); // "Alemán"
```

### `getLocaleLang(locale?)`

로케일에서 언어 코드를 추출합니다.

```ts
import { getLocaleLang } from "intlayer";

getLocaleLang("en-US"); // "en"
getLocaleLang("fr-CA"); // "fr"
getLocaleLang("de"); // "de"
```

### `getOgLocale(locale?)`

로케일을 `og:locale` 형식인 `language_TERRITORY`로 변환합니다:

```ts
import { getOgLocale } from "intlayer";

getOgLocale("en-GB"); // "en_GB"
getOgLocale("fr"); // "fr_FR"
```

### `getLocaleFromPath(inputUrl)`

URL 또는 pathname에서 로케일을 추출합니다. 접두사가 없으면 결과는 routing 모드에 따라 다릅니다. `prefix-no-default`에서는 기본 로케일, `prefix-all`에서는 `undefined`입니다.

```ts
import { getLocaleFromPath } from "intlayer";

getLocaleFromPath("/en/dashboard"); // "en"
getLocaleFromPath("/fr/dashboard"); // "fr"
getLocaleFromPath("/dashboard"); // "en" (기본 로케일)
getLocaleFromPath("https://example.com/fr/dashboard"); // "fr"
```

### `getPathWithoutLocale(inputUrl, locales?)`

URL 또는 pathname에서 로케일 세그먼트를 제거합니다.

```ts
import { getPathWithoutLocale } from "intlayer";

getPathWithoutLocale("/en/dashboard"); // "/dashboard"
getPathWithoutLocale("/fr/dashboard"); // "/dashboard"
getPathWithoutLocale("https://example.com/fr/dashboard"); // "https://example.com/dashboard"
```

### `getLocalizedUrl(url, currentLocale?, options?)`

현지화된 URL을 생성합니다. `options`는 `locales`, `defaultLocale`, `mode` 및 기타 routing 설정을 받으며, 각 항목의 기본값은 설정 파일에서 가져옵니다.

```ts
import { getLocalizedUrl } from "intlayer";

const options = {
  locales: ["en", "fr"],
  defaultLocale: "en",
  mode: "prefix-no-default",
};

getLocalizedUrl("/about", "fr", options); // "/fr/about"
getLocalizedUrl("/about", "en", options); // "/about"
getLocalizedUrl("https://example.com/about", "fr", options); // "https://example.com/fr/about"
```

### `getHTMLTextDir(locale?)`

로케일의 텍스트 방향을 반환합니다.

```ts
import { getHTMLTextDir } from "intlayer";

getHTMLTextDir("en-US"); // "ltr"
getHTMLTextDir("ar"); // "rtl"
getHTMLTextDir("he"); // "rtl"
```

## 콘텐츠 처리 유틸리티

### `getContent(node, nodeProps, plugins?)`

전달한 plugins로 콘텐츠 노드를 변환합니다. `intlayer`가 아니라 `@intlayer/core/interpreter`에서 export됩니다.

```ts
import { getContent, translationPlugin } from "@intlayer/core/interpreter";

const content = getContent(
  contentNode,
  { dictionaryKey: "common", keyPath: [] },
  [translationPlugin("fr")]
);
```

### `getTranslation(languageContent, locale, fallback?)`

한 로케일의 콘텐츠를 추출합니다. `fallback`은 `locale`에 콘텐츠가 없을 때 사용하는 로케일입니다.

```ts
import { getTranslation } from "intlayer";

const content = getTranslation(
  { en: "Hello", fr: "Bonjour", de: "Hallo" },
  "fr",
  "en"
); // "Bonjour"
```

### `getIntlayer(dictionaryKey, locale?, plugins?)`

딕셔너리의 콘텐츠를 가져와 변환합니다.

```ts
import { getIntlayer } from "intlayer";

const content = getIntlayer("common", "fr");
const nestedContent = getIntlayer("common", "fr", customPlugins);
```

## 참고

- 숫자 및 날짜 헬퍼는 문자열도 받으며, 내부에서 숫자나 날짜로 변환합니다.
- `locale` 옵션이 없으면 [결정 순서](#어떤-로케일이-사용되나요?)가 적용되며, `defaultLocale`이 마지막입니다.
- 이 유틸리티는 얇은 wrapper입니다. 고급 포맷에는 표준 `Intl` 옵션을 전달하세요.

## 자주 묻는 질문

<FAQ>

<Question title="Intlayer에서 특정 시간대의 날짜는 어떻게 형식화하나요?">

다른 `Intl.DateTimeFormat` 옵션과 함께 `timeZone`을 전달하세요. `"short"` 같은 preset 문자열은 추가 옵션을 받지 않으므로 객체를 사용합니다:

```ts
import { date } from "intlayer/format";

date("2025-08-02T14:30:00Z", {
  timeZone: "Asia/Tokyo",
  hour: "numeric",
  minute: "2-digit",
});
```

시간대를 명시하면 서버와 브라우저 출력의 시각도 일치합니다.

</Question>

<Question title="사용자의 언어로 '어제'나 '3일 전'을 표시하려면 어떻게 하나요?">

`relativeTime`에 현재 시각, 대상 날짜, 원하는 단위 순으로 전달하세요. "1일 전" 대신 "어제" 같은 표현을 원하면 `numeric: "auto"`를 추가하세요. 단위는 자동으로 선택되지 않으며 기본값은 초입니다.

```ts
const now = new Date();
const yesterday = new Date(now.getTime() - 864e5);

relativeTime(now, yesterday, { unit: "day", numeric: "auto" }); // "yesterday"
```

</Question>

<Question title="percentage(1.5)가 150%가 아닌 1.5%를 반환하는 이유는 무엇인가요?">

`percentage`는 1보다 큰 값을 이미 퍼센트로 표현된 값으로 취급하므로 `1.5`는 1.5%를 의미합니다. 150%를 표시하려면 `150`을 전달하세요. 1 이하의 값은 비율로 읽습니다. `0.25`는 25%, `1`은 100%입니다.

</Question>

<Question title="Intlayer의 currency formatter는 통화를 환산하나요?">

아니요. `currency`는 전달한 금액을 locale의 기호, 구분자, 위치에 맞게 형식화할 뿐입니다. `currency` 옵션(기본값 `USD`)은 금액의 통화를 표시할 뿐 값을 바꾸지 않습니다. 먼저 자체 환율로 가격을 환산한 다음 결과와 해당 통화 코드를 전달하세요.

</Question>

</FAQ>
