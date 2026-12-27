---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "从 vue-i18n 迁移到 Intlayer"
description: "逐步将 Vue 或 Nuxt 应用从 vue-i18n 迁移到 Intlayer，先使用 @intlayer/vue-i18n 适配器，确保不破坏现有代码。"
keywords:
  - vue-i18n
  - intlayer
  - migration
  - 国际化
  - i18n
  - Nuxt
  - Vue
  - JavaScript
slugs:
  - doc
  - migration
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "用内容规则读取消息文件，取代 `syncJSON` / `syncPO` 插件"
  - version: 9.0.0
    date: 2026-06-05
    changes: "初始化历史"
author: aymericzip
---

# 从 vue-i18n 迁移到 Intlayer

## 为什么要从 vue-i18n 迁移到 Intlayer？

<AccordionGroup>
<Accordion header="Bundle 体积">

只加载每个页面需要的内容，而不是整个 JSON 文件。原生 `vue-intlayer` 库 gzip 后为 **5.3 KiB**，`vue-i18n` 为 27.3 KiB（[benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/vue.md)）。

![库大小（gzip）：vue-intlayer 5.3 KiB，vue-i18n 27.3 KiB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-vue.svg?raw=true)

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

使用自动化在 CI/CD pipeline 中使用您选择的 LLM 进行翻译，成本由您的 AI provider 承担。Intlayer 还提供了一个 **compiler** 来自动化内容提取，以及一个 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) 来帮助**后台翻译**。

- [web platform](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

</Accordion>
<Accordion header="性能">

将庞大的 JSON 文件连接到组件可能导致性能和响应式问题。Intlayer 在构建时优化您的内容加载。

</Accordion>
<Accordion header="非开发人员的扩展">

**自托管的[可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)** 和 **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)** 让译者、文案和团队成员**实时**管理多语言内容。内容可以存储在本地、远程或两者兼有。

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> 想了解这些库的由来，请阅读 JavaScript i18n 的发展史。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)

## 迁移策略

从 `vue-i18n` 迁移到 Intlayer 有两种互补的策略：

1. **兼容适配器（推荐用于现有应用）**：安装 `@intlayer/vue-i18n`（用于 Vue 组件）。此 package 暴露与 `vue-i18n` **完全相同的 API**，但在幕后将所有翻译工作委托给 Intlayer。您保留现有的 `$t`、`useI18n()` 和 `<i18n-t>` 调用，唯一的变化是 import 路径和初始化。

2. **完整迁移**：逐步将 `vue-i18n` API 替换为原生 Intlayer hooks（`useIntlayer`）并在组件旁边的 `.content.ts` 文件中共同定位内容。

本指南首先介绍**策略 1**（即插即用兼容适配器），然后演练可选的完整迁移。

## 目录

<TOC/>

## 快速迁移

以下步骤是让现有 `vue-i18n` 应用在 Intlayer 上运行所需的最少步骤，组件代码零更改。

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

它会检测 `vue-i18n`，并在其背后接入 Intlayer，无需修改你的组件：

- 安装 Intlayer 和 `@intlayer/vue-i18n` 适配器
- 将 `vue-i18n` 移到 `devDependencies`，因为适配器会在 bundle 中取代它
- 创建 `intlayer.config.ts`，包含指向你现有消息文件的[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)
- 将 `vueI18nVitePlugin` 添加到 `vite.config.ts`
- 不改动你的路由、provider 和 layout

使用 `--interactive` 时，你还可以添加可选工具：AI 翻译、GitHub Actions 工作流、智能体 skills、MCP 服务器、VS Code 扩展和 Studio。

> AI 智能体和 CI 任务无法回答交互式提问：请不带 `--interactive` 运行 `npx intlayer init`。

该命令会跳过已经设置好的部分，因此可以放心重复运行。所有选项和子命令请参阅 [`init` 命令参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md)。

- [`init` 命令参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md)

如果你运行了 `init`，第 2 到 4 步已经完成：检查生成的文件即可完成快速迁移。

</Step>
<Step number={2} title="安装 Intlayer 包">

安装 Intlayer 核心 package 和兼容适配器：

```bash packageManager="npm"
npm install intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/vue-i18n
```

> 请保留 `vue-i18n`：适配器将其声明为 peer dependency 并使用其类型（放在 `devDependencies` 即可）。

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
      // 在这里添加所有现有 locale
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // 匹配 vue-i18n 占位符语法：{name}
      format: "vue-i18n",
      content: ({ locale }) => `./src/locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** 把一个 locale 映射到其 JSON 文件路径（相对于项目根目录）。Intlayer 会在开发时监听这些文件。`format: 'vue-i18n'` 选项确保 `vue-i18n` 的占位符被正确解析。

</Step>
<Step number={4} title="将 Intlayer Plugin 添加到您的 Bundler">

用兼容插件包装你的打包器配置。它组合了 Intlayer 核心插件，监听内容，并**注入模块别名**，在构建时将你的 `import … from 'vue-i18n'` 指向 `@intlayer/vue-i18n`。无需修改源码。

**对于 Vite：**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { vueI18nVitePlugin } from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

> `vueI18nVitePlugin()` 封装了 `vite-intlayer` 的 `intlayer()` 插件，并添加 `vue-i18n` 别名。普通的 `intlayer()` 插件会编译字典，但**不会**添加别名：此时请自行重命名导入（第 5 步）。

**对于 Nuxt：**

如果你使用 `@nuxtjs/i18n`，请将其替换为 [`@intlayer/nuxtjs-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/nuxtjs-i18n.md)，它已包含 `nuxt-intlayer`：

```bash packageManager="npm"
npm install @intlayer/nuxtjs-i18n
```

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  modules: ["@intlayer/nuxtjs-i18n"],
  // 替代 "@nuxtjs/i18n"
});
```

> **无需加载任何语言消息。** Intlayer 在**构建时**编译所有字典。在 Vue 应用中，请保留 `createI18n()` 和 `app.use(i18n)`：它们注册 `$t`、`<i18n-t>` 和 `v-t`。

</Step>

</Steps>

快速迁移就这样。您的应用现在在 Intlayer 上运行，同时保持每个 `vue-i18n` import 和 API 完整。

> **类型化的翻译键。** 字典编译后，请从 `@intlayer/vue-i18n` 导入 `useI18n`（见第 5 步）并传入 `namespace` 选项，即可根据你的内容生成类型：IDE 自动补全键名，无效路径在构建时报 TypeScript 错误。未改动的 `vue-i18n` 导入仍使用原库的类型。无需其他设置。
>
> ```ts
> // 'about' 是一个已注册的 dictionary key
> const { t } = useI18n({ namespace: "about" });
> t("counter.label"); // ✓ 自动完成
> t("does.not.exist"); // ✗ TypeScript 错误
> ```

## 完整迁移

下面的步骤是可选的，可以逐步完成。它们解锁完整的 Intlayer 功能集：visual editor、Intlayer Studio、类型化内容文件、AI 驱动的翻译等。

<Steps>
<Step number={5} title="显式 import 重命名（可选）" isOptional={true}>

`vueI18nVitePlugin()` 已在打包器中将 `vue-i18n` 别名为 `@intlayer/vue-i18n`。如果想在源码中显式声明依赖，请重命名导入：

| 之前                                    | 之后                                              |
| --------------------------------------- | ------------------------------------------------- |
| `import { useI18n } from 'vue-i18n'`    | `import { useI18n } from '@intlayer/vue-i18n'`    |
| `import { createI18n } from 'vue-i18n'` | `import { createI18n } from '@intlayer/vue-i18n'` |

这些是**即插即用的无缝替代方案**，不需要改变调用签名、参数或返回类型。

</Step>
<Step number={6} title="启用 AI 驱动的翻译自动化" isOptional={true}>

Intlayer 连接后，使用其 CLI 自动填充缺失翻译：

```bash packageManager="npm"
# 测试缺失翻译（添加到 CI）
npx intlayer test

# 用 AI 填充缺失翻译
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
      content: ({ locale }) => `./src/locales/${locale}.json`,
    },
  ],
};

export default config;
```

> 有关所有可用选项，请参阅 [Intlayer CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)。

- [Intlayer CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)

</Step>

</Steps>

## 迁移后可以删除的内容

兼容适配器就位后，以下是应删除和应保留的 `vue-i18n` 样板代码：

| 文件 / 模式                          | 处理方式                                                                                                                        |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| `createI18n()` 的 `messages` 选项    | 删除：字典在构建时编译，`messages` 仅作为 fallback。保留 `createI18n()` 调用。                                                  |
| Vue 插件注册（`app.use(i18n)`）      | 使用适配器时保留：它注册 `$t`、`<i18n-t>` 和 `v-t`。完全迁移到 `useIntlayer` 后，替换为 `vue-intlayer` 的 `app.use(intlayer)`。 |
| JSON 语言 bundle（`locales/*.json`） | 只有在内容规则读取它们期间才需要 JSON 包。迁移到 `.content.ts` 文件后，可以删除 JSON 文件夹。                                   |

此外，Intlayer 会**发现** codebase 中的**所有 `.content.ts` 和 `.content.json` 文件**（项目中任意位置，`node_modules` 和构建输出除外）。将 `my-component.content.ts` 放在 `MyComponent.vue` 旁边，构建时即可识别：无需配置、导入、注册或中央索引。

## 配置 TypeScript

Intlayer 使用 module augmentation 为您的 translation key 提供完整的 TypeScript intellisense。确保您的 `tsconfig.json` 包括自动生成的类型：

```json5 fileName="tsconfig.json"
{
  // ... 您现有的 TypeScript 配置
  "include": [
    // ... 您现有的 TypeScript 配置
    ".intlayer/**/*.ts", // 包括自动生成的类型
  ],
}
```

## Git 配置

将 Intlayer 的生成目录添加到您的 `.gitignore`：

```plaintext fileName=".gitignore"
# 忽略 Intlayer 生成的文件
.intlayer
```

## 常见问题

<FAQ>

<Question title="从 vue-i18n 迁移必须改用 Composition API 吗？">

不必。adapter 的 `createI18n()` 接受 `legacy: true`，并为 Options API 组件注册 `$t`、`$tc`、`$te`、`$d`、`$n` 和 `$i18n`。迁移期间可以保持这种写法，等重构组件时再改用 `useI18n()` 或 `useIntlayer`。

</Question>

<Question title="能把 Vue 应用从 vue-i18n 逐个组件迁移到 useIntlayer 吗？">

能。使用 adapter 时 `app.use(i18n)` 也会安装 Intlayer，因此使用 `$t` 的组件和调用 `vue-intlayer` 的 `useIntlayer` 的组件可以并行运行。每次把 JSON 的一个第一层 key 移到 `.content.ts` 文件，并从 JSON 中删除，让它只有一个声明来源。

</Question>

<Question title="迁移后为什么修改 createI18n 的 messages 选项没有效果？">

配置好 adapter 后，`messages` 只是 fallback：内容来自由你的文件编译出的字典。请编辑 content rule 指向的消息文件，然后移除 `messages` 选项及其 JSON import，否则它们会留在 bundle 中。

</Question>

</FAQ>

## 更进一步

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)
- [Intlayer with Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+vue.md)
- [Intlayer with Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nuxt.md)
