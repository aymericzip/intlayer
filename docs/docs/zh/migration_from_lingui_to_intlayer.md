---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "从 Lingui 迁移到 Intlayer"
description: "分步将 React 应用从 Lingui 迁移到 Intlayer。借助 compat adapter @intlayer/lingui，Lingui 宏、useLingui 和 <Trans> 照常工作。"
keywords:
  - lingui
  - "@lingui/react"
  - "@lingui/core"
  - intlayer
  - migration
  - internationalization
  - i18n
  - React
  - Vite
slugs:
  - doc
  - migration
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "为 `@vitejs/plugin-react` 6 使用 `@rolldown/plugin-babel` 配置宏。用内容规则读取消息文件，取代 `syncJSON` / `syncPO` 插件"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# 从 Lingui 迁移到 Intlayer

## 为什么从 Lingui 迁移到 Intlayer？

<AccordionGroup>
<Accordion header="Bundle 体积">

Lingui 为每个 locale 加载一个包含应用全部消息的编译后目录。Intlayer 按字典拆分内容，只发送每个页面用到的部分。

在静态 TanStack Start（React）构建中，每个页面下载的 gzip JavaScript 使用 `react-intlayer` 时为 **135.0 KB**，使用 Lingui 时为 181.6 KB。当内容按页面和 locale 拆分后，Lingui 页面更轻：121.8 KB 对比 127.8 KB（[基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/tanstack.md)）。

</Accordion>
<Accordion header="可维护性">

Intlayer 字典 **完全类型化**，并且可以放在使用它们的组件旁边。无需记住 `compile` 步骤：字典由打包工具插件构建，`.content.ts` 文件也不需要 `extract`。

</Accordion>
<Accordion header="AI 智能体">

与组件放在一起的内容 **减少了 LLM 所需的上下文**。Intlayer 提供用于检测缺失翻译的 **CLI**、**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)**、**[MCP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)** 和 **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)**。

</Accordion>
<Accordion header="自动化">

在 CI/CD 流水线中使用你选择的 LLM 翻译缺失的消息，或通过 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) 在后台完成翻译。

</Accordion>
<Accordion header="与非开发人员协作扩展">

Intlayer 提供可自托管的 **[可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)** 和 **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)**，让译者和文案人员实时编辑内容。

</Accordion>
</AccordionGroup>

> 想了解这些库的由来，请阅读 [JavaScript i18n 的历史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)。

## 迁移策略

1. **Compat adapter（推荐用于现有应用）**：安装 `@intlayer/lingui`。它暴露与 `@lingui/core` 和 `@lingui/react` 相同的 API（`i18n`、`setupI18n`、`I18nProvider`、`useLingui`、`Trans`），并从 Intlayer 字典中提供消息。你的宏（`` t`…` ``、`<Trans>`、`msg`、`plural`）的编译方式与之前完全相同。
2. **完整迁移**：逐步用 `useIntlayer` 和放在组件旁边的 `.content.ts` 文件替换 Lingui 调用。

## 目录

<TOC/>

## 快速迁移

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

它会检测 Lingui，并在其背后接入 Intlayer，无需修改你的组件：

- 安装 Intlayer 和 `@intlayer/lingui` 适配器
- 将 Lingui 移到 `devDependencies`，因为适配器会在 bundle 中取代它
- 创建 `intlayer.config.ts`，包含指向你现有消息文件的[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)
- 将 Lingui Vite 插件的导入改为指向 `@intlayer/lingui/plugin`
- 不改动你的路由、provider 和 layout

使用 `--interactive` 时，你还可以添加可选工具：AI 翻译、GitHub Actions 工作流、智能体 skills、MCP 服务器、VS Code 扩展和 Studio。

> AI 智能体和 CI 任务无法回答交互式提问：请不带 `--interactive` 运行 `npx intlayer init`。

该命令会跳过已经设置好的部分，因此可以放心重复运行。所有选项和子命令请参阅 [`init` 命令参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md)。

- [`init` 命令参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md)

如果你运行了 `init`，第 2 到 4 步已经完成：检查生成的文件即可完成快速迁移。

</Step>
<Step number={2} title="安装 Intlayer 包">

安装 Intlayer 包和兼容适配器：

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/lingui
```

> 保留 `@lingui/core`、`@lingui/react` (≥ 6.3) 和宏插件（`@lingui/babel-plugin-lingui-macro` 或 `@lingui/swc-plugin`）。宏仍会运行，Lingui 的 package 提供 TypeScript 类型。

</Step>
<Step number={3} title="配置 Intlayer">

Intlayer 把你的 Lingui 目录作为唯一可信源读取。在 Lingui 的默认布局（`src/locales/{locale}/messages.po`）下，让一条内容规则指向它们：

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      format: "lingui",
      // ./src/locales/en/messages.po → dictionary `messages`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
    },
  ],
};

export default config;
```

<Accordion header="使用 JSON 目录">

使用 `@lingui/format-json` 时，让规则指向 JSON 文件：

```typescript fileName="intlayer.config.ts"
// ...
content: {
  format: "lingui",
  content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
},
```

</Accordion>

> 请使用显式的消息 id（`t({ id: "hero.title", message: "Welcome" })` 或 `<Trans id="hero.title">`）。由源文本生成的 id 不会在目录中解析。

</Step>
<Step number={4} title="替换 Lingui 的 Vite 插件">

将 `@lingui/vite-plugin` 替换为 `@intlayer/lingui/plugin`。绑定名仍为 `lingui()`：它会运行 Intlayer 构建，并将 `@lingui/core` 和 `@lingui/react` 别名到 `@intlayer/lingui`，无需修改源文件。

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react({
        babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] },
      }),
      lingui(),
    ],
  });
```

> 将宏插件保留在 React 插件中（Babel 或 `@lingui/swc-plugin`），以便宏在 Intlayer 解析之前被编译为 `i18n._()` 调用。

`@vitejs/plugin-react` 6（Vite 8）没有 `babel` 选项。请改为通过 `@rolldown/plugin-babel` 运行宏插件：

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

> 宏插件会读取 `lingui.config.js`，缺少该文件就会失败：即使不再需要 `lingui compile`，也请保留这个文件。

</Step>
</Steps>

你的组件无需修改即可继续工作：

```tsx fileName="src/Hero.tsx"
import { Trans, useLingui } from "@lingui/react/macro";

export const Hero = ({ name }: { name: string }) => {
  const { t } = useLingui();

  return (
    <header>
      <h1>{t({ id: "hero.title", message: "Welcome" })}</h1>
      <Trans id="hero.greeting">Hello {name}</Trans>
    </header>
  );
};
```

切换 locale 仍通过 `i18n.activate(locale)` 完成，它会更新每个 `useLingui()` 使用方。

## 完整迁移

<Steps>
<Step number={5} title="移除运行时目录加载" isOptional={true}>

消息现在来自构建时编译的 Intlayer 字典。`i18n.load()` / `i18n.loadAndActivate()` 调用仅作为 fallback，其中 `i18n.load()` 会在开发环境中输出警告。请将其替换为 `i18n.activate(locale)`，并去掉 `lingui compile` 步骤。保留 `lingui extract` 用于收集新的消息 id。

</Step>
<Step number={6} title="显式重命名 import（可选）" isOptional={true}>

Vite 插件已经处理了别名。如需让依赖关系更明确：

| 之前                                               | 之后                                                  |
| -------------------------------------------------- | ----------------------------------------------------- |
| `import { i18n } from '@lingui/core'`              | `import { i18n } from '@intlayer/lingui'`             |
| `import { setupI18n } from '@lingui/core'`         | `import { setupI18n } from '@intlayer/lingui'`        |
| `import { I18nProvider } from '@lingui/react'`     | `import { I18nProvider } from '@intlayer/lingui'`     |
| `import { useLingui, Trans } from '@lingui/react'` | `import { useLingui, Trans } from '@intlayer/lingui'` |

</Step>
<Step number={7} title="将内容迁移到 .content.ts 文件" isOptional={true}>

新组件可以在现有 Lingui 调用旁使用原生 Intlayer 内容：

```typescript fileName="src/hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
```

</Step>
<Step number={8} title="启用 AI 翻译" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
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

补全的翻译会写回你的 Lingui 目录。AI 配置请参阅 [CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)。

</Step>
</Steps>

## 迁移后可以删除的内容

| 文件 / 模式                            | 不再需要的原因                                        |
| -------------------------------------- | ----------------------------------------------------- |
| `i18n.load()` / 目录的动态 import      | 字典由 Intlayer 编译和加载。                          |
| `lingui compile` 和编译后的 `.js` 目录 | Intlayer 直接从你的目录构建字典。                     |
| `@lingui/vite-plugin`                  | 已由 `@intlayer/lingui/plugin` 中的 `lingui()` 取代。 |

## 配置 TypeScript

在 `tsconfig.json` 中包含生成的类型：

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Git 配置

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## 常见问题

<FAQ>

<Question title="迁移到 Intlayer 后，为什么 Lingui 消息显示的是源文本？">

多数情况是消息没有显式 id。Lingui 根据源文本生成的 id 无法在 catalog 中解析，因此 adapter 回退到源消息。写成 `t({ id: "hero.title", message: "Welcome" })` 或 `<Trans id="hero.title">`，然后运行 `lingui extract` 更新 catalog。

</Question>

<Question title="迁移后还需要 lingui extract 和 lingui compile 吗？">

保留 `lingui extract`：它仍会把新的消息 id 收集到 catalog。去掉 `lingui compile`，因为 Intlayer 直接从 PO 或 JSON catalog 构建字典。`lingui.config.js` 和 macro 插件也要保留，因为 macros 仍需编译为 `i18n._()` 调用。

</Question>

<Question title="如何在 Vite 8 和 @vitejs/plugin-react 6 下使用 @intlayer/lingui？">

`@vitejs/plugin-react` 第 6 版移除了 `babel` 选项，因此请通过 `@rolldown/plugin-babel` 运行 Lingui macro 插件，并在其后添加 `@intlayer/lingui/plugin` 的 `lingui()`：

```diff fileName="vite.config.ts"
  plugins: [
-   react({ babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] } }),
+   react(),
+   babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
+   lingui(),
  ],
```

</Question>

</FAQ>

## Go Further

- [Lingui compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/lingui.md)
- [内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)
- [在 Vite 和 React 中使用 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+react.md)
- [Intlayer 可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)
