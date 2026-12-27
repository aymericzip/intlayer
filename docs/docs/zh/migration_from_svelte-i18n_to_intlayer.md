---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "从 svelte-i18n 迁移到 Intlayer"
description: "分步将 Svelte 或 SvelteKit 应用从 svelte-i18n 迁移到 Intlayer。借助 compat adapter @intlayer/svelte-i18n，$_、$date 和 $number store 照常工作。"
keywords:
  - svelte-i18n
  - intlayer
  - migration
  - internationalization
  - i18n
  - Svelte
  - SvelteKit
  - Vite
slugs:
  - doc
  - migration
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "用内容规则读取消息文件，取代 `syncJSON` / `syncPO` 插件"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# 从 svelte-i18n 迁移到 Intlayer

## 为什么从 svelte-i18n 迁移到 Intlayer？

<AccordionGroup>
<Accordion header="Bundle 体积">

Intlayer 只发送每个页面用到的字典，而不是整个 locale 文件。原生 `svelte-intlayer` 库 gzip 后为 **3.8 KiB**，`svelte-i18n` 为 16.6 KiB。在同一个 10 页面、10 语言的应用中，按页面作用域动态加载时，单个页面下载的 JavaScript 为 **42.7 KB**，而非 55.9 KB；静态加载时为 62.2 KB，而非 106.3 KB（[基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/svelte.md)）。这些数据测量的是原生 `svelte-intlayer`，而不是兼容适配器。

![在 Svelte 上测得的库体积（gzip）：svelte-intlayer 3.8 KiB，svelte-i18n 16.6 KiB，paraglide-js 1.8 KiB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-svelte.svg?raw=true)

</Accordion>
<Accordion header="可维护性">

字典是**带类型的**：使用 `useIntlayer` 时，错误的键或字段会报 TypeScript 错误。`$_` 的 id 仍是普通字符串。内容可以与使用它的组件放在一起。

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

1. **Compat adapter（推荐用于现有应用）**：安装 `@intlayer/svelte-i18n`。它暴露与 `svelte-i18n` 相同的 API（`init`、`locale`、`$_` / `$t`、`$json`、`$date`、`$time`、`$number`、`getLocaleFromNavigator`…），并从 Intlayer 字典中提供消息。ICU MessageFormat 照常工作。
2. **完整迁移**：逐步用 `svelte-intlayer` 中的 `useIntlayer` 和放在组件旁边的 `.content.ts` 文件替换 svelte-i18n store。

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

它会检测 `svelte-i18n`，并在其背后接入 Intlayer，无需修改你的组件：

- 安装 Intlayer 和 `@intlayer/svelte-i18n` 适配器
- 将 `svelte-i18n` 移到 `devDependencies`，因为适配器会在 bundle 中取代它
- 创建 `intlayer.config.ts`，包含指向你现有消息文件的[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)
- 将 `svelteI18n()` 添加到 `vite.config.ts`
- 不改动你的路由、provider 和 layout

使用 `--interactive` 时，你还可以添加可选工具：AI 翻译、GitHub Actions 工作流、智能体 skills、MCP 服务器、VS Code 扩展和 Studio。

> AI 智能体和 CI 任务无法回答交互式提问：请不带 `--interactive` 运行 `npx intlayer init`。

该命令会跳过已经设置好的部分，因此可以放心重复运行。所有选项和子命令请参阅 [`init` 命令参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md)。

- [`init` 命令参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md)

如果你运行了 `init`，第 2 到 4 步已经完成：检查生成的文件，然后继续第 5 步。请在内容规则中设置 `format: "icu"`：`init` 目前写入的是 `i18next`，会把 `{name}` 当作纯文本输出。

</Step>
<Step number={2} title="安装 Intlayer 包">

安装 Intlayer 包和兼容适配器：

```bash packageManager="npm"
npm install intlayer @intlayer/svelte-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/svelte-i18n
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/svelte-i18n
```

```bash packageManager="bun"
bun add intlayer @intlayer/svelte-i18n
```

> 保留 `svelte-i18n`（放在 `devDependencies` 即可）：未改动的 `svelte-i18n` 导入从中获取 TypeScript 类型。

</Step>
<Step number={3} title="配置 Intlayer">

让一条内容规则指向你现有的翻译文件。每个 namespace 一个文件（`src/locales/en/home.json`）时，每个文件都会成为一个字典：

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // svelte-i18n uses ICU MessageFormat
      format: "icu",
      // ./src/locales/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> `$_('home.title')` 解析为 `home` 字典的 `title` 字段。如果你每个 locale 使用一个文件（`src/locales/en.json`）并带有嵌套 namespace，请改用 `content: ({ locale }) => \`./src/locales/${locale}.json\``：每个顶层键都会成为一个字典。

</Step>
<Step number={4} title="添加 Vite 插件">

`svelteI18n()` 会运行 Intlayer 构建，并将 `svelte-i18n` 别名到 `@intlayer/svelte-i18n`，无需修改源文件。

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import { svelte } from "@sveltejs/vite-plugin-svelte";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [svelte()],
+   plugins: [svelte(), svelteI18n()],
  });
```

> 对于 SvelteKit，请在同一个 `plugins` 数组中将 `svelteI18n()` 添加到 `sveltekit()` 之后。

</Step>
<Step number={5} title="简化 i18n 配置">

保留 `init()`，但移除 `register()` 和 `addMessages()`：消息来自 Intlayer 字典。

```diff fileName="src/lib/i18n.ts"
- import { getLocaleFromNavigator, init, register } from "svelte-i18n";
+ import { getLocaleFromNavigator, init } from "svelte-i18n";
-
- register("en", () => import("../locales/en.json"));
- register("fr", () => import("../locales/fr.json"));

  init({
    fallbackLocale: "en",
    initialLocale: getLocaleFromNavigator(),
  });
```

</Step>
</Steps>

你的组件无需修改即可继续工作：

```svelte fileName="src/App.svelte"
<script lang="ts">
  import { _, date, number } from "svelte-i18n";
</script>

<h1>{$_("home.title")}</h1>
<p>{$_("home.greeting", { values: { name: "Ada" } })}</p>
<p>{$date(new Date(), { format: "long" })}</p>
<p>{$number(1234.5, { style: "currency", currency: "EUR" })}</p>
```

设置 `$locale = 'fr'` 会同时切换 svelte-i18n store 和 `useIntlayer` 的语言。

## 完整迁移

<Steps>
<Step number={6} title="显式重命名 import（可选）" isOptional={true}>

Vite 插件已经处理了别名。如需让依赖关系更明确：

| 之前                                         | 之后                                                   |
| -------------------------------------------- | ------------------------------------------------------ |
| `import { _, t } from 'svelte-i18n'`         | `import { _, t } from '@intlayer/svelte-i18n'`         |
| `import { locale } from 'svelte-i18n'`       | `import { locale } from '@intlayer/svelte-i18n'`       |
| `import { init } from 'svelte-i18n'`         | `import { init } from '@intlayer/svelte-i18n'`         |
| `import { date, number } from 'svelte-i18n'` | `import { date, number } from '@intlayer/svelte-i18n'` |

</Step>
<Step number={7} title="将内容迁移到 .content.ts 文件" isOptional={true}>

新组件可以在现有 svelte-i18n 调用旁使用原生 Intlayer 内容：

```typescript fileName="src/lib/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```svelte fileName="src/lib/Home.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("home");
</script>

<h1>{$content.title}</h1>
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

| 文件 / 模式                         | 不再需要的原因               |
| ----------------------------------- | ---------------------------- |
| `register()` / `addMessages()` 调用 | 字典由 Intlayer 编译和加载。 |
| 渲染前的 `waitLocale()`             | 设置 locale 后即可使用消息。 |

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

<Question title="还能用 svelte-i18n 的 register() 在运行时加载部分消息吗？">

能。adapter 保留 `register()`、`addMessages()` 和 `waitLocale()`，用于 Intlayer 之外的 catalog，例如从你自己的 API 拉取的消息。来自 content rule 文件的消息不需要它们，因此请移除导入这些文件的 loader。

</Question>

<Question title="Svelte 中如何从单个 en.json 文件转为按组件组织内容？">

先用 ``content: ({ locale }) => `./src/locales/${locale}.json` ``，让第一层每个 key 成为一个字典，`$_` 调用保持不变。然后逐个把 key 移到组件旁的 `.content.ts` 文件，用 `svelte-intlayer` 的 `useIntlayer` 读取，并从所有 JSON 文件中删除该 key。

</Question>

</FAQ>

## Go Further

- [svelte-i18n compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/svelte-i18n.md)
- [内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)
- [在 Vite 和 Svelte 中使用 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+svelte.md)
- [在 SvelteKit 中使用 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_svelte_kit.md)
- [Intlayer 可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
