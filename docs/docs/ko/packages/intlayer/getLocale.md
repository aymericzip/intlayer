---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: getLocale 함수 문서 | intlayer
description: "getLocale로 요청의 쿠키나 헤더에서 로케일을 감지하고, 없으면 기본 로케일로 대체합니다."
keywords:
  - getLocale
  - translation
  - Intlayer
  - intlayer
  - Internationalization
  - Documentation
slugs:
  - doc
  - packages
  - intlayer
  - getLocale
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "문서 초기화"
author: aymericzip
---

# getLocale 함수 문서

`getLocale` 함수는 요청의 로케일을 감지합니다. 저장된 로케일(쿠키 또는 헤더), 그다음 `Accept-Language`를 읽고, 마지막으로 기본 로케일로 대체합니다. URL이나 경로에서 로케일을 읽으려면 [`getLocaleFromPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/intlayer/exports.md)를 사용하세요.

## 사용법

```ts
import { getLocale } from "intlayer";

const locale = await getLocale({
  getHeader: (name) => request.headers.get(name),
});

// 출력: 'fr'
```

## 매개변수

| 매개변수    | 타입                                            | 설명                                      |
| ----------- | ----------------------------------------------- | ----------------------------------------- |
| `getHeader` | `(name: string) => string \| null \| undefined` | 이름으로 요청 헤더를 읽습니다. 선택 사항. |
| `getCookie` | `(name: string) => string \| null \| undefined` | 이름으로 요청 쿠키를 읽습니다. 선택 사항. |

## 반환값

감지된 로케일 또는 기본 로케일로 resolve되는 `Promise`.
