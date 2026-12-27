---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: useIntlayer 훅 문서 | react-intlayer
description: "React의 useIntlayer로 사전의 현지화된 콘텐츠를 키로 읽습니다. 콘텐츠 선언 파일에서 타입이 지정됩니다."
keywords:
  - useIntlayer
  - dictionary
  - key
  - Intlayer
  - 국제화
  - 문서
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - react-intlayer
  - useIntlayer
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "초기 이력"
author: aymericzip
---

# useIntlayer 훅 문서

`useIntlayer` 훅은 key로 dictionary에서 로컬라이즈된 content를 가져옵니다. `useDictionary`를 기반으로 하지만 생성된 선언에서 최적화된 dictionary를 자동으로 주입합니다.

## 사용법

```tsx
import { useIntlayer } from "react-intlayer";

const MyComponent = () => {
  const content = useIntlayer("my-dictionary-key");

  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
};
```

## 설명

이 훅은 다음 작업을 수행합니다.

1. **로케일 감지**: `IntlayerProvider` 컨텍스트의 현재 로케일을 사용합니다.
2. **Dictionary 주입**: Intlayer 컴파일러가 생성한 최적화 선언을 사용해, 전달한 key에 해당하는 dictionary content를 자동으로 주입합니다.
3. **번역 처리**: 감지한 로케일에 따라 content를 해석하고, dictionary 안의 `t()`, `enu()` 등의 정의를 처리합니다.
