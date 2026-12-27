---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "从 NGX-Translate 迁移到 Intlayer"
description: "了解如何使用兼容适配器将您的 Angular 应用程序从 ngx-translate 迁移到 Intlayer。"
keywords:
  - ngx-translate
  - angular
  - intlayer
  - 迁移
  - 兼容
slugs:
  - doc
  - compatibility
  - ngx-translate
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "插件更名为 `ngxTranslate()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# 从 NGX-Translate 迁移到 Intlayer

兼容适配器可将您的 Angular 应用从 `ngx-translate` 迁移到 Intlayer，无需重写模板。

## 操作步骤

首先运行：

```bash
npx intlayer init --interactive
```

这将创建 `intlayer.config.ts`。然后使用 `@intlayer/ngx-translate/plugin` 的 `ngxTranslate()`（Vite、Analog）或 `@intlayer/ngx-translate/esbuild`（Angular CLI），将 `@ngx-translate/core` 别名到 `@intlayer/ngx-translate`。将 `TranslateModule.forRoot()` 替换为 `provideTranslateService()`：适配器没有 `TranslateModule`。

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

## 底层原理

`ngx-translate` 使用 `TranslateService`（`instant`、`get`、`stream`）以及 `{{ 'KEY' | translate:params }}` 管道和 `[translate]` 指令。

底层实现：

- **服务：** `TranslateService` 封装了 `getIntlayer` 和一个语言环境 observable，方法保持一致。
- **管道和指令：** 已重写为读取 Intlayer 字典。
- **加载器：** Intlayer 在构建时编译您的字典（或通过动态导入加载），因此无需 HTTP 加载器：移除 `loader` 选项和 `TranslateHttpLoader`。您保留的加载器仍会运行，且其翻译优先于字典。

> 想了解这些库的由来，请阅读 JavaScript i18n 的发展史。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)

如需分步配置，请阅读 [ngx-translate 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_ngx-translate_to_intlayer.md)。

## 常见问题

<FAQ>

<Question title="使用 Intlayer 能保留 ngx-translate 的 `i18n/*.json` 文件吗？">

可以。声明一个带 `format: "i18next"` 的 [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)，它匹配 ngx-translate 的 `{{name}}` 占位符。如果每个语言是一个嵌套文件，请添加 `splitKeys: true`，让每个顶层 key 成为一个字典。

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

<Question title="`TranslateService.use()` 还能切换语言吗？">

能。`use('fr')` 会设置 Intlayer 的 locale 并触发 `onLangChange`，因此 pipes、directives 和 `useIntlayer` 内容共享同一个当前语言。用 `provideChildTranslateService()` 创建的服务会把 `use()` 委托给父级，适合懒加载路由。

</Question>

<Question title="为什么 translate pipe 输出的是 key 而不是文本？">

当前语言和 fallback 语言中都没有找到翻译。在 Intlayer 中，key 的第一段是字典名称，因此 `'home.title' | translate` 需要一个带 `title` 字段的 `home` 字典。自定义的 `missingTranslationHandler` 会收到这些 key，帮助你在迁移期间列出缺口。

</Question>

</FAQ>
