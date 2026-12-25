---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

`intlayer.config.ts`가 생성됩니다. 그런 다음 `@intlayer/svelte-i18n/plugin`의 `svelteI18nVitePlugin()`을 SvelteKit / Vite plugins에 추가하세요. `svelte-i18n`을 `@intlayer/svelte-i18n`으로 alias합니다. 콘텐츠 규칙에서 `format: "icu"`를 설정하세요. `init`은 현재 `i18next`를 기록하며, 이 경우 `{name}`이 일반 텍스트로 출력됩니다.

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
