---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Di Chuyển Từ NGX-Translate Sang Intlayer"
description: "Tìm hiểu cách di chuyển ứng dụng Angular của bạn từ ngx-translate sang Intlayer bằng bộ điều hợp tương thích."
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
    changes: "Đổi tên plugin thành `ngxTranslate()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Di Chuyển Từ NGX-Translate Sang Intlayer

Adapter tương thích chuyển ứng dụng Angular của bạn từ `ngx-translate` sang Intlayer mà không cần viết lại template.

## Phải làm gì

Bắt đầu bằng cách chạy:

```bash
npx intlayer init --interactive
```

Lệnh này tạo `intlayer.config.ts`. Sau đó đặt bí danh `@ngx-translate/core` sang `@intlayer/ngx-translate` bằng `ngxTranslate()` từ `@intlayer/ngx-translate/plugin` (Vite, Analog) hoặc bằng `@intlayer/ngx-translate/esbuild` (Angular CLI). Thay `TranslateModule.forRoot()` bằng `provideTranslateService()`: adapter không có `TranslateModule`.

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

## Những gì diễn ra bên dưới

`ngx-translate` sử dụng `TranslateService` (`instant`, `get`, `stream`) cùng với pipe `{{ 'KEY' | translate:params }}` và directive `[translate]`.

Bên dưới:

- **Service:** `TranslateService` bọc `getIntlayer` và một observable locale, với cùng các phương thức.
- **Pipe & Directive:** Được viết lại để đọc các từ điển Intlayer.
- **Loader:** Intlayer biên dịch từ điển của bạn tại thời điểm build (hoặc tải chúng bằng dynamic import), nên bạn không cần HTTP loader: hãy xóa tùy chọn `loader` và `TranslateHttpLoader`. Loader bạn giữ lại vẫn chạy, và bản dịch của nó được ưu tiên hơn từ điển.

> Để hiểu các thư viện này đến từ đâu, hãy đọc lịch sử i18n trong JavaScript.

- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)

Để thiết lập từng bước, hãy đọc [hướng dẫn di chuyển từ ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_ngx-translate_to_intlayer.md).

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Tôi có thể giữ các tệp `i18n/*.json` của ngx-translate khi dùng Intlayer không?">

Có. Khai báo một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) với `format: "i18next"`, khớp với placeholder `{{name}}` của ngx-translate. Khi mỗi locale là một tệp lồng nhau, thêm `splitKeys: true` để mỗi khóa cấp cao nhất trở thành một từ điển.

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

<Question title="`TranslateService.use()` có còn đổi được ngôn ngữ không?">

Có. `use('fr')` đặt locale Intlayer và phát `onLangChange`, nên pipe, directive và nội dung `useIntlayer` dùng chung một ngôn ngữ đang hoạt động. Các service tạo bằng `provideChildTranslateService()` ủy quyền `use()` cho service cha, phù hợp với route được lazy load.

</Question>

<Question title="Tại sao pipe translate in ra khóa thay vì văn bản?">

Không tìm thấy bản dịch trong ngôn ngữ hiện tại hay các ngôn ngữ dự phòng. Với Intlayer, đoạn đầu tiên của khóa là tên từ điển, nên `'home.title' | translate` cần một từ điển `home` có trường `title`. `missingTranslationHandler` tùy chỉnh sẽ nhận các khóa này, giúp bạn liệt kê những chỗ còn thiếu khi migrate.

</Question>

</FAQ>
