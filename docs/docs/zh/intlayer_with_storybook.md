---
createdAt: 2026-03-20
updatedAt: 2026-12-26
priority: 6
title: "Storybook i18n - 翻译你的应用的完整指南"
description: "在 Storybook 中配置 Intlayer：多语言故事装饰器和语言切换，使用与应用相同的类型化内容。"
keywords:
  - 国际化
  - 文档
  - Intlayer
  - Storybook
  - React
  - i18n
  - TypeScript
  - Vite
  - Webpack
slugs:
  - doc
  - storybook
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "使用内容规则取代 `contentDir` 和 `compiler.output`"
  - version: 8.9.0
    date: 2026-05-04
    changes: "更新 Solid useIntlayer API 用法以直接访问属性"
  - version: 8.4.5
    date: 2026-03-20
    changes: "Init doc"
author: aymericzip
---

# 在 Storybook 中使用 Intlayer

## 目录

<TOC/>

## 为什么选择 Intlayer 而不是其他方案？

与 `storybook-react-i18next` 或 `i18next` 相比，Intlayer 内置了以下优化：

<AccordionGroup>
<Accordion header="完整的 Storybook 覆盖">

**多语言 Story 装饰器**、**语言切换**，以及在整个设计系统中扩展国际化 (i18n) 所需的功能。

</Accordion>
<Accordion header="打包体积 (Bundle Size)">

页面只加载所需内容，而不是庞大的 JSON 文件，有助于**将打包产物和页面体积减少**。

</Accordion>
<Accordion header="可维护性">

内容按功能划分作用域，**让大型应用更易维护**：复制或删除某个功能目录，无需检查整个内容代码库。内容还具备**完整类型支持**。

</Accordion>
<Accordion header="AI Agent 支持">

就近放置的内容**减少了大型语言模型 (LLM) 所需的上下文**。检测缺失翻译的 **CLI**，加上 **LSP**、**MCP** 和 **Agent Skills**，让 AI 智能体的开发体验 (DX) 更顺畅。

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)
- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)

</Accordion>
<Accordion header="自动化">

在 CI/CD 流水线中用您自选的 LLM 翻译，按您自己的 AI 提供商计费。**编译器**自动提取内容，Intlayer Studio 帮助您**在后台翻译**。

- [Web 平台](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

</Accordion>
<Accordion header="性能表现 (Performance)">

连接到组件的大型 JSON 文件会损害性能和响应性。Intlayer 在构建阶段优化内容加载。

</Accordion>
<Accordion header="赋能非技术人员协同扩展 (Scaling with non-dev)">

**自托管的可视化编辑器**和 **Intlayer Studio** 让译者、文案和团队成员与您一起**实时**管理多语言内容。内容可存储在本地和/或远程。

- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

![可视化编辑器：在应用中选中的文本，侧边面板显示其英语、法语和西班牙语的值](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## 为什么要结合 Storybook 使用 Intlayer？

Storybook 用于隔离开发和记录 UI 组件。结合 Intlayer，您可以：

- 通过工具栏切换器在画布中**预览每种语言**。
- 在进入生产环境前**捕获缺失的翻译**。
- 用类型安全的内容而非硬编码字符串来**记录多语言组件**。

## 逐步设置

<Tabs>
<Tab value="Vite Setup">

<Steps>
<Step number={1} title="安装依赖">

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add vite-intlayer --dev
```

| Package          | 作用                                                |
| ---------------- | --------------------------------------------------- |
| `intlayer`       | 核心 - 配置、内容编译、CLI                          |
| `react-intlayer` | React 绑定 - `IntlayerProvider`、`useIntlayer` hook |
| `vite-intlayer`  | Vite 插件 - 监视和编译内容声明文件                  |

</Step>
<Step number={2} title="创建 Intlayer 配置">

在项目（或设计系统包）的根目录创建 `intlayer.config.ts`：

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // 根据需要添加更多语言
    ],
    defaultLocale: Locales.ENGLISH,
  },
  // 可选：只在 ./src 下搜索 *.content.ts 文件
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

> 所有选项见配置参考。

- [配置参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)

</Step>
<Step number={3} title="将 Vite 插件添加到 Storybook">

通过 `viteFinal` hook 将 `intlayer()` 插件加入 Storybook 的 Vite 配置：

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-vite";
import { defineConfig, mergeConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: [
    "@storybook/addon-essentials",
    // …其他插件
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },

  async viteFinal(baseConfig, { configType }) {
    const env = {
      command: configType === "DEVELOPMENT" ? "serve" : "build",
      mode: configType === "DEVELOPMENT" ? "development" : "production",
    } as const;

    const viteConfig = defineConfig(() => ({
      plugins: [
        intlayer({
          proxy: {
            ignore: (req) => req.url?.startsWith("/api"),
          },
        }),
      ],
    }));

    return mergeConfig(baseConfig, viteConfig(env));
  },
};

export default config;
```

`intlayer()` 监视您的 `*.content.ts` 文件，并在其更改时重建字典。

</Step>
<Step number={4} title="添加 `IntlayerProvider` 装饰器和语言工具栏">

在 `preview` 文件中，用 `IntlayerProvider` 包装每个 story，并在工具栏添加语言切换器：

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  // 用 IntlayerProvider 包装每个故事
  decorators: [
    (Story, context: StoryContext) => {
      const locale = context.globals.locale ?? "en";
      return (
        <IntlayerProvider locale={locale}>
          <Story />
        </IntlayerProvider>
      );
    },
  ],

  // 在 Storybook 工具栏中公开语言切换器
  globalTypes: {
    locale: {
      description: "活跃的语言",
      defaultValue: "en",
      toolbar: {
        title: "语言",
        icon: "globe",
        items: [
          { value: "en", title: "English" },
          { value: "fr", title: "Français" },
          { value: "es", title: "Español" },
        ],
        dynamicTitle: true,
      },
    },
  },

  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
```

> `locale` 值必须与 `intlayer.config.ts` 中声明的语言匹配。

</Step>
</Steps>
</Tab>
<Tab value="Webpack Setup">
<Steps>
<Step number={1} title="安装依赖">

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install @intlayer/webpack --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add @intlayer/webpack --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add @intlayer/webpack --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add @intlayer/webpack --dev
```

</Step>
<Step number={2} title="创建 Intlayer 配置">

在项目的根目录创建 `intlayer.config.ts`：

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

</Step>
<Step number={3} title="配置 Storybook 的 Webpack">

使用 Webpack 构建器（例如 `@storybook/react-webpack5`）时，通过 `webpackFinal` 添加 Intlayer 插件：

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-webpack5";
import { IntlayerPlugin } from "@intlayer/webpack";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: ["@storybook/addon-essentials"],
  framework: {
    name: "@storybook/react-webpack5",
    options: {},
  },

  webpackFinal: async (baseConfig) => {
    baseConfig.plugins = [...(baseConfig.plugins ?? []), new IntlayerPlugin()];
    return baseConfig;
  },
};

export default config;
```

</Step>
<Step number={4} title="添加 `IntlayerProvider` 装饰器和语言工具栏">

在 `.storybook/preview.tsx` 中添加相同的装饰器和语言全局变量：

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  decorators: [
    (Story, context: StoryContext) => {
      const locale = context.globals.locale ?? "en";
      return (
        <IntlayerProvider locale={locale}>
          <Story />
        </IntlayerProvider>
      );
    },
  ],

  globalTypes: {
    locale: {
      description: "活跃的语言",
      defaultValue: "en",
      toolbar: {
        title: "语言",
        icon: "globe",
        items: [
          { value: "en", title: "English" },
          { value: "fr", title: "Français" },
          { value: "es", title: "Español" },
        ],
        dynamicTitle: true,
      },
    },
  },
};

export default preview;
```

</Step>
</Steps>
</Tab>
</Tabs>

## 声明内容

在每个组件旁边创建一个 `*.content.ts` 文件。Intlayer 会在编译时识别它。

```typescript fileName="src/components/CopyButton/CopyButton.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type Dictionary, t } from "intlayer";

const copyButtonContent = {
  key: "copy-button",
  content: {
    label: t({
      en: "Copy content",
      fr: "Copier le contenu",
      es: "Copiar contenido",
    }),
  },
} satisfies Dictionary;

export default copyButtonContent;
```

> 其他格式和功能见内容声明文档。

- [内容声明文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)

## 在组件中使用 `useIntlayer`

```tsx fileName="src/components/CopyButton/index.tsx" codeFormat="typescript"
"use client";

import { type FC } from "react";
import { useIntlayer } from "react-intlayer";

type CopyButtonProps = {
  content: string;
};

export const CopyButton: FC<CopyButtonProps> = ({ content }) => {
  const { label } = useIntlayer("copy-button");

  return (
    <button
      onClick={() => navigator.clipboard.writeText(content)}
      aria-label={label.value}
      title={label.value}
    >
      复制
    </button>
  );
};
```

`useIntlayer` 返回最近的 `IntlayerProvider` 当前语言的字典。在工具栏中切换语言会用对应翻译重新渲染 story。

## 为国际化组件编写 Story

配置好装饰器后，story 无需改动。工具栏决定整个画布的语言：

```tsx fileName="src/components/CopyButton/CopyButton.stories.tsx" codeFormat="typescript"
import type { Meta, StoryObj } from "@storybook/react";
import { CopyButton } from ".";

const meta: Meta<typeof CopyButton> = {
  title: "Components/CopyButton",
  component: CopyButton,
  tags: ["autodocs"],
  argTypes: {
    content: { control: "text" },
  },
};

export default meta;
type Story = StoryObj<typeof CopyButton>;

/** 默认 Story - 在工具栏中切换语言来预览翻译。 */
export const Default: Story = {
  args: {
    content: "npm install intlayer react-intlayer",
  },
};

/** 在代码块内渲染该按钮，这是一个常见的现实用例。 */
export const InsideCodeBlock: Story = {
  render: (args) => (
    <div style={{ position: "relative", display: "inline-block" }}>
      <pre style={{ background: "#1e1e1e", color: "#fff", padding: "1rem" }}>
        <code>{args.content}</code>
      </pre>
      <div style={{ position: "absolute", top: 8, right: 8 }}>
        <CopyButton content={args.content} />
      </div>
    </div>
  ),
  args: {
    content: "npx intlayer init",
  },
};
```

> Story 从工具栏继承 `locale` 全局变量，因此无需改动 story 代码即可检查每种语言。

## 在 Story 中测试翻译

使用 Storybook 的 `play` 函数断言在指定语言下渲染出的翻译文本：

```tsx fileName="src/components/CopyButton/CopyButton.stories.tsx" codeFormat="typescript"
import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "@storybook/test";
import { CopyButton } from ".";

const meta: Meta<typeof CopyButton> = {
  title: "Components/CopyButton",
  component: CopyButton,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CopyButton>;

export const AccessibleLabel: Story = {
  args: { content: "Hello World" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");

    // 验证按钮是否具有非空的无障碍名称
    await expect(button).toHaveAccessibleName();
    // 验证按钮未被禁用
    await expect(button).not.toBeDisabled();
    // 验证键盘可访问性
    button.focus();
    await expect(button).toHaveFocus();
  },
};
```

## 常见问题

<FAQ>

<Question title="如何在 Storybook 中预览阿拉伯语等从右到左的语言？">

把该 locale 添加到 `intlayer.config.ts` 和工具栏的 `items` 中，然后在 decorator 里用 `getHTMLTextDir` 设置文字方向：

```tsx fileName=".storybook/preview.tsx"
import { getHTMLTextDir } from "intlayer";

<IntlayerProvider locale={locale}>
  <div dir={getHTMLTextDir(locale)}>
    <Story />
  </div>
</IntlayerProvider>;
```

</Question>

<Question title="为什么我的翻译在 Storybook 中不显示？">

确认 Intlayer 插件已添加到 `viteFinal` 或 `webpackFinal`。然后确认 `*.content.*` 文件匹配 `intlayer.config.ts` 的 `content` 模式（本指南中为 `/src/**`），且每个工具栏取值都是已声明的 locale。stories 还需要 `IntlayerProvider` decorator。

</Question>

<Question title="能在应用和设计系统 Storybook 之间共享翻译内容吗？">

能。每个组件把内容放在旁边的 `.content.ts` 文件中，Storybook 用与应用相同的 `useIntlayer` hook 读取。stories 无需复制翻译：工具栏把 locale 传给 `IntlayerProvider`，组件用匹配的文本重新渲染。在 monorepo 中，把 `intlayer.config.ts` 放在设计系统 package 里。

</Question>

</FAQ>

## 其他资源

- [Intlayer 配置参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)
- [内容声明文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)
- [Intlayer 命令行界面文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)
- [Storybook 文档](https://storybook.js.org/docs)
