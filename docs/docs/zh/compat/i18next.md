---
createdAt: 2026-06-13
updatedAt: 2026-12-26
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

## 常见问题

<FAQ>

<Question title="切换到 `@intlayer/i18next` 后为什么 `t()` 返回的是 key？">

adapter 在编译后的字典中没有找到匹配条目。每个 i18next namespace 就是一个字典 key，请确认存在同名字典且其中包含该 key。对于默认的 `translation` namespace，adapter 会回退到由每个语言单个文件构建的 `index` 字典。`resources` 选项会被忽略，因此传给 `init()` 的消息永远不会被读取。

</Question>

<Question title="i18next 的 backend 和语言检测插件能与 Intlayer 配合使用吗？">

adapter 不会用它们加载或检测任何内容。消息来自构建时编译的字典，因此 `i18next-http-backend` 没有东西可请求，可以移除。语言检测器的 `detect()` 永远不会被调用：请用 `lng` 选项或 `i18next.changeLanguage()` 设置语言。通过 `use()` 注册的 logger 插件仍然生效。

</Question>

<Question title="使用 Intlayer 能保留现有的 i18next JSON 翻译文件吗？">

可以。用带 `format: "i18next"` 的 [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md) 指向这些文件，这样 `{{name}}` 占位符会被解析。Intlayer 在构建时读取这些文件，并在开发时监听它们。

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "i18next",
    content: ({ locale, key }) => `./locales/${locale}/${key}.json`,
  },
],
```

</Question>

</FAQ>
