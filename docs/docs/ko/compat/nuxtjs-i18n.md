---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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

```diff fileName="nuxt.config.ts"
  export default defineNuxtConfig({
-   modules: ["@nuxtjs/i18n"],
+   modules: ["@intlayer/nuxtjs-i18n"],
  });
```

## 내부적으로 어떻게 작동하는지

`@nuxtjs/i18n`은 `vue-i18n`을 래핑하면서 Nuxt 특화 routing composables (`useLocalePath`, `useSwitchLocalePath`, `<NuxtLinkLocale>`)를 제공합니다.

- **Translations:** `@intlayer/vue-i18n`의 composer가 처리합니다(`vue-i18n` 포맷, 파이프 복수형, 반응성). 모듈은 `useI18n()`을 자동 import하고 `#i18n`을 alias하지만 `vue-i18n`은 alias하지 않습니다. 해당 import는 `@intlayer/vue-i18n`으로 바꾸세요.
- **Routing:** Intlayer의 localized URL helpers를 사용하여 routing composables를 mirror합니다.
- **Configuration:** 로케일, 기본 로케일, 라우팅은 `intlayer.config.ts`에서 가져옵니다. `nuxt.config.ts`에 남은 `i18n` 키는 무시됩니다.

> 이러한 라이브러리가 어디에서 왔는지 이해하려면 JavaScript i18n의 역사를 읽어보세요.

- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)

## 자주 묻는 질문

<FAQ>

<Question title="`@nuxtjs/i18n` strategy는 Intlayer의 라우팅 모드와 어떻게 대응되나요?">

`strategy` 대신 `intlayer.config.ts`에서 `routing.mode`를 설정하세요:

| `strategy`              | `routing.mode`      |
| ----------------------- | ------------------- |
| `prefix`                | `prefix-all`        |
| `prefix_except_default` | `prefix-no-default` |
| `no_prefix`             | `no-prefix`         |

Intlayer에는 `search-params` 모드도 있으며, 어댑터는 이를 `no_prefix`로 보고합니다.

</Question>

<Question title="localized 페이지 경로에 `defineI18nRoute`가 여전히 동작하나요?">

호출은 컴파일되지만 아무 동작도 하지 않으므로 기존 페이지가 깨지지는 않습니다. localized 경로는 `intlayer.config.ts`의 `routing.rewrite` 설정에 선언하세요. 자세한 내용은 [custom URL rewrites](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/custom_url_rewrites.md)를 참조하세요. `useSetI18nParams()`도 no-op이며, `i18n.config.ts`를 통해 정의한 메시지 카탈로그는 로드되지 않습니다.

</Question>

<Question title="Nuxt에서 Intlayer를 사용하면서 `locales/*.json` 파일을 유지할 수 있나요?">

네. `format: "vue-i18n"`과 `./locales/${locale}.json` 같은 경로를 지정한 [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)을 선언하세요. Intlayer는 빌드 타임에 파일을 dictionary로 컴파일하고 개발 중에는 변경을 감시합니다. `nuxt.config.ts`의 `i18n` 키에 있는 lazy loading 항목은 더 이상 읽지 않으므로, 이 규칙이 이를 대체합니다.

</Question>

</FAQ>
