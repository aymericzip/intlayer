---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/vue-i18n：vue-i18n 兼容适配器"
description: "保留 vue-i18n 代码，改由 Intlayer 提供内容：安装 @intlayer/vue-i18n，为导入设置别名，并了解适配器在底层做了哪些改变。"
keywords:
  - vue-i18n
  - vue
  - intlayer
  - 迁移
  - 兼容
slugs:
  - doc
  - compatibility
  - vue-i18n
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/vue-i18n：vue-i18n 兼容适配器

如果您的应用使用 `vue-i18n`，兼容适配器复刻其 API，无需重写组件或翻译钩子即可迁移到 Intlayer。

## 操作步骤

要开始使用，只需在您的项目中运行初始化命令：

```bash
npx intlayer init --interactive
```

这会创建 `intlayer.config.ts`。然后在 Vite 配置中添加 Intlayer 插件，为 `vue-i18n` 导入设置别名，并保留 `createI18n()` 和 `app.use(i18n)`：它们负责注册 `$t`、`<i18n-t>` 和 `v-t`。

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vueI18nVitePlugin from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

## 底层原理

`vueI18nVitePlugin` 将模块别名注入到您的 bundler 中。代码库中对 `vue-i18n` 的任何导入都将被透明地重定向到 `@intlayer/vue-i18n`。

**在底层，适配器原生处理复杂的 `vue-i18n` 语法：**

- **插值与复数：** 解析 `{name}` 和列表 `{0}` 插值。管道复数（`"car | cars"`）根据位置语义转换为 Intlayer 枚举/复数节点。
- **格式：** `d()` 和 `n()` 等函数在底层包装 `Intl`，遵循您选项中定义的 `datetimeFormats` 和 `numberFormats`。
- **全局与本地状态：** `global.locale` 映射到由 Intlayer 客户端支持的 `WritableComputedRef`，因此响应性行为与预期完全一致（例如 `locale.value = 'fr'`）。
- **指令：** `v-t` 指令已注册并正常运行。

应用的渲染方式与之前相同，内容来自 Intlayer 字典，打包优化更好，并集成 Studio。从 `@intlayer/vue-i18n` 导入 `useI18n` 并传入 `namespace` 后，键会进行类型检查。

> 想了解这些库的由来，请阅读 JavaScript i18n 的发展史。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)
