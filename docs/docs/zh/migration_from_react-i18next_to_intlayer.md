---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "从 react-i18next 迁移到 Intlayer"
description: "逐步将 React 或 Next.js 应用从 react-i18next 迁移到 Intlayer，先使用兼容适配器，确保不破坏现有代码。"
keywords:
  - react-i18next
  - i18next
  - intlayer
  - migration
  - internationalization
  - i18n
  - Next.js
  - React
  - JavaScript
slugs:
  - doc
  - migration
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "用内容规则读取消息文件，取代 `syncJSON` / `syncPO` 插件"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# 从 react-i18next / i18next 迁移到 Intlayer

## 为什么从 react-i18next / i18next 迁移到 Intlayer？

<AccordionGroup>
<Accordion header="Bundle 大小">

只加载每个页面需要的内容，而不是整个 JSON 文件。在静态 TanStack Start（React）构建中，`react-intlayer` 库 gzip 后为 **4.8 KiB**，`react-i18next` 为 20.0 KiB（[基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/tanstack.md)）。

![TanStack Start（React）上 gzip 后的库体积：react-intlayer 为 4.8 KiB，lingui 为 3.7，use-intl 为 13.0，react-i18next 为 20.0](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

</Accordion>
<Accordion header="可维护性">

按作用域组织内容可以让大型应用**更易维护**：复制或删除某个功能文件夹时，无需检查整个内容 codebase。Intlayer 还是**完全类型化**的，确保内容准确。

Intlayer 也是 i18n 生态中**开发最活跃**的方案：修复快速、定期推出新的框架适配器，核心 API 根据生产环境反馈不断打磨。

</Accordion>
<Accordion header="AI Agent">

内容就近放置可以**减少** LLM 所需的**上下文**。用于检测缺失翻译的 **CLI**、**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)**、**[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)** 和 **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)** 也改善了使用 AI 代理时的开发体验。

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)
- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)

</Accordion>
<Accordion header="自动化">

在 CI/CD pipeline 中使用自动化翻译，使用你选择的 LLM，成本由你的 AI 提供商承担。Intlayer 还提供**编译器**来自动化内容提取，以及一个 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)来帮助**后台翻译**。

- [web 平台](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

</Accordion>
<Accordion header="性能">

将大量 JSON 文件连接到组件可能导致性能和响应性问题。Intlayer 在构建时优化你的内容加载。

</Accordion>
<Accordion header="与非开发人员协作扩展">

**自托管的[可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)** 和 **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)** 让译者、文案和团队成员**实时**管理多语言内容。内容可以存储在本地、远程或两者兼有。

- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> 想了解这些库的由来，请阅读 JavaScript i18n 的发展史。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)

## 迁移策略

从 `react-i18next` / `i18next` 迁移到 Intlayer 有两种互补的策略：

1. **兼容适配器（推荐用于现有应用）**：安装 `@intlayer/react-i18next`（用于 React 组件）和/或 `@intlayer/i18next`（用于核心 `i18n` 实例）。这些包暴露的 **API 完全相同**，但将所有翻译工作委托给底层的 Intlayer。你可以保持现有的 `useTranslation`、`Trans`、`withTranslation`、`i18next.t()` 调用，唯一的改变是导入路径。

2. **完整迁移**：逐步将 `react-i18next` API 替换为原生 Intlayer hooks（`useIntlayer`、`IntlayerProvider`），并在组件旁的 `.content.ts` 文件中内容就近维护 (Co-location)。

本指南先介绍 **策略 1**（即插即用兼容适配器），然后讲解可选的完整迁移。

## 目录

<TOC/>

## 快速迁移

以下步骤是在零代码更改的情况下让现有 `react-i18next` 应用在 Intlayer 上运行所需的最少步骤。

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

它会检测 `react-i18next`，并在其背后接入 Intlayer，无需修改你的组件：

- 安装 Intlayer 以及 `@intlayer/react-i18next` 和 `@intlayer/i18next` 适配器
- 将 `react-i18next` 移到 `devDependencies`，因为适配器会在 bundle 中取代它
- 创建 `intlayer.config.ts`，包含指向你现有消息文件的[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)
- 将适配器插件添加到 `vite.config.ts` 或 `next.config.ts`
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
npm install intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

> 请保留已安装的 `react-i18next` 和 `i18next`：适配器将它们声明为 peer dependencies 并使用其类型（放在 `devDependencies` 即可）。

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
      // 匹配 react-i18next 占位符语法：{{name}}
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
<Step number={4} title="将 Intlayer 插件添加到你的 Bundler">

使用兼容性插件包装你现有的 bundler 配置。它组成核心 Intlayer 插件，连接内容监视，以及，至关重要的是，**注入模块别名**，以便你现有的 `import … from 'react-i18next'`（和 `'i18next'`）调用在构建时透明地重定向到 `@intlayer/react-i18next` / `@intlayer/i18next`。不需要更改源文件。

**对于 Vite：**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactI18nextVitePlugin } from "@intlayer/react-i18next/plugin";

export default defineConfig({
  plugins: [react(), reactI18nextVitePlugin()],
});
```

> `reactI18nextVitePlugin()` 包装 `vite-intlayer` 的 `intlayer()` 插件并添加 `react-i18next` / `i18next` 别名。使用来自 `vite-intlayer` 的普通 `intlayer()` 插件会编译字典，但**不会**添加这些别名，之后你需要手动将导入重命名为 `@intlayer/*`（参见步骤 5）。

**对于 Next.js：**

如果你使用 `next-i18next`（Pages Router 集成），请安装 `@intlayer/next-i18next` 和 `next-intlayer`：

```bash packageManager="npm"
npm install @intlayer/next-i18next next-intlayer
```

然后将兼容性插件添加到你的 `next.config.ts`（它注入 `next-i18next` / `react-i18next` / `i18next` 别名）：

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {/* your options */};

export default withIntlayer(nextConfig);
```

> **你不再需要 `i18next.init()` 或手动提供程序启动。** Intlayer 在**构建时**编译所有字典，因此不需要运行时加载步骤。别名提供程序会为你处理初始化。

</Step>

</Steps>

快速迁移就到此为止。你的应用现在在 Intlayer 上运行，同时保持每个 `react-i18next` 导入和 API 都完整。

> **类型化的翻译键。** 字典编译后，请从 `@intlayer/react-i18next` 导入 `useTranslation`，并从 `@intlayer/i18next` 导入 i18next 实例（用于 `getFixedT`）（见第 5 步），即可根据你的内容生成类型：IDE 自动补全键名，无效路径在构建时报 TypeScript 错误。未改动的 `react-i18next` / `i18next` 导入仍使用原库的类型。无需其他设置。
>
> ```tsx
> // 'about' 是一个注册的字典键 → t() 只接受有效的点路径
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ 自动完成
> t("does.not.exist"); // ✗ TypeScript 错误
>
> // 服务端（i18next 实例）
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ 类型化
> ```

## 完整迁移

以下步骤是可选的，可以逐步完成。它们解锁完整的 Intlayer 功能集：可视化编辑器、Intlayer Studio、类型化内容文件、AI 驱动的翻译等。

<Steps>
<Step number={5} title="显式导入重命名（可选）" isOptional={true}>

Intlayer 插件已在打包程序级别处理别名。如果你更希望在源文件中明确依赖关系，可以手动重命名导入：

| Before                                             | After                                                        |
| -------------------------------------------------- | ------------------------------------------------------------ |
| `import { useTranslation } from 'react-i18next'`   | `import { useTranslation } from '@intlayer/react-i18next'`   |
| `import { Trans } from 'react-i18next'`            | `import { Trans } from '@intlayer/react-i18next'`            |
| `import { withTranslation } from 'react-i18next'`  | `import { withTranslation } from '@intlayer/react-i18next'`  |
| `import { I18nextProvider } from 'react-i18next'`  | `import { I18nextProvider } from '@intlayer/react-i18next'`  |
| `import { initReactI18next } from 'react-i18next'` | `import { initReactI18next } from '@intlayer/react-i18next'` |
| `import i18next from 'i18next'`                    | `import i18next from '@intlayer/i18next'`                    |
| `import { createInstance } from 'i18next'`         | `import { createInstance } from '@intlayer/i18next'`         |
| `import { t } from 'i18next'`                      | `import { t } from '@intlayer/i18next'`                      |

对于 Next.js（`next-i18next`）：

| Before                                                                         | After                                                             |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |

</Step>
<Step number={6} title="启用 AI 驱动的翻译自动化" isOptional={true}>

Intlayer 设置完成后，使用其 CLI 自动填充缺失的翻译：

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

> 更多可用选项，请参阅 [Intlayer CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)。

- [Intlayer CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)

</Step>

</Steps>

## 迁移后可以删除的内容

一旦 compat 适配器就位，以下 `react-i18next` / `i18next` 样板代码可以删除：

| 文件 / 模式                            | 为什么不再需要                                                                                |
| -------------------------------------- | --------------------------------------------------------------------------------------------- |
| `i18next.init()` 调用                  | Intlayer 的 provider 会自动初始化一切；没有运行时加载步骤。                                   |
| `I18nextProvider` / `initReactI18next` | Intlayer 插件在幕后处理注入和引导。                                                           |
| JSON 语言包（`locales/*.json`）        | 只有在内容规则读取它们期间才需要 JSON 包。迁移到 `.content.ts` 文件后，可以删除 JSON 文件夹。 |

此外，Intlayer 会**发现** codebase 中的**所有 `.content.ts` 和 `.content.json` 文件**（项目中任意位置，`node_modules` 和构建输出除外）。将 `my-component.content.ts` 放在 `MyComponent.tsx` 旁边，构建时即可识别：无需配置、导入、注册或中央索引。

## 配置 TypeScript

Intlayer 使用模块扩展来为您的翻译键提供完整的 TypeScript intellisense。确保您的 `tsconfig.json` 包含自动生成的类型：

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

将 Intlayer 生成的目录添加到您的 `.gitignore`：

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## 常见问题

<FAQ>

<Question title="从 react-i18next 迁移后如何懒加载翻译？">

不再需要 `i18next-http-backend`，adapter 中的 `loadNamespaces()` 不做任何事。Intlayer 在构建时按字典拆分内容。要按需加载各 locale，在 `intlayer.config.ts` 中将 `dictionary.importMode` 设为 `'dynamic'`。dynamic 模式依赖 Suspense，因此请在翻译组件外保留 `<Suspense>` 边界。

</Question>

<Question title="同一个应用中能同时使用 useIntlayer 和 react-i18next 的 useTranslation 吗？">

能。配置好 adapter 后，两个 hook 都读取 Intlayer 字典，因此可以逐个组件迁移。现有组件继续用 `useTranslation`，新组件声明 `.content.ts` 文件并调用 `react-intlayer` 的 `useIntlayer`。迁移某个 namespace 时移除其 JSON 条目，让每个 key 只有一个声明来源。

</Question>

<Question title="AI 翻译会覆盖我现有的 react-i18next JSON 文件吗？">

`intlayer fill` 默认以 `complete` 模式运行：只添加缺失内容，现有翻译保持不变。它写入你的 JSON 文件，并保留 key 顺序、嵌套和缩进。`--mode review` 还会重新检查现有 key。参阅 [`fill` 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/fill.md)。

</Question>

</FAQ>

## 进一步了解

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)
- [Intlayer with React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+react.md)
- [Intlayer with Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_16.md)
