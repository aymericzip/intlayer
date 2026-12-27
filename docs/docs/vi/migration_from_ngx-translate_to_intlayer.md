---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Di chuyển từ ngx-translate sang Intlayer"
description: "Di chuyển ứng dụng Angular từ ngx-translate sang Intlayer từng bước. Giữ cho pipe translate, directive translate và TranslateService tiếp tục hoạt động với compat adapter @intlayer/ngx-translate."
keywords:
  - ngx-translate
  - "@ngx-translate/core"
  - intlayer
  - migration
  - internationalization
  - i18n
  - Angular
slugs:
  - doc
  - migration
  - ngx-translate
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Đọc file thông điệp bằng content rule thay vì plugin `syncJSON` / `syncPO`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Thay builder esbuild tùy chỉnh bằng các builder của angular-intlayer"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Di chuyển từ ngx-translate sang Intlayer

## Tại sao nên chuyển từ ngx-translate sang Intlayer?

<AccordionGroup>
<Accordion header="Không cần HTTP loader">

ngx-translate tải các file locale lúc runtime thông qua `TranslateHttpLoader`, làm chậm lần render đầu tiên. Intlayer biên dịch từ điển lúc build, nên bản dịch có sẵn ngay lập tức.

</Accordion>
<Accordion header="Khả năng bảo trì">

Với `useIntlayer`, các key **được định kiểu** theo từ điển của bạn: key không hợp lệ sẽ lỗi khi build. Pipe và service của compat nhận key dạng chuỗi thông thường. Nội dung có thể đặt cạnh các component sử dụng nó.

</Accordion>
<Accordion header="AI Agent">

Nội dung đặt cạnh component **giảm ngữ cảnh cần thiết** cho LLM. Intlayer cung cấp **CLI** để kiểm tra bản dịch còn thiếu, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)**, **[máy chủ MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)** và **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)**.

</Accordion>
<Accordion header="Tự động hóa">

Dịch các thông điệp còn thiếu trong pipeline CI/CD bằng LLM bạn chọn, hoặc chạy nền với [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md).

</Accordion>
<Accordion header="Mở rộng cùng người không phải lập trình viên">

Intlayer cung cấp **[trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)** tự host và **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)** để người dịch và copywriter chỉnh sửa nội dung theo thời gian thực.

</Accordion>
</AccordionGroup>

> Để hiểu các thư viện này đến từ đâu, hãy đọc [lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md).

## Chiến lược di chuyển

1. **Compat adapter (khuyến nghị cho ứng dụng hiện có)**: cài `@intlayer/ngx-translate`. Package này cung cấp cùng API với `@ngx-translate/core` (`provideTranslateService`, `TranslateService`, `TranslatePipe`, `TranslateDirective`) và phục vụ thông điệp từ các từ điển Intlayer. Template của bạn giữ nguyên.
2. **Di chuyển hoàn toàn**: thay dần các lời gọi ngx-translate bằng `useIntlayer` từ `angular-intlayer` và các file `.content.ts` đặt cạnh component.

## Mục lục

<TOC/>

## Di chuyển nhanh

<Steps>
<Step number={1} title="Thiết lập nhanh với `intlayer init`">

Chạy lệnh `init` tại thư mục gốc của dự án:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

Lệnh này phát hiện `@ngx-translate/core` và kết nối Intlayer phía sau nó, không thay đổi các component của bạn:

- cài Intlayer và adapter `@intlayer/ngx-translate`
- chuyển `@ngx-translate/core` vào `devDependencies`, vì adapter sẽ thay thế nó trong bundle
- tạo `intlayer.config.ts` với một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) trỏ đến các file thông điệp hiện có của bạn
- trỏ các target `build`, `serve` và `test` trong `angular.json` sang các builder của Intlayer, kèm plugin ngx-translate
- giữ nguyên các route, provider và layout của bạn

Với `--interactive`, bạn cũng có thể thêm các công cụ tùy chọn: dịch bằng AI, workflow GitHub Actions, skills cho agent, máy chủ MCP, tiện ích mở rộng VS Code và Studio.

> AI agent và job CI không thể trả lời các câu hỏi tương tác: hãy chạy `npx intlayer init` mà không có `--interactive`.

Lệnh bỏ qua những gì đã được thiết lập, vì vậy bạn có thể chạy lại một cách an toàn.

- [Tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md)

Nếu bạn đã chạy `init`, các bước 2 đến 4 đã hoàn tất: hãy kiểm tra các tệp được tạo, sau đó tiếp tục với bước 5.

</Step>
<Step number={2} title="Cài đặt các gói Intlayer">

Cài đặt các gói Intlayer và adapter tương thích:

```bash packageManager="npm"
npm install intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="pnpm"
pnpm add intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="yarn"
yarn add intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="bun"
bun add intlayer angular-intlayer @intlayer/ngx-translate
```

> Giữ `@ngx-translate/core` đã cài: nó cung cấp kiểu TypeScript. Có thể gỡ `@ngx-translate/http-loader`.

</Step>
<Step number={3} title="Cấu hình Intlayer">

Trỏ một content rule đến các file dịch hiện có. Với một file cho mỗi namespace (`src/i18n/en/home.json`), mỗi file trở thành một dictionary:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // matches ngx-translate placeholder syntax: {{name}}
      format: "i18next",
      // ./src/i18n/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/i18n/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> `'home.title' | translate` được phân giải thành trường `title` của từ điển `home`. Nếu bạn dùng một file cho mỗi locale (`src/assets/i18n/en.json`) với các key lồng nhau, hãy dùng ``content: ({ locale }) => `./src/assets/i18n/${locale}.json` `` và `splitKeys: true` thay thế: mỗi key cấp cao nhất trở thành một từ điển.

</Step>
<Step number={4} title="Thiết lập plugin ngx-translate">

Plugin chạy build Intlayer và phân giải `@ngx-translate/core` sang `@intlayer/ngx-translate`, không cần thay đổi file nguồn.

<Tabs>

<Tab label="Builder của Intlayer" value="intlayer-builders">

Trong `angular.json`, trỏ các target `build`, `serve` và `test` sang các builder của Intlayer, và nạp plugin ngx-translate qua tùy chọn `plugins`:

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "angular-intlayer:application",
        "options": {
+         "plugins": ["@intlayer/ngx-translate/esbuild"],
          // ... your existing options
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

</Tab>

<Tab label="Builder esbuild tùy chỉnh" value="custom-esbuild">

Bạn đã dùng một builder esbuild tùy chỉnh (`@angular-builders/custom-esbuild`, Nx)? Giữ nguyên builder đó và thêm plugin này vào danh sách plugin esbuild của nó:

```typescript fileName="esbuild.plugins.ts"
import { ngxTranslateEsbuildPlugin } from "@intlayer/ngx-translate/esbuild";

export default [ngxTranslateEsbuildPlugin()];
```

Sau đó, khai báo tệp này trong target `build` của `angular.json`:

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "@angular-builders/custom-esbuild:application",
        "options": {
+         "plugins": ["./esbuild.plugins.ts"],
          // ... your existing options
        },
      },
      "serve": {
-       "builder": "@angular/build:dev-server",
+       "builder": "@angular-builders/custom-esbuild:dev-server",
      },
      "test": {
-       "builder": "@angular/build:unit-test",
+       "builder": "angular-intlayer:unit-test",
      },
    },
  }
```

Builder `angular-intlayer:unit-test` đọc các plugin của target `build`, và `ng test --watch=false` sẽ thoát khi các test chạy xong.

</Tab>

<Tab label="Vite (Analog)" value="vite">

Thêm plugin Vite cạnh `analog()` trong `vite.config.ts`:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import analog from "@analogjs/platform";
+ import { ngxTranslate } from "@intlayer/ngx-translate/plugin";

  export default defineConfig(() => ({
-   plugins: [analog()],
+   plugins: [analog(), ngxTranslate()],
  }));
```

Plugin này nhận các tùy chọn giống plugin `intlayer()` của `vite-intlayer`.

</Tab>

</Tabs>

</Step>
<Step number={5} title="Gỡ HTTP loader">

Giữ `provideTranslateService()`, nhưng bỏ tùy chọn `loader`: thông điệp đến từ các từ điển Intlayer.

```diff fileName="src/app/app.config.ts"
  import type { ApplicationConfig } from "@angular/core";
  import { provideTranslateService } from "@ngx-translate/core";
- import { provideTranslateHttpLoader } from "@ngx-translate/http-loader";

  export const appConfig: ApplicationConfig = {
    providers: [
      provideTranslateService({
        lang: "en",
        fallbackLang: "en",
-       loader: provideTranslateHttpLoader({ prefix: "/i18n/" }),
      }),
    ],
  };
```

> Có thể gỡ `TranslateHttpLoader` và `@ngx-translate/http-loader`.

</Step>
</Steps>

Template và service của bạn tiếp tục hoạt động mà không cần thay đổi:

```html fileName="src/app/app.html"
<h1>{{ 'home.title' | translate }}</h1>
<p [translate]="'home.greeting'" [translateParams]="{ name: 'Ada' }"></p>
<h2 translate>home.serviceSection</h2>
```

```typescript fileName="src/app/app.ts"
import { Component, inject } from "@angular/core";
import {
  TranslateDirective,
  TranslatePipe,
  TranslateService,
} from "@ngx-translate/core";

@Component({
  selector: "app-root",
  imports: [TranslateDirective, TranslatePipe],
  templateUrl: "./app.html",
})
export class App {
  private readonly translate = inject(TranslateService);

  readonly message = this.translate.instant("home.title");

  switchTo = (lang: string) => this.translate.use(lang);
}
```

## Di chuyển hoàn toàn

<Steps>
<Step number={6} title="Đổi tên import tường minh (tùy chọn)" isOptional={true}>

Plugin esbuild đã xử lý alias. Để thể hiện dependency một cách tường minh:

| Trước                                                           | Sau                                                                 |
| --------------------------------------------------------------- | ------------------------------------------------------------------- |
| `import { TranslateService } from '@ngx-translate/core'`        | `import { TranslateService } from '@intlayer/ngx-translate'`        |
| `import { TranslatePipe } from '@ngx-translate/core'`           | `import { TranslatePipe } from '@intlayer/ngx-translate'`           |
| `import { provideTranslateService } from '@ngx-translate/core'` | `import { provideTranslateService } from '@intlayer/ngx-translate'` |

</Step>
<Step number={7} title="Chuyển nội dung sang file .content.ts" isOptional={true}>

Các component mới có thể dùng nội dung Intlayer gốc, song song với các lời gọi ngx-translate hiện có. Đăng ký `provideIntlayer()` từ `angular-intlayer` cạnh `provideTranslateService()` trong `app.config.ts`, sau đó:

```typescript fileName="src/app/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```typescript fileName="src/app/home.component.ts"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-home",
  template: `<h1>{{ content().title }}</h1>`,
})
export class HomeComponent {
  content = useIntlayer("home");
}
```

</Step>
<Step number={8} title="Bật dịch bằng AI" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

Các bản dịch được điền sẽ ghi ngược lại vào các file JSON của bạn. Xem [tài liệu CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md) để cấu hình AI.

</Step>
</Steps>

## Những gì có thể xóa sau khi di chuyển

| File / mẫu                                        | Lý do không còn cần                      |
| ------------------------------------------------- | ---------------------------------------- |
| `TranslateHttpLoader` / loader tùy chỉnh          | Từ điển được Intlayer biên dịch và tải.  |
| `@ngx-translate/http-loader`                      | Không còn tải file bản dịch lúc runtime. |
| `provideHttpClient()` (nếu chỉ dùng cho bản dịch) | Cùng lý do.                              |

## Cấu hình TypeScript

Thêm các kiểu được sinh ra vào `tsconfig.json`:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Cấu hình Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Tại sao ứng dụng Angular vẫn hiện bản dịch cũ sau khi migrate từ ngx-translate?">

Hãy tìm `loader` còn sót trong `provideTranslateService()`. Loader bạn giữ vẫn chạy, và bản dịch của nó được ưu tiên hơn từ điển Intlayer. Xóa tùy chọn `loader` và `TranslateHttpLoader`, để các tệp mà content rule đọc trở thành nguồn duy nhất.

</Question>

<Question title="Tôi có phải đổi Angular builder để migrate từ ngx-translate không?">

Với các builder chuẩn `@angular/build` thì có: chuyển sang builder `angular-intlayer` và truyền `@intlayer/ngx-translate/esbuild` vào `plugins`. Builder esbuild tùy chỉnh thì giữ được, bạn chỉ cần thêm plugin vào đó. Analog và các thiết lập Vite khác dùng `ngxTranslate()`.

</Question>

</FAQ>

## Go Further

- [Compat adapter ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/ngx-translate.md)
- [Content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md)
- [Intlayer với Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_angular_21.md)
- [Trình chỉnh sửa trực quan Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
