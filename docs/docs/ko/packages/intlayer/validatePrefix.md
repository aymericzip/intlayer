---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: validatePrefix 함수 문서 | intlayer
description: "validatePrefix로 URL 세그먼트가 Intlayer 설정상 유효한 로케일 접두사인지 확인합니다."
keywords:
  - validatePrefix
  - translation
  - Intlayer
  - intlayer
  - Internationalization
  - Documentation
slugs:
  - doc
  - packages
  - intlayer
  - validatePrefix
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Init doc"
author: aymericzip
---

# validatePrefix 함수 문서

`validatePrefix` 함수는 URL 세그먼트가 설정상 유효한 로케일 접두사인지 확인합니다.

## 사용법

```ts
import { validatePrefix } from "intlayer";

validatePrefix("fr");
// Output: { isValid: true, localePrefix: "fr" }

validatePrefix("de");
// Output: { isValid: false, localePrefix: undefined }
```

## 매개변수

| 매개변수 | 타입     | 설명                                                                                                             |
| -------- | -------- | ---------------------------------------------------------------------------------------------------------------- |
| `locale` | `string` | 확인할 세그먼트(슬래시 제외, `'fr'`). 선택적인 두 번째 인수로 `locales`, `defaultLocale`, `mode`를 재정의합니다. |

## 반환값

`{ isValid, localePrefix }` 객체. `no-prefix` 및 `search-params` 모드, 그리고 로케일 코드 형태가 아닌 세그먼트에서는 `isValid`가 항상 `true`입니다.
