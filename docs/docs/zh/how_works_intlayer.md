---
createdAt: 2024-08-12
updatedAt: 2026-12-23
priority: 8
title: "Intlayer 的工作原理：架构概览"
description: 了解Intlayer的内部运作方式。理解使Intlayer强大的架构和组件。
keywords:
  - Intlayer
  - 如何运作
  - 架构
  - 组成部分
  - 内部运作
slugs:
  - doc
  - concept
  - how-works-intlayer
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "消息文件通过内容规则读取，sync 插件已弃用"
  - version: 9.11.0
    date: 2026-12-12
    changes: "使用 `await getIntlayer` 取代已弃用的 `getIntlayerAsync`"
  - version: 9.10.0
    date: 2026-12-07
    changes: "新增兼容适配器，按类别整理包，更新依赖关系图，将 @intlayer/editor-react 合并到 @intlayer/design-system"
  - version: 5.5.10
    date: 2025-06-29
    changes: "初始化历史"
author: aymericzip
---

# Intlayer 的工作原理

## 目录

<TOC/>

## 概述

Intlayer 按组件管理内容：你可以在代码库的任意位置声明内容，例如放在使用它的组件旁边。

```bash
.
└── Components
    └── MyComponent
        ├── index.content.ts
        └── index.tsx
```

Intlayer 会找到所有格式的 `内容声明文件`，并据此生成 `字典`。整个过程分两步：

- 构建步骤
- 解释步骤

![Intlayer 构建流程：内容文件被编译到 .intlayer 文件夹，应用通过 useIntlayer 读取](https://github.com/aymericzip/intlayer/blob/main/docs/assets/how_works/build_flow.svg?raw=true)

### 字典的构建步骤

构建可以通过三种方式执行：

- CLI：`npx intlayer build`
- [VS Code 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)
- 应用插件，例如 [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/vite-intlayer/exports.md)，或对应的 [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/next-intlayer/exports.md) 版本。它会在应用启动 (dev) 或构建 (prod) 时构建字典。

1. 声明内容文件
   - 支持的格式包括 TypeScript、JavaScript（ESM 或 CommonJS）、JSON、YAML 和 Markdown。
   - 文件可以放在项目的任意位置，默认命名为 `*.content.{ts|tsx|js|jsx|mjs|cjs|json|jsonc|json5|yaml|yml|md|mdx}`。[配置文件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)中的[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)可以改变读取哪些文件。

2. 生成 `字典`
   - 字典由内容文件生成，默认位于 `.intlayer/dictionary`。
   - 字典以多种格式输出，以满足各种需求并优化性能。

3. 生成字典类型

Intlayer 根据字典生成类型，供应用使用。

- 类型来自你的 `内容声明文件`，默认写入 `.intlayer/types`。
- 借助 TypeScript 的[模块扩充](https://www.typescriptlang.org/docs/handbook/declaration-merging.html)功能，Intlayer 可以扩展自身类型，编辑器因此能提示可用参数和必填参数。字典类型和语言配置类型会添加到 `types/intlayer.d.ts`，供其他包使用。你的 `tsconfig.json` 必须包含 `.intlayer/types` 目录。

### 字典的解释步骤

在应用中使用 `useIntlayer` Hook 读取内容。

```tsx
const MyComponent = () => {
  const content = useIntlayer("my-component");
  return <div>{content.title}</div>;
};
```

该 Hook 会检测语言环境并返回对应内容，还能解析 markdown、处理复数等。

> 要查看 Intlayer 的全部功能，请阅读[字典文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)。

- [字典文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)

## 远程内容

你可以在本地声明内容，再导出到 Studio，让非技术团队进行编辑。

你可以在 Studio 和应用之间 push 和 pull 内容，就像用 Git 管理代码一样。

对于外置到 Studio 的字典，Intlayer 会获取远程字典并与本地字典合并。如果项目已做相应配置，该过程会在应用启动 (dev) 或构建 (prod) 时进行。

## 可视化编辑器

独立包 `intlayer-editor` 提供的[可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)让你以可视化方式编辑内容。

- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)

![可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/assets/visual_editor.webp?raw=true)

- 服务器是一个 Fastify 应用。它响应客户端请求，让客户端可以访问应用的内容（`dictionaries` 和配置）。
- 客户端是一个 Preact 应用，用可视化界面操作内容。

启用编辑器后，`useIntlayer` 会用 `IntlayerNode` 包装每个字符串。它通过 `window.postMessage` 与可视化编辑器通信，编辑器在 iframe 中显示你的应用。编辑器监听这些消息并模拟与内容的真实交互，让你在应用的上下文中直接编辑文本。

## 应用构建优化

两个插件可以减小 bundle 体积：`@intlayer/babel` 和 `@intlayer/swc`。

它们分析应用的抽象语法树 (AST)，把 Intlayer 函数调用替换为优化后的代码。生产 bundle 因此只导入实际使用的字典，分块也更合理。

开发环境下，Intlayer 从一个集中位置静态导入字典，让开发体验更简单。

在[配置](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)的 `dictionary` 部分设置 `importMode = "dynamic"`，即可通过动态导入加载字典。该选项默认关闭，以避免渲染时的异步处理。

- [配置](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)

> `@intlayer/babel` 在 `vite-intlayer` 中默认可用。

> 由于 SWC 插件在 Next.js 上仍处于实验阶段，`next-intlayer` 默认不安装 `@intlayer/swc`。

构建配置请参阅[配置文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)。

- [配置文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)

## 包

Intlayer 由多个包组成，每个包在翻译流程中各司其职。下图展示了这些包：

<Tabs group="framework">
  <Tab label="React" value="react">

![intlayer 的包: React](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_react.svg?raw=true)

  </Tab>
  <Tab label="Next.js" value="nextjs">

![intlayer 的包: Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_nextjs.svg?raw=true)

  </Tab>
  <Tab label="Vue" value="vue">

![intlayer 的包: Vue](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vue.svg?raw=true)

  </Tab>
  <Tab label="Svelte" value="svelte">

![intlayer 的包: Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_svelte.svg?raw=true)

  </Tab>
  <Tab label="Solid" value="solid">

![intlayer 的包: Solid](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_solid.svg?raw=true)

  </Tab>
  <Tab label="Angular" value="angular">

![intlayer 的包: Angular](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_angular.svg?raw=true)

  </Tab>
  <Tab label="Astro" value="astro">

![intlayer 的包: Astro](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_astro.svg?raw=true)

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

![intlayer 的包: Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vanilla.svg?raw=true)

  </Tab>
  <Tab label="后端" value="backend">

![intlayer 的包: 后端](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_backend.svg?raw=true)

  </Tab>
  <Tab label="开发工具" value="dev-tools">

![intlayer 的包: 开发工具](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_dev-tools.svg?raw=true)

  </Tab>
</Tabs>

### intlayer

`intlayer` 包用于在应用中声明内容文件中的内容。

### 前端框架

<Tabs group="framework">
  <Tab label="React" value="react">

`react-intlayer` 包用于解释 Intlayer 字典并使其在 React 应用中可用。

  </Tab>
  <Tab label="Next.js" value="nextjs">

`next-intlayer` 包作为 `react-intlayer` 的扩展层，用于使 Intlayer 字典在 Next.js 应用中可用。它集成了使 Intlayer 在 Next.js 环境中工作的基本功能，例如翻译中间件、路由或 `next.config.js` 文件配置。

  </Tab>
  <Tab label="Vue" value="vue">

`vue-intlayer` 包用于解释 Intlayer 字典并使其在 Vue 应用中可用。

  </Tab>
  <Tab label="Nuxt" value="nuxt">

`nuxt-intlayer` 包作为 Nuxt 模块，用于使 Intlayer 字典在 Nuxt 应用中可用。它集成了使 Intlayer 能够在 Nuxt 环境中工作的关键功能，例如翻译中间件、路由以及 `nuxt.config.js` 文件配置。

  </Tab>
  <Tab label="Svelte" value="svelte">

`svelte-intlayer` 包用于解释 Intlayer 字典并使其在 Svelte 应用中可用。

  </Tab>
  <Tab label="Solid" value="solid">

`solid-intlayer` 包用于解释 Intlayer 字典并使其在 Solid.js 应用中可用。

  </Tab>
  <Tab label="Preact" value="preact">

`preact-intlayer` 包用于解释 Intlayer 字典并使其在 Preact 应用中可用。

  </Tab>
  <Tab label="Angular" value="angular">

`angular-intlayer` 包用于解释 Intlayer 字典并使其在 Angular 应用中可用。

  </Tab>
  <Tab label="Astro" value="astro">

`astro-intlayer` 包提供将 Intlayer 集成到 Astro 应用所需的工具。它配置基于区域设置（locale）的路由和字典管理。

  </Tab>
  <Tab label="Remix" value="remix">

`remix-intlayer` 包提供将 Intlayer 集成到 Remix 应用所需的工具。它配置基于区域设置（locale）的路由、服务端上下文和字典管理。

  </Tab>
  <Tab label="React Native" value="react-native">

`react-native-intlayer` 包提供了集成插件的工具，使 Intlayer 能够与 Metro 打包器一起工作。

  </Tab>
  <Tab label="Lit" value="lit">

`lit-intlayer` 包提供在 Lit 应用程序中解析和使用 Intlayer 字典的工具和组件。

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

`vanilla-intlayer` 包提供将 Intlayer 集成到原生 JavaScript、HTML 或 PHP 应用程序中的工具。

  </Tab>
</Tabs>

### 后端框架

<Tabs group="backend">
  <Tab label="Express" value="express">

`express-intlayer` 包用于在 Express.js 后端中使用 Intlayer。

  </Tab>
  <Tab label="Fastify" value="fastify">

`fastify-intlayer` 包为 Fastify 应用提供了一个处理国际化的插件。它会检测用户的 locale 并装饰请求对象。

  </Tab>
  <Tab label="Hono" value="hono">

`hono-intlayer` 包为 Hono 应用程序提供了一个处理国际化的中间件。它检测用户的语言并填充上下文对象。

  </Tab>
  <Tab label="Elysia" value="elysia">

`elysia-intlayer` 包为 Elysia 应用提供了一个处理国际化的插件。它会检测用户的 locale，并向路由上下文注入一个 `intlayer` 对象。

  </Tab>
  <Tab label="AdonisJS" value="adonis">

`adonis-intlayer` 包为 AdonisJS 应用程序提供了一个处理国际化的中间件。它检测用户的语言区域并提供翻译函数。

  </Tab>
</Tabs>

### 兼容适配器

兼容适配器保留现有 i18n 库的 API，并从 Intlayer 字典中提供内容，因此无需重写组件即可完成迁移。

- [兼容性适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md)

<Tabs group="compat">
  <Tab label="i18next" value="i18next">

- `@intlayer/i18next` 包提供 `i18next` 的 API（`init`, `t`, `changeLanguage`）。参见 [i18next 适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/i18next.md)。
- `@intlayer/react-i18next` 包提供 `react-i18next` 的 API（`useTranslation`, `Trans`, `I18nextProvider`）。参见 [react-i18next 适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/react-i18next.md)。
- `@intlayer/next-i18next` 包提供 `next-i18next` 的 API（`appWithTranslation`, `serverSideTranslations`, `useTranslation`）。参见 [next-i18next 适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/next-i18next.md)。

  </Tab>
  <Tab label="next-intl" value="next-intl">

- `@intlayer/next-intl` 包提供 `next-intl` 的 API（`useTranslations`, `getTranslations`, `NextIntlClientProvider`）。参见 [next-intl 适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/next-intl.md)。
- `@intlayer/use-intl` 包提供 `use-intl` 的 API（`useTranslations`, `useFormatter`, `IntlProvider`）。`@intlayer/next-intl` 基于该包构建。

  </Tab>
  <Tab label="react-intl" value="react-intl">

`@intlayer/react-intl` 包提供 `react-intl` 的 API（`useIntl`, `FormattedMessage`, `IntlProvider`）。参见 [react-intl 适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/react-intl.md)。

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

`@intlayer/vue-i18n` 包提供 `vue-i18n` 的 API（`createI18n`, `useI18n`）。参见 [vue-i18n 适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/vue-i18n.md)。

  </Tab>
  <Tab label="@nuxtjs/i18n" value="nuxtjs-i18n">

`@intlayer/nuxtjs-i18n` 包提供 `@nuxtjs/i18n` 的 API（`useI18n`, `useLocalePath`, `NuxtLinkLocale`）。参见 [@nuxtjs/i18n 适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/nuxtjs-i18n.md)。

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

`@intlayer/svelte-i18n` 包提供 `svelte-i18n` 的 API（`_`, `locale`, `format`）。参见 [svelte-i18n 适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/svelte-i18n.md)。

  </Tab>
  <Tab label="Lingui" value="lingui">

`@intlayer/lingui` 包提供 `Lingui` 的 API（`useLingui`, `Trans`, `I18nProvider`）。参见 [Lingui 适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/lingui.md)。

  </Tab>
  <Tab label="ngx-translate" value="ngx-translate">

`@intlayer/ngx-translate` 包提供 `ngx-translate` 的 API（`TranslateService`, `TranslatePipe`, `provideTranslateService`）。参见 [ngx-translate 适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/ngx-translate.md)。

  </Tab>
</Tabs>

### 内部包

这些包驱动其他 Intlayer 包，通常无需自行安装。

<Tabs group="internal">
  <Tab label="@intlayer/core" value="core">

`@intlayer/core` 包是 Intlayer 的核心包。它包含翻译和字典管理功能。`@intlayer/core` 是跨平台的，并被其他包用来执行字典的解析。

  </Tab>
  <Tab label="@intlayer/engine" value="engine">

`@intlayer/engine` 包用于监视内容文件，并在每次修改时重新生成被修改的字典。

  </Tab>
  <Tab label="@intlayer/entry" value="entry">

`@intlayer/entry` 包返回 Intlayer 字典的入口路径：来自根目录的合并字典，以及来自 `/unmerged`、`/remote`、`/dynamic` 和 `/fetch` 子路径的未合并、远程、动态和 fetch 字典。由于浏览器无法搜索文件系统，因此无法使用像 Webpack 或 Rollup 这样的打包工具来获取字典的入口路径。该包及其子路径设计为别名，以便在 Vite、Webpack 和 Turbopack 等各种打包工具中进行打包优化。

  </Tab>
  <Tab label="@intlayer/config" value="config">

`@intlayer/config` 包用于配置 Intlayer 的设置，例如可用语言、Next.js 中间件参数或集成编辑器的设置。

  </Tab>
  <Tab label="@intlayer/types" value="types">

`@intlayer/types` 包包含 Intlayer 各包共享的 TypeScript 类型。

  </Tab>
  <Tab label="@intlayer/api" value="api">

`@intlayer/api` 包是一个 API SDK，用于与后端交互。

  </Tab>
  <Tab label="@intlayer/backend-contract" value="backend-contract">

`@intlayer/backend-contract` 包描述了 Intlayer 后端 API 的路由和 schema，由后端、`@intlayer/api` 和 OpenAPI 文档共享。

  </Tab>
  <Tab label="@intlayer/editor" value="editor">

`@intlayer/editor` 包提供与字典编辑器相关的实用工具。它特别包括用于使应用程序与 Intlayer 编辑器接口的 API 以及操作字典的实用工具。该包是跨平台的。

  </Tab>
  <Tab label="@intlayer/design-system" value="design-system">

`@intlayer/design-system` 包在 Studio 和可视化编辑器之间共享 UI 组件。它还通过 `@intlayer/design-system/editor` 提供将应用连接到可视化编辑器的 React 状态、上下文和 hooks。

  </Tab>
</Tabs>

### Devtools

面向终端、代码编辑器、linter 和 AI 代理的工具。

<Tabs group="devtools">
  <Tab label="@intlayer/cli" value="cli">

`@intlayer/cli` 包可以通过 `npx intlayer dictionaries build` 命令生成字典。如果已经安装了 `intlayer`，CLI 会自动安装，因此不需要单独安装此包。

  </Tab>
  <Tab label="@intlayer/mcp" value="mcp">

`@intlayer/mcp` 包提供一个 MCP（模型上下文协议）服务器，提供针对 Intlayer 生态系统的 AI 驱动的 IDE 辅助。它会自动加载文档并与 Intlayer CLI 集成。
`@intlayer/mcp` 包提供一个 MCP（模型上下文协议）服务器，提供针对 Intlayer 生态系统定制的 AI 驱动的 IDE 辅助。它会自动加载文档并与 Intlayer CLI 集成。

  </Tab>
  <Tab label="@intlayer/lsp" value="lsp">

`@intlayer/lsp` 包提供专门为 Intlayer 定制的语言服务器协议（LSP）服务。它为支持 LSP 的编辑器带来跳转到定义、查找引用、悬停预览、字典键自动补全和诊断警告等 IDE 功能。

  </Tab>
  <Tab label="eslint-plugin-intlayer" value="eslint-plugin-intlayer">

`eslint-plugin-intlayer` 包提供 ESLint 和 oxlint 规则，用于捕获未翻译的字符串、验证字典定义并在代码库中强制执行 i18n 最佳实践。

  </Tab>
  <Tab label="prettier-plugin-intlayer" value="prettier-plugin-intlayer">

`prettier-plugin-intlayer` 包用于格式化内容声明文件：对 `t()` 的语言、`plural()` 的类别和 `enu()` 的条件进行排序。参见 [Prettier 插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/prettier.md)。

  </Tab>
</Tabs>

### 扩展包

为 Intlayer 增加功能或优化 bundle 的可选包。

<Tabs group="extensions">
  <Tab label="intlayer-editor" value="intlayer-editor">

可选包 `intlayer-editor` 用于启用可视化编辑器，例如配合 `react-intlayer` 使用。它分为服务器和客户端两部分。

客户端是编辑器界面，你的应用连接到它。

服务器基于 Fastify，接收编辑器的请求，并管理或修改内容文件。

  </Tab>
  <Tab label="@intlayer/ai" value="ai">

`@intlayer/ai` 包为 Intlayer 应用程序提供 SDK 功能，实现自动化翻译和 AI 驱动的内容生成。

  </Tab>
  <Tab label="@intlayer/analytics" value="analytics">

`@intlayer/analytics` 包提供收集内容展示指标、页面/语言环境和节点级别分析的工具，并支持内容 A/B 测试。

  </Tab>
  <Tab label="@intlayer/babel" value="babel">

`@intlayer/babel` 包提供工具，用于优化基于 Vite 和 Webpack 的应用程序的字典打包。

  </Tab>
  <Tab label="@intlayer/swc" value="swc">

`@intlayer/swc` 包提供工具，用于优化基于 Next.js 应用程序的字典打包。

  </Tab>
</Tabs>

### 框架兼容包

这些包将 Intlayer 集成到您的打包工具中。

<Tabs group="bundlers">
  <Tab label="vite-intlayer" value="vite-intlayer">

包括用于将 Intlayer 集成到 [Vite 打包器](https://vite.dev/guide/why.html#why-bundle-for-production) 的 Vite 插件，以及用于检测用户首选语言环境、管理 Cookie 和处理 URL 重定向的中间件。

  </Tab>
  <Tab label="@intlayer/webpack" value="webpack">

`@intlayer/webpack` 包用于提供 Webpack 配置，使基于 Webpack 的应用程序能够与 Intlayer 一起工作。该包还提供了一个插件，可以添加到现有的 Webpack 应用程序中。

  </Tab>
  <Tab label="react-scripts-intlayer" value="react-scripts-intlayer">

包括用于将 Intlayer 集成到基于 Create React App 的应用程序中的 `react-scripts-intlayer` 命令和插件。这些插件基于 [craco](https://craco.js.org/)，并包含针对 [Webpack](https://webpack.js.org/) 打包器的额外配置。

  </Tab>
</Tabs>

### 插件

插件需要添加到配置文件的 `plugins` 字段中。

插件挂接在字典的 build 过程中。读取 JSON 或 PO 消息文件（next-intl、i18next、vue-i18n、react-intl、Lingui）不再需要插件：用[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)声明它们即可。`@intlayer/sync-json-plugin` 和 `@intlayer/sync-po-plugin` 包在 v10 中已弃用。

## 与我们的智能文档聊天

- [向我们的智能文档提问](https://intlayer.org/doc/chat)

## 常见问题

<FAQ>

<Question title="字典是在构建时构建还是在运行时构建？">

在构建时构建。打包器插件或 `npx intlayer build` 会扫描您的 `.content.ts` 文件，将它们解析为 `.intlayer` 文件夹中的字典，并生成匹配的 TypeScript 类型。在运行时，您的组件仅读取生成的结果，因此在请求处理路径上不会发生任何文件读取或解析操作。

</Question>
<Question title="i18n 会给我的 bundle 体积增加多少？">

远少于基于命名空间的方案，因为页面永远不会下载它不渲染的语言目录。服务端渲染的标记在服务端直接解析内容，而构建时编译器将 `useIntlayer` 调用替换为组件使用的确切字典条目，因此未使用的键和未使用的语言都会被自动丢弃。[动态字典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/index.md) 会按语言环境拆分剩余内容。与常规替代方案相比，Intlayer 可将 bundle 和页面体积减少高达 50%。请参阅 [Bundle 体积优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md) 和 [性能基准](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)。

- [动态字典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/index.md)
- [Bundle 体积优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)
- [性能基准](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)

</Question>
<Question title="我可以从 i18next、next-intl 或 react-i18next 迁移而无需重写组件吗？">

可以，有两条迁移路径。您可以使用 [i18next 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_i18next_to_intlayer.md) 或 [next-intl 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_next-intl_to_intlayer.md) 逐步迁移内容。或者，您可以完全保留当前的 API：[兼容性适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md) 公开与 `i18next`、`react-i18next`、`next-intl`、`next-i18next`、`react-intl`、`use-intl`、`vue-i18n` 和 `Lingui` 完全相同的 API，但底层由 Intlayer 字典驱动，因此只需更改导入语句，组件代码无需修改。

- [i18next 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_i18next_to_intlayer.md)
- [next-intl 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_next-intl_to_intlayer.md)
- [兼容性适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md)

</Question>
<Question title="我可以保留现有的 JSON 翻译文件吗？">

可以。用[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)声明它们，你的 `/messages/{locale}/{namespace}.json` 文件仍然是唯一事实来源。[JSON 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-json.md)和用于 gettext 目录的 [PO 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-po.md)仍可使用，但在 v10 中已弃用。[按语言区分的文件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/per_locale_file.md)让你按语言拆分内容，而不是把多个语言放在同一个文件里。

- [内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)
- [JSON 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-json.md)
- [PO 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-po.md)
- [按语言环境组织的文件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/per_locale_file.md)

</Question>
<Question title="我必须逐个键迁移我的内容吗？">

不需要。运行 `npx intlayer extract`，Intlayer 会读取您的源码文件，提取面向用户的字符串，并在每个组件旁边生成 `.content` 文件，这样您只需审查 diff，而无需手动逐一复制字符串到语言目录中。请参阅 [extract 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md)。

- [extract 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md)

如需全自动流程，[Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md) 可以在构建时对 JSX、TSX、Vue 和 Svelte 源码执行相同操作，在每次更改时自动生成字典，完全无需手动维护键名。它通过静态分析工作，因此仅在运行时存在的字符串无法被捕获，并且需要少量注解以区分用户文本和应用程序逻辑。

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
<Question title="什么是 .intlayer 文件夹，我应该提交它吗？">

它是构建生成的产物目录：包含编译后的字典和生成的类型。它是从您的内容文件中派生生成的，因此应将其列入 `.gitignore` 中，并像对待 `dist` 目录一样在构建步骤中重新生成，不建议提交到版本控制中。

</Question>
<Question title="活动语言环境是如何确定的？">

当 `routing.mode` 使用前缀时，URL 前缀优先。其次是 `routing.storage` 来源中保存的语言环境（默认为 Cookie），然后是 `Accept-Language` 请求头，最后是默认语言环境。用户明确选择的语言环境会被持久化，因此在下次访问时依然有效。请参阅[配置参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)。

- [配置参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)

</Question>
<Question title="本地字典和远程字典有什么区别？">

本地字典在您的代码库中声明，并随应用程序一起编译打包。远程字典在 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) 中管理并在运行时进行解析，因此可以在无需重新部署的情况下随时修改。两者通过相同的 Hook 进行读取，并且当远程内容不可用时，会自动回退到本地声明的内容。

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

</Question>
<Question title="Intlayer 是否可以在不使用 TypeScript 的情况下运行？">

可以。内容文件可以使用 TypeScript、JavaScript、ESM、CommonJS 或 JSON 编写。TypeScript 能够为您带来自动类型生成和完整的自动补全体验，因此是我们推荐的配置方式，但它并非强制要求。

</Question>
<Question title="服务端渲染和客户端渲染如何共享相同的内容？">

服务端会直接解析服务端渲染组件的内容，因此无需为这部分 HTML 向客户端发送字典。客户端组件通过 Provider 读取相同的字典，Provider 接收在服务端解析出的语言环境，因此客户端的首次渲染与服务端 HTML 完全匹配，不会出现语言闪烁。

</Question>
<Question title="Intlayer 如何避免语言环境的水合不匹配 (hydration mismatch)？">

语言环境在服务端仅解析一次并传递给 Provider，而不是在浏览器中重新检测。因为客户端以服务端渲染所用的相同语言环境作为初始状态，所以生成的标记完全匹配，从而避免了客户端单独检测语言时常出现的水合不匹配问题。

</Question>
<Question title="可以在没有全局 provider 的情况下使用 Intlayer 吗？">

可以。`getIntlayer` 和 `getDictionary` 是不需要任何 provider 的普通函数，`useIntlayer` 在 provider 之外也能工作。未传入语言环境时，它们会在服务器上解析当前请求的语言环境（通过 Express、Fastify、Hono、AdonisJS、Elysia、Remix 和 Astro 的 Intlayer middleware，或 React Server Components 中的 `IntlayerProvider`），然后是语言切换器保存在浏览器中的语言环境，最后是 `defaultLocale`。当请求的语言环境只能异步读取时（例如 Next.js 的 `headers()` 和 `cookies()`），使用 `await` 调用的 `getIntlayer` 还可以等待它。每个请求都解析自己的 cookies 和 headers，因此并发用户之间绝不会共享语言环境。请参阅 [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/intlayer/getIntlayer.md)。

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/intlayer/getIntlayer.md)

区别在于响应性和渲染成本，而不是内容：

- **使用 provider 时**，语言环境保存在框架的 state 中。每个 `useIntlayer` 都会订阅它，因此切换语言环境时组件会在原地重新渲染，无需刷新。在服务端渲染的页面上，provider 会把服务器渲染时使用的语言环境交给客户端，因此标记始终一致。代价是 bundle 中的 provider 代码，以及每次切换时其所有 consumer 的重新渲染。
- **不使用 provider 时**，一次读取就是一次记忆化的函数调用：没有 context 查找，没有订阅，相同的 `key + locale` 返回同一个对象。切换语言环境时不会重新渲染任何内容：新的语言环境会在下一次调用时生效，通常是在导航或刷新之后。已保存的语言环境只读取一次并缓存到下一次切换，这会为已经包含 Intlayer 的 bundle 增加约 100 字节（gzip）。代价在于处于任何请求集成之外的服务端渲染页面：服务器渲染 `defaultLocale`，而浏览器读取已保存的语言环境，可能导致 hydration mismatch。

对于需要原地切换语言环境或在服务器上渲染的交互式应用，请保留 provider。对于后端、脚本、语言环境来自 URL 的静态页面（请显式传入），或只读取一次内容的代码，可以不使用 provider。

</Question>
<Question title="添加翻译后需要重新构建吗？">

在开发环境下不需要：插件会监视您的内容文件并在保存时自动重新构建受影响的字典。在生产环境中，字典是构建产物的一部分；除非内容配置为远程管理，此时通过 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) 和 [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/live.md) 即可无需重新部署直接应用最新更新。

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)
- [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/live.md)

</Question>

</FAQ>
