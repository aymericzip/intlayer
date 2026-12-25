---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/nuxtjs-i18n: @nuxtjs/i18n 호환 어댑터"
description: "@nuxtjs/i18n 코드를 그대로 두고 Intlayer로 제공하세요. @intlayer/nuxtjs-i18n를 설치하고 import에 별칭을 지정한 뒤, 어댑터가 내부적으로 무엇을 바꾸는지 확인하세요."
keywords:
  - nuxtjs-i18n
  - nuxt
  - vue
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - nuxtjs-i18n
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/nuxtjs-i18n: @nuxtjs/i18n 호환 어댑터

`@intlayer/nuxtjs-i18n`은 앱을 Intlayer로 옮기기 위해 `@nuxtjs/i18n`을 대체하는 Nuxt 모듈입니다.

## 해야 할 일

프로젝트를 초기화하려면 다음을 실행하세요:

```bash
npx intlayer init --interactive
```

그러면 `intlayer.config.ts`가 생성됩니다. 그다음 `nuxt.config.ts`의 `modules` 배열에서 `@nuxtjs/i18n`을 `@intlayer/nuxtjs-i18n`으로 바꾸세요.

## 내부적으로 어떻게 작동하는지

`@nuxtjs/i18n`은 `vue-i18n`을 래핑하면서 Nuxt 특화 routing composables (`useLocalePath`, `useSwitchLocalePath`, `<NuxtLinkLocale>`)를 제공합니다.

- **Translations:** `@intlayer/vue-i18n`의 composer가 처리합니다(`vue-i18n` 포맷, 파이프 복수형, 반응성). 모듈은 `useI18n()`을 자동 import하고 `#i18n`을 alias하지만 `vue-i18n`은 alias하지 않습니다. 해당 import는 `@intlayer/vue-i18n`으로 바꾸세요.
- **Routing:** Intlayer의 localized URL helpers를 사용하여 routing composables를 mirror합니다.
- **Configuration:** 로케일, 기본 로케일, 라우팅은 `intlayer.config.ts`에서 가져옵니다. `nuxt.config.ts`에 남은 `i18n` 키는 무시됩니다.

> 이러한 라이브러리가 어디에서 왔는지 이해하려면 JavaScript i18n의 역사를 읽어보세요.

- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)
