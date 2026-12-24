---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 10
title: "Intlayer 入门：适用于任意框架的 i18n"
description: "使用 Intlayer 翻译 Next.js、React、Vue、Svelte、Angular、Astro 应用或 Node.js 后端。先看看代码是什么样子，再打开您所用框架的指南。"
keywords:
  - 简介
  - 入门
  - Intlayer
  - 应用程序
  - 软件包
slugs:
  - doc
  - get-started
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Init history"
author: aymericzip
---

# Intlayer 入门：适用于任意框架的 i18n

Intlayer 是一个面向 JavaScript 和 TypeScript 应用的开源国际化（i18n）库。您在组件旁边的文件中声明该组件所有语言的文本，然后用一个 hook 读取。

## 使用示例

![Home 文件夹，包含组件 Home.tsx 及其内容文件 home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

声明组件的文本：

```tsx fileName="src/components/Home/home.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
      zh: "你好，世界",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

```json fileName="src/components/Home/home.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home",
  "content": {
    "title": {
      "$t": {
        "en": "Hello World",
        "fr": "Bonjour le monde",
        "es": "Hola Mundo",
        "zh": "你好，世界"
      }
    }
  }
}
```

然后用 `useIntlayer` 读取：

```tsx fileName="src/components/Home/Home.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const Home: FC = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

Intlayer 在构建时将内容文件编译为带类型的字典，因此编辑器可以自动补全每个字段。详情请参阅 [Intlayer 的工作原理](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/how_works_intlayer.md)。

## 选择您的框架

每篇指南都会带您从安装一直做到可运行的多语言应用。

### Next.js

- [Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_16.md)
- [Next.js 15](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_15.md)
- [Next.js 14 (App Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_14.md)
- [Next.js Page Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_page_router.md)
- [vinext](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vinext.md)

### React

- [Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_tanstack.md)
- [React Router v7](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_react_router_v7.md)
- [Create React App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_create_react_app.md)
- [React Native + Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_react_native+expo.md)
- [Lynx + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_lynx+react.md)

### Vue, Svelte, Angular, Solid

- [Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nuxt.md)
- [Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+svelte.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_svelte_kit.md)
- [Angular 22](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_angular_21.md)
- [Angular 19](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_angular_19.md)
- [Analog](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_analog.md)
- [Vite + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+solid.md)
- [SolidStart](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_solid_start.md)
- [TanStack Start + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_tanstack+solid.md)

### Astro

- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_astro.md)
- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_astro_svelte.md)
- [Astro + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_astro_solid.md)
- [Astro + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_astro_preact.md)
- [Astro + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_astro_lit.md)

### 其他前端方案

- [Remix 3](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_remix_3.md)
- [Vite + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+preact.md)
- [Vite + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+lit.md)
- [Vite + Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+vanilla.md)
- [Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vanilla.md)
- [htmx](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_htmx.md)
- [Storybook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_storybook.md)

### 后端

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_express.md)
- [NestJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nestjs.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_hono.md)
- [AdonisJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_adonisjs.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_elysia.md)

## 为什么选择 Intlayer 而不是其他替代方案？

使用集中式 JSON 目录时，页面往往会下载其他页面和其他语言的文本。Intlayer 按组件编译内容：页面只获得它所用组件的文本，而[动态字典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/index.md)可以将其限制为当前语言。您还可以连同文本一起移动或删除某个功能的文件夹，AI 代理也能在同一个位置找到两者。

![Next.js 上的库体积（gzip）：next-intlayer 为 5.2 KiB，lingui 为 12.2，next-intl 为 13.2，next-i18next 为 21.3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

其他框架请参阅[基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)，逐项功能对比请参阅[为什么选择 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/interest_of_intlayer.md)。

## 主要特性

| 您想要                                           | 使用                                                                                                                                                                                          |
| :----------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 让翻译人员直接在应用中编辑文本                   | [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)                                                                                       |
| 无需重新部署即可更改内容                         | [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)                                                                                           |
| 用您选择的 LLM 翻译缺失的内容                    | [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/fill.md)                                                                                              |
| 在本地或 CI 中查找缺失的翻译                     | [`npx intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/testing.md)                                                                                               |
| 从现有组件中提取文本                             | [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md), [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md) |
| 保留 `i18next`、`next-intl` 或 `vue-i18n` 的 API | [兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md)                                                                                                   |
| 在 IDE 中跳转到内容文件并预览翻译                | [VS Code 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)               |
| 为您的 AI 代理提供文档和命令                     | [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md), [代理技能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)                 |
| 发现硬编码文本                                   | [ESLint 插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/eslint.md)                                                                                                        |
| 设置语言环境和路由，查找命令                     | [配置](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md), [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)                     |

| 可视化编辑器                                                                                                                                                         | `npx intlayer fill`                                                                                                                            |
| :------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| ![可视化编辑器：在应用中选中的文本，侧边面板显示其英语、法语和西班牙语的值](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true) | ![npx intlayer fill 命令将标题翻译成英语、法语和西班牙语](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true) |

## 内容类型

[内容文件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)的字段不仅可以存放翻译：

- [快速入门](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)
- [翻译](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/translation.md)
- [复数](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/plurial.md)
- [选择 (Select)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/select.md)
- [枚举](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/enumeration.md)
- [条件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/condition.md)
- [性别](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/gender.md)
- [插入](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/insertion.md)
- [文件嵌入](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/file.md)
- [嵌套](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/nesting.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/markdown.md)
- [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/html.md)
- [函数获取](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/function_fetching.md)
- [Schema 校验](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/schema.md)

## 贡献与反馈

发现错误或缺少某篇指南？请在 [GitHub](https://github.com/aymericzip/intlayer) 上提交 issue 或 pull request。

## 常见问题

<FAQ>

<Question title="i18n 会给我的 bundle 体积增加多少？">

在 Next.js 上，该库 gzip 后为 5.2 KB，而 `next-intl` 为 13.2 KB，`next-i18next` 为 21.3 KB（[Next.js 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/nextjs.md)）。其余部分是您自己的文本：使用[动态字典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/index.md)每次只加载一种语言，并通过 `purge` 选项移除未使用的字段（[bundle 优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)）。

</Question>
<Question title="我可以从 i18next、next-intl 或 react-i18next 迁移而无需重写组件吗？">

可以。[兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md)提供与 `i18next`、`react-i18next`、`next-i18next`、`next-intl`、`use-intl`、`react-intl`、`vue-i18n` 和 `Lingui` 相同的 API，但读取的是 Intlayer 字典。您的组件保持不变。如需逐步切换到 `useIntlayer`，请参阅[迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration.md)。

</Question>
<Question title="我可以保留现有的 JSON 翻译文件吗？">

可以。让[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)指向您的 JSON 或 gettext PO 文件，Intlayer 就会在原处读写它们。在 v9 中，请使用 [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-json.md) 和 [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-po.md) 插件。`.content` 文件也可以[按语言](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/per_locale_file.md)拆分。

</Question>
<Question title="我必须逐个键迁移我的内容吗？">

不需要。[`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md) 会从组件中提取文本，并在每个组件旁边写入一个 `.content` 文件。[编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)在每次构建时做同样的事。仅在运行时存在的文本（例如 API 消息）仍需声明。

</Question>
<Question title="国际化 JavaScript 应用有哪些不同的解决方案？">

| 方案           | 库                                                                      | 取舍                                                                          |
| :------------- | :---------------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| 运行时目录     | `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate` | 成熟，但默认没有类型，并且按整个命名空间加载                                  |
| 编译时消息     | `Lingui`, `Paraglide`, `react-intl`, `next-intl`                        | bundle 更轻，有部分类型支持，但目录仍然是集中式的。`next-intl` 需要其提取步骤 |
| 按组件组织内容 | `Intlayer`                                                              | 类型、tree shaking 和编辑工具都使用相同的内容文件                             |

详细对比请参阅[为什么选择 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/interest_of_intlayer.md)。

</Question>
<Question title="如何使用 AI 自动翻译我的应用？">

运行 [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/fill.md)。它使用您自己的 AI 提供商和 API 密钥翻译缺失的内容。在 [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/CI_CD.md) 中，添加 `--git-diff` 可以只翻译分支上有改动的内容。

</Question>
<Question title="如何查找缺失的翻译？">

运行 `npx intlayer test`。当某种语言不完整时该命令会失败，因此 CI 可以阻止合并。请参阅[测试您的内容](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/testing.md)。

</Question>
<Question title="我必须在 URL 中包含语言环境吗？">

不需要。`routing.mode` 接受 `"prefix-no-default"`（默认值：`/about` 和 `/fr/about`）、`"prefix-all"`、`"no-prefix"` 和 `"search-params"`。每种语言也可以有[自己的域名](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/custom_domains.md)。无论哪种情况，`getMultilingualUrls` 都会生成 `hreflang` 链接。请参阅[配置](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)。

</Question>
<Question title="翻译人员和内容编辑如何在不触及代码的情况下开展工作？">

在[可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)中，他们点击运行中应用里的文本进行修改，改动会写入您的内容文件。在 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) 中，内容在代码之外管理，[Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/live-sync.md) 无需部署即可更新应用。

</Question>
<Question title="Intlayer 是免费且开源的吗？">

是的，采用 Apache 2.0 许可证，商业项目也可使用。这包括库、CLI、编译器和可视化编辑器。托管版 Intlayer Studio 是可选的付费服务，您也可以[自行托管](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)。

</Question>

</FAQ>
