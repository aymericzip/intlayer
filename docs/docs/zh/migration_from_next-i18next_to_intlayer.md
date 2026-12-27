---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "从 next-i18next 迁移到 Intlayer"
description: "逐步将 Next.js 应用从 next-i18next 迁移到 Intlayer，先使用 @intlayer/next-i18next 适配器，确保不破坏现有代码。"
keywords:
  - next-i18next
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
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "用内容规则读取消息文件，取代 `syncJSON` / `syncPO` 插件"
  - version: 9.0.0
    date: 2026-06-05
    changes: "初始化历史记录"
author: aymericzip
---

# 从 next-i18next 迁移到 Intlayer

## 为什么从 next-i18next 迁移到 Intlayer?

<AccordionGroup>
<Accordion header="Bundle 大小">

只加载每个页面需要的内容，而不是整个 JSON 文件。在静态 Next.js 构建中，`next-intlayer` 库 gzip 后为 **5.2 KiB**，`next-i18next` 为 21.3 KiB（[基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/nextjs.md)）。

![静态 Next.js 构建中库的 gzip 大小：next-intlayer 5.2 KiB，lingui 12.2，next-intl 13.2，next-i18next 21.3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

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

在你的 CI/CD pipeline 中使用自动化翻译，使用你选择的 LLM，成本由你的 AI 提供商承担。Intlayer 还提供**编译器**来自动化内容提取，以及一个 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) 帮助**后台翻译**。

- [web platform](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

</Accordion>
<Accordion header="性能">

将大量 JSON 文件连接到组件容易导致性能下降与响应迟滞问题。Intlayer 在构建时优化了你的内容加载。

</Accordion>
<Accordion header="与非开发人员协作扩展">

**自托管的[可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)** 和 **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)** 让译者、文案和团队成员**实时**管理多语言内容。内容可以存储在本地、远程或两者兼有。

- [可视编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> 想了解这些库的由来，请阅读 JavaScript i18n 的发展史。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)

## 迁移策略

由于 `next-i18next` 在底层封装了 `react-i18next` 和 `i18next`，迁移到 Intlayer 有两种互补的策略：

1. **兼容适配器（推荐用于现有应用）**：安装 `@intlayer/next-i18next`、`@intlayer/react-i18next` 和 `@intlayer/i18next`。这些包公开的 **API 完全相同**，但在底层将所有翻译工作委托给 Intlayer。您可以保持现有的 `useTranslation`、`appWithTranslation`、`serverSideTranslations` 调用和 Next.js Pages 路由不变，唯一的变化是初始化。

2. **完全迁移**：逐步使用原生 Intlayer Hook（`useIntlayer`）替换 `next-i18next` API，并在组件旁边的 `.content.ts` 文件中并置内容。

本指南首先介绍**策略 1**（即插即用的兼容适配器），然后演示可选的完全迁移。

## 目录

<TOC/>

## 快速迁移

以下步骤是让现有 Next.js Pages Router 应用在 Intlayer 上运行所需的最少要求,无需对页面和组件进行任何代码更改。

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

它会检测 `next-i18next`，并在其背后接入 Intlayer，无需修改你的组件：

- 安装 Intlayer 以及 `@intlayer/next-i18next`、`@intlayer/react-i18next` 和 `@intlayer/i18next` 适配器
- 将 `next-i18next` 移到 `devDependencies`，因为适配器会在 bundle 中取代它
- 创建 `intlayer.config.ts`，包含指向你现有消息文件的[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)
- 用适配器插件包裹 `next.config.ts`
- 不改动你的路由、provider 和 layout

使用 `--interactive` 时，你还可以添加可选工具：AI 翻译、GitHub Actions 工作流、智能体 skills、MCP 服务器、VS Code 扩展和 Studio。

> AI 智能体和 CI 任务无法回答交互式提问：请不带 `--interactive` 运行 `npx intlayer init`。

该命令会跳过已经设置好的部分，因此可以放心重复运行。所有选项和子命令请参阅 [`init` 命令参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md)。

- [`init` 命令参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md)

如果你运行了 `init`，第 2 到 4 步已经完成：检查生成的文件即可完成快速迁移。

</Step>
<Step number={2} title="安装 Intlayer 包">

安装 Intlayer 核心包和兼容适配器:

```bash packageManager="npm"
npm install intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

> 请保留已安装的 `next-i18next`、`react-i18next` 和 `i18next`：适配器将它们声明为 peer dependencies 并使用其类型（放在 `devDependencies` 即可）。

</Step>
<Step number={3} title="配置 Intlayer">

`intlayer init` 命令会创建一个初始的 `intlayer.config.ts`。更新它以匹配你现有的 locale，并让一条内容规则指向你的 `next-i18next` 消息文件（通常位于 `public/locales`）：

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // 在这里添加所有现有的语言环境
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // 匹配 i18next 占位符语法: {{name}}
      format: "i18next",
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> **`content`** 把一个 locale 和一个 namespace（`key`）映射到其 JSON 文件路径（相对于项目根目录）。Intlayer 会在开发时监听这些文件。`format: 'i18next'` 选项确保 `next-i18next` 的占位符被正确解析。

</Step>
<Step number={4} title="更新 Next.js 配置">

使用来自 `@intlayer/next-i18next/plugin` 的 `createNextI18nPlugin` 包装现有的 `next.config.ts`(或 `.js`)。此包装器组合 `withIntlayer` **并且** 注入 `next-i18next` / `react-i18next` / `i18next` → `@intlayer/*` 别名,因此您现有的 `import { useTranslation } from 'next-i18next'` 调用在构建时透明地重定向。不需要更改源文件。

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";
// Pages Router：保留负责语言路由的内置 i18n 配置块
import { i18n } from "./next-i18next.config";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = { i18n };

export default withIntlayer(nextConfig);
```

> **只要 `next.config.ts` 还导入其中的 `i18n` 配置块，就保留 `next-i18next.config.js`**：Pages Router 用它做语言路由，插件也会从该文件读取 `defaultNS`、`fallbackNS`、`keySeparator`、`nsSeparator` 和 `interpolation.escapeValue`。字典加载无需配置：Intlayer 在**构建时**编译所有字典。
>
> 倾向于使用来自 `next-intlayer/server` 的简单 `withIntlayer`? 它编译您的字典但**不**添加 `next-i18next` / `react-i18next` / `i18next` 别名，您随后需要手动将导入重命名为 `@intlayer/*`(请参阅第 5 步)。

</Step>

</Steps>

快速迁移就到这里。您的 Next.js 应用现在在 Intlayer 上运行,同时保持每个 `useTranslation`、`serverSideTranslations` 和 `appWithTranslation` 调用完整。

> **类型化的翻译键。** 字典编译后，请从 `@intlayer/next-i18next` 导入 `useTranslation`，并从 `@intlayer/i18next` 导入 i18next 实例（用于 `getFixedT`）（见第 5 步），即可根据你的内容生成类型：IDE 自动补全键名，无效路径在构建时报 TypeScript 错误。未改动的 `next-i18next` / `react-i18next` / `i18next` 导入仍使用原库的类型。无需其他设置。
>
> ```tsx
> // Pages Router，'about' 是一个已注册的字典键
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ 自动完成
> t("does.not.exist"); // ✗ TypeScript 错误
>
> // getStaticProps / getServerSideProps (i18next 实例)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ 有类型
> ```

## 完整迁移

下面的步骤是可选的，可以逐步完成。它们解锁完整的 Intlayer 功能集：可视化编辑器、Intlayer Studio、类型化内容文件、AI 驱动的翻译等。

<Steps>
<Step number={5} title="显式导入重命名（可选）" isOptional={true}>

Intlayer 插件已经在 bundler 级别处理别名。如果您更希望在源文件中明确依赖关系，可以手动重命名导入：

| Before                                                                         | After                                                             |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |
| `import { useTranslation } from 'react-i18next'`                               | `import { useTranslation } from '@intlayer/react-i18next'`        |

这些是**即插即用的无缝替代方案**，无需更改调用签名、参数或返回类型。

</Step>
<Step number={6} title="启用 AI 驱动的翻译自动化" isOptional={true}>

一旦 Intlayer 连接好，使用其 CLI 自动填充缺失的翻译：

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
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> 详见 [Intlayer CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)了解所有可用选项。

- [Intlayer CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)

</Step>

</Steps>

## 迁移后可以删除的内容

一旦 compat adapter 就位，以下 `next-i18next` 样板代码可以删除：

| 文件 / 模式                                     | 不再需要的原因                                                                                               |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `next-i18next.config.js`                        | 字典加载改由 `intlayer.config.ts` 处理。为了 `i18n` 路由配置块或 `fallbackNS` 等运行时选项，请保留该文件。   |
| `next-i18next` from `package.json`              | 移到 `devDependencies`：打包产物中由 `@intlayer/next-i18next` 取代它，但适配器仍将其声明为 peer dependency。 |
| JSON language bundles (`public/locales/*.json`) | 只有在内容规则读取它们期间才需要 JSON 包。迁移到 `.content.ts` 文件后，可以删除 JSON 文件夹。                |

此外，Intlayer 会**发现** codebase 中的**所有 `.content.ts` 和 `.content.json` 文件**（项目中任意位置，`node_modules` 和构建输出除外）。将 `my-component.content.ts` 放在 `MyComponent.tsx` 旁边，构建时即可识别：无需配置、导入、注册或中央索引。

## 配置 TypeScript

Intlayer 使用模块扩充来为你的翻译键提供完整的 TypeScript intellisense。确保你的 `tsconfig.json` 包含自动生成的类型：

```json5 fileName="tsconfig.json"
{
  // ... 你现有的 TypeScript 配置
  "include": [
    // ... 你现有的 TypeScript 配置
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

<Question title="能在不迁移到 App Router 的情况下从 next-i18next 迁移吗？">

能。保留 Pages Router、`getStaticProps` 和 `appWithTranslation`，并用 `createNextI18nPlugin()` 包裹 `next.config.ts`。locale URL 保持不变，因为仍由 Next.js 内置的 `i18n` 配置块负责路由。App Router 迁移是另一个项目，可以以后再规划。

</Question>

<Question title="从 next-i18next 迁移后还需要 serverSideTranslations 吗？">

可以保留这些调用。adapter 版本不再加载 JSON 文件：它返回 `appWithTranslation` 期望的 props 结构，如果你传了配置覆盖项也会应用。开发时它会记录该调用在 Intlayer 下没有用处。新页面不需要它也能拿到字典。

</Question>

<Question title="迁移到 Intlayer 后 next-i18next.config.js 还有效吗？">

部分有效。插件从中读取 `defaultNS`、`fallbackNS`、`keySeparator`、`nsSeparator` 和 `interpolation.escapeValue`，Pages Router 仍使用其 `i18n` 配置块。消息加载转到 `intlayer.config.ts`，因此请在那里声明相同的 locales，并用 content rule 指向 `public/locales`。

</Question>

</FAQ>

## 进一步学习

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)
- [Intlayer with Next.js (Pages Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_page_router.md)
