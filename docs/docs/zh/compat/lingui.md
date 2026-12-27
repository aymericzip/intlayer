---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "从 Lingui 迁移到 Intlayer"
description: "了解如何使用兼容适配器将您的应用程序从 Lingui 迁移到 Intlayer。"
keywords:
  - lingui
  - intlayer
  - 迁移
  - 兼容
slugs:
  - doc
  - compatibility
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "新增 Astro 配置"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# 从 Lingui 迁移到 Intlayer

从 Lingui 迁移到 Intlayer 可以保留您的宏工作流：宏保持不变，消息由 Intlayer 的 JSON 编译提供。

## 操作步骤

首先，在您的项目中初始化 Intlayer：

```bash
npx intlayer init --interactive
```

这将创建您的 `intlayer.config.ts`。在构建中保留 `@lingui/babel-plugin-lingui-macro` / `@lingui/swc-plugin`，使其在 Intlayer 编译器*之前*运行。然后将 `@intlayer/lingui/plugin` 的 `lingui()` 添加到 Vite 配置中：它把 `@lingui/core` 和 `@lingui/react` 别名到 `@intlayer/lingui`。

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

### Astro

在 Astro 中，请使用 `astro-intlayer/compat` 提供的集成。它取代 `intlayer()` 和 Vite 插件，`@lingui/*` 的导入保持不变：

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
  import babel from "@rolldown/plugin-babel";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), lingui()],
    vite: {
      // Compiles the Lingui macros
-     plugins: [lingui(), babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
+     plugins: [babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
    },
  });
```

## 底层原理

Lingui 利用宏（如 `` t`Hello ${name}` `` 和 `<Trans>`），这些宏被编译为运行时调用，如 `i18n._(id, values)`。

底层实现：

- **宏：** 它们照旧编译，因此您的源代码无需改动。
- **运行时翻译：** 别名后的 `i18n._()` 读取 Intlayer 字典，这些字典由[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)根据您的目录构建。请使用显式的消息 id：由源文本生成的 id 无法在目录中解析。
- **ICU 能力：** Intlayer 的 ICU 解析器处理 plural、select 及其他 ICU 变体，渲染结果相同。

> 想了解这些库的由来，请阅读 JavaScript i18n 的发展史。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)

如需分步配置，请阅读 [Lingui 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_lingui_to_intlayer.md)。

## 常见问题

<FAQ>

<Question title="使用 Intlayer 能保留 Lingui 的 `.po` catalog 吗？">

可以。声明一个带 `format: "lingui"` 的 [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)。`locales/en/messages.po` 这样的文件会成为 `messages` 字典，来自 `@lingui/format-json` 的 JSON catalog 也适用同一条规则。

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "lingui",
    content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
  },
],
```

</Question>

<Question title="切换到 `@intlayer/lingui` 后 `i18n.load()` 还能用吗？">

能，作为 fallback。当某个 id 在编译后的字典中缺失时，会使用传给 `i18n.load()` 或 `loadAndActivate()` 的消息，字典优先。这些 catalog 仍会打进 bundle，adapter 在开发时会输出警告，因此一旦 content rule 覆盖了它们，就删除这些 import。

</Question>

<Question title="为什么应用显示的是源消息而不是翻译？">

没有找到该 id，因此 adapter 回退到代码中写的 `message`，再回退到 id。常见原因是 id 由源文本生成。请给每条消息指定与 catalog 匹配的显式 id，例如 `t({ id: "hero.title", message: "Welcome" })` 或 `<Trans id="hero.title">`。

</Question>

</FAQ>
