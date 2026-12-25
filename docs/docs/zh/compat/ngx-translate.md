---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

这将创建 `intlayer.config.ts`。然后使用 `@intlayer/ngx-translate/plugin` 的 `ngxTranslateVitePlugin`（Vite、Analog）或 `@intlayer/ngx-translate/esbuild`（Angular CLI），将 `@ngx-translate/core` 别名到 `@intlayer/ngx-translate`。将 `TranslateModule.forRoot()` 替换为 `provideTranslateService()`：适配器没有 `TranslateModule`。

## 底层原理

`ngx-translate` 使用 `TranslateService`（`instant`、`get`、`stream`）以及 `{{ 'KEY' | translate:params }}` 管道和 `[translate]` 指令。

底层实现：

- **服务：** `TranslateService` 封装了 `getIntlayer` 和一个语言环境 observable，方法保持一致。
- **管道和指令：** 已重写为读取 Intlayer 字典。
- **加载器：** Intlayer 在构建时编译您的字典（或通过动态导入加载），因此无需 HTTP 加载器：移除 `loader` 选项和 `TranslateHttpLoader`。您保留的加载器仍会运行，且其翻译优先于字典。

> 想了解这些库的由来，请阅读 JavaScript i18n 的发展史。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)

如需分步配置，请阅读 [ngx-translate 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_ngx-translate_to_intlayer.md)。
