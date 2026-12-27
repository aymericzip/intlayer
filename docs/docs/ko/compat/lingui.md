---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Lingui에서 Intlayer로 마이그레이션"
description: "compat adapter를 사용하여 애플리케이션을 Lingui에서 Intlayer로 마이그레이션하는 방법을 알아보세요."
keywords:
  - lingui
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Astro 설정 추가"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Lingui에서 Intlayer로 마이그레이션

Lingui에서 Intlayer로 전환해도 macro workflow는 그대로입니다. macros는 유지되고 메시지는 Intlayer의 JSON 컴파일이 제공합니다.

## 해야 할 일

프로젝트에서 Intlayer를 초기화하여 시작하세요:

```bash
npx intlayer init --interactive
```

`intlayer.config.ts`가 생성됩니다. `@lingui/babel-plugin-lingui-macro` / `@lingui/swc-plugin`은 build에 유지하여 Intlayer compiler _이전에_ 실행되도록 하세요. 그런 다음 `@intlayer/lingui/plugin`의 `lingui()`를 Vite 설정에 추가하세요. `@lingui/core`와 `@lingui/react`를 `@intlayer/lingui`로 alias합니다.

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

### Astro

Astro에서는 `astro-intlayer/compat`의 통합을 사용하세요. `intlayer()`와 Vite 플러그인을 대체하며, `@lingui/*` import는 그대로 유지됩니다:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
  import babel from "@rolldown/plugin-babel";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), lingui()],
    vite: {
      // Compiles the Lingui macros
-     plugins: [lingui(), babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
+     plugins: [babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
    },
  });
```

## 내부적으로 어떻게 작동하는지

Lingui는 macros (`` t`Hello ${name}` ``과 `<Trans>` 같은)를 사용하며, 이는 `i18n._(id, values)` 같은 runtime 호출로 컴파일됩니다.

내부적으로:

- **Macros:** 이전과 동일하게 컴파일되므로 소스 코드는 바뀌지 않습니다.
- **Runtime translation:** alias된 `i18n._()`는 [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)이 카탈로그로부터 만든 Intlayer dictionaries를 읽습니다. 명시적인 메시지 id를 사용하세요. 소스 텍스트에서 생성된 id는 카탈로그에서 해석되지 않습니다.
- **ICU capabilities:** Intlayer의 ICU parser가 plural, select 및 기타 ICU 변형을 처리하며 렌더링 결과는 동일합니다.

> 이러한 라이브러리가 어디에서 왔는지 이해하려면 JavaScript i18n의 역사를 읽어보세요.

- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)

단계별 설정은 [Lingui 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_lingui_to_intlayer.md)를 참고하세요.

## 자주 묻는 질문

<FAQ>

<Question title="Intlayer를 사용하면서 Lingui `.po` 카탈로그를 유지할 수 있나요?">

네. `format: "lingui"`를 지정한 [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)을 선언하세요. `locales/en/messages.po` 같은 파일은 `messages` dictionary가 되며, `@lingui/format-json`의 JSON 카탈로그도 같은 규칙으로 동작합니다.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "lingui",
    content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
  },
],
```

</Question>

<Question title="`@intlayer/lingui`로 전환한 후에도 `i18n.load()`가 동작하나요?">

네, fallback으로 동작합니다. `i18n.load()`나 `loadAndActivate()`에 전달한 메시지는 컴파일된 dictionary에 id가 없을 때 사용되며, dictionary가 우선합니다. 이 카탈로그는 여전히 번들에 포함되고 어댑터는 개발 환경에서 경고를 출력하므로, content rule이 해당 메시지를 다루게 되면 import를 제거하세요.

</Question>

<Question title="앱에 번역 대신 원본 메시지가 표시되는 이유는 무엇인가요?">

id를 찾지 못해 어댑터가 코드에 작성된 `message`로, 그다음 id로 fallback한 것입니다. 흔한 원인은 원본 텍스트에서 생성된 id입니다. `t({ id: "hero.title", message: "Welcome" })`이나 `<Trans id="hero.title">`처럼 각 메시지에 카탈로그와 일치하는 명시적 id를 지정하세요.

</Question>

</FAQ>
