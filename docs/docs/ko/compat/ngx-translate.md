---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "NGX-Translate에서 Intlayer로 마이그레이션"
description: "compat adapter를 사용하여 Angular 애플리케이션을 ngx-translate에서 Intlayer로 마이그레이션하는 방법을 알아보세요."
keywords:
  - ngx-translate
  - angular
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - ngx-translate
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# NGX-Translate에서 Intlayer로 마이그레이션

compat adapter를 사용하면 템플릿을 다시 작성하지 않고 Angular 앱을 `ngx-translate`에서 Intlayer로 옮길 수 있습니다.

## 해야 할 일

다음을 실행하여 시작하세요:

```bash
npx intlayer init --interactive
```

`intlayer.config.ts`가 생성됩니다. 그런 다음 `@intlayer/ngx-translate/plugin`의 `ngxTranslateVitePlugin`(Vite, Analog) 또는 `@intlayer/ngx-translate/esbuild`(Angular CLI)로 `@ngx-translate/core`를 `@intlayer/ngx-translate`에 alias하세요. `TranslateModule.forRoot()`는 `provideTranslateService()`로 바꾸세요. adapter에는 `TranslateModule`이 없습니다.

## 내부적으로 어떻게 작동하는지

`ngx-translate`는 `TranslateService` (`instant`, `get`, `stream`)와 `{{ 'KEY' | translate:params }}` pipe, `[translate]` directive를 사용합니다.

내부적으로:

- **Services:** `TranslateService`는 `getIntlayer`와 locale observable을 감싸며 동일한 메서드를 제공합니다.
- **Pipes & Directives:** Intlayer dictionaries를 읽도록 다시 작성되었습니다.
- **Loaders:** Intlayer는 build time에 dictionaries를 컴파일하므로(또는 dynamic imports로 로드) HTTP loader가 필요 없습니다. `loader` 옵션과 `TranslateHttpLoader`를 제거하세요. 남겨 둔 loader는 계속 실행되며 그 번역이 dictionaries보다 우선합니다.

> 이러한 라이브러리가 어디에서 왔는지 이해하려면 JavaScript i18n의 역사를 읽어보세요.

- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)

단계별 설정은 [ngx-translate 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_ngx-translate_to_intlayer.md)를 참고하세요.
