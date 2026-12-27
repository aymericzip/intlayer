---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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
  - version: 10.0.0
    date: 2026-12-27
    changes: "플러그인 이름을 `ngxTranslate()`로 변경"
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

`intlayer.config.ts`가 생성됩니다. 그런 다음 `@intlayer/ngx-translate/plugin`의 `ngxTranslate()`(Vite, Analog) 또는 `@intlayer/ngx-translate/esbuild`(Angular CLI)로 `@ngx-translate/core`를 `@intlayer/ngx-translate`에 alias하세요. `TranslateModule.forRoot()`는 `provideTranslateService()`로 바꾸세요. adapter에는 `TranslateModule`이 없습니다.

### Angular CLI

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "angular-intlayer:application",
        "options": {
+         "plugins": ["@intlayer/ngx-translate/esbuild"],
          // ...
        },
      },
      "serve": {
-       "builder": "@angular/build:dev-server",
+       "builder": "angular-intlayer:dev-server",
      },
      "test": {
-       "builder": "@angular/build:unit-test",
+       "builder": "angular-intlayer:unit-test",
      },
    },
  }
```

### Vite (Analog)

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import analog from "@analogjs/platform";
+ import { ngxTranslate } from "@intlayer/ngx-translate/plugin";

  export default defineConfig(() => ({
-   plugins: [analog()],
+   plugins: [analog(), ngxTranslate()],
  }));
```

### `provideTranslateService()`

```diff fileName="src/app/app.config.ts"
- import { type ApplicationConfig, importProvidersFrom } from "@angular/core";
- import { TranslateModule } from "@ngx-translate/core";
- import { provideTranslateHttpLoader } from "@ngx-translate/http-loader";
+ import type { ApplicationConfig } from "@angular/core";
+ import { provideTranslateService } from "@ngx-translate/core";

  export const appConfig: ApplicationConfig = {
    providers: [
-     importProvidersFrom(
-       TranslateModule.forRoot({
-         lang: "en",
-         fallbackLang: "en",
-         loader: provideTranslateHttpLoader({ prefix: "/i18n/" }),
-       })
-     ),
+     provideTranslateService({ lang: "en", fallbackLang: "en" }),
    ],
  };
```

## 내부적으로 어떻게 작동하는지

`ngx-translate`는 `TranslateService` (`instant`, `get`, `stream`)와 `{{ 'KEY' | translate:params }}` pipe, `[translate]` directive를 사용합니다.

내부적으로:

- **Services:** `TranslateService`는 `getIntlayer`와 locale observable을 감싸며 동일한 메서드를 제공합니다.
- **Pipes & Directives:** Intlayer dictionaries를 읽도록 다시 작성되었습니다.
- **Loaders:** Intlayer는 build time에 dictionaries를 컴파일하므로(또는 dynamic imports로 로드) HTTP loader가 필요 없습니다. `loader` 옵션과 `TranslateHttpLoader`를 제거하세요. 남겨 둔 loader는 계속 실행되며 그 번역이 dictionaries보다 우선합니다.

> 이러한 라이브러리가 어디에서 왔는지 이해하려면 JavaScript i18n의 역사를 읽어보세요.

- [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)

단계별 설정은 [ngx-translate 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_ngx-translate_to_intlayer.md)를 참고하세요.

## 자주 묻는 질문

<FAQ>

<Question title="Intlayer를 사용하면서 ngx-translate의 `i18n/*.json` 파일을 유지할 수 있나요?">

네. ngx-translate의 `{{name}}` placeholder와 일치하는 `format: "i18next"`를 지정한 [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)을 선언하세요. locale당 중첩 구조의 파일 하나를 사용한다면, `splitKeys: true`를 추가해 최상위 키가 각각 dictionary가 되도록 하세요.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "i18next",
    content: ({ locale }) => `./src/assets/i18n/${locale}.json`,
    splitKeys: true,
  },
],
```

</Question>

<Question title="`TranslateService.use()`로 여전히 언어를 변경할 수 있나요?">

네. `use('fr')`는 Intlayer locale을 설정하고 `onLangChange`를 발생시키므로, pipe, directive, `useIntlayer` 콘텐츠가 하나의 활성 언어를 공유합니다. `provideChildTranslateService()`로 만든 서비스는 `use()`를 부모에게 위임하므로 lazy load되는 라우트에 적합합니다.

</Question>

<Question title="translate pipe가 텍스트 대신 키를 출력하는 이유는 무엇인가요?">

현재 언어와 fallback 언어에서 번역을 찾지 못한 것입니다. Intlayer에서는 키의 첫 번째 segment가 dictionary 이름이므로, `'home.title' | translate`에는 `title` 필드가 있는 `home` dictionary가 필요합니다. 커스텀 `missingTranslationHandler`는 이러한 키를 전달받으므로 마이그레이션 중 누락 항목을 정리하는 데 도움이 됩니다.

</Question>

</FAQ>
