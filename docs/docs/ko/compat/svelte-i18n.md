---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Svelte I18n에서 Intlayer로 마이그레이션"
description: "compat adapter를 사용하여 Svelte 애플리케이션을 svelte-i18n에서 Intlayer로 마이그레이션하는 방법을 알아보세요."
keywords:
  - svelte-i18n
  - svelte
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "플러그인 이름을 `svelteI18n()`로 변경"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Svelte I18n에서 Intlayer로 마이그레이션

compat adapter를 사용하여 Svelte 애플리케이션을 `svelte-i18n`에서 Intlayer로 이동하는 것은 매우 간단합니다.

## 해야 할 일

프로젝트에서 init 명령을 실행하세요.

```bash
npx intlayer init --interactive
```

`intlayer.config.ts`가 생성됩니다. 그런 다음 `@intlayer/svelte-i18n/plugin`의 `svelteI18n()`을 SvelteKit / Vite plugins에 추가하세요. `svelte-i18n`을 `@intlayer/svelte-i18n`으로 alias합니다. 콘텐츠 규칙에서 `format: "icu"`를 설정하세요. `init`은 현재 `i18next`를 기록하며, 이 경우 `{name}`이 일반 텍스트로 출력됩니다.

```diff fileName="vite.config.ts"
  import { sveltekit } from "@sveltejs/kit/vite";
  import { defineConfig } from "vite";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [sveltekit()],
+   plugins: [sveltekit(), svelteI18n()],
  });
```

### Astro

Astro에서는 `astro-intlayer/compat`의 통합을 사용하세요. `intlayer()`와 Vite 플러그인을 대체하며, `svelte-i18n` import는 그대로 유지됩니다:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import svelte from "@astrojs/svelte";
+ import { svelteI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [svelte()],
+   integrations: [svelte(), svelteI18n()],
  });
```

## 내부적으로 어떻게 작동하는지

svelte-i18n은 stores(`$_`, `$t`, `$format` 등)와 ICU MessageFormat을 기반으로 합니다.

내부적으로:

- **Stores:** `@intlayer/svelte-i18n`이 이를 다시 구현합니다. `$_`는 현재 locale에서 파생된 store로, Intlayer resolver를 반환합니다.
- **Keys:** `$_('home.title')` 같은 flat key에서 첫 번째 segment는 Intlayer dictionary 이름입니다.
- **ICU Syntax:** 공유 ICU resolver가 `intl-messageformat`처럼 파싱합니다.
- **Formatters:** `$date`, `$time`, `$number`는 캐시된 `Intl.DateTimeFormat` / `Intl.NumberFormat` 인스턴스를 사용하며 이름 있는 format을 지원합니다.
- **Babel/SWC Analysis:** Intlayer analyzer는 build time에 `.svelte` 파일의 store 호출(`$_`)을 읽어 사용 중인 dictionaries와 field를 파악합니다.

> 이러한 라이브러리가 어디에서 왔는지 이해하려면 JavaScript i18n의 역사를 읽어보세요.

- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)

단계별 설정은 [svelte-i18n 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_svelte-i18n_to_intlayer.md)를 참고하세요.

## 자주 묻는 질문

<FAQ>

<Question title="Intlayer를 사용하면서 svelte-i18n JSON 파일을 유지할 수 있나요?">

네. svelte-i18n은 ICU MessageFormat을 사용하므로 `format: "icu"`를 지정한 [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)을 선언하세요. Intlayer는 빌드 타임에 파일을 읽습니다. namespace당 파일 하나를 사용하면 `$_('home.title')`은 `home.json`의 `title`을 읽습니다.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "icu",
    content: ({ locale, key }) => `./src/locales/${locale}/${key}.json`,
  },
],
```

</Question>

<Question title="`addMessages`, `register`, `waitLocale`은 Intlayer에서도 동작하나요?">

네, 런타임에 가져오는 카탈로그처럼 Intlayer 밖에서 관리하는 메시지에 사용할 수 있습니다. `addMessages()`는 ICU 구문을 컴파일하고, `register()`는 비동기로 로드하며, `waitLocale()`은 loader가 완료되면 resolve됩니다. Intlayer dictionary에는 이 호출이 필요 없으며, `$isLoading`은 항상 `false`입니다.

</Question>

<Question title="번역이 없으면 `$_`는 무엇을 표시하나요?">

svelte-i18n의 순서를 따릅니다. 요청한 locale, `init()`에 전달한 `fallbackLocale`, `handleMissingMessage` callback, 호출의 `default` 값, 마지막으로 id 자체 순입니다. 화면에 `home.title`이 보인다면 대개 `title` 필드를 가진 `home` dictionary가 없는 것입니다.

</Question>

</FAQ>
