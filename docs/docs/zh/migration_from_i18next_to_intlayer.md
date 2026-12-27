---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "从 i18next 迁移到 Intlayer"
description: "逐步将 JavaScript 或 TypeScript 应用从 i18next 迁移到 Intlayer，先使用 @intlayer/i18next 适配器，确保不破坏现有代码。"
keywords:
  - i18next
  - intlayer
  - migration
  - internationalization
  - i18n
  - JavaScript
  - Node.js
slugs:
  - doc
  - migration
  - i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "用内容规则读取消息文件，取代 `syncJSON` / `syncPO` 插件"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# 从 i18next 迁移到 Intlayer

## 为什么从 i18next 迁移到 Intlayer?

<AccordionGroup>
<Accordion header="打包体积 (Bundle Size)">

只加载每个页面需要的内容，而不是整个 JSON 文件。Intlayer 可以帮助 **将您的打包产物和页面体积减少多达 50%**。

</Accordion>
<Accordion header="可维护性">

按作用域组织内容可以让大型应用**更易维护**：复制或删除某个功能文件夹时，无需检查整个内容 codebase。Intlayer 还是**完全类型化**的，确保内容准确。

Intlayer 也是 i18n 生态中**开发最活跃**的方案：修复快速、定期推出新的框架适配器，核心 API 根据生产环境反馈不断打磨。

</Accordion>
<Accordion header="AI Agent 支持">

内容就近放置可以**减少** LLM 所需的**上下文**。用于检测缺失翻译的 **CLI**、**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)**、**[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)** 和 **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)** 也改善了使用 AI 代理时的开发体验。

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)
- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)

</Accordion>
<Accordion header="自动化">

在 CI/CD 流水线中，使用您自选的 LLM（直接基于您自有的 AI 提供商 API 计费）实现自动化翻译。Intlayer 还提供了可自动提取内容的 **编译器**，并配备了 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) 以便在后台管理系统中执行翻译。

- [Web 平台](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

</Accordion>
<Accordion header="性能表现 (Performance)">

将大型 JSON 文件全局挂载到各个组件容易导致渲染性能下降与响应迟滞。Intlayer 会在构建阶段自动优化内容加载。

</Accordion>
<Accordion header="赋能非技术人员协同扩展 (Scaling with non-dev)">

**自托管的[可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)** 和 **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)** 让译者、文案和团队成员**实时**管理多语言内容。内容可以存储在本地、远程或两者兼有。

- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> 想了解这些库的由来，请阅读 JavaScript i18n 的发展史。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)

## 迁移策略

从 `i18next` 迁移到 Intlayer 有两种互补策略：

1. **兼容性适配器（推荐用于现有应用）**：安装 `@intlayer/i18next`。这个包暴露了与 `i18next` **完全相同的 API**，但在底层将所有翻译工作委托给 Intlayer。你可以保留现有的 `i18next.t()`、`i18next.changeLanguage()` 和 `createInstance()` 调用，唯一的改变是导入路径和初始化方式。

2. **完整迁移**：逐步用原生 Intlayer 工具替换 `i18next` API，并在 `.content.ts` 文件中并置内容。

本指南首先涵盖**策略 1**（即插即用的兼容性适配器），然后演示可选的完整迁移。

## 目录

<TOC/>

## 快速迁移

以下步骤是使现有 `i18next` 应用以零代码更改运行在 Intlayer 上所需的最少要求。

<Steps>
<Step number={1} title="使用 `intlayer init` 快速设置">

在项目根目录运行 `init` 命令：

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

它会检测 `i18next`，并在其背后接入 Intlayer，无需修改你的组件：

- 安装 Intlayer 和 `@intlayer/i18next` 适配器
- 将 `i18next` 移到 `devDependencies`，因为适配器会在 bundle 中取代它
- 创建 `intlayer.config.ts`，包含指向你现有消息文件的[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)
- 将 `i18nextVitePlugin` 添加到 `vite.config.ts`
- 不改动你的路由、provider 和 layout

使用 `--interactive` 时，你还可以添加可选工具：AI 翻译、GitHub Actions 工作流、智能体 skills、MCP 服务器、VS Code 扩展和 Studio。

> AI 智能体和 CI 任务无法回答交互式提问：请不带 `--interactive` 运行 `npx intlayer init`。

该命令会跳过已经设置好的部分，因此可以放心重复运行。所有选项和子命令请参阅 [`init` 命令参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md)。

- [`init` 命令参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md)

如果你运行了 `init`，第 2 到 4 步已经完成：检查生成的文件即可完成快速迁移。

</Step>
<Step number={2} title="安装 Intlayer 包">

安装 Intlayer 核心包和兼容性适配器：

```bash packageManager="npm"
npm install intlayer @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer @intlayer/i18next
```

> 请保留已安装的 `i18next`：适配器将其声明为 peer dependency 并使用其类型（放在 `devDependencies` 即可）。

</Step>
<Step number={3} title="配置 Intlayer">

`intlayer init` 命令会创建一个初始的 `intlayer.config.ts`。更新它以匹配你现有的 locale，并让一条内容规则指向你的消息文件：

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // 在此处添加所有现有语言环境
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // 匹配 i18next 占位符语法：{{name}}
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> **`content`** 把一个 locale 映射到其 JSON 文件路径（相对于项目根目录）。Intlayer 会在开发时监听这些文件。`format: 'i18next'` 选项确保 `{{name}}` 等占位符被正确解析。

</Step>
<Step number={4} title="更新 Bundler 别名（可选）">

如果你使用 bundler（Vite、Webpack、esbuild），可以注入模块别名，使得 `import ... from 'i18next'` 自动解析为 `@intlayer/i18next`。这消除了手动更改代码库中任何导入的需要。

**对于 Vite：**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import i18nextVitePlugin from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

> `i18nextVitePlugin()` 包装 `vite-intlayer` 的 `intlayer()` 插件，并为你添加 `i18next` → `@intlayer/i18next` 别名。使用来自 `vite-intlayer` 的普通 `intlayer()` 插件会编译字典，但 **不会** 添加该别名，你需要手动将导入重命名为 `@intlayer/i18next`（见下一步）。

</Step>

</Steps>

这就是快速迁移的全部内容。你的应用现在运行在 Intlayer 上，同时保持每个 `i18next` 导入和 API 完整。

## 完整迁移

下面的步骤是可选的，可以逐步完成。它们解锁了完整的 Intlayer 功能集：可视化编辑器、Intlayer Studio、类型化内容文件、AI 驱动的翻译等。

<Steps>
<Step number={5} title="显式导入重命名（可选）" isOptional={true}>

如果您想在源文件中明确声明依赖关系，或者您没有使用 bundler 插件来别名导入，您可以手动重命名导入：

| 之前                                       | 之后                                                 |
| ------------------------------------------ | ---------------------------------------------------- |
| `import i18next from 'i18next'`            | `import i18next from '@intlayer/i18next'`            |
| `import { createInstance } from 'i18next'` | `import { createInstance } from '@intlayer/i18next'` |
| `import { t } from 'i18next'`              | `import { t } from '@intlayer/i18next'`              |

这些是**直接替换**，不需要对调用签名、参数或返回类型进行任何更改。

</Step>
<Step number={6} title="启用 AI 驱动的翻译自动化" isOptional={true}>

Intlayer 配置完成后，使用其 CLI 自动填充缺失的翻译：

```bash packageManager="npm"
# 测试缺失的翻译（添加到 CI）
npx intlayer test

# 使用 AI 填充缺失的翻译
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

将 AI 配置添加到 `intlayer.config.ts`：

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    apiKey: process.env.OPENAI_API_KEY,
    provider: "openai",
    model: "gpt-5.6-terra",
  },
  content: [
    {
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> 查看 [Intlayer CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md) 了解所有可用选项。

- [Intlayer CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)

</Step>

</Steps>

## 迁移后可以删除的内容

一旦 compat adapter 就位，以下 `i18next` 样板代码可以删除：

| 文件 / 模式                    | 为什么不再需要                                                                                                                              |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `i18next.init()` 调用          | Intlayer 自动初始化所有内容；没有运行时加载步骤。如果某次调用设置了 `defaultNS` 或 `interpolation` 等选项，请保留它：适配器会应用这些选项。 |
| `i18next.use(...)`             | Intlayer 不使用 i18next 插件、后端或语言检测器。                                                                                            |
| JSON 语言包 (`locales/*.json`) | 只有在内容规则读取它们期间才需要 JSON 包。迁移到 `.content.ts` 文件后，可以删除 JSON 文件夹。                                               |

此外，Intlayer 会**发现** codebase 中的**所有 `.content.ts` 和 `.content.json` 文件**（项目中任意位置，`node_modules` 和构建输出除外）。将 `my-component.content.ts` 放在 `my-component.ts` 旁边，构建时即可识别：无需配置、导入、注册或中央索引。

## 配置 TypeScript

Intlayer 使用模块增强来为您的翻译键提供完整的 TypeScript intellisense。确保您的 `tsconfig.json` 包含自动生成的类型：

```json5 fileName="tsconfig.json"
{
  // ... 您现有的 TypeScript 配置
  "include": [
    // ... 您现有的 TypeScript 配置
    ".intlayer/**/*.ts", // 包含自动生成的类型
  ],
}
```

## Git 配置

将 Intlayer 生成的目录添加到你的 `.gitignore`：

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## 常见问题

<FAQ>

<Question title="迁移后用什么替代 i18next-browser-languagedetector 和 i18next-http-backend？">

无需通过 HTTP 加载任何东西：Intlayer 在构建时编译字典。语言检测则不同。`@intlayer/i18next` 实例以 `lng` 或你的 `defaultLocale` 启动，不运行检测器。请自行读取访问者的 locale 并传给 `i18next.changeLanguage()`。

</Question>

<Question title="迁移后为什么传给 i18next.init() 的 resources 被忽略？">

adapter 从编译后的 Intlayer 字典读取消息，因此传给 `init()` 或 `createInstance()` 的 `resources` 会被忽略并打印警告。用一个 content rule 指向原来提供 `resources` 的 JSON 文件，然后移除该选项。保留 `init()` 调用的其余部分，例如 `defaultNS` 或 `interpolation`。

</Question>

<Question title="i18next namespaces 如何对应到 Intlayer 字典？">

一个 namespace 成为一个字典，因此 `t('common:title')` 读取 `common` 字典的 `title` 字段。每个 namespace 一个文件时，使用 `./src/locales/{{locale}}/{{key}}.json` 之类的路径。如果每个 locale 只有一个文件、所有 namespace 是第一层 key，请保留 `splitKeys: true`。参阅 [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)。

</Question>

<Question title="能在没有 bundler 的情况下把 Node.js 后端从 i18next 迁移过来吗？">

能。没有 bundler 为 import 设置别名，因此请在服务端文件中把 `from 'i18next'` 改为 `from '@intlayer/i18next'`，并在启动服务器前运行 `npx intlayer build`，确保字典存在。在请求 handler 中，`i18next.getFixedT(locale)` 让语言限定在单个请求内。

</Question>

</FAQ>

## 深入了解

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)
