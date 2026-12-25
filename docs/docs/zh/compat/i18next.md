---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/i18next：i18next 兼容适配器"
description: "保留 i18next 代码，改由 Intlayer 提供内容：安装 @intlayer/i18next，为导入设置别名，并了解适配器在底层做了哪些改变。"
keywords:
  - i18next
  - vanilla
  - javascript
  - typescript
  - intlayer
  - 迁移
  - 兼容
slugs:
  - doc
  - compatibility
  - i18next
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "新增 Astro 配置"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/i18next：i18next 兼容适配器

有关详细的分步教程，请参阅我们完整的 [i18next 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_i18next_to_intlayer.md)。

- [i18next 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_i18next_to_intlayer.md)

`@intlayer/i18next` 复现了 `i18next` 的核心运行时行为：您的 vanilla 应用和内部模块可沿用相同的语法。

## 操作步骤

首先，在您的项目中初始化 Intlayer：

```bash
npx intlayer init --interactive
```

如果您使用 Vite，请添加 Intlayer 插件以将导入路由到 `@intlayer/i18next`：

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { i18nextVitePlugin } from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

### Astro

`astro-intlayer` 已经添加了 Intlayer 的 Vite 插件，并会检测已安装的 `@intlayer/i18next`：请勿再添加 `i18nextVitePlugin()`。别名让代码中的 `i18next` 导入保持不变：

```ts fileName="astro.config.mjs"
import { defineConfig } from "astro/config";
import { intlayer } from "astro-intlayer";

export default defineConfig({
  integrations: [intlayer()],
  vite: {
    resolve: { alias: { i18next: "@intlayer/i18next" } },
  },
});
```

## 底层原理

`i18nextVitePlugin` 将 `i18next` 导入别名指向 `@intlayer/i18next`，避免因 JSON 文件包含而导致 bundle 体积膨胀。

- **实例配置：** `createInstance` 正确解析和应用命名空间回退，同时利用 Intlayer 的编译管道进行字典检索。
- **插值：** 原生支持 `{{name}}` 替换和 `$t(key)` 递归嵌套。
- **上下文与复数：** 识别并解析后缀格式，如 `key_male` 和 `key_one`/`key_other`，依据标准 `Intl.PluralRules` 进行求值。
- **返回对象：** `returnObjects: true` 模式可安全地从 Intlayer 字典中提取树形结构。
- **类型：** `getFixedT` 的键和返回类型来自您的 Intlayer 字典。在 i18next 的 `CustomTypeOptions['fallbackNS']` 中声明的命名空间里的键也能通过类型检查。

> 想了解这些库的由来，请阅读 JavaScript i18n 的发展史。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)
