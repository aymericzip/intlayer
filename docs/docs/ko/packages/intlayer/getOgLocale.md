---
createdAt: 2027-01-01
updatedAt: 2027-01-01
priority: 5
title: getOgLocale 함수 문서 | intlayer
description: "getOgLocale을 사용하면 en-GB나 fr 같은 로케일을 Open Graph가 요구하는 og:locale 형식(en_GB, fr_FR)으로 변환할 수 있습니다."
keywords:
  - getOgLocale
  - og:locale
  - Open Graph
  - SEO
  - Intlayer
  - intlayer
  - 국제화
  - 문서
  - JavaScript
slugs:
  - doc
  - packages
  - intlayer
  - getOgLocale
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "초기 이력"
author: aymericzip
---

# 문서: `intlayer`의 `getOgLocale` 함수

## 설명

`getOgLocale` 함수는 로케일을 `og:locale` 메타 태그의 값으로 변환합니다. Open Graph는 `language_TERRITORY` 형식을 요구합니다. `en_GB`는 유효하지만 `en-GB`와 `en`은 유효하지 않습니다.

로케일에 국가가 없으면 해당 언어에서 가장 가능성이 높은 국가를 추가합니다.

## 매개변수

- `locale?: LocalesValues`
  - **설명**: 변환할 로케일 (예: `Locales.ENGLISH_UNITED_KINGDOM`, `"fr"`)
  - **타입**: `LocalesValues` (선택 사항)

## 반환값

- **타입**: `string`
- **설명**: Open Graph 로케일. 로케일이 없거나 유효하지 않으면 Open Graph 기본값인 `en_US`를 반환합니다.

## 사용 예제

### 로케일 변환

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, Locales } from "intlayer";

getOgLocale(Locales.ENGLISH_UNITED_KINGDOM); // Output: "en_GB"
getOgLocale(Locales.ENGLISH); // Output: "en_US"
getOgLocale(Locales.FRENCH); // Output: "fr_FR"
getOgLocale(Locales.JAPANESE); // Output: "ja_JP"
```

### 대체 로케일 추가

`og:locale:alternate`는 페이지의 다른 언어를 같은 형식으로 나열합니다:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, locales, type LocalesValues } from "intlayer";

const getOgLocaleTags = (currentLocale: LocalesValues) => [
  { property: "og:locale", content: getOgLocale(currentLocale) },
  ...locales
    .filter((locale) => locale !== currentLocale)
    .map((locale) => ({
      property: "og:locale:alternate",
      content: getOgLocale(locale),
    })),
];
```

### Next.js Metadata

```typescript fileName="app/[locale]/layout.tsx" codeFormat="typescript"
import { getOgLocale, locales } from "intlayer";
import type { Metadata } from "next";
import type { LocalPromiseParams } from "next-intlayer";

export const generateMetadata = async ({
  params,
}: LocalPromiseParams): Promise<Metadata> => {
  const { locale } = await params;

  return {
    openGraph: {
      locale: getOgLocale(locale),
      alternateLocale: locales
        .filter((alternateLocale) => alternateLocale !== locale)
        .map((alternateLocale) => getOgLocale(alternateLocale)),
    },
  };
};
```

## 예외 상황

- **여러 국가에서 사용되는 언어:**
  - 국가가 없는 언어에는 하나의 국가만 지정됩니다. `pt`는 `pt_BR`을, `zh`는 `zh_CN`을 반환합니다. 다른 국가를 대상으로 하려면 `pt-PT`처럼 전체 로케일을 전달하세요.

- **Open Graph 전용 코드:**
  - `ar`는 `ar_AR`을, `es-419`는 `es_LA`를 반환합니다.

- **문자 체계가 포함된 로케일:**
  - 문자 체계는 결과에서 제거됩니다. `zh-Hant`는 `zh_TW`를 반환합니다.
