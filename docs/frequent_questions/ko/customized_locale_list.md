---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: 로케일 목록을 어떻게 사용자 정의하나요?
description: "intlayer.config.ts에서 Intlayer가 지원하는 로케일 목록을 지역 변형과 기본 로케일을 포함해 사용자 정의하세요."
keywords:
  - 로케일
  - 목록
  - intlayer
  - 구성
  - availableLocales
  - defaultLocale
  - useLocale
  - 훅
  - 로케일
  - 목록
slugs:
  - frequent-questions
  - customized-locale-list
author: aymericzip
---

# 영어와 같은 특정 언어 유형을 차단할 수 있나요? 사전에 영어를 추가하고 있는데 웹사이트에서는 아직 영어를 사용 가능하게 하고 싶지 않습니다.

네. `internationalization.locales`에서 영어를 빼세요. 웹사이트에서는 나열된 로케일만 사용할 수 있습니다. 기본 `strictMode`(`inclusive`)에서는 콘텐츠 파일의 `en` 번역을 그대로 둘 수 있습니다.

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.FRENCH,
  },
};

export default config;
```

또는

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const allLocales = [Locales.FRENCH, Locales.SPANISH, Locales.ENGLISH];

const config: IntlayerConfig = {
  internationalization: {
    locales: allLocales.filter((locale) => locale !== Locales.ENGLISH),
    defaultLocale: Locales.FRENCH,
  },
};

export default config;
```

영어가 준비되면 `Locales.ENGLISH`를 `locales`에 다시 추가하세요.

`useLocale` 훅은 설정된 이 로케일들을 `availableLocales`로 반환합니다:

```ts
import { useLocale } from "react-intlayer";

const { availableLocales } = useLocale();

console.log(availableLocales); // [Locales.FRENCH, Locales.SPANISH]
```
