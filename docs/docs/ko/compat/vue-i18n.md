---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/vue-i18n: vue-i18n 호환 어댑터"
description: "vue-i18n 코드를 그대로 두고 Intlayer로 제공하세요. @intlayer/vue-i18n를 설치하고 import에 별칭을 지정한 뒤, 어댑터가 내부적으로 무엇을 바꾸는지 확인하세요."
keywords:
  - vue-i18n
  - vue
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - vue-i18n
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/vue-i18n: vue-i18n 호환 어댑터

앱이 `vue-i18n`을 사용한다면 호환 어댑터가 같은 API를 제공하므로, 컴포넌트나 번역 훅을 다시 작성하지 않고 Intlayer로 옮길 수 있습니다.

## 해야 할 일

시작하려면 프로젝트에서 initialization 명령을 실행하세요:

```bash
npx intlayer init --interactive
```

그러면 `intlayer.config.ts`가 생성됩니다. 그다음 Vite 설정에 Intlayer 플러그인을 추가해 `vue-i18n` import를 alias하고, `createI18n()`과 `app.use(i18n)`은 유지하세요. 이 둘이 `$t`, `<i18n-t>`, `v-t`를 등록합니다.

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vueI18nVitePlugin from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

## 내부적으로 어떻게 작동하는지

`vueI18nVitePlugin`은 bundler에 module alias를 주입합니다. 코드베이스의 `vue-i18n` import는 투명하게 `@intlayer/vue-i18n`으로 리다이렉트됩니다.

**내부적으로 adapter는 복잡한 `vue-i18n` 구문을 네이티브로 처리합니다:**

- **Interpolation & Plurals:** `{name}`과 list `{0}` interpolations을 resolve합니다. Pipe plurals (`"car | cars"`)은 위치 의미론에 따라 Intlayer enumeration/plural nodes로 변환됩니다.
- **Formats:** `d()`와 `n()` 같은 함수는 내부적으로 `Intl`을 래핑하여 options에 정의된 `datetimeFormats`와 `numberFormats`를 지원합니다.
- **Global & Local State:** `global.locale`은 Intlayer client에서 지원되는 `WritableComputedRef`로 매핑되므로 reactivity는 정확히 예상대로 작동합니다 (예: `locale.value = 'fr'`).
- **Directives:** `v-t` directive는 등록되고 정상적으로 작동합니다.

앱은 이전과 같이 렌더링되며, 콘텐츠는 Intlayer 사전에서 오고 번들 최적화와 Studio 통합이 더해집니다. `@intlayer/vue-i18n`에서 `useI18n`을 import하고 `namespace`를 전달하면 키가 타입 검사됩니다.

> 이러한 라이브러리가 어디에서 왔는지 이해하려면 JavaScript i18n의 역사를 읽어보세요.

- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)
