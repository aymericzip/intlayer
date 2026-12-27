---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/react-i18next：react-i18next 兼容适配器"
description: "保留 react-i18next 代码，改由 Intlayer 提供内容：安装 @intlayer/react-i18next，为导入设置别名，并了解适配器在底层做了哪些改变。"
keywords:
  - react-i18next
  - i18next
  - intlayer
  - 迁移
  - 兼容
slugs:
  - doc
  - compatibility
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "插件更名为 `reactI18next()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/react-i18next：react-i18next 兼容适配器

有关完整详细的分步教程，请参阅我们完整的 [react-i18next 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_react-i18next_to_intlayer.md)。

- [react-i18next 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_react-i18next_to_intlayer.md)

使用 Intlayer 的兼容适配器，您可以从 `react-i18next` 迁移，而无需对源代码导入进行任何更改。

## 操作步骤

要初始化项目，运行：

```bash
npx intlayer init --interactive
```

在初始化期间，Intlayer 将安装 `@intlayer/react-i18next` 并创建 `intlayer.config.ts`。在您的 bundler（如 Vite）中，应用 Intlayer 插件：

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactI18next } from "@intlayer/react-i18next/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactI18next()],
  });
```

### Astro

在 Astro 中，请使用 `astro-intlayer/compat` 提供的集成。它取代 `intlayer()` 和 Vite 插件，`react-i18next` 的导入保持不变：

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactI18next } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactI18next()],
  });
```

## 底层原理

`reactI18next()` 包装了核心 `vite-intlayer` 插件，并为 `react-i18next` 和 `i18next` 注入解析别名，将它们重定向到 `@intlayer/react-i18next` 和 `@intlayer/i18next`。

- **`useTranslation` 和 `withTranslation`：** 基于 Intlayer 的原生 hook 重写，为您的字典键提供 TypeScript 补全。支持命名空间（例如 `t('namespace:key')`），以及在通过 `initReactI18next` 注册的 i18next 实例上设置的 `fallbackNS`。在 i18next 的 `CustomTypeOptions['fallbackNS']` 中声明的命名空间里的键也能通过类型检查。插值不会做 HTML 转义，因为 React 会转义渲染的文本。
- **复数与上下文：** 使用原生 `Intl.PluralRules` 和上下文后缀（`key_male`）处理 i18next 基于后缀的复数化（`key_one`、`key_other`）。
- **`<Trans>` 组件：** 重新实现，支持 `components` prop、对象和数组形式，以及直接映射到 React 节点的编号标签 `<1>...</1>`，包括嵌套标签（`<1>a <1>b</1></1>`）。没有 `defaults` 时，children 作为默认消息；没有 `i18nKey` 时还作为键。`values` 中传入的值按文本渲染：与 react-i18next 一样，值中的标记永远不会变成元素。
- **`i18n` 实例：** 直接从 Intlayer 解析键值，无需获取大型 JSON 文件，从而显著降低 bundle 体积。通过 `initReactI18next` 注册或传给 `I18nextProvider` 的实例，其语言决定组件的语言：`init({ lng })` 和 `i18n.changeLanguage()` 会切换 locale，Intlayer provider 的 locale（路由、存储）与之保持同步。

> 想了解这些库的由来，请阅读 JavaScript i18n 的发展史。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)

## 常见问题

<FAQ>

<Question title="使用 Intlayer 能保留 `initReactI18next` 和 `I18nextProvider` 吗？">

可以。通过 `initReactI18next` 注册或传给 `I18nextProvider` 的实例语言驱动你的组件，`i18n.changeLanguage()` 会切换 locale。Intlayer provider 与它保持同步。请移除 `resources` 选项及其 JSON import：adapter 会忽略它们，读取编译后的字典。

</Question>

<Question title="为什么 `useTranslation` 翻译出的值没有做 HTML 转义？">

`useTranslation` 和 `<Trans>` 不转义插值内容，因为 React 渲染文本时已经会转义，重复转义会在屏幕上显示 `&amp;` 之类的实体。通过 `values` 传给 `<Trans>` 的值也按文本渲染，因此用户提供的值中的标记永远不会变成元素。

</Question>

<Question title="需要为 `react-i18next` 和 `i18next` 自定义 Vite 别名吗？">

不需要。`@intlayer/react-i18next/plugin` 的 `reactI18next()` 会添加这两个别名并运行 Intlayer 构建，因此 import 保持原样。TypeScript 不会跟随 bundler 别名：如果希望根据字典检查 key，请从 `@intlayer/react-i18next` 导入。

</Question>

</FAQ>
