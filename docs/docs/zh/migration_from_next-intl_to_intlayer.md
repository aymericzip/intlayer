---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "从 next-intl 迁移到 Intlayer"
description: "逐步将 Next.js 应用从 next-intl 迁移到 Intlayer，先使用 @intlayer/next-intl 适配器，确保不破坏现有代码。"
keywords:
  - next-intl
  - intlayer
  - migration
  - internationalization
  - i18n
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - migration
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "用内容规则读取消息文件，取代 `syncJSON` / `syncPO` 插件"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# 从 next-intl 迁移到 Intlayer

## 为什么从 next-intl 迁移到 Intlayer？

<AccordionGroup>
<Accordion header="Bundle 大小">

只加载每个页面需要的内容，而不是整个 JSON 文件。在静态 Next.js 构建中，`next-intlayer` 库 gzip 后为 **5.2 KiB**，`next-intl` 为 13.2 KiB（[基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/nextjs.md)）。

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

使用自动化在 CI/CD 流水线中自动进行翻译，使用您选择的 LLM，直接使用您自有的 AI 提供商 API 计费。Intlayer 还提供**编译器**来自动提取内容，以及一个 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)来帮助**后台翻译**。

- [web 平台](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

</Accordion>
<Accordion header="性能">

将大量 JSON 文件连接到组件容易导致性能下降与响应迟滞问题。Intlayer 在构建时优化内容加载。

</Accordion>
<Accordion header="与非开发人员的协作">

**自托管的[可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)** 和 **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)** 让译者、文案和团队成员**实时**管理多语言内容。内容可以存储在本地、远程或两者兼有。

- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> 想了解这些库的由来，请阅读 JavaScript i18n 的发展史。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)

## 迁移策略

对于现有应用，请使用**兼容适配器**。`@intlayer/next-intl` 提供与 `next-intl` **完全相同的 API**，翻译工作由 Intlayer 在底层完成。

保留 `useTranslations`、`getTranslations`、`NextIntlClientProvider` 等：**只需修改导入路径**，调用签名、props 和组件结构都不变。

之后可以逐个将文件迁移到功能更丰富的 `.content.ts` 格式，以使用可视化编辑器、Intlayer Studio 和按组件划分的内容。此步骤可选。

## 目录

<TOC/>

## 快速迁移

以下步骤是使现有 `next-intl` 应用在 Intlayer 上运行所需的最少要求，无需更改任何代码。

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

它会检测 `next-intl`，并在其背后接入 Intlayer，无需修改你的组件：

- 安装 Intlayer 和 `@intlayer/next-intl` 适配器
- 将 `next-intl` 移到 `devDependencies`，因为适配器会在 bundle 中取代它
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

安装 Intlayer 核心包和 `@intlayer/next-intl` 兼容性适配器：

```bash packageManager="npm"
npm install intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="bun"
bun add intlayer next-intlayer @intlayer/next-intl
```

> 请保留 `next-intl`：适配器将其声明为 peer dependency 并使用其类型（放在 `devDependencies` 即可）。适配器同时提供 **URL 路由**（`createNavigation`、`createMiddleware`、`Link`、`redirect`、`usePathname`、`useRouter`）。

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
      // 在此处添加所有现有的语言
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // 'icu' 与 next-intl 的 ICU 占位符语法匹配：{name}、{count, plural, ...}
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** 将语言环境映射到其 JSON 文件（路径从项目根目录开始）。开发时 Intlayer 会监听这些文件。`format: 'next-intl'` 可解析 `{name}` 和 `{count, plural, one {# item} other {# items}}` 等 ICU 占位符。

> 有关配置选项的完整列表，请参阅[配置文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)。

- [配置文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)

</Step>
<Step number={4} title="将 Intlayer 插件添加到 Next.js">

使用来自 `@intlayer/next-intl/plugin` 的 `createNextIntlPlugin` 包装你现有的 Next.js 配置。此包装器组合了 `withIntlayer` **并**为你注册了 `next-intl` → `@intlayer/next-intl` 别名：

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {/* 你现有的配置选项 */};

export default withIntlayer(nextConfig);
```

> `createNextIntlPlugin()` 封装了 `withIntlayer`：它检测 **Webpack** 或 **Turbopack**，监听内容，编译字典，并**注入别名**，在构建时将你的 `import … from 'next-intl'`（包括 `/server`、`/routing`、`/navigation` 和 `/middleware`）指向 `@intlayer/next-intl`。无需修改源码。
>
> 如果使用 `next-intlayer/server` 中的普通 `withIntlayer`，字典会编译，但**不会**添加 `next-intl` 别名：需要自行重命名导入（第 5 步）。

> **不再需要 `getRequestConfig` 或 `loadMessages`。** Intlayer 在**构建时**编译所有字典，因此可以删除每次请求都加载 JSON 包的 `src/i18n.ts`（如果仍在使用 `createNavigation`，只保留路由部分）。

</Step>

</Steps>

快速迁移就到这里。你的应用现在在 Intlayer 上运行，同时保持每个 `next-intl` 导入和 API 完整。

> **类型化的翻译键。** 字典编译后，请从 `@intlayer/next-intl` 导入 `useTranslations`，并从 `@intlayer/next-intl/server` 导入 `getTranslations`（见第 5 步），即可根据你的内容生成类型：IDE 自动补全键名，无效路径在构建时报 TypeScript 错误。未改动的 `next-intl` 导入仍使用原库的类型。无需其他设置。
>
> ```tsx
> // 客户端组件，'about' 是一个已注册的字典键
> const t = useTranslations("about");
> t("counter.label"); // ✓ 自动完成
> t("does.not.exist"); // ✗ TypeScript 错误
>
> // 服务器组件
> const t = await getTranslations("about");
> t("counter.label"); // ✓ 类型化
> ```

## 完整迁移

下面的步骤是可选的，可以逐步执行。它们解锁了 Intlayer 的完整功能集：可视化编辑器、Intlayer Studio、类型化内容文件、AI 驱动的翻译等。

<Steps>
<Step number={5} title="显式导入重命名（可选）" isOptional={true}>

`createNextIntlPlugin()` 已在打包器中将 `next-intl` 别名为 `@intlayer/next-intl`。如果想在源码中显式声明依赖（并使用普通的 `withIntlayer` 插件），请重命名导入：

| 之前                                                  | 之后                                                            |
| ----------------------------------------------------- | --------------------------------------------------------------- |
| `import { useTranslations } from 'next-intl'`         | `import { useTranslations } from '@intlayer/next-intl'`         |
| `import { useLocale } from 'next-intl'`               | `import { useLocale } from '@intlayer/next-intl'`               |
| `import { NextIntlClientProvider } from 'next-intl'`  | `import { NextIntlClientProvider } from '@intlayer/next-intl'`  |
| `import { getTranslations } from 'next-intl/server'`  | `import { getTranslations } from '@intlayer/next-intl/server'`  |
| `import { getLocale } from 'next-intl/server'`        | `import { getLocale } from '@intlayer/next-intl/server'`        |
| `import { setRequestLocale } from 'next-intl/server'` | `import { setRequestLocale } from '@intlayer/next-intl/server'` |
| `import { getMessages } from 'next-intl/server'`      | `import { getMessages } from '@intlayer/next-intl/server'`      |

> 路由导入也有适配器版本，按同样方式重命名即可。`createMiddleware` 从 `intlayer.config.ts` 读取语言环境，并忽略其参数：
>
> ```ts
> // next-intl 路由导入的适配器版本
> import { createNavigation } from "@intlayer/next-intl/navigation";
> import createMiddleware from "@intlayer/next-intl/middleware";
> import { defineRouting } from "@intlayer/next-intl/routing";
> ```
>
> `@intlayer/next-intl/routing` 中的 `defineRouting` 会自动合并 `intlayer.config.ts` 中的语言环境配置。

</Step>
<Step number={6} title="启用 AI 驱动的翻译自动化" isOptional={true}>

Intlayer 接入后，你可以使用其 CLI 使用你选择的 LLM 自动填充缺失的翻译：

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

将 `OPENAI_API_KEY`（或你首选提供商的密钥）添加到 `.env` 文件，然后扩展你的 `intlayer.config.ts`：

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

// 配置对象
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
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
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

一旦 `@intlayer/next-intl` 就位，以下 `next-intl` 样板代码可以删除：

| 文件 / 模式                                       | 为什么不再需要                                                                                                |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `src/i18n.ts` → `getRequestConfig` export         | Intlayer 在构建时编译词典；没有按请求加载消息。仅当文件也导出 `createNavigation` 路由辅助程序时才保留该文件。 |
| `loadMessages()` / `getMessages()` call in layout | `@intlayer/next-intl` 中的 `NextIntlClientProvider` 从编译输出读取；不需要 `messages` prop。                  |
| `locales/{locale}/*.json` imports in layout       | 只有在内容规则读取它们期间才需要 JSON 包。迁移到 `.content.ts` 文件后，可以删除 JSON 文件夹。                 |

此外，Intlayer 会**发现** codebase 中的**所有 `.content.ts` 和 `.content.json` 文件**（项目中任意位置，`node_modules` 和构建输出除外）。将 `about.content.ts` 放在 `about/page.tsx` 旁边，构建时即可识别：无需配置、导入、注册或中央索引。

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

<Question title="从 next-intl 迁移到 Intlayer 后 URL 会改变吗？">

可能会。adapter 的 middleware 和导航 API 遵循 `intlayer.config.ts` 中的 `routing.mode`。其默认值 `'prefix-no-default'` 对应 `localePrefix: 'as-needed'`。next-intl 默认是 `'always'`，因此请设置 `mode: 'prefix-all'` 以保留 `/en/about`。`'never'` 对应 `'no-prefix'`。

</Question>

<Question title="运行 intlayer init 后 next-intl 的语言重定向为什么失效了？">

对于已有 i18n 库的应用，`intlayer init` 在新配置中写入 `routing.enableProxy: false`。adapter 的 `createMiddleware` 使用 Intlayer proxy，于是所有请求直接放行。删除该行，或设为 `true`：

```typescript fileName="intlayer.config.ts"
routing: {
  mode: "prefix-all",
  enableProxy: true,
},
```

</Question>

<Question title="如何迁移 next-intl 的本地化 pathnames？">

移到 `routing.rewrite`。adapter 为 API 兼容而接受 `pathnames`，但不会应用它。用 `intlayer/routing` 的 `nextjsRewrite` 声明每个翻译后的路径，模式中使用 `[locale]` 片段。参阅[自定义 URL 重写](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/custom_url_rewrites.md)。

</Question>

<Question title="next-intl 迁移后访问者保存的语言还在吗？">

默认不在。next-intl 把选择存在 `NEXT_LOCALE` cookie 中，Intlayer 读取 `INTLAYER_LOCALE`。adapter 的 middleware 仍会写入 `NEXT_LOCALE`，但要读取现有 cookie，需要在 storage 配置中指定它：`routing: { storage: [{ type: 'cookie', name: 'NEXT_LOCALE' }, 'header'] }`。

</Question>

</FAQ>

## 进一步了解

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)
- [Intlayer with Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_16.md)
