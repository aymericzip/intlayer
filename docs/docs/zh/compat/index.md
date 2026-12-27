---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "适用于现有 i18n 库的 Intlayer 兼容适配器"
description: "使用兼容适配器将您现有的 i18n 解决方案零摩擦迁移到 Intlayer。"
keywords:
  - 兼容
  - 迁移
  - 国际化
  - i18n
  - Intlayer
slugs:
  - doc
  - compatibility
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration overview"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Intlayer 兼容适配器

Intlayer 为最常用的 i18n 库提供**兼容适配器**，因此无需重写即可迁移大型应用。

这些适配器 package 暴露与您现有 i18n 库**完全相同的公共 API**，但在运行时将所有翻译工作委托给 Intlayer。

## 工作原理

使用兼容适配器时，您无需重写应用程序的导入或更改翻译 hook 和组件的使用方式。相反，Intlayer 的 bundler 插件会自动将您现有的导入别名指向 Intlayer 兼容 package。

例如，开发者将 `import { useTranslation } from 'react-i18next'` 替换为 `import { useTranslation } from '@intlayer/react-i18next'`（通过 bundler 插件自动完成），应用程序继续工作，翻译现在由 Intlayer 字典提供。从 `@intlayer/*` 包导入时，键也会根据您的 Intlayer 字典获得类型：TypeScript 不会跟随打包器别名。

> 想了解这些库的由来，请阅读 JavaScript i18n 的发展史。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)

## 可用兼容适配器

在下方选择您现有的库，了解如何无缝迁移：

- [Vue I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/vue-i18n.md)
- [React Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/react-intl.md)
- [Svelte I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/svelte-i18n.md)
- [React i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/react-i18next.md)
- [NuxtJS I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/nuxtjs-i18n.md)
- [NGX Translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/ngx-translate.md)
- [Next Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/next-intl.md)
- [Next i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/next-i18next.md)
- [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/i18next.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/lingui.md)

分步指南列在 [迁移概览](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration.md) 中。

## 常见问题

<FAQ>

<Question title="Intlayer compat adapter 只支持 Vite 吗？">

不是。`next-intl` 和 `next-i18next` 提供 Next.js 插件，`@nuxtjs/i18n` 由 Nuxt module 替代，`ngx-translate` 除 Vite 插件外还有用于 Angular CLI 的 esbuild 插件。其他情况下，可以把 import 改为 `@intlayer/*` package，并添加你所用 bundler 的 Intlayer 插件，做法见[迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration.md)。在 Astro 中，`astro-intlayer/compat` 为每个适配器导出一个集成。

</Question>

<Question title="compat adapter 和完整迁移到 Intlayer 有什么区别？">

compat adapter 保留你现有的调用，例如 `t()` 或 `<FormattedMessage>`，并从 Intlayer 字典提供内容。完整迁移则用 `useIntlayer` 替换这些调用，并把内容移到组件旁边的 `.content.ts` 文件中。你可以先用 adapter，再逐个组件转换。

</Question>

<Question title="使用 compat adapter 需要转换 JSON 翻译文件吗？">

不需要。[content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md) 让 Intlayer 指向现有的消息文件并声明其 `format`：`i18next`、`icu`、`vue-i18n`、`next-intl`、`react-intl`、`lingui` 或 `po`。Intlayer 在构建时将它们编译为字典，因此翻译人员可以继续在相同的文件中工作。

</Question>

</FAQ>
