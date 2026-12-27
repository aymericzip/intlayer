---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "从 react-intl（FormatJS）迁移到 Intlayer"
description: "分步将 React 应用从 react-intl 迁移到 Intlayer。借助 compat adapter @intlayer/react-intl，useIntl、FormattedMessage 和所有 Formatted* 组件照常工作。"
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - internationalization
  - i18n
  - ICU
  - React
  - Vite
slugs:
  - doc
  - migration
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "用内容规则读取消息文件，取代 `syncJSON` / `syncPO` 插件"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# 从 react-intl（FormatJS）迁移到 Intlayer

## 为什么从 react-intl 迁移到 Intlayer？

<AccordionGroup>
<Accordion header="Bundle 体积">

使用 react-intl 时，locale 的所有消息都会传给 `IntlProvider`，因此每个页面都携带整个目录。Intlayer 只加载每个页面需要的内容。在一个包含 10 个页面、10 种语言的 TanStack Start（React）应用中，静态模式下每个页面下载的 JavaScript（gzip）在使用 `react-intlayer` 时为 **135.0 KB**，使用 `react-intl` 时为 196.7 KB，不使用 i18n 库时为 117.3 KB。当内容按页面和语言拆分时，差距缩小为 127.8 KB 对 132.9 KB（[基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/tanstack.md)）。这些数据针对原生 `react-intlayer` API（第 7 步）。`@intlayer/react-intl` 适配器未经测量，而为其他库测量过的适配器（`@intlayer/use-intl`、`@intlayer/lingui`、`@intlayer/react-i18next`）达不到这些数值。

![13 种 TanStack Start i18n 方案在 static 和 scoped dynamic 下每个页面下载的 JavaScript：从 lingo.dev 的 120.8 KB 到 @intlayer/use-intl 的 199.3 KB，没有 i18n 时为 117.3 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_tanstack.svg?raw=true)

</Accordion>
<Accordion header="可维护性">

从 `@intlayer/react-intl` 导入后（第 6 步），消息 id 会根据你的字典进行 **类型检查**：无效的 id 无法通过类型检查。内容可以放在使用它的组件旁边。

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

1. **Compat adapter（推荐用于现有应用）**：安装 `@intlayer/react-intl`。它暴露与 `react-intl` 相同的 API（`IntlProvider`、`useIntl`、`FormattedMessage`、`FormattedNumber`、`FormattedDate`、`defineMessages`、`createIntl`…），并从 Intlayer 字典中提供消息。ICU MessageFormat、复数、select 和富文本标签照常工作。
2. **完整迁移**：逐步用 `useIntlayer` 和放在组件旁边的 `.content.ts` 文件替换 react-intl 调用。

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

它会检测 `react-intl`，并在其背后接入 Intlayer，无需修改你的组件：

- 安装 Intlayer 和 `@intlayer/react-intl` 适配器
- 将 `react-intl` 移到 `devDependencies`，因为适配器会在 bundle 中取代它
- 创建 `intlayer.config.ts`，包含指向你现有消息文件的[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)
- 将 `reactIntl()` 添加到 `vite.config.ts`
- 不改动你的路由、provider 和 layout

使用 `--interactive` 时，你还可以添加可选工具：AI 翻译、GitHub Actions 工作流、智能体 skills、MCP 服务器、VS Code 扩展和 Studio。

> AI 智能体和 CI 任务无法回答交互式提问：请不带 `--interactive` 运行 `npx intlayer init`。

该命令会跳过已经设置好的部分，因此可以放心重复运行。所有选项和子命令请参阅 [`init` 命令参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md)。

- [`init` 命令参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md)

如果你运行了 `init`，第 2 到 4 步已经完成：检查生成的文件，然后继续第 5 步。

</Step>
<Step number={2} title="安装 Intlayer 包">

安装 Intlayer 包和兼容适配器：

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-intl
```

> 保留 `react-intl`：适配器将它声明为 peer dependency 并使用其类型（放在 `devDependencies` 即可）。

</Step>
<Step number={3} title="配置 Intlayer">

让一条内容规则指向你现有的消息文件。react-intl 目录是由点分 id 组成的扁平映射：

```json fileName="src/lang/en.json"
{
  "home.title": "Welcome",
  "home.greeting": "Hello {name}",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // ICU MessageFormat。'home.title' → 字典 `home`，键 `title`
      format: "react-intl",
      content: ({ locale }) => `./src/lang/${locale}.json`,
    },
  ],
};

export default config;
```

> 每个 id 的第一段（`home`）会成为一个 Intlayer 字典，因此每个页面只加载它用到的字典。Intlayer 写回翻译时，文件保持扁平结构。

</Step>
<Step number={4} title="添加 Vite 插件">

`reactIntl()` 会运行 Intlayer 构建，并将 `react-intl` 别名到 `@intlayer/react-intl`，无需修改源文件。

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

> 使用其他打包工具？将 import 重命名为 `@intlayer/react-intl`（见第 6 步），并为你的打包工具使用 Intlayer 插件，例如 Next.js 使用 `next-intlayer/server` 中的 `withIntlayer`。

</Step>
<Step number={5} title="不再向 IntlProvider 传递消息">

`IntlProvider` 仍可正常工作，但消息现在由 Intlayer 加载。请移除 `messages` prop 和目录的 import：

```diff fileName="src/main.tsx"
  import { IntlProvider } from "react-intl";
- import { messages } from "./lang";

  export const App = ({ locale }: { locale: string }) => (
-   <IntlProvider locale={locale} messages={messages[locale]} defaultLocale="en">
+   <IntlProvider locale={locale} defaultLocale="en">
      <Home />
    </IntlProvider>
  );
```

> 如果仍传入 `messages`，它会被忽略，并在开发环境中输出警告。

</Step>
</Steps>

你的组件无需修改即可继续工作（类型化的 id 见第 6 步）：

```tsx fileName="src/Home.tsx"
import { FormattedMessage, FormattedNumber, useIntl } from "react-intl";

export const Home = () => {
  const intl = useIntl();

  return (
    <main>
      <h1>{intl.formatMessage({ id: "home.title" })}</h1>
      <FormattedMessage id="home.greeting" values={{ name: "Ada" }} />
      <FormattedNumber value={42} style="currency" currency="EUR" />
    </main>
  );
};
```

## 完整迁移

<Steps>
<Step number={6} title="显式重命名 import（可选）" isOptional={true}>

Vite 插件已经处理了别名。重命名 import 可让依赖关系更明确，并根据你的字典为消息 id 提供类型：

| 之前                                            | 之后                                                      |
| ----------------------------------------------- | --------------------------------------------------------- |
| `import { IntlProvider } from 'react-intl'`     | `import { IntlProvider } from '@intlayer/react-intl'`     |
| `import { useIntl } from 'react-intl'`          | `import { useIntl } from '@intlayer/react-intl'`          |
| `import { FormattedMessage } from 'react-intl'` | `import { FormattedMessage } from '@intlayer/react-intl'` |
| `import { defineMessages } from 'react-intl'`   | `import { defineMessages } from '@intlayer/react-intl'`   |
| `import { createIntl } from 'react-intl'`       | `import { createIntl } from '@intlayer/react-intl'`       |

</Step>
<Step number={7} title="将内容迁移到 .content.ts 文件" isOptional={true}>

新组件可以在现有 react-intl 调用旁使用原生 Intlayer 内容：

```typescript fileName="src/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```tsx fileName="src/Home.tsx"
import { useIntlayer } from "react-intlayer";

export const Home = () => {
  const { title } = useIntlayer("home");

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

补全的翻译会写回你的 JSON 文件。AI 配置请参阅 [CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)。

</Step>
</Steps>

## 迁移后可以删除的内容

| 文件 / 模式                     | 不再需要的原因                                |
| ------------------------------- | --------------------------------------------- |
| `messages` prop 和目录加载      | 字典由 Intlayer 编译和加载。                  |
| `formatjs compile` 步骤         | Intlayer 直接从 JSON 文件解析 ICU 消息。      |
| `babel-plugin-formatjs` 生成 id | 使用显式的点分隔 id，使每个 id 对应一个字典。 |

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

<Question title="迁移到 Intlayer 后，为什么我的 react-intl 消息缺失？">

检查消息 id。id 中第一个点号前的部分是字典名称，因此 `home.title` 读取 `home` 中的 `title`。`babel-plugin-formatjs` 生成的 id 是哈希，匹配不到 catalog 中任何条目。请给每条消息显式的带点 id。缺失的消息回退到 `defaultMessage`，再回退到 id。

</Question>

<Question title="能在 Next.js 或 Webpack 项目中从 react-intl 迁移吗？">

能，多一个步骤。`reactIntl()` 只覆盖 Vite，因此在其他环境中请把 `react-intl` 的 import 改为 `@intlayer/react-intl`，并添加所用 bundler 的 Intlayer 插件来构建字典，例如 Next.js 用 `next-intlayer/server` 的 `withIntlayer`。

</Question>

<Question title="从 react-intl 迁移后还要保留 IntlProvider 吗？">

要。`IntlProvider` 仍向组件提供 locale 和格式化设置，因此继续传 `locale` 和 `defaultLocale`。只有 `messages` prop 不再需要：Intlayer 从字典加载消息，忽略该 prop 并在开发时警告。之后可以删除按 locale 导入 catalog 的代码。

</Question>

</FAQ>

## Go Further

- [react-intl compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/react-intl.md)
- [内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)
- [在 Vite 和 React 中使用 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+react.md)
- [从 react-i18next 迁移](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_react-i18next_to_intlayer.md)
- [Intlayer 可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
