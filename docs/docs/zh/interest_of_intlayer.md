---
createdAt: 2024-08-14
updatedAt: 2026-12-23
priority: 8
title: "为什么选择 Intlayer？相比其他 i18n 库的优势"
description: 探索在项目中使用 Intlayer 的好处和优势。了解为什么 Intlayer 在其他框架中脱颖而出。
keywords:
  - 好处
  - 优势
  - Intlayer
  - 框架
  - 对比
slugs:
  - doc
  - why
history:
  - version: 8.11.2
    date: 2026-05-31
    changes: "添加为什么选择 Intlayer 而不是其他替代方案的章节"
  - version: 7.3.1
    date: 2025-11-27
    changes: "发布编译器"
  - version: 5.8.0
    date: 2025-08-19
    changes: "更新对比表"
  - version: 5.5.10
    date: 2025-06-29
    changes: "初始化历史记录"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1317s
---

# 为什么你应该考虑使用 Intlayer？

<iframe title="关于 i18n 的一切：Web 国际化完整指南" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1317&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## 什么是 Intlayer？

**Intlayer** 是一个专门为 JavaScript 开发者设计的国际化（i18n）库。它允许你在代码中的任何地方声明你的内容。它将多语言内容的声明转换为结构化的字典，以便轻松集成到你的代码中。通过使用 TypeScript，**Intlayer** 让你的开发工作更加稳固和高效。

## 为什么选择 Intlayer 而不是其他替代方案？

与 `next-intl` 或 `i18next` 相比，Intlayer 内置了以下优化：

<AccordionGroup>
<Accordion header="打包体积 (Bundle Size)">

页面只加载它用到的内容，而不是整个 JSON 文件。这可使 **打包体积和页面体积最多减少 50%**。

![13 种 Next.js i18n 方案在 static 和 scoped dynamic 下每个页面下载的 JavaScript：从 next-intlayer 的 145.2 KB 到 tolgee 的 281.4 KB，没有 i18n 时为 144.3 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

</Accordion>
<Accordion header="可维护性">

内容按功能划分，**让大型应用更易维护**：复制或删除一个功能目录，无需检查全部内容。Intlayer 还 **完全类型化**，保证内容准确。

</Accordion>
<Accordion header="AI Agent 支持">

就近放置的内容 **减少了大型语言模型（LLM）所需的上下文**。AI 智能体还可以使用检测缺失翻译的 **CLI**、**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)**、**[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)** 和 **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)**。

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)
- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)

</Accordion>
<Accordion header="功能">

其他 i18n 方案没有的功能：[Markdown 支持](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/markdown.md)、[获取外部内容](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/function_fetching.md)、[文件内容加载](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/file.md)、[实时内容更新](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/live.md)、[可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md) 等。

- [Markdown 支持](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/markdown.md)
- [获取外部内容](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/function_fetching.md)
- [文件内容加载](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/file.md)
- [实时内容更新](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/live.md)
- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)

</Accordion>
<Accordion header="自动化">

在 CI/CD 流水线中用你选择的 LLM 翻译，费用按你的 AI 服务商计价。**编译器** 自动提取内容，[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) 帮你 **在后台翻译**。

- [Web 平台](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

</Accordion>
<Accordion header="性能表现 (Performance)">

将庞大的 JSON 文件接到组件上会影响性能和响应性。Intlayer 在构建时优化内容加载。

</Accordion>
<Accordion header="赋能非技术人员协同扩展 (Scaling with non-dev)">

自托管的 **[可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)** 和 **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)** 让译者、文案和团队成员 **实时** 管理内容。内容可存储在本地、远程或两者兼有。

- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

</Accordion>
<Accordion header="跨框架设计">

使用多个框架（React、React Native、Vue、Angular、Svelte 等）？Intlayer 为 **主流前端框架提供统一的语法和实现**，你还可以在设计系统、应用和后端之间共享内容声明。

</Accordion>
</AccordionGroup>

## 为什么要创建 Intlayer？

Intlayer 解决了 `next-intl`、`react-i18next`、`react-intl`、`next-i18next` 和 `vue-i18n` 等常见 i18n 库的共同问题：它们把内容集中在一处管理。例如：

```bash
.
├── locales
│   ├── en.json
│   ├── es.json
│   └── fr.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

或者使用命名空间（namespaces）：

```bash
.
├── locales
│   ├── en
│   │  ├── footer.json
│   │  └── navbar.json
│   ├── fr
│   │  ├── footer.json
│   │  └── navbar.json
│   └── es
│      ├── footer.json
│      └── navbar.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

这种架构拖慢开发，并让代码库更难维护：

1. **对于创建的任何新组件，你都必须：**
   - 在 `locales` 文件夹中创建新的资源/命名空间
   - 记住在页面中导入新的命名空间
   - 翻译你的内容（通常是通过从 AI 提供商手动复制/粘贴来完成）

2. **对于对组件进行的任何更改，你都必须：**
   - 寻找相关的资源/命名空间（远离组件本身）
   - 翻译你的内容
   - 确保你的内容在所有语言（locales）中都是最新的
   - 验证你的命名空间不包含未使用的键/值
   - 确保你的 JSON 文件结构在所有语言中都是相同的

专业项目往往会引入本地化平台来管理翻译，项目越大成本越高。

Intlayer 按组件划分内容，并将其放在组件旁边，就像我们对 CSS（`styled-components`）、类型、文档（`storybook`）和单元测试（`jest`）常做的那样。

```bash codeFormat="typescript"
.
└── components
    └── MyComponent
        ├── index.content.ts
        ├── index.test.tsx
        ├── index.stories.tsx
        └── index.tsx
```

```bash codeFormat="commonjs"
.
└── components
    └── MyComponent
        ├── index.content.cjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```bash codeFormat="esm"
.
└── components
    └── MyComponent
        ├── index.content.mjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```tsx fileName="./components/MyComponent/index.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const componentExampleContent = {
  key: "component-example",
  content: {
    myTranslatedContent: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
    }),
  },
} satisfies Dictionary;

export default componentExampleContent;
```

```tsx fileName="./components/MyComponent/index.tsx" codeFormat={["typescript", "esm"]}
import { useIntlayer } from "react-intlayer";

export const ComponentExample = () => {
  const { myTranslatedContent } = useIntlayer("component-example");

  return <span>{myTranslatedContent}</span>;
};
```

这种方法允许你：

1. **提高开发速度**
   - 可以使用 VSCode 插件创建 `.content.{ts|js|mjs|cjs|json|tsx|jsx|md|mdx|yaml|yml}` 文件
   - IDE 中的 AI 自动补全工具（例如 GitHub Copilot）可以帮助你声明内容，减少复制/粘贴

2. **保持代码库的整洁**
   - 降低复杂度
   - 提高可维护性

3. **更容易地复制组件及其相关内容（例如：登录/注册组件等）**
   - 限制影响其他组件内容的风险
   - 将你的内容从一个应用复制到另一个应用，而无需任何外部依赖

4. **避免在未使用的组件中残留未使用的键/值以污染代码库**
   - 如果你不使用某个组件，Intlayer 将不会导入其相关内容
   - 如果你删除了一个组件，你更容易记得移除其相关内容，因为它就存在于同一个文件夹中

5. **减少 AI 智能体声明多语言内容的推断成本**
   - AI 智能体无需扫描你整个代码库来了解在哪里实现你的内容
   - 翻译可以通过 IDE 中的 AI 自动补全工具（例如 GitHub Copilot）轻松完成

6. **优化加载性能**
   - 如果一个组件是懒加载的，其相关内容将在同一时间被加载

> 想了解这些库的由来，请阅读 JavaScript i18n 的发展史。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)

## Intlayer 附加功能

| 功能                                                                                                                            | 描述                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/frameworks.svg?raw=true)                                | **跨框架支持**<br><br>支持所有主流框架和库，包括 Next.js、React、Vite、Vue.js、Nuxt、Preact、Express 等。                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/content.svg?raw=true)                            | **JavaScript 驱动的内容管理**<br><br>利用 JavaScript 的灵活性定义和管理内容。<br><br> - [内容声明](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                                                      |
| <img src="https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true" alt="Feature" width="700"> | **编译器**<br><br>从组件中提取内容并生成字典文件。<br><br> - [编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/per-locale.svg?raw=true)                         | **单语言内容声明文件**<br><br>在自动生成之前只需声明一次内容，加快开发。<br><br> - [单语言内容声明文件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/per_locale_file.md)                                                                                                                                                                                                                                                                                                                                                                                         |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)                       | **类型安全环境**<br><br>TypeScript 捕获内容和代码中的错误，IDE 提供自动补全。<br><br> - [TypeScript 配置](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                                                         |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/config.svg?raw=true)                             | **简易配置**<br><br>极少配置即可上手。国际化、路由、AI、构建和内容处理均可调整。<br><br> - [探索 Next.js 集成](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                          |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/hook.svg?raw=true)                               | **简化内容检索**<br><br>一个 hook 返回全部内容，无需为每个字符串调用 `t`。<br><br> - [React 集成](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                                                                |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/server.svg?raw=true)                             | **一致的服务器组件实现**<br><br>客户端组件与 Next.js 服务端组件使用相同代码，无需传递 `t` 函数。<br><br> - [服务器组件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                                                                                             |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)                              | **有条理的代码库**<br><br>1 个组件 = 同一目录下的 1 个字典，翻译易于查找和维护。<br><br> - [Intlayer 运行机制](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                                                               |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/routing.svg?raw=true)                            | **增强的路由功能**<br><br>为 Next.js、React、Vite、Vue.js 等提供完整的路由支持，包括复杂结构。<br><br> - [探索 Next.js 集成](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                            |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/markdown.svg?raw=true)                           | **Markdown 支持**<br><br>为隐私政策、文档等多语言页面导入本地文件和远程 Markdown，并在代码中读取 Markdown 元数据。<br><br> - [内容文件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/file.md)                                                                                                                                                                                                                                                                                                                                                         |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)                             | **免费的可视化编辑器与 Intlayer Studio**<br><br>内容编辑者使用免费的可视化编辑器和 Intlayer Studio，无需本地化平台。用 Git 同步内容，或部分乃至全部迁移到 Intlayer Studio。<br><br> - [Intlayer 编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md) <br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)                                                                                                                                                                       |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/bundle.webp?raw=true)                                   | **构建时摇树优化 (Tree-shakable) 内容**<br><br>按组件加载内容，未使用的内容不进入打包产物。支持懒加载。<br><br> - [应用构建优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/how_works_intlayer.md#app-build-optimization)                                                                                                                                                                                                                                                                                                                                      |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/static-rendering.svg?raw=true)                   | **静态渲染**<br><br>不阻碍静态渲染（Static Rendering）。<br><br> - [Next.js 集成](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                       |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)                                 | **AI 驱动翻译**<br><br>使用你自己的 AI 服务商和 API 密钥，一键将网站翻译成 231 种语言。<br><br> - [CI/CD 集成](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/CI_CD.md) <br> - [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md) <br> - [自动填充](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/autoFill.md)                                                                                                                                                                                             |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/mcp.svg?raw=true)                                | **MCP 服务器集成**<br><br>MCP（Model Context Protocol）服务器，在 IDE 中管理内容和 i18n 工作流。<br><br> - [MCP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)                                                                                                                                                                                                                                                                                                                                                                              |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)                             | **VSCode 插件**<br><br>管理内容和翻译、构建字典、执行翻译等。<br><br> - [VSCode 插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                                                         |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/interoperability.svg?raw=true)                          | **互操作性**<br><br>兼容 react-i18next、next-i18next、next-intl 和 react-intl。<br><br> - [Intlayer 与 react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/intlayer_with_react-intl.md) <br> - [Intlayer 与 next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/intlayer_with_next-intl.md) <br> - [Intlayer 与 next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/intlayer_with_next-i18next.md) <br> - [Intlayer 兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md) |
| 测试缺失翻译 (CLI/CI)                                                                                                           | ✅ CLI: npx intlayer content test (对 CI 友好的审计)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |

## Intlayer 与其他解决方案的比较

| 功能                                          | `intlayer`                                                                       | `react-i18next`                                                | `react-intl` (FormatJS)                                                    | `lingui`                            | `next-intl`                                                  | `next-i18next`                                                 | `vue-i18n`                                        |
| --------------------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------- | -------------------------------------------------------------------------- | ----------------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------- | ------------------------------------------------- |
| **翻译就近组件**                              | ✅ 是，内容与每个组件就近维护 (Co-location)                                      | ❌ 否                                                          | ❌ 否                                                                      | ❌ 否                               | ❌ 否                                                        | ❌ 否                                                          | ✅ 是 - 使用 `Single File Components` (SFCs)      |
| **TypeScript 集成**                           | ✅ 高级，自动生成严格类型                                                        | ⚠️ 基础；为确保安全需额外配置                                  | ✅ 良好，但不够严格                                                        | ⚠️ 类型定义，需要配置               | ✅ 良好                                                      | ⚠️ 基础                                                        | ✅ 良好（类型可用；键安全需要设置）               |
| **缺失翻译检测**                              | ✅ TypeScript 错误高亮及构建时错误/警告                                          | ⚠️ 运行时多为回退字符串                                        | ⚠️ 回退字符串                                                              | ⚠️ 需要额外配置                     | ⚠️ 运行时回退                                                | ⚠️ 运行时回退                                                  | ⚠️ 运行时回退/警告（可配置）                      |
| **富内容 (JSX/Markdown/组件)**                | ✅ 直接支持                                                                      | ⚠️ 受限 / 仅插值                                               | ⚠️ ICU 语法，非真实 JSX                                                    | ⚠️ 受限                             | ❌ 非针对富节点设计                                          | ⚠️ 受限                                                        | ⚠️ 受限（组件通过 `<i18n-t>`，Markdown 通过插件） |
| **AI 驱动翻译**                               | ✅ 是，支持多个 AI 提供商。可使用您自己的 API 密钥。考虑您的应用上下文和内容范围 | ❌ 否                                                          | ❌ 否                                                                      | ❌ 否                               | ❌ 否                                                        | ❌ 否                                                          | ❌ 否                                             |
| **可视化编辑器**                              | ✅ 是，本地可视化编辑器 + 可选 Intlayer Studio；能外置代码库内容；可嵌入         | ❌ 否 / 只能通过外部定位平台获取                               | ❌ 否 / 只能通过外部定位平台获取                                           | ❌ 否 / 只能通过外部定位平台获取    | ❌ 否 / 只能通过外部定位平台获取                             | ❌ 否 / 只能通过外部定位平台获取                               | ❌ 否 / 只能通过外部定位平台获取                  |
| **路由本地化**                                | ✅ 是，原生支持本地化路径（兼容 Next.js & Vite）                                 | ⚠️ 没内置，需要插件（例如 `next-i18next`）或自定义路由配置     | ❌ 否，只有消息格式化，路由需手动                                          | ⚠️ 没内置，需要插件或手动配置       | ✅ 内置，App Router 支持 `[locale]` 分段                     | ✅ 内置                                                        | ❌ 未提供 (Nuxt i18n 提供)                        |
| **动态路由生成**                              | ✅ 是                                                                            | ⚠️ 插件/生态系统或手动设置                                     | ❌ 未提供                                                                  | ⚠️ 插件/手动                        | ✅ 是                                                        | ✅ 是                                                          | ❌ 未提供 (Nuxt i18n 提供)                        |
| **复数形式**                                  | ✅ `plural()` (CLDR), `enu()`                                                    | ✅ 可配置（像 i18next-icu 插件）                               | ✅ (ICU)                                                                   | ✅ (ICU/messageformat)              | ✅ 良好                                                      | ✅ 良好                                                        | ✅ 内置复数规则                                   |
| **格式化 (日期、数字、货币)**                 | ✅ 优化格式化程序 (底层使用 Intl)                                                | ⚠️ 通过插件或自定义使用 Intl                                   | ✅ ICU 格式化程序                                                          | ✅ ICU/CLI 助手                     | ✅ 良好 (Intl 助手)                                          | ✅ 良好 (Intl 助手)                                            | ✅ 内置日期/数字格式化程序 (Intl)                 |
| **内容格式**                                  | ✅ .tsx, .ts, .js, .json, .md, .txt, .yaml                                       | ⚠️ .json                                                       | ✅ .json, .js                                                              | ⚠️ .po, .json                       | ✅ .json, .js, .ts                                           | ⚠️ .json                                                       | ✅ .json, .js                                     |
| **ICU 支持**                                  | ✅ `format: "icu"`, `"next-intl"`, `"react-intl"`                                | ⚠️ 通过插件 (i18next-icu)                                      | ✅ 是                                                                      | ✅ 是                               | ✅ 是                                                        | ⚠️ 通过插件 (`i18next-icu`)                                    | ⚠️ 通过自定义格式化程序/编译器                    |
| **SEO 助手 (hreflang, sitemap)**              | ✅ 内置工具：sitemap、robots.txt、metadata 助手                                  | ⚠️ 社区插件/手动                                               | ❌ 非核心功能                                                              | ❌ 非核心功能                       | ✅ 良好                                                      | ✅ 良好                                                        | ❌ 非核心功能 (Nuxt i18n 提供助手)                |
| **生态系统 / 社区**                           | ⚠️ 较小但增长迅速且响应迅速                                                      | ✅ 最大且最成熟                                                | ✅ 大                                                                      | ⚠️ 较小                             | ✅ 中等规模，专注于 Next.js                                  | ✅ 中等规模，专注于 Next.js                                    | ✅ 在 Vue 生态系统中巨大                          |
| **服务端渲染与服务端组件**                    | ✅ 是，为 SSR / React 服务器组件而优化                                           | ⚠️ 页面层级支持，但需要沿组件树传递 t 函数以供子服务端组件使用 | ⚠️ 页面层级在额外设置下支持，但需要沿组件树传递 t 函数以供子服务端组件使用 | ✅ 支持，需要配置                   | ✅ `useTranslations` / `getTranslations` (Server Components) | ⚠️ 页面层级支持，但需要沿组件树传递 t 函数以供子服务端组件使用 | ✅ 通过 Nuxt/Vue SSR 实现 SSR (无 RSC)            |
| **摇树优化 (Tree-shaking)（仅加载所用内容）** | ✅ 是，构建时通过 Babel/SWC 插件按组件进行                                       | ⚠️ 通常加载全部（可利用命名空间/代码分拆改善）                 | ⚠️ 通常加载全部                                                            | ❌ 非默认                           | ⚠️ 部分                                                      | ⚠️ 部分                                                        | ⚠️ 部分（使用代码分拆/手动配置）                  |
| **延迟加载 (Lazy loading)**                   | ✅ 是，按语言 / 按字典                                                           | ✅ 是（例如，按需的服务端/命名空间）                           | ✅ 是（分拆语言包）                                                        | ✅ 是（动态目录导入）               | ✅ 是（按路由/按语言），需要命名空间管理                     | ✅ 是（按路由/按语言），需要命名空间管理                       | ✅ 是（异步语言消息）                             |
| **清除未使用的内容**                          | ✅ 是，构建时按字典进行                                                          | ❌ 否，仅可通过手动命名空间分段完成                            | ❌ 否，打包了所有声明的消息                                                | ✅ 是，在构建时检测并丢弃未使用的键 | ❌ 否，可通过命名空间管理进行手动处理                        | ❌ 否，可通过命名空间管理进行手动处理                          | ❌ 否，仅可通过手动延迟加载实现                   |
| **大型项目管理**                              | ✅ 鼓励模块化，适合设计系统                                                      | ⚠️ 需要良好的文件规范                                          | ⚠️ 中央目录可能会变得庞大                                                  | ⚠️ 可能会变得复杂                   | ✅ 配合配置实现模块化                                        | ✅ 配合配置实现模块化                                          | ✅ 配合 Vue Router/Nuxt i18n 配置实现模块化       |

## GitHub Star 历史

GitHub Star 反映项目的受欢迎程度、社区信任和长期价值。它不衡量技术质量，但能显示有多少开发者认为项目有用、持续关注并可能采用，有助于比较热度和生态增长。

<GithubStars repositories="aymericzip/intlayer,formatjs/formatjs,i18next/react-i18next,i18next/i18next,i18next/next-i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

## 提交活跃度

Star 反映受欢迎程度，提交次数反映项目投入的工作量。截至撰写时，Intlayer 约有 7,500 次提交，多于这里比较的大多数库，约为 `next-intl` 或 `next-i18next` 的 5 倍。

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

> Intlayer 是一个 monorepo，因此该数字包含每个框架包、CLI 和文档。请把提交次数视为活跃度的信号，而不是质量的衡量。

## npm 下载量

<NpmDownloads packages="intlayer,i18next,react-intl,@lingui/core,next-intl,vue-i18n,typesafe-i18n,@inlang/paraglide-js" period="last-6-months" />

下载量偏向最老的方案：多年前发布的库，仍会被当时选用它的每个项目、每次 CI 运行以及每个依赖它的 package 安装。这个数字衡量的是惯性，而不是新的选择。

AI 助手放大了这一效应。`next-intl`、`i18next` 和 `vue-i18n` 在它们的训练代码中随处可见，于是默认推荐这些库而不比较替代方案，每次推荐又带来下一次。请用基准测试比较，而不是看下载量。

## 互操作性

`intlayer` 也可以管理你的 `react-intl`、`react-i18next`、`next-intl`、`next-i18next` 和 `vue-i18n` 命名空间：按所用库的格式声明内容，Intlayer 会在你指定的位置生成命名空间（如 `/messages/{{locale}}/{{namespace}}.json`）。

若想保留当前库的 API，可使用 **兼容适配器（compat adapters）**：与 `react-i18next`、`next-intl`、`react-intl`、`vue-i18n` 等 API 相同、由 Intlayer 字典驱动的包。无需重写代码即可逐步迁移。参见 [兼容适配器文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md)。

- [兼容适配器文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md)

## 常见问题

<FAQ>

<Question title="国际化 JavaScript 应用有哪些不同的解决方案？">

三代方案共存：

- **运行时目录库**：`i18next`、`react-i18next`、`next-i18next`、`vue-i18n`、`ngx-translate`、`svelte-i18n`。在运行时加载 JSON 命名空间。成熟且与框架无关，但没有强类型定义，并且整包分发到页面中。
- **编译时消息库**：`Lingui`、`Paraglide`，以及带有提取步骤的 `next-intl` 或 `react-intl`。具有更好的 bundle 行为和部分类型支持，但仍采用集中式目录。
- **内容层库**：`Intlayer`。内容按组件声明并按组件编译，因此类型安全、代码摇树优化 (tree-shaking)、编辑工具和 AI 翻译均源自同一套声明。

</Question>
<Question title="i18n 会给我的 bundle 体积增加多少？">

远小于基于命名空间的方案：页面绝不会下载它不渲染的目录。服务端渲染的标记在服务端解析内容，编译器在构建时把 `useIntlayer` 调用替换为组件实际使用的字典条目，丢弃未使用的键和语言。[动态字典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/index.md) 按语言拆分其余部分。与常见方案相比，打包体积和页面体积最多减少 50%。参见 [打包优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md) 和 [基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)。

- [动态字典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/index.md)
- [Bundle 体积优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)
- [性能基准](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)

</Question>
<Question title="我可以从 i18next、next-intl 或 react-i18next 迁移而无需重写组件吗？">

可以，有两种方式。按 [i18next 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_i18next_to_intlayer.md) 或 [next-intl 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_next-intl_to_intlayer.md) 逐步迁移内容。或者保留现有 API：[兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md) 与 `i18next`、`react-i18next`、`next-intl`、`next-i18next`、`react-intl`、`use-intl`、`vue-i18n` 和 `Lingui` 的 API 一致，由 Intlayer 字典驱动。只改导入，组件代码不变。

- [i18next 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_i18next_to_intlayer.md)
- [next-intl 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_next-intl_to_intlayer.md)
- [兼容性适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md)

</Question>
<Question title="我可以保留现有的 JSON 翻译文件吗？">

可以。用 [内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md) 指向它们，例如 `content: { format: "i18next", content: "/messages/{{locale}}/{{key}}.json" }`。你的文件仍是唯一数据源，翻译会写回其中。gettext `.po` 目录同样适用，[按语言分文件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/per_locale_file.md) 则让你按语言拆分内容，而不是把所有语言放在一个文件里。[sync JSON 插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-json.md) 和 [sync PO 插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-po.md) 在 v10 中仍可用，但已弃用，将在 v11 中移除。

- [内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)
- [JSON 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-json.md)
- [PO 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-po.md)
- [按语言环境组织的文件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/per_locale_file.md)

</Question>
<Question title="我必须逐个键迁移我的内容吗？">

不需要。`npx intlayer extract` 把源文件中面向用户的字符串提取到各自旁边的 `.content` 文件中，你只需审查 diff，而不用手动复制字符串。参见 [extract 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md)。

- [extract 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md)

若要完全自动化，[Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md) 在构建时对 JSX、TSX、Vue 和 Svelte 做同样的事，每次改动都重新生成字典，无需维护键。它依赖静态分析，因此只在运行时存在的字符串无法覆盖，并且需要少量注解来区分面向用户的文本和应用逻辑。

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)

</Question>
<Question title="有哪些可用的编辑器和 AI 代理工具？">

共有 5 个工具，均为可选：

- **[VS Code 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)**：从 `useIntlayer` 键跳转到声明它的内容文件，从组件中提取内容，并从命令面板或专属的 Intlayer 选项卡运行 build、fill、test、push 和 pull。
- **[LSP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)**：在任何支持 LSP 的编辑器中提供相同的感知能力，支持跳转到定义、查找所有引用、悬停预览翻译值、键和字段的自动补全，以及在键未声明时发出警告。它还可以解析 `i18next`、`react-i18next`、`next-intl` 和 `use-intl` 调用，助力平滑迁移。
- **[MCP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)**：向 Cursor、VS Code、Claude Desktop、Claude Code 和 ChatGPT 公开 Intlayer 文档与 CLI，使 AI 助手能够基于最新文档进行准确回答，并能自行运行 `intlayer fill` 等命令。
- **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)**：针对特定领域的技能（如 `intlayer-config`、`intlayer-cli` 和 `intlayer-content`，以及每个框架对应的专属技能），教导 AI 代理您的路由配置和内容节点类型。
- **[ESLint 插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/eslint.md)**：`no-raw-text` 规则标记硬编码字符串，并提供针对静态字典键和未使用内容的额外规则。

</Question>
<Question title="Intlayer 与 next-intl 有什么区别？">

`next-intl` 是 Next.js 的消息层：按语言的 JSON 文件，通过 `useTranslations` 读取。Intlayer 是内容层：声明放在组件旁，从声明本身推导类型，按组件编译，页面只下发它渲染的内容。它还覆盖了 `next-intl` 留给你的部分：AI 翻译、可视化编辑器、Intlayer Studio 以及 CI 中的缺失翻译检查。若要保留 `next-intl` 的 API，请使用 [兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md)。

- [兼容性适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md)

</Question>
<Question title="Intlayer 与 i18next 和 react-i18next 有什么区别？">

`i18next` 在运行时按命名空间解析字符串键：重命名或拼错的键会静默失败，页面涉及的每个命名空间都会完整下载。Intlayer 在构建时依据生成的类型解析内容：错误的键是编译错误，只有渲染到的条目进入打包产物。`i18next` 插件生态更大、历史更久；Intlayer 拥有类型、打包体积以及编辑和自动化工具。参见 [i18next 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_i18next_to_intlayer.md) 或 [兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md)。

- [i18next 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_i18next_to_intlayer.md)
- [兼容性适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md)

</Question>
<Question title="Intlayer 是否比替代方案更快或更轻量？">

在打包和页面体积上是的：比基于命名空间的方案最多小 50%。[基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md) 公开了各框架的方法和数据，包括 [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/nextjs.md)、[TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/tanstack.md)、[Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/vue.md) 和 [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/svelte.md)，你可以自行复现。

- [性能基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/nextjs.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/tanstack.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/vue.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/svelte.md)

</Question>
<Question title="迁移现有应用值得吗？">

取决于当前的痛点。如果是打包体积、悄无声息的缺失翻译，或译者离不开开发者，迁移很划算。如果目录小且稳定，收益较小。无需重写：[兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md) 保留你的 API，[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md) 让 JSON 文件在两层共存期间仍是唯一数据源（[sync JSON 插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-json.md) 在 v10 中已弃用）。

- [内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)
- [兼容性适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md)
- [JSON 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-json.md)

</Question>
<Question title="Intlayer 提供了哪些其他 i18n 库所没有的功能？">

[Markdown 内容](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/markdown.md)、[从外部源获取内容](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)、文件内容加载、[实时内容更新 (live sync)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/live.md)、[可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)、[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)、从现有组件自动提取内容的 [编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)、用于 A/B 测试的 [内容变体 (variants)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/variants.md)、关于内容曝光率的 [数据分析 (analytics)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/analytics.md)、[MCP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)、[LSP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md) 以及 [Agent Skills 代理技能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)。

- [Markdown 内容](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/markdown.md)
- [从外部源获取内容](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)
- [实时内容更新 (live sync)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/live.md)
- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)
- [编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)
- [内容变体 (variants)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/variants.md)
- [数据分析 (analytics)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/analytics.md)
- [MCP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)
- [LSP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)
- [Agent Skills 代理技能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)

</Question>
<Question title="我可以仅将 Intlayer 用作翻译管理器并保留当前的 i18n 库吗？">

可以。Intlayer 可以按照您当前库所期望的格式和路径生成命名空间（例如 `/messages/{locale}/{namespace}.json`），这样您可以在应用代码继续使用现有 i18n 库的同时，享受到 AI 翻译、可视化编辑器和 CI 检查带来的便利。

</Question>
<Question title="Intlayer 是免费且开源的吗？">

是的，基于 Apache 2.0 许可证开源，包含商业用途。托管版 Studio 是可选的付费服务，同时完全支持 [自托管](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)。

- [自托管](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)

</Question>

</FAQ>
