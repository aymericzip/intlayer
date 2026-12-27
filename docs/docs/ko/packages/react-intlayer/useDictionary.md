---
createdAt: 2025-02-07
updatedAt: 2026-12-25
priority: 5
title: useDictionary 훅 - React Intlayer 문서
description: "React의 useDictionary로 직접 선언한 사전 객체를 해석하고 번역, 열거형 등을 처리합니다."
keywords:
  - useDictionary
  - React
  - 훅
  - intlayer
  - 지역화
  - i18n
  - 사전
  - 번역
slugs:
  - doc
  - packages
  - react-intlayer
  - useDictionary
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "이력 초기화"
author: aymericzip
---

# useDictionary 훅 문서

`useDictionary` 훅은 dictionary 형태의 객체(key와 content 포함)를 처리하고 그 안의 번역, 열거형 등을 다룹니다. 생성된 dictionary 선언용인 `useIntlayer`와 달리, `useDictionary`는 더 유연하며 dictionary 구조를 따르는 모든 객체에 사용할 수 있습니다.

## 사용법

```tsx
import { useDictionary } from "react-intlayer";
import { t } from "intlayer";

const MyComponent = () => {
  const content = useDictionary({
    key: "my-key",
    content: {
      myTranslation: t({
        en: "Hello",
        fr: "Bonjour",
      }),
    },
  });

  return (
    <div>
      <p>{content.myTranslation}</p>
    </div>
  );
};
```

## 설명

이 훅은 다음 작업을 수행합니다.

1. **로케일 감지**: `IntlayerProvider` 컨텍스트의 현재 로케일을 사용합니다.
2. **번역 처리**: 감지한 로케일에 따라 content를 해석하고, 객체 안의 `t()`, `enu()` 등의 정의를 처리합니다.
3. **유연한 content**: 전달받은 객체를 직접 사용하므로 미리 빌드된 dictionary에 속하지 않는 객체에 적합합니다. 결과는 dictionary `key`와 로케일 기준으로 메모이제이션되므로 `content`만 바꾸면 다시 계산되지 않습니다.
