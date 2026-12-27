---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: getTranslation 함수 문서 | intlayer
description: "getTranslation으로 번역 맵에서 지정한 로케일의 콘텐츠를 선택합니다. 대체 로케일은 선택 사항입니다."
keywords:
  - getTranslation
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
  - getTranslation
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "더 이상 사용되지 않는 export 제거"
  - version: 5.5.10
    date: 2025-06-29
    changes: "초기 이력"
author: aymericzip
---

# 문서: `intlayer`의 `getTranslation` 함수

## 설명

`getTranslation` 함수(`t`의 런타임 대응 함수)는 사용자 정의 가능한 언어 콘텐츠 집합에서 특정 로케일의 콘텐츠를 가져옵니다. 로케일이 없으면 `fallback` 로케일의 콘텐츠를 반환하며, 전달하지 않았으면 `undefined`를 반환합니다.

번역 선언 방법에 대한 자세한 내용은 [번역 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/translation.md)를 참조하세요.

- [번역 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/translation.md)

## 매개변수

- `languageContent: CustomizableLanguageContent<Content>`
  - **설명**: 여러 로케일에 대한 번역을 포함하는 객체입니다. 각 키는 로케일을 나타내며, 값은 해당 로케일에 맞는 콘텐츠입니다.
  - **타입**: `CustomizableLanguageContent<Content>`
    - `Content`는 기본적으로 `string` 타입이며, 어떤 타입도 될 수 있습니다.

- `locale: Locales`
  - **설명**: 콘텐츠를 가져올 대상 로케일입니다.
  - **타입**: `Locales`

- `fallback?: Locales`
  - **설명**: `locale`에 콘텐츠가 없을 때 사용할 로케일.
  - **타입**: `Locales`

## 반환값

- **타입**: `Content`
- **설명**: 지정된 로케일의 콘텐츠, 없으면 `fallback` 로케일의 콘텐츠.

## 사용 예시

### 기본 사용법

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.FRENCH
);

console.log(content); // 출력: "Bonjour"
```

### 누락된 로케일:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.SPANISH,
  Locales.ENGLISH
);

console.log(content); // 출력: "Hello" (대체 로케일의 콘텐츠)
```

### 사용자 정의 콘텐츠 타입 사용:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const customContent = getTranslation<Record<string, string>>(
  {
    en: { greeting: "Hello" },
    fr: { greeting: "Bonjour" },
  },
  Locales.FRENCH
);

console.log(customContent.greeting); // 출력: "Bonjour"
```

## 예외 상황

- **로케일을 찾을 수 없음:**
  - `locale`(및 기본 언어, `fr-CA`의 경우 `fr`)이 `languageContent`에 없으면 함수는 `fallback` 로케일의 콘텐츠를 반환합니다.
- **불완전한 언어 콘텐츠:**
  - 부분 객체는 기본 언어 및 `fallback` 로케일과 깊은 병합(deep merge)됩니다.
- **TypeScript 강제 적용:**
  - `languageContent`의 로케일이 프로젝트 구성과 일치하지 않으면, TypeScript는 모든 필수 로케일이 정의되도록 강제하여 콘텐츠가 완전하고 타입 안전함을 보장합니다.
