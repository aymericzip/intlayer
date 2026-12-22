---
createdAt: 2026-01-21
updatedAt: 2026-12-22
priority: 5
title: useIntlayer 훅 문서 | solid-intlayer
description: "Solid의 useIntlayer로 사전의 현지화된 콘텐츠를 키로 읽습니다. 로케일 변경에 따라 갱신되는 반응형 값을 반환합니다."
keywords:
  - useIntlayer
  - 사전
  - Intlayer
  - intlayer
  - 국제화
  - 문서
  - Solid
  - Solid.js
slugs:
  - doc
  - packages
  - solid-intlayer
  - useIntlayer
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "모든 읽기 훅의 두 번째 인자로 로케일이나 선택자를 반환하는 함수를 전달할 수 있습니다"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Solid useIntlayer API 사용법을 직접 속성 액세스로 업데이트"
  - version: 8.0.0
    date: 2026-01-21
    changes: "모든 export에 대한 문서 통합"
author: aymericzip
---

# useIntlayer 훅 문서

`useIntlayer` 훅은 키를 사용하여 dictionary에서 로컬라이즈된 콘텐츠를 조회할 수 있게 해줍니다. `Solid`에서는 이 훅이 로케일이 변경될 때마다 업데이트되는 반응형 **accessor** 함수를 반환합니다.

## 사용법

```tsx
import { useIntlayer } from "solid-intlayer";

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

이 훅은 다음 작업을 수행합니다:

1. **로케일 감지**: `IntlayerProvider` 컨텍스트의 현재 로케일을 사용합니다.
2. **사전 주입**: Intlayer 컴파일러가 생성한 최적화된 선언을 사용해 제공된 키에 해당하는 사전의 내용을 자동으로 주입합니다.
3. **반응성**: 전역 로케일 상태가 변경될 때 자동으로 재평가되는 Solid accessor(`Accessor<T>`)를 반환합니다.
4. **번역 처리**: 감지된 로케일을 기반으로 콘텐츠를 결정하며, 딕셔너리 내에서 발견되는 `t()`, `enu()` 등 정의들을 처리합니다.

## 매개변수

- **key**: 딕셔너리의 고유 키(콘텐츠 선언 파일에 정의된 대로).
- **localeOrSelector** (선택 사항): 로케일, 선택자(`{ variant }`, `{ item }`, 필요하면 `locale` 포함) 또는 이 중 하나를 반환하는 함수.

## 반응형 선택자

Solid 컴포넌트의 본문은 한 번만 실행됩니다. 시그널을 따라가려면 함수를 전달하세요. 훅이 반응형 스코프 안에서 함수를 호출하므로 시그널이 바뀌면 콘텐츠가 업데이트됩니다.

```tsx
import { createSignal } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const Hero = () => {
  const [variant, setVariant] = createSignal("default");
  const hero = useIntlayer("hero-banner", () => ({ variant: variant() }));

  return <h1>{hero.headline}</h1>;
};
```

## 반환값

지역화된 콘텐츠를 반환하는 accessor 함수 (`() => Content`).
