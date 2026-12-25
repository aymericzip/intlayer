---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "从 React Intl 迁移到 Intlayer"
description: "了解如何使用兼容适配器将您的 React 应用程序从 react-intl 迁移到 Intlayer。"
keywords:
  - react-intl
  - formatjs
  - intlayer
  - 迁移
  - 兼容
slugs:
  - doc
  - compatibility
  - react-intl
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# 从 React Intl 迁移到 Intlayer

兼容适配器支持 ICU MessageFormat 以及 `react-intl`（FormatJS）的所有 `Formatted*` 组件，让您可以将 React 应用迁移到 Intlayer。

## 操作步骤

首先在您的项目中运行初始化命令：

```bash
npx intlayer init --interactive
```

使用 Vite 时添加 `reactIntlVitePlugin()`：它在构建时将 `react-intl` 别名到 `@intlayer/react-intl`。使用其他打包器（例如 Next.js）时，请自行修改导入，并添加对应打包器的 Intlayer 插件（`next-intlayer/server` 的 `withIntlayer`）。

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import reactIntlVitePlugin from "@intlayer/react-intl/plugin";

export default defineConfig({
  plugins: [react(), reactIntlVitePlugin()],
});
```

## 底层原理

保留您的 `IntlProvider`，但去掉 `messages` 属性：构建时提取键，运行时消息来自 Intlayer 字典。保留为 `react-intl` 的导入沿用其类型：从 `@intlayer/react-intl` 导入即可为消息 id 提供类型。

- **ICU MessageFormat：** Intlayer 使用 `resolveMessage(..., 'icu')` 解析器，原生完全支持 ICU 复数化、selection、日期/数字格式化和富文本标签。
- **方法和 JSX 调用者：** `intl.formatMessage({ id: 'a.b' })` 和 `<FormattedMessage id="a.b">` 由 Intlayer 编译器插件（`@intlayer/babel` / `@intlayer/swc`）识别，转换扁平点分键，使第一个段正确解析为 Intlayer 字典键。
- **格式化器：** `<FormattedNumber>`、`<FormattedDate>` 等，使用 `Intl` 桥接到核心原生 `core/formatters`。

> 想了解这些库的由来，请阅读 JavaScript i18n 的发展史。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)

如需分步配置，请阅读 [react-intl 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_react-intl_to_intlayer.md)。
