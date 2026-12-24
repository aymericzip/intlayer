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

# 文档

在这里，您将找到整合、配置和掌握 Intlayer 以满足所有国际化 (i18n) 需求所需的全部内容，无论您是使用 Next.js、React、Vite、Express 还是其他 JavaScript 环境。

## 简介

### 什么是 Intlayer？

Intlayer 是一个面向 JavaScript 和 TypeScript 应用的开源国际化（i18n）库。您在组件旁边的文件中声明该组件所有语言的文本，然后用一个 hook 读取。

Intlayer 还提供了一个可选的可视化编辑器，允许您轻松编辑和管理您的内容。

### 使用示例

![Home 文件夹，包含组件 Home.tsx 及其内容文件 home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

```bash
.
└── components
    └── Home
        ├── home.content.ts
        └── Home.tsx
```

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

### 为什么选择 Intlayer 而不是其他替代方案？

与 `next-intl` 或 `i18next` 相比，Intlayer 内置了以下优化：

<AccordionGroup>
<Accordion header="打包体积 (Bundle Size)">

您无需在页面中加载庞大的 JSON 文件，而是只加载所需的内容。Intlayer 可以帮助 **将您的打包产物和页面体积减少多达 50%**。

![Next.js 上的库体积（gzip）：next-intlayer 为 5.2 KiB，lingui 为 12.2，next-intl 为 13.2，next-i18next 为 21.3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="可维护性">

将应用程序内容与组件就近维护在相应作用域内，**极大提升了大体量应用的可维护性**。您可以直接复制或删除单个功能目录，而无需承担检查整个全局内容代码库的认知负担。此外，Intlayer 提供 **完整的 TypeScript 类型支持**，确保内容的准确性与安全性。

</Accordion>
<Accordion header="AI Agent 支持">

内容就近组织 (Co-location) **显著减少了大型语言模型 (LLM) 所需的上下文**。Intlayer 还配备了一套完整工具链，例如用于检测缺失翻译的 **CLI**、**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)**、**[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)** 以及 **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)**，让 AI 智能体的开发体验 (DX) 更加流畅丝滑。

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)
- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)

</Accordion>
<Accordion header="自动化">

在 CI/CD 流水线中，使用您自选的 LLM（直接基于您自有的 AI 提供商 API 计费）实现自动化翻译。Intlayer 还提供了可自动提取内容的 **编译器**，并配备了 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) 以便在后台管理系统中执行翻译。

- [Web 平台](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

![npx intlayer fill 命令将标题翻译成英语、法语和西班牙语](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

</Accordion>
<Accordion header="性能表现 (Performance)">

将大型 JSON 文件全局挂载到各个组件容易导致渲染性能下降与响应迟滞。Intlayer 会在构建阶段自动优化内容加载。

</Accordion>
<Accordion header="赋能非技术人员协同扩展 (Scaling with non-dev)">

Intlayer 不仅仅是一个简单的 i18n 解决方案。它还提供了 **支持自托管的[可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)** 以及 **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)**。借此，您可以 **实时** 管理多语言内容，让译者、文案及团队其他成员实现无缝协作。内容可存储在本地和/或远程服务器上。

- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

![可视化编辑器：在应用中选中的文本，侧边面板显示其英语、法语和西班牙语的值](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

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

## 核心概念

### 字典

将多语言内容整理到离代码较近的位置，以保持所有内容的一致性和可维护性。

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

### 环境与集成

每篇指南都会带您从安装一直做到可运行的多语言应用。

#### Next.js

- [Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_16.md)
- [Next.js 15](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_15.md)
- [Next.js 14 (App Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_14.md)
- [Next.js Page Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_page_router.md)
- [vinext](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vinext.md)
- [Intlayer 与 next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/intlayer_with_next-intl.md)
- [Intlayer 与 next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/intlayer_with_next-i18next.md)

#### React

- [Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_tanstack.md)
- [React Router v7](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_react_router_v7.md)
- [Create React App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_create_react_app.md)
- [React Native + Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_react_native+expo.md)
- [Lynx + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_lynx+react.md)

#### Vue, Svelte, Angular, Solid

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

#### Astro

- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_astro.md)
- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_astro_svelte.md)
- [Astro + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_astro_solid.md)
- [Astro + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_astro_preact.md)
- [Astro + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_astro_lit.md)

#### 其他前端方案

- [Remix 3](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_remix_3.md)
- [Vite + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+preact.md)
- [Vite + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+lit.md)
- [Vite + Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+vanilla.md)
- [Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vanilla.md)
- [htmx](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_htmx.md)
- [Storybook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_storybook.md)

#### 后端

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_express.md)
- [NestJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nestjs.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_hono.md)
- [AdonisJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_adonisjs.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_elysia.md)

## 贡献与反馈

发现错误或缺少某篇指南？请在 [GitHub](https://github.com/aymericzip/intlayer) 上提交 issue 或 pull request。

## 常见问题

<FAQ>

<Question title="Intlayer 的用途是什么？">

Intlayer 是面向 JavaScript 和 TypeScript 应用程序的国际化 (i18n) 库。您在每个组件旁边的 `.content.ts` 文件中声明组件的内容，Intlayer 在构建时将这些声明编译为全类型安全的字典，组件通过类似 `useIntlayer` 的 Hook 读取它们。它涵盖了翻译、复数规则、性别判断、Markdown、支持语言环境的路由、SEO 元数据、AI 辅助翻译以及面向非开发人员的可视化编辑器。

</Question>
<Question title="i18n 会给我的 bundle 体积增加多少？">

在 Next.js 上，该库 gzip 后为 5.2 KB，而 `next-intl` 为 13.2 KB，`next-i18next` 为 21.3 KB（[Next.js 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/nextjs.md)）。其余部分是您自己的文本：使用[动态字典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/index.md)每次只加载一种语言，并通过 `purge` 选项移除未使用的字段（[bundle 优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)）。

- [动态字典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/index.md)
- [Bundle 体积优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)
- [性能基准](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)

</Question>
<Question title="我可以从 i18next、next-intl 或 react-i18next 迁移而无需重写组件吗？">

可以。[兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md)提供与 `i18next`、`react-i18next`、`next-i18next`、`next-intl`、`use-intl`、`react-intl`、`vue-i18n` 和 `Lingui` 相同的 API，但读取的是 Intlayer 字典。您的组件保持不变。如需逐步切换到 `useIntlayer`，请参阅[迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration.md)。

- [i18next 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_i18next_to_intlayer.md)
- [next-intl 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_next-intl_to_intlayer.md)
- [兼容性适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md)

</Question>
<Question title="我可以保留现有的 JSON 翻译文件吗？">

可以。让[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)指向您的 JSON 或 gettext PO 文件，Intlayer 就会在原处读写它们。在 v9 中，请使用 [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-json.md) 和 [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-po.md) 插件。`.content` 文件也可以[按语言](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/per_locale_file.md)拆分。

- [JSON 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-json.md)
- [PO 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-po.md)
- [按语言环境组织的文件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/per_locale_file.md)

</Question>
<Question title="我必须逐个键迁移我的内容吗？">

不需要。[`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md) 会从组件中提取文本，并在每个组件旁边写入一个 `.content` 文件。

- [extract 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md)

[编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)在每次构建时做同样的事。仅在运行时存在的文本（例如 API 消息）仍需声明。

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)

</Question>
<Question title="有哪些可用的编辑器和 AI 代理工具？">

共有 5 个工具，均为可选：

- **[VS Code 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)**：从 `useIntlayer` 键跳转到声明它的内容文件，从组件中提取内容，并从命令面板或专属的 Intlayer 选项卡运行 build、fill、test、push 和 pull。
- **[LSP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)**：在任何支持 LSP 的编辑器中提供相同的感知能力，支持跳转到定义、查找所有引用、悬停预览翻译值、键和字段的自动补全，以及在键未声明时发出警告。它还可以解析 `i18next`、`react-i18next`、`next-intl` 和 `use-intl` 调用，助力平滑迁移。
- **[MCP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)**：向 Cursor、VS Code、Claude Desktop、Claude Code 和 ChatGPT 公开 Intlayer 文档与 CLI，使 AI 助手能够基于最新文档进行准确回答，并能自行运行 `intlayer fill` 等命令。
- **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)**：针对特定领域的技能（如 `intlayer-config`、`intlayer-cli` 和 `intlayer-content`，以及每个框架对应的专属技能），教导 AI 代理您的路由配置和内容节点类型。
- **[ESLint 插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/eslint.md)**：`no-raw-text` 规则标记硬编码字符串，并提供针对静态字典键和未使用内容的额外规则。

</Question>
<Question title="国际化 JavaScript 应用有哪些不同的解决方案？">

该领域大致分为三代：

- **运行时目录库**：`i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate`。成熟，但默认没有类型，并且按整个命名空间加载。
- **编译时消息库**：`Lingui`, `Paraglide`, `react-intl`, `next-intl`。bundle 更轻，有部分类型支持，但目录仍然是集中式的。`next-intl` 需要其提取步骤。
- **内容层库**：`Intlayer`。类型、tree shaking 和编辑工具都使用相同的内容文件。

请参阅 [为什么选择 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/interest_of_intlayer.md) 了解详细对比，并参阅 [性能基准](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md) 了解测得的包体积和性能数据。

- [为什么选择 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/interest_of_intlayer.md)
- [性能基准](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)

</Question>
<Question title="Intlayer 支持哪些框架？">

React、Next.js、Vite、TanStack Start、React Router、Remix、Vue、Nuxt、Svelte、SvelteKit、Angular、Solid、Preact、Lit、支持各类孤岛框架的 Astro、包含 Expo 的 React Native、Lynx，以及在服务端的 Express、Fastify、NestJS、Hono、Elysia 和 AdonisJS。每个框架在 [环境指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/introduction.md) 下都有其专属文档。

- [环境指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/introduction.md)

</Question>
<Question title="为什么要在组件旁边声明内容而不是放在一个集中的 JSON 文件中？">

有三个原因。页面只分发其组件渲染的条目，而不是整个命名空间，因此 bundle 更小；功能文件夹可以整体复制或删除，不会在共享目录中留下孤立的键；编辑组件的 AI 代理也能在同一个文件夹中找到对应内容。请参阅 [Intlayer 工作原理](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/how_works_intlayer.md)。

- [Intlayer 工作原理](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/how_works_intlayer.md)

</Question>
<Question title="如何使用 AI 自动翻译我的应用？">

运行 [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/fill.md)。它使用您自己的 AI 提供商和 API 密钥翻译缺失的内容。在 [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/CI_CD.md) 中，添加 `--git-diff` 可以只翻译分支上有改动的内容。

- [fill 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/fill.md)
- [CI/CD 集成](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/CI_CD.md)

</Question>
<Question title="如何查找缺失的翻译？">

运行 `npx intlayer test`。当声明的语言环境存在缺失内容时，它将直接报错退出，确保未翻译的字符串永远不会进入生产环境。[VS Code 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md) 会在行内实时显示相同的错误，而 [ESLint 插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/eslint.md) 会通过 `no-raw-text` 规则标记硬编码的明文字符串。请参阅 [测试您的内容](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/testing.md)。

- [VS Code 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)
- [ESLint 插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/eslint.md)
- [测试您的内容](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/testing.md)

</Question>
<Question title="我必须在 URL 中包含语言环境吗？">

不需要。`routing.mode` 接受 `"prefix-no-default"`（默认值：`/about` 和 `/fr/about`）、`"prefix-all"`、`"no-prefix"` 和 `"search-params"`。每种语言也可以有[自己的域名](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/custom_domains.md)。无论哪种情况，`getMultilingualUrls` 都会生成 `hreflang` 链接。请参阅[配置](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)。

- [配置参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)

</Question>
<Question title="翻译人员和内容编辑如何在不触及代码的情况下开展工作？">

在[可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)中，他们点击运行中应用里的文本进行修改，改动会写入您的内容文件。在 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) 中，内容在代码之外管理，[Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/live-sync.md) 无需部署即可更新应用。

- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)
- [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/live.md)

</Question>
<Question title="Intlayer 是免费且开源的吗？">

是的，采用 Apache 2.0 许可证，商业项目也可使用。这包括库、CLI、编译器和可视化编辑器。托管版 Intlayer Studio 是可选的付费服务，您也可以[自行托管](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)。

- [自托管](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)

</Question>

</FAQ>
