---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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
  - version: 10.0.0
    date: 2026-12-27
    changes: "플러그인 이름을 `vueI18n()`로 변경"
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

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import vue from "@vitejs/plugin-vue";
+ import vueI18n from "@intlayer/vue-i18n/plugin";

  export default defineConfig({
-   plugins: [vue()],
+   plugins: [vue(), vueI18n()],
  });
```

### Astro

Astro에서는 `astro-intlayer/compat`의 통합을 사용하세요. `intlayer()`와 Vite 플러그인을 대체하며, `vue-i18n` import는 그대로 유지됩니다:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import vue from "@astrojs/vue";
+ import { vueI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [vue()],
+   integrations: [vue(), vueI18n()],
  });
```

## 내부적으로 어떻게 작동하는지

`vueI18n()`은 bundler에 module alias를 주입합니다. 코드베이스의 `vue-i18n` import는 투명하게 `@intlayer/vue-i18n`으로 리다이렉트됩니다.

**내부적으로 adapter는 복잡한 `vue-i18n` 구문을 네이티브로 처리합니다:**

- **Interpolation & Plurals:** `{name}`과 list `{0}` interpolations을 resolve합니다. Pipe plurals (`"car | cars"`)은 위치 의미론에 따라 Intlayer enumeration/plural nodes로 변환됩니다.
- **Formats:** `d()`와 `n()` 같은 함수는 내부적으로 `Intl`을 래핑하여 options에 정의된 `datetimeFormats`와 `numberFormats`를 지원합니다.
- **Global & Local State:** `global.locale`은 Intlayer client에서 지원되는 `WritableComputedRef`로 매핑되므로 reactivity는 정확히 예상대로 작동합니다 (예: `locale.value = 'fr'`).
- **Directives:** `v-t` directive는 등록되고 정상적으로 작동합니다.

앱은 이전과 같이 렌더링되며, 콘텐츠는 Intlayer 사전에서 오고 번들 최적화와 Studio 통합이 더해집니다. `@intlayer/vue-i18n`에서 `useI18n`을 import하고 `namespace`를 전달하면 키가 타입 검사됩니다.

> 이러한 라이브러리가 어디에서 왔는지 이해하려면 JavaScript i18n의 역사를 읽어보세요.

- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)

## 자주 묻는 질문

<FAQ>

<Question title="Intlayer를 사용하면서 vue-i18n JSON locale 파일을 유지할 수 있나요?">

네. `{name}` placeholder와 pipe 복수형을 파싱하는 `format: "vue-i18n"`을 지정한 [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)을 선언하세요. Intlayer는 빌드 타임에 파일을 읽고 개발 중에는 변경을 감시합니다.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "vue-i18n",
    content: ({ locale }) => `./src/locales/${locale}.json`,
  },
],
```

</Question>

<Question title="`createI18n()`의 `messages` 옵션은 어떻게 되나요?">

어댑터는 조회 fallback으로 계속 읽으므로, 일부만 마이그레이션한 앱도 정상적으로 렌더링됩니다. 해당 JSON import는 번들에 남으므로 dictionary가 같은 키를 다루게 되면 제거하세요. `setLocaleMessage()`나 `mergeLocaleMessage()` 같은 런타임 setter는 dictionary가 빌드 타임에 컴파일되므로 경고만 출력합니다.

</Question>

<Question title="Legacy API(`$t`, `this.$i18n`)는 `@intlayer/vue-i18n`에서 동작하나요?">

네. `app.use(i18n)`은 앱에 `$t`, `$tc`, `$te`, `$tm`, `$rt`, `$d`, `$n`, `$i18n`과 `<i18n-t>`, `<i18n-n>`, `<i18n-d>` 컴포넌트, `v-t` directive를 등록합니다. `this.$i18n.locale`을 설정하면 Intlayer 클라이언트를 통해 locale이 변경되므로 두 API가 하나의 활성 언어를 공유합니다.

</Question>

</FAQ>
