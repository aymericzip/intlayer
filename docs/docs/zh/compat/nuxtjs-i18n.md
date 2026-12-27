---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/nuxtjs-i18n：@nuxtjs/i18n 兼容适配器"
description: "保留 @nuxtjs/i18n 代码，改由 Intlayer 提供内容：安装 @intlayer/nuxtjs-i18n，为导入设置别名，并了解适配器在底层做了哪些改变。"
keywords:
  - nuxtjs-i18n
  - nuxt
  - vue
  - intlayer
  - 迁移
  - 兼容
slugs:
  - doc
  - compatibility
  - nuxtjs-i18n
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/nuxtjs-i18n：@nuxtjs/i18n 兼容适配器

`@intlayer/nuxtjs-i18n` 是一个替代 `@nuxtjs/i18n` 的 Nuxt 模块，用于将应用迁移到 Intlayer。

## 操作步骤

要初始化项目，运行：

```bash
npx intlayer init --interactive
```

这会创建 `intlayer.config.ts`。然后在 `nuxt.config.ts` 的 `modules` 数组中将 `@nuxtjs/i18n` 替换为 `@intlayer/nuxtjs-i18n`。

```diff fileName="nuxt.config.ts"
  export default defineNuxtConfig({
-   modules: ["@nuxtjs/i18n"],
+   modules: ["@intlayer/nuxtjs-i18n"],
  });
```

## 底层原理

`@nuxtjs/i18n` 包装了 `vue-i18n`，同时提供 Nuxt 特定的路由组合式函数（`useLocalePath`、`useSwitchLocalePath`、`<NuxtLinkLocale>`）。

- **翻译：** 由 `@intlayer/vue-i18n` 的 composer 处理（`vue-i18n` 格式、管道复数、响应式）。该模块自动导入 `useI18n()` 并为 `#i18n` 设置别名，但不为 `vue-i18n` 设置：请将这些导入改为 `@intlayer/vue-i18n`。
- **路由：** 使用 Intlayer 的本地化 URL 辅助函数镜像路由组合式函数。
- **配置：** 语言区域、默认语言区域和路由来自 `intlayer.config.ts`；`nuxt.config.ts` 中残留的 `i18n` 键会被忽略。

> 想了解这些库的由来，请阅读 JavaScript i18n 的发展史。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)

## 常见问题

<FAQ>

<Question title="`@nuxtjs/i18n` 的 strategy 如何对应到 Intlayer 的路由模式？">

在 `intlayer.config.ts` 中设置 `routing.mode` 代替 `strategy`：

| `strategy`              | `routing.mode`      |
| ----------------------- | ------------------- |
| `prefix`                | `prefix-all`        |
| `prefix_except_default` | `prefix-no-default` |
| `no_prefix`             | `no-prefix`         |

Intlayer 还提供 `search-params` 模式，adapter 会将其报告为 `no_prefix`。

</Question>

<Question title="`defineI18nRoute` 还能用于本地化页面路径吗？">

该调用可以编译但不做任何事，因此现有页面不会出错。请在 `intlayer.config.ts` 的 `routing.rewrite` 设置中声明本地化路径，详见[自定义 URL 重写](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/custom_url_rewrites.md)。`useSetI18nParams()` 同样是空操作，通过 `i18n.config.ts` 定义的消息 catalog 永远不会被加载。

</Question>

<Question title="在 Nuxt 中使用 Intlayer 能保留 `locales/*.json` 文件吗？">

可以。声明一个带 `format: "vue-i18n"`、路径如 `./locales/${locale}.json` 的 [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)。Intlayer 在构建时将这些文件编译为字典，并在开发时监听它们。`nuxt.config.ts` 的 `i18n` key 中的懒加载条目不再被读取，因此由该规则替代。

</Question>

</FAQ>
