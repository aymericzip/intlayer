---
createdAt: 2025-03-09
updatedAt: 2026-12-26
priority: 3
title: "Lynx + React i18n - 翻译你的应用的完整指南"
description: "在 Lynx 和 React 移动应用中配置 Intlayer：按组件的类型化内容、设备语言检测和语言切换器。"
keywords:
  - 国际化
  - 文档
  - Intlayer
  - Vite
  - React
  - Lynx
  - JavaScript
slugs:
  - doc
  - environment
  - lynx-and-react
applicationTemplate: https://github.com/aymericzip/intlayer-lynx-template
history:
  - version: 8.9.0
    date: 2026-05-04
    changes: "更新 Solid useIntlayer API 用法以直接访问属性"
  - version: 7.5.9
    date: 2025-12-30
    changes: "添加 init 命令"
  - version: 5.5.10
    date: 2025-06-29
    changes: "初始化历史"
author: aymericzip
---

# 使用Intlayer翻译您的Lynx and React mobile app

请参阅 GitHub 上的[应用模板](https://github.com/aymericzip/intlayer-lynx-template)。

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-lynx-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="演示 CodeSandbox - 如何使用 Intlayer 国际化您的应用程序"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

## 为什么选择 Intlayer 而不是其他方案？

Intlayer 与 `react-native-localize` 和 `i18next` 的不同之处：

<AccordionGroup>
<Accordion header="完整的山猫覆盖">

**组件级内容声明**、**TypeScript 支持**，以及在 Lynx 和 React 应用中扩展国际化（i18n）所需的一切。

</Accordion>
<Accordion header="打包体积 (Bundle Size)">

构建时，Lynx 插件会从 bundle 中移除你的内容和配置未用到的 Intlayer 代码。

</Accordion>
<Accordion header="可维护性">

每个功能的内容都放在自己的文件夹中。复制或删除该文件夹，翻译也会随之变动。内容带有类型：错误的键会显示为类型错误。

</Accordion>
<Accordion header="AI Agent 支持">

Agent 可以在同一处找到组件及其文本，因此需要的上下文更少。CLI 会检查缺失的翻译，以下工具则为 Agent 提供文档和命令：

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)
- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)

</Accordion>
<Accordion header="自动化">

`intlayer fill` 使用您选择的 LLM 翻译缺失的内容，也可在 CI/CD 中运行：您只需向 AI 服务商付费。Intlayer 还提供**编译器**来自动提取内容，Intlayer Studio 则在后台翻译：

- [Web 平台](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

</Accordion>
<Accordion header="性能表现 (Performance)">

将大型 JSON 文件连接到组件可能会拖慢加载和重新渲染。Intlayer 在构建时就准备好内容。

</Accordion>
<Accordion header="赋能非技术人员协同扩展 (Scaling with non-dev)">

翻译人员和文案人员可以在可自行托管的可视化编辑器或 Intlayer Studio 中编辑文本。内容可以存储在您的仓库中、远程，或两者兼有。他们可以与其他团队成员实时协作。

- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

![可视化编辑器：在应用中选中的文本，侧边面板显示其英语、法语和西班牙语的值](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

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

它会检测你的框架和包管理器，然后：

- 安装核心包 `intlayer`
- 创建配置文件 `intlayer.config.ts`
- 将 Intlayer 类型添加到 `tsconfig.json`，并将 `.intlayer` 添加到 `.gitignore`
- 如果你的项目使用 ESLint、oxlint 或 Prettier，注册 Intlayer 的 lint 和 Prettier 插件

使用 `--interactive` 时，它还会询问 locale 在 URL 中如何呈现、你如何声明内容，然后让你添加可选工具：AI 翻译、GitHub Actions 工作流、智能体 skills、MCP 服务器、VS Code 扩展和 Studio。

> AI 智能体和 CI 任务无法回答交互式提问：请不带 `--interactive` 运行 `npx intlayer init`。

该命令会跳过已经设置好的部分，因此可以放心重复运行。所有选项和子命令请参阅 [`init` 命令参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md)。

- [`init` 命令参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md)

如果你运行了 `init`，第 3 步已经完成：检查生成的文件，并在 `intlayer.config.ts` 中添加你的 locale。`init` 不会安装 `react-intlayer` 和 `lynx-intlayer`，请继续第 2 步。

</Step>
<Step number={2} title="安装 Intlayer 包">

使用你的包管理器安装这些包：

```bash packageManager="npm"
npm install intlayer react-intlayer lynx-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer lynx-intlayer
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer lynx-intlayer
```

```bash packageManager="bun"
bun add intlayer react-intlayer lynx-intlayer
```

### Packages

- **intlayer**  
  用于配置、字典内容、类型生成和 CLI 命令的核心 i18n 工具包。

- **react-intlayer**  
  React 集成，提供上下文 Provider和 React hooks，您将在 Lynx 中使用它们来获取和切换语言环境。

- **lynx-intlayer**  
  Lynx 集成，提供用于将 Intlayer 与 Lynx bundler 集成的插件。

</Step>
<Step number={3} title="创建 Intlayer 配置">

在项目根目录（或任意方便的位置）创建 **Intlayer 配置**文件：

```ts fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // ... 添加您需要的任何其他语言环境
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

在此配置中，您可以：

- 配置您的**受支持语言环境列表**。
- 设置**默认**语言环境。
- 稍后，您可以添加更多高级选项（例如，日志、自定义内容目录等）。
- 有关更多信息，请参阅 [Intlayer 配置文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)。

</Step>
<Step number={4} title="将 Intlayer 插件添加到 Lynx bundler">

要在 Lynx 中使用 Intlayer，您需要将插件添加到您的 `lynx.config.ts` 文件中：

```ts fileName="lynx.config.ts"
import { defineConfig } from "@lynx-js/rspeedy";
import { pluginIntlayerLynx } from "lynx-intlayer/plugin";

export default defineConfig({
  plugins: [
    // ... 其他插件
    pluginIntlayerLynx(),
  ],
});
```

</Step>
<Step number={5} title="添加 Intlayer 提供者">

用 `react-intlayer` 的 `IntlayerProvider` 包裹根组件，让整个应用的 locale 保持同步，并调用 `intlayerPolyfill()`，使 Intlayer 能在 Lynx 中运行：

```tsx fileName="src/index.tsx"
import { root } from "@lynx-js/react";

import { App } from "./App.js";
import { IntlayerProvider } from "react-intlayer";
import { intlayerPolyfill } from "lynx-intlayer";

intlayerPolyfill();

root.render(
  <IntlayerProvider>
    <App />
  </IntlayerProvider>
);

if (import.meta.webpackHot) {
  import.meta.webpackHot.accept();
}
```

</Step>
<Step number={6} title="声明您的内容">

在您的项目中的任何位置（通常在 `src/` 中）创建**内容声明**文件，使用 Intlayer 支持的任何扩展格式：

- `.content.json`
- `.content.jsonc`
- `.content.json5`
- `.content.ts`
- `.content.tsx`
- `.content.js`
- `.content.jsx`
- `.content.mjs`
- `.content.cjs`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`
- 等等

示例：

```tsx fileName="src/app.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: "React",
    subtitle: t({
      zh: "在 Lynx 上",
      en: "on Lynx",
      fr: "sur Lynx",
      es: "en Lynx",
    }),
    description: t({
      zh: "点击徽标并享受乐趣！",
      en: "Tap the logo and have fun!",
      fr: "Appuyez sur le logo et amusez-vous!",
      es: "¡Toca el logo y diviértete!",
    }),
    hint: [
      t({
        zh: "编辑",
        en: "Edit",
        fr: "Modifier",
        es: "Editar",
      }),
      " src/App.tsx ",
      t({
        zh: "以查看更新！",
        en: "to see updates!",
        fr: "pour voir les mises à jour!",
        es: "para ver actualizaciones!",
      }),
    ],
  },
} satisfies Dictionary;

export default appContent;
```

```json fileName="src/app.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "app",
  "content": {
    "title": "React",
    "subtitle": {
      "$t": {
        "zh": "在 Lynx 上",
        "en": "on Lynx",
        "fr": "sur Lynx",
        "es": "en Lynx"
      }
    },
    "description": {
      "$t": {
        "zh": "点击徽标并享受乐趣！",
        "en": "Tap the logo and have fun!",
        "fr": "Appuyez sur le logo et amusez-vous!",
        "es": "¡Toca el logo y diviértete!"
      }
    },
    "hint": [
      {
        "$t": {
          "zh": "编辑",
          "en": "Edit",
          "fr": "Modifier",
          "es": "Editar"
        }
      },
      " src/App.tsx ",
      {
        "$t": {
          "zh": "以查看更新！",
          "en": "to see updates!",
          "fr": "pour voir les mises à jour!",
          "es": "para ver actualizaciones!"
        }
      }
    ]
  }
}
```

> 有关内容声明的详细信息，请参阅 [Intlayer 的内容文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)。

- [Intlayer 的内容文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)

</Step>
<Step number={7} title="在您的组件中使用 Intlayer">

在子组件中使用 `useIntlayer` hook 来获取本地化内容。

```tsx fileName="src/App.tsx"
import { useCallback, useState } from "@lynx-js/react";
import { useIntlayer } from "react-intlayer";

import "./App.css";
import arrow from "./assets/arrow.png";
import lynxLogo from "./assets/lynx-logo.png";
import reactLynxLogo from "./assets/react-logo.png";
import { LocaleSwitcher } from "./components/LocaleSwitcher.jsx";

export const App = () => {
  const [alterLogo, setAlterLogo] = useState(false);
  const { title, subtitle, description, hint } = useIntlayer("app");

  const onTap = useCallback(() => {
    "background only";
    setAlterLogo(!alterLogo);
  }, [alterLogo]);

  return (
    <view>
      <view className="Background" />
      <view className="App">
        <view className="Banner">
          <view className="Logo" bindtap={onTap}>
            {alterLogo ? (
              <image src={reactLynxLogo} className="Logo--react" />
            ) : (
              <image src={lynxLogo} className="Logo--lynx" />
            )}
          </view>
          <text className="Title">{title}</text>
          <text className="Subtitle">{subtitle}</text>
        </view>
        <view className="Content">
          <image src={arrow} className="Arrow" />
          <text className="Description">{description}</text>
          <text className="Hint">
            {hint[0]}
            <text style={{ fontStyle: "italic" }}>{hint[1]}</text>
            {hint[2]}
          </text>
        </view>
        <LocaleSwitcher />
        <view style={{ flex: 1 }}></view>
      </view>
    </view>
  );
};
```

> `<text>` 会原样渲染内容。只接受字符串的 props（例如 `accessibility-label`）需要使用 `.value`，例如 `accessibility-label={title.value}`。

</Step>
<Step number={8} title="更改应用语言环境" isOptional={true}>

要从您的组件中切换语言环境，您可以使用 `useLocale` hook 的 `setLocale` 方法：

```tsx fileName="src/components/LocaleSwitcher.tsx"
import { type FC } from "react";
import { getLocaleName } from "intlayer";
import { useLocale } from "react-intlayer";

export const LocaleSwitcher: FC = () => {
  const { setLocale, availableLocales, locale } = useLocale();

  return (
    <view
      style={{
        display: "flex",
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 10,
      }}
    >
      {availableLocales.map((localeEl) => (
        <text
          key={localeEl}
          style={{
            color: localeEl === locale ? "#fff" : "#888",
            fontSize: "12px",
          }}
          bindtap={() => setLocale(localeEl)}
        >
          {getLocaleName(localeEl)}
        </text>
      ))}
    </view>
  );
};
```

这会触发所有使用 Intlayer 内容的组件的重新渲染，现在显示新语言环境的翻译。

> 有关更多详细信息，请参阅 [`useLocale` 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/react-intlayer/useLocale.md)。

- [`useLocale` 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/react-intlayer/useLocale.md)

</Step>

</Steps>

## 配置 TypeScript（如果您使用 TypeScript）

Intlayer 在一个隐藏文件夹中生成类型定义（默认是 `.intlayer`），以改进自动补全并捕获翻译错误：

```json5 fileName="tsconfig.json"
{
  // ... 您现有的 TS 配置
  "include": [
    "src", // 您的源代码
    ".intlayer/types/**/*.ts", // <-- 确保包含自动生成的类型
    // ... 您已经包含的其他内容
  ],
}
```

这使得以下功能成为可能：

- **自动补全** 您的字典键。
- **类型检查** 如果您访问不存在的键或类型不匹配，将发出警告。

![home.content.ts 中的 TypeScript 错误：缺少 en 翻译](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

## Git 配置

`.intlayer` 文件夹由 Intlayer 生成，不要提交到 Git。请将它添加到 `.gitignore`：

```bash
#  忽略由 Intlayer 生成的文件
.intlayer
```

### VS Code 扩展

安装适用于 VS Code 的 Intlayer 扩展：

- [从 VS Code 市场安装](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

该扩展提供：

- 翻译键的**自动补全**。
- 针对缺失翻译的**实时错误检测**。
- 已翻译内容的**行内预览**。
- 轻松创建和更新翻译的**快速操作**。

![在 Home.tsx 中的 useIntlayer 上按 F12，会打开内容文件 home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

有关如何使用该扩展的更多详细信息，请参阅 [Intlayer VS Code 扩展文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)。

- [Intlayer VS Code 扩展文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)

## 常见问题

<FAQ>

<Question title="能在 ReactLynx 应用中使用 react-intlayer 的 hooks 吗？">

能。安装 `intlayer`、`react-intlayer` 和 `lynx-intlayer`，把 `pluginIntlayerLynx()` 添加到 `lynx.config.ts`，并用 `IntlayerProvider` 包裹根组件。之后组件就像在 React web 应用中一样调用 `useIntlayer` 和 `useLocale`。在 `<text>` 元素内渲染值，对只接受字符串的 prop（如 `accessibility-label`）使用 `.value`。

</Question>

<Question title="Lynx 应用为什么需要 intlayerPolyfill()？">

Lynx runtime 可能缺少 Intlayer 及其依赖期望浏览器提供的 API。`lynx-intlayer` 的 `intlayerPolyfill()` 在缺少 `structuredClone` 时添加它，并在 `window` 存在但缺少相关方法时添加 `window.addEventListener`、`removeEventListener` 和 `postMessage` 的空实现。在入口文件中于 `root.render()` 之前调用一次。

</Question>

<Question title="如何设置 Lynx 应用的默认语言？">

在 `intlayer.config.ts` 中设置 `internationalization.defaultLocale`。若要在启动时选择（例如根据原生宿主传给应用的值），请把它传给 provider：

```tsx fileName="src/index.tsx"
<IntlayerProvider defaultLocale="fr">
  <App />
</IntlayerProvider>
```

用户之后可以用 `useLocale` 的 `setLocale` 切换语言。

</Question>

</FAQ>

## 深入了解

- [Intlayer 可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)
