---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "从 Svelte I18n 迁移到 Intlayer"
description: "了解如何使用兼容适配器将您的 Svelte 应用程序从 svelte-i18n 迁移到 Intlayer。"
keywords:
  - svelte-i18n
  - svelte
  - intlayer
  - 迁移
  - 兼容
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

# 从 Svelte I18n 迁移到 Intlayer

使用兼容适配器，将您的 Svelte 应用程序从 `svelte-i18n` 迁移到 Intlayer 只需片刻。

## 操作步骤

在项目中运行 init 命令：

```bash
npx intlayer init --interactive
```

这将生成 `intlayer.config.ts`。然后将 `@intlayer/svelte-i18n/plugin` 的 `svelteI18nVitePlugin()` 添加到 SvelteKit / Vite 插件中：它把 `svelte-i18n` 别名到 `@intlayer/svelte-i18n`。在内容规则中设置 `format: "icu"`：`init` 目前写入的是 `i18next`，会将 `{name}` 作为纯文本输出。

## 底层原理

svelte-i18n 基于 stores（`$_`、`$t`、`$format` 等）和 ICU MessageFormat。

底层实现：

- **Store：** `@intlayer/svelte-i18n` 重新实现了它们。`$_` 是从当前语言环境派生的 store，返回一个 Intlayer 解析器。
- **键值：** 在 `$_('home.title')` 这样的扁平键中，第一段即 Intlayer 字典名。
- **ICU 语法：** 由共享的 ICU 解析器解析，与 `intl-messageformat` 类似。
- **格式化器：** `$date`、`$time` 和 `$number` 使用缓存的 `Intl.DateTimeFormat` / `Intl.NumberFormat` 实例，并支持您的命名格式。
- **Babel/SWC 分析：** Intlayer 分析器在构建时读取 `.svelte` 文件中的 store 调用（`$_`），以了解您使用了哪些字典和字段。

> 想了解这些库的由来，请阅读 JavaScript i18n 的发展史。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)

如需分步配置，请阅读 [svelte-i18n 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_svelte-i18n_to_intlayer.md)。
