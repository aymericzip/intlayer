---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "从 @nuxtjs/i18n 迁移到 Intlayer"
description: "逐步将 Nuxt 应用从 @nuxtjs/i18n 迁移到 Intlayer，先使用 @intlayer/nuxtjs-i18n 适配器，确保不破坏现有代码。"
keywords:
  - "@nuxtjs/i18n"
  - vue-i18n
  - intlayer
  - migration
  - internationalization
  - i18n
  - Nuxt
  - Vue
  - JavaScript
slugs:
  - doc
  - migration
  - nuxtjs-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "用内容规则读取消息文件，取代 `syncJSON` / `syncPO` 插件"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# 从 @nuxtjs/i18n 迁移到 Intlayer

## 为什么从 @nuxtjs/i18n 迁移到 Intlayer？

<AccordionGroup>
<Accordion header="Bundle 大小">

只加载每个页面需要的内容，而不是整个 JSON 文件。Intlayer 帮助您**将 bundle 和页面大小减少高达 50%**。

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

在 CI/CD 流水线中使用自动化翻译，使用您选择的 LLM，按 AI 提供商的费用计费。Intlayer 还提供了**编译器**来自动提取内容，以及 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) 来帮助**后台翻译**。

- [web 平台](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

</Accordion>
<Accordion header="性能">

将庞大的 JSON 文件连接到组件容易导致性能下降与响应迟滞问题。Intlayer 在构建时优化您的内容加载。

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

由于 `@nuxtjs/i18n` 在底层由 `vue-i18n` 驱动，迁移到 Intlayer 有两种互补的策略：

1. **兼容适配器（推荐用于现有应用）**：安装 `@intlayer/nuxtjs-i18n`，它包含 `@intlayer/vue-i18n` 和 `nuxt-intlayer`。它提供与 `@nuxtjs/i18n` **相同的 API**，但使用 Intlayer 进行翻译。你的 `$t`、`useI18n()` 和 Nuxt 路由保持不变，只需更换模块。

2. **完整迁移**：逐步用本地 Intlayer hooks（`useIntlayer`）替换 `@nuxtjs/i18n` API，并在组件旁边的 `.content.ts` 文件中共同放置内容。

本指南首先介绍**策略 1**（即插即用兼容适配器），然后讲解可选的完整迁移。

## 目录

<TOC/>

## 快速迁移

以下步骤是使现有 Nuxt 应用在 Intlayer 上运行所需的最低要求，组件中无需任何代码更改。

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

它会检测 `@nuxtjs/i18n`，并在其背后接入 Intlayer，无需修改你的组件：

- 安装 Intlayer 和 `@intlayer/nuxtjs-i18n` 适配器
- 将 `@nuxtjs/i18n` 移到 `devDependencies`，因为适配器会在 bundle 中取代它
- 创建 `intlayer.config.ts`，包含指向你现有消息文件的[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)
- 将 `@intlayer/nuxtjs-i18n` 模块添加到 `nuxt.config.ts`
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
npm install intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

> `@intlayer/nuxtjs-i18n` 包含 `nuxt-intlayer` 和 `@intlayer/vue-i18n`。从 Nuxt 配置中移除 `@nuxtjs/i18n` 后，它仍可保持安装（`devDependencies`）。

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
      // 在此添加所有现有语言环境
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // 匹配 vue-i18n 占位符语法：{name}
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** 把一个 locale 映射到其 JSON 文件路径（相对于项目根目录）。Intlayer 会在开发时监听这些文件。`format: 'vue-i18n'` 选项确保 `vue-i18n` 的占位符被正确解析。

</Step>
<Step number={4} title="更新 Nuxt 配置">

在 `nuxt.config.ts` 中用 `@intlayer/nuxtjs-i18n` 替换 `@nuxtjs/i18n` 模块。它会安装 `nuxt-intlayer`，提供 `$t` 和 `<NuxtLinkLocale>`，自动导入 `useI18n()`、`useLocalePath()` 及其他 composables，并设置 `#i18n` 别名。

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  // 替代 "@nuxtjs/i18n"
  modules: ["@intlayer/nuxtjs-i18n"],
});
```

> **无需再维护 i18n 配置。** 字典在**构建时**编译。语言环境、默认语言环境和路由来自 `intlayer.config.ts`（`routing.mode` 取代 `strategy`）；遗留的 `i18n` 键会被忽略。

</Step>

</Steps>

快速迁移就这样。你的 Nuxt 应用现在在 Intlayer 上运行，同时保持所有 `$t` 和 `useI18n()` 完好无损。

## 完整迁移

以下步骤是可选的，可以逐步完成。它们可以解锁 Intlayer 的完整功能集：可视编辑器、Intlayer Studio、类型化内容文件、AI 驱动的翻译等。

<Steps>
<Step number={5} title="显式导入重命名（可选）" isOptional={true}>

该模块设置了 `#i18n` 别名并自动导入 `useI18n()`，但**不会**为 `vue-i18n` 设置别名。如果你的源码从 `vue-i18n` 导入，请改写这些导入：

| 之前                                 | 之后                                           |
| ------------------------------------ | ---------------------------------------------- |
| `import { useI18n } from 'vue-i18n'` | `import { useI18n } from '@intlayer/vue-i18n'` |

这些是**即插即用的无缝替代方案**，不需要对调用签名、参数或返回类型进行任何更改。

</Step>
<Step number={6} title="启用 AI 驱动的翻译自动化" isOptional={true}>

设置好 Intlayer 后，使用其 CLI 自动填充缺失的翻译：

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
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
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

兼容适配器就位后，可以移除以下样板代码：

| 文件 / 模式                        | 为什么不再需要                                                                                |
| ---------------------------------- | --------------------------------------------------------------------------------------------- |
| `nuxt.config.ts` 中的 `i18n` 配置  | 模块会忽略它：语言环境、默认语言环境和路由来自 `intlayer.config.ts`。                         |
| `package.json` 中的 `@nuxtjs/i18n` | 由 `@intlayer/nuxtjs-i18n` 取代。仅作为提供类型的可选 peer dependency。                       |
| JSON 语言包（`locales/*.json`）    | 只有在内容规则读取它们期间才需要 JSON 包。迁移到 `.content.ts` 文件后，可以删除 JSON 文件夹。 |

此外，Intlayer 会**发现** codebase 中的**所有 `.content.ts` 和 `.content.json` 文件**（默认为项目中任意位置，`node_modules` 和构建产物除外）。将 `my-component.content.ts` 放在 `MyComponent.vue` 旁边，构建时即可识别：无需配置、导入、注册或中央索引。

## 配置 TypeScript

Intlayer 使用模块增强来为你的翻译键提供完整的 TypeScript 智能感知。确保你的 `tsconfig.json` 包含自动生成的类型：

```json5 fileName="tsconfig.json"
{
  // ... 你现有的 TypeScript 配置
  "include": [
    // ... 你现有的 TypeScript 配置
    ".intlayer/**/*.ts", // 包含自动生成的类型
  ],
}
```

Nuxt 模块已将它们添加到 Nuxt 生成的 tsconfig 中。

## Git 配置

将 Intlayer 生成的目录添加到你的 `.gitignore`：

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## 常见问题

<FAQ>

<Question title="如何把 @nuxtjs/i18n 的 strategy 选项转换为 Intlayer？">

在 `intlayer.config.ts` 中设置 `routing.mode`：`prefix_except_default` 变为 `'prefix-no-default'`（默认值），`prefix` 变为 `'prefix-all'`，`no_prefix` 变为 `'no-prefix'`。`prefix_and_default` 没有对应项，如果依赖它请规划重定向。

</Question>

<Question title="离开 @nuxtjs/i18n 后访问者的语言偏好还在吗？">

默认不在。`@nuxtjs/i18n` 通常存在 `i18n_redirected` cookie 中，而 Intlayer 读取 `INTLAYER_LOCALE`。要沿用现有 cookie，请在配置中指定名称：`routing: { storage: [{ type: 'cookie', name: 'i18n_redirected' }, 'header'] }`。如果改过 `cookieKey`，请使用你自己的名称。

</Question>

<Question title="Nuxt 中需要修改 #i18n 和 vue-i18n 的 import 吗？">

`#i18n` import 继续有效：module 为它设置了别名，并自动导入 `useI18n()`、`useLocalePath()` 和 `useSwitchLocalePath()`。它不为 `vue-i18n` 设置别名，因此任何直接从 `vue-i18n` 的 import 都要改为 `@intlayer/vue-i18n`。

</Question>

</FAQ>

## 进一步了解

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)
- [Intlayer with Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nuxt.md)
- [Intlayer with Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+vue.md)
