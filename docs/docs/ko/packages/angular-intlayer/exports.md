---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: angular-intlayer 패키지 문서
description: Angular 애플리케이션에 Intlayer를 통합하기 위한 Angular 전용 구성으로, 프로바이더와 서비스를 제공합니다.
keywords:
  - angular-intlayer
  - angular
  - 국제화
  - i18n
slugs:
  - doc
  - packages
  - angular-intlayer
  - exports
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Add useTrustedHTML, provideIntlayerHTMLComponents and provideIntlayerMarkdownComponents. usePathname 유틸리티 추가"
  - version: 8.0.0
    date: 2026-01-21
    changes: "모든 내보내기에 대한 통합 문서" 통합"
author: aymericzip
---

# angular-intlayer 패키지

`angular-intlayer` 패키지는 Intlayer를 Angular 애플리케이션에 통합하는 데 필요한 도구를 제공합니다. 다국어 콘텐츠를 처리하기 위한 프로바이더와 서비스를 포함합니다.

## 설치

```bash
npm install angular-intlayer
```

## 내보내기

가져오기:

```tsx
import "angular-intlayer";
```

### 설정

| 함수              | 설명                                                    |
| ----------------- | ------------------------------------------------------- |
| `provideIntlayer` | Angular 애플리케이션에서 Intlayer를 제공하기 위한 함수. |

### 훅

| 훅                     | 설명                                                                                                               | 관련 문서                                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`          | `useDictionary`를 기반으로 하며, 생성된 declaration에서 딕셔너리의 최적화된 버전을 주입합니다.                     | -                                                                                                                     |
| `useDictionary`        | 사전(key, content)처럼 보이는 객체를 처리합니다. `t()` 번역, 열거형 등도 처리합니다.                               | -                                                                                                                     |
| `useDictionaryAsync`   | `useDictionary`와 동일하지만 비동기 사전을 처리합니다.                                                             | -                                                                                                                     |
| `useDictionaryDynamic` | `useDictionary`와 동일하지만 동적 사전을 처리합니다.                                                               | -                                                                                                                     |
| `useLocale`            | 현재 로케일과 이를 설정하는 함수를 반환합니다.                                                                     | -                                                                                                                     |
| `usePathname`          | 로케일 세그먼트가 제거된 현재 경로를 `Signal<string>`으로 반환합니다. `DestroyRef`를 통해 `popstate`에 반응합니다. | [usePathname](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/angular-intlayer/usePathname.md) |
| `useIntl`              | 현재 로케일에 대한 Intl 객체를 반환합니다 (`angular-intlayer/format`).                                             | -                                                                                                                     |
| `useLoadDynamic`       | 동적 사전을 로드하는 훅.                                                                                           | -                                                                                                                     |

### HTML 및 Markdown

```tsx
import {
  provideIntlayerHTMLComponents,
  provideIntlayerMarkdownComponents,
  useTrustedHTML,
} from "angular-intlayer/html";
```

| 함수                                | 설명                                                                                                           | 관련 문서                                                                                                                   |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `useTrustedHTML`                    | `html()` 또는 `md()` 노드를 `[innerHTML]`용으로 렌더링하는 함수를 반환합니다. 다른 값은 string으로 돌아옵니다. | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/angular-intlayer/useTrustedHTML.md) |
| `provideIntlayerHTMLComponents`     | `html()` 노드의 커스텀 태그용 컴포넌트를 등록합니다.                                                           | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/angular-intlayer/useTrustedHTML.md) |
| `provideIntlayerMarkdownComponents` | `md()` 노드의 커스텀 태그용 컴포넌트를 등록합니다.                                                             | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/angular-intlayer/useTrustedHTML.md) |

### 컴포넌트

| Component                                   | 설명                                                                        |
| ------------------------------------------- | --------------------------------------------------------------------------- |
| `IntlayerNodeComponent` (`<intlayer-node>`) | content 노드를 렌더링합니다. `html()` 및 `md()` 노드는 HTML로 렌더링됩니다. |
