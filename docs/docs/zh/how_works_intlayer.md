---
createdAt: 2024-08-12
updatedAt: 2026-12-12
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

Intlayer 的核心理念是采用每个组件的内容管理。因此，Intlayer 的理念是允许您在代码库中的任何地方声明内容，例如与组件位于同一目录中。

```bash
.
└── Components
    └── MyComponent
        ├── index.content.ts
        └── index.tsx
```

为此，Intlayer 的作用是找到项目中所有的 `内容声明文件`，无论格式如何，然后从中生成 `字典`。

因此，主要有两个步骤：

- 构建步骤
- 解释步骤

### 字典的构建步骤

构建步骤可以通过以下三种方式完成：

- 使用 CLI 命令 `npx intlayer build`
- 使用 [vscode 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)
- 使用应用插件，例如 [`vite-intlayer` 包](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/vite-intlayer/exports.md)，或其在 [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/next-intlayer/exports.md) 中的等价插件。当您使用这些插件之一时，Intlayer 会在启动（开发模式）或构建（生产模式）应用时自动构建您的字典。

1. 内容文件的声明
   - 内容文件可以以多种格式定义，例如 TypeScript、ECMAScript、CommonJS 或 JSON。
   - 内容文件可以在项目中的任何地方定义，这有助于更好的维护和扩展性。重要的是要遵守内容文件的文件扩展名约定。默认扩展名为 `*.content.{js|cjs|mjs|ts|tsx|json}`，但可以在 [配置文件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md) 中修改。

2. `字典` 的生成
   - 字典是从内容文件生成的。默认情况下，Intlayer 字典生成在项目的 `.intlayer/dictionaries` 目录中。
   - 这些字典以不同格式生成，以满足所有需求并优化应用性能。

3. 字典类型的生成

基于您的 `字典`，Intlayer 将生成类型以便在您的应用中使用。

- 字典类型是从 Intlayer 的 `内容声明文件` 生成的。默认情况下，Intlayer 字典类型生成在项目的 `.intlayer/types` 目录中。

- Intlayer [模块增强](https://www.typescriptlang.org/docs/handbook/declaration-merging.html) 是 TypeScript 的一个功能，允许您为 Intlayer 定义额外的类型。这使得开发体验更加轻松，通过建议可用参数或必需参数。
  在生成的类型中，Intlayer 字典类型甚至语言配置类型会被添加到 `types/intlayer.d.ts` 文件中，并被其他包使用。为此，`tsconfig.json` 文件需要配置以包含项目的 `types` 目录。

### 字典的解释步骤

使用 Intlayer，您可以通过 `useIntlayer` Hook在应用中访问您的内容。

```tsx
const MyComponent = () => {
  const content = useIntlayer("my-component");
  return <div>{content.title}</div>;
};
```

此Hook将为您管理语言环境检测，并返回当前语言环境的内容。通过此Hook，您还可以解释 markdown、管理复数化等。

> 要查看 Intlayer 的所有功能，您可以阅读 [字典文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)。

- [字典文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)

## 远程内容

Intlayer 允许您在本地声明内容，然后将其导出到 CMS，以便您的非技术团队可以编辑它。

因此，您可以像使用 Git 管理代码一样，从 CMS 推送和拉取内容到您的应用。

对于使用 CMS 外部化的字典，Intlayer 会执行基本的获取操作以检索远程字典，并将其与本地字典合并。如果在您的项目中进行了配置，Intlayer 会在应用启动（开发环境）或构建（生产环境）时自动管理从 CMS 获取内容的过程。

## 可视化编辑器

Intlayer 还提供了一个可视化编辑器，允许您以可视化的方式编辑内容。此 [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md) 可在外部 `intlayer-editor` 包中使用。

- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)

![可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/assets/visual_editor.gif?raw=true)

- 服务器是一个简单的 Express 应用程序，监听来自客户端的请求并检索您的应用内容，例如 `dictionaries` 和配置，以便在客户端访问。
- 另一方面，客户端是一个 React 应用程序，用于通过可视化界面与您的内容交互。
  当您使用 `useIntlayer` 调用内容且编辑器已启用时，它会自动使用名为 `IntlayerNode` 的 Proxy 对象包装您的字符串。该节点使用 `window.postMessage` 与包含可视化编辑器界面的内嵌 iframe 通信。在编辑器端，编辑器监听这些消息并模拟与您的内容的真实交互，允许您直接在应用程序的上下文中编辑文本。

## 应用构建优化

为了优化应用的打包体积 (Bundle Size)，Intlayer 提供了两个插件来优化应用的构建：`@intlayer/babel` 和 `@intlayer/swc`。

Babel 和 SWC 插件通过分析应用程序的抽象语法树（AST），将 Intlayer 函数调用替换为优化后的代码。此过程确保仅导入实际使用的字典、优化代码分块 (chunking)，从而显著减小生产环境中的最终包体积。

在开发模式下，Intlayer 使用集中式静态导入字典以简化开发体验。

通过在[配置](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)中激活选项 `importMode = "dynamic"`，Intlayer 将使用动态导入来加载字典。此选项默认禁用，以避免在渲染应用时进行异步处理。

- [配置](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)

> `@intlayer/babel` 默认包含在 `vite-intlayer` 包中，

> `@intlayer/swc` 默认未安装在 `next-intlayer` 包中，因为 SWC 插件在 Next.js 中仍然是实验性的。

要了解如何配置应用的构建，您可以阅读 [配置文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)。

- [配置文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)

## 包

Intlayer 由多个包组成，每个包在翻译过程中都有特定的角色。以下是此包结构的图形表示：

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
  <Tab label="@intlayer/cli" value="cli">

`@intlayer/cli` 包是一个 NPM 包，用于声明与 Intlayer 命令行接口相关的脚本。它确保了所有 Intlayer CLI 命令的一致性。此包主要被 [intlayer-cli](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/intlayer-cli/exports.md) 和 [intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/intlayer/exports.md) 包所使用。

  </Tab>
  <Tab label="@intlayer/engine" value="engine">

`@intlayer/engine` 包用于监视内容文件，并在每次修改时重新生成被修改的字典。

  </Tab>
  <Tab label="@intlayer/dictionaries-entry" value="dictionaries-entry">

`@intlayer/dictionaries-entry` 包返回 Intlayer 字典的入口路径：来自根目录的合并字典，以及来自 `/unmerged`、`/remote`、`/dynamic` 和 `/fetch` 子路径的未合并、远程、动态和 fetch 字典。由于浏览器无法搜索文件系统，因此无法使用像 Webpack 或 Rollup 这样的打包工具来获取字典的入口路径。该包及其子路径设计为别名，以便在 Vite、Webpack 和 Turbopack 等各种打包工具中进行打包优化。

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

`@intlayer/design-system` 包在 CMS 和可视化编辑器之间共享 UI 组件。它还通过 `@intlayer/design-system/editor` 提供将应用连接到可视化编辑器的 React 状态、上下文和 hooks。

  </Tab>
</Tabs>

### Devtools

面向终端、代码编辑器、linter 和 AI 代理的工具。

<Tabs group="devtools">
  <Tab label="intlayer-cli" value="intlayer-cli">

`intlayer-cli` 包可以通过 `npx intlayer dictionaries build` 命令生成字典。如果已经安装了 `intlayer`，CLI 会自动安装，因此不需要单独安装此包。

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

`intlayer-editor` 包用于支持可视化编辑器的使用。这个包是可选的，可以安装到应用程序中，并由 `react-intlayer` 包使用。
它由两部分组成：服务器和客户端。

客户端包含由 `react-intlayer` 使用的 UI 元素。

基于 Express 的服务器用于接收可视化编辑器的请求并管理或修改内容文件。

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
  <Tab label="@intlayer/vue-compiler" value="vue-compiler">

`@intlayer/vue-compiler` 包让 Intlayer 编译器和 `extract` 命令能够处理 Vue 文件。

  </Tab>
  <Tab label="@intlayer/svelte-compiler" value="svelte-compiler">

`@intlayer/svelte-compiler` 包让 Intlayer 编译器和 `extract` 命令能够处理 Svelte 文件。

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

<Tabs group="plugins">
  <Tab label="@intlayer/sync-json-plugin" value="sync-json-plugin">

`@intlayer/sync-json-plugin` 包让 JSON 翻译文件与 Intlayer 字典保持同步。参见 [sync JSON 插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-json.md)。

  </Tab>
  <Tab label="@intlayer/sync-po-plugin" value="sync-po-plugin">

`@intlayer/sync-po-plugin` 包对 gettext `.po` 文件执行相同的操作。参见 [sync PO 插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-po.md)。

  </Tab>
</Tabs>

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

可以。[JSON 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-json.md) 将您的 `/messages/{locale}/{namespace}.json` 文件作为单一真实来源（source of truth），并双向生成 Intlayer 字典。[PO 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-po.md) 对 gettext 目录执行相同的操作，而 [按语言环境组织的文件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/per_locale_file.md) 允许您按语言拆分内容，而不是将所有语言打包到一个文件中。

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

通过 `routing.storage` 中列出的来源按顺序解析：当 `routing.mode` 启用前缀时首先读取 URL 前缀，其次是 Cookie，然后是 `Accept-Language` 请求头，最后回退到您的默认语言环境。用户明确选择的语言环境会被持久化，因此在下次访问时依然有效。请参阅 [配置参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)。

- [配置参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)

</Question>
<Question title="本地字典和远程字典有什么区别？">

本地字典在您的代码库中声明，并随应用程序一起编译打包。远程字典在 [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_CMS.md) 中管理并在运行时进行解析，因此可以在无需重新部署的情况下随时修改。两者通过相同的 Hook 进行读取，并且当远程内容不可用时，会自动回退到本地声明的内容。

- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_CMS.md)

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

在开发环境下不需要：插件会监视您的内容文件并在保存时自动重新构建受影响的字典。在生产环境中，字典是构建产物的一部分；除非内容配置为远程管理，此时通过 [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_CMS.md) 和 [实时同步 (live sync)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/live.md) 即可无需重新部署直接应用最新更新。

- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_CMS.md)
- [实时同步 (live sync)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/live.md)

</Question>

</FAQ>
