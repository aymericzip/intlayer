---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: getLocaleName 함수 문서 | intlayer
description: "getLocaleName으로 로케일 이름을 다른 언어로 가져옵니다. 예: 'French' 또는 'Français'. 언어 전환기 라벨에 사용하세요."
keywords:
  - getLocaleName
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
  - getLocaleName
history:
  - version: 9.10.0
    date: 2026-12-01
    changes: "서버와 브라우저가 같은 텍스트를 렌더링하도록 이름이 항상 대문자로 시작"
  - version: 7.5.0
    date: 2025-12-18
    changes: "React Native 및 구형 환경용 polyfills 추가"
  - version: 5.5.10
    date: 2025-06-29
    changes: "초기 이력"
author: aymericzip
---

# 문서: `intlayer`의 `getLocaleName` 함수

## 설명

`getLocaleName` 함수는 로케일(`displayLocale`)의 이름을 `targetLocale`의 언어로 반환합니다. `targetLocale`이 없으면 `displayLocale` 자체의 언어로 작성됩니다.

## 매개변수

- `displayLocale: Locales`
  - **설명**: 이름을 알고 싶은 로케일입니다.
  - **타입**: 유효한 로케일을 나타내는 열거형 또는 문자열입니다.

- `targetLocale?: Locales`
  - **설명**: 이름을 표기할 언어의 로케일입니다.
  - **타입**: 선택 사항이며, 유효한 로케일을 나타내는 열거형 또는 문자열입니다.

## 반환값

- **타입**: `string`
- **설명**: `targetLocale`의 언어로 작성된 `displayLocale`의 이름이며, `targetLocale`이 없으면 자체 언어로 반환합니다. 엔진이 이름을 반환하지 않을 때만 `"Unknown locale"`을 반환합니다.

## 사용 예시

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, getLocaleName } from "intlayer";

getLocaleName(Locales.ENGLISH); // 출력: "English"
getLocaleName(Locales.ENGLISH, Locales.FRENCH); // 출력: "Anglais"
getLocaleName(Locales.ENGLISH, Locales.SPANISH); // 출력: "Inglés"
getLocaleName(Locales.ENGLISH, Locales.ENGLISH); // 출력: "English"

getLocaleName(Locales.FRENCH); // 출력: "Français"
getLocaleName(Locales.FRENCH, Locales.FRENCH); // 출력: "Français"
getLocaleName(Locales.FRENCH, Locales.SPANISH); // 출력: "Francés"
getLocaleName(Locales.FRENCH, Locales.ENGLISH); // 출력: "French"

getLocaleName(Locales.CHINESE); // 출력: "中文"
getLocaleName(Locales.CHINESE, Locales.FRENCH); // 출력: "Chinois"
getLocaleName(Locales.CHINESE, Locales.SPANISH); // 출력: "Chino"
getLocaleName(Locales.CHINESE, Locales.ENGLISH); // 출력: "Chinese"

getLocaleName("unknown-locale"); // 출력: "unknown-locale" (Bun, Safari), "Unknown (LOCALE)" (Node.js, Chrome)
```

## 예외 상황

- **`targetLocale`가 제공되지 않은 경우:**
- 함수는 기본적으로 `displayLocale` 자신의 이름을 반환합니다.
- **대소문자:**
  - 이름은 항상 대문자로 시작합니다(`"Русский"`, `"Español"`). 이름이 쓰인 로케일의 대소문자 규칙을 따릅니다. 이 부분은 JavaScript 엔진마다 다릅니다. V8(Node.js, Chrome)은 `"русский"`를, JavaScriptCore(Bun, Safari)는 `"Русский"`를 반환합니다. 서버와 브라우저의 엔진이 다르면 서로 다른 텍스트가 렌더링되어 하이드레이션 오류가 발생합니다.
- **번역 누락:**
  - 이름은 엔진의 `Intl.DisplayNames` 데이터에서 가져옵니다. 코드에 해당하는 이름이 없으면 엔진은 코드를 그대로 반환합니다.

## React Native 및 구형 환경용 Polyfills

`getLocaleName` 함수는 `Intl.DisplayNames` API에 의존하며, 이 API는 React Native나 구형 JavaScript 환경에서는 사용할 수 없습니다. 이러한 환경에서 `getLocaleName`을 사용하는 경우 polyfills를 추가해야 합니다.

애플리케이션 초기에 polyfills를 가져오세요. 가능하면 진입점 파일(예: `index.js`, `App.tsx`, 또는 `main.tsx`)에서 수행하세요:

```typescript
import "intl";
import "@formatjs/intl-locale/polyfill";
import "@formatjs/intl-displaynames/polyfill";
```

자세한 내용은 [FormatJS polyfills 문서](https://formatjs.io/docs/polyfills/intl-displaynames/)를 참조하세요.
