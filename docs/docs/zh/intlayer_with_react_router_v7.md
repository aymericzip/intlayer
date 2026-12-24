---
createdAt: 2025-09-04
updatedAt: 2026-12-23
priority: 10
title: "React Router v7 i18n - 翻译你的应用的完整指南"
description: "在 React Router v7 中配置 Intlayer：本地化路由片段、翻译后的 loader 和组件、hreflang 与多语言站点地图。"
keywords:
  - 国际化
  - 文档
  - Intlayer
  - React Router v7
  - React
  - i18n
  - TypeScript
  - 区域路由
slugs:
  - doc
  - environment
  - vite-and-react
  - react-router-v7
applicationTemplate: https://github.com/aymericzip/intlayer-react-router-v7-template
applicationShowcase: https://react-router-v7.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=dS9L7uJeak4
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "使用内容规则取代 `contentDir` 和 `compiler.output`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "使用 `localize` 实现本地化链接和导航"
  - version: 8.9.0
    date: 2026-05-04
    changes: "更新 Solid useIntlayer API 用法以直接访问属性"
  - version: 7.5.9
    date: 2025-12-30
    changes: "添加 init 命令"
  - version: 7.5.6
    date: 2025-12-27
    changes: "更新布局和处理404"
  - version: 6.1.5
    date: 2025-10-03
    changes: "更新文档"
  - version: 5.8.2
    date: 2025-09-04
    changes: "添加 React Router v7 支持"
author: aymericzip
---

# 使用 Intlayer 翻译您的 React Router v7 网站

为 React Router v7 应用添加 Intlayer：每种语言一个 URL（`/about`、`/fr/about`）、翻译后的页面和元数据，以及语言切换器。内容由 TypeScript 提供类型。

每个步骤都涵盖基于配置的路由（`routes.ts`）和基于文件系统的路由（`@react-router/fs-routes`）。

## 目录

<TOC/>

## 为什么选择 Intlayer 而不是其他方案？

Intlayer 与 `react-i18next` 和 `i18next` 的不同之处：

<AccordionGroup>
<Accordion header="完整的 React Router 覆盖">

Intlayer 经过深度优化，可与 React Router 完美配合，提供**语言环境感知路由**、**用于语言环境检测的中间件**以及扩展国际化 (i18n) 所需的全部功能。

</Accordion>
<Accordion header="打包体积 (Bundle Size)">

页面只加载其组件用到的内容，而不是整个 JSON 文件。这样可以减小打包体积和页面大小。

</Accordion>
<Accordion header="可维护性">

将应用程序内容与组件就近维护在相应作用域内，**极大提升了大体量应用的可维护性**。您可以直接复制或删除单个功能目录，而无需承担检查整个全局内容代码库的认知负担。此外，Intlayer 提供 **完整的 TypeScript 类型支持**，确保内容的准确性与安全性。

</Accordion>
<Accordion header="AI Agent 支持">

内容就近组织 (Co-location) **显著减少了大型语言模型 (LLM) 所需的上下文**。Intlayer 还配备了一套完整工具链，例如用于检测缺失翻译的 **CLI**、**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)**、**[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)** 以及 **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)**，让 AI 智能体的开发体验 (DX) 更加流畅丝滑。

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)
- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)

</Accordion>
<Accordion header="自动化">

`intlayer fill` 使用您选择的 LLM 翻译缺失的内容，也可在 CI/CD 中运行：您只需向 AI 服务商付费。编译器会提取组件中的文本，Intlayer Studio 则在后台翻译：

- [Web 平台](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

</Accordion>
<Accordion header="性能表现 (Performance)">

将大型 JSON 文件全局挂载到各个组件容易导致渲染性能下降与响应迟滞。Intlayer 会在构建阶段自动优化内容加载。

</Accordion>
<Accordion header="赋能非技术人员协同扩展 (Scaling with non-dev)">

Intlayer 不仅仅是一个简单的 i18n 解决方案。它还提供了 **支持自托管的[可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)** 以及 **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)**。借此，您可以 **实时** 管理多语言内容，让译者、文案及团队其他成员实现无缝协作。内容可存储在本地和/或远程服务器上。

- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

</Accordion>
</AccordionGroup>

![TanStack Start（React）上 gzip 后的库体积：react-intlayer 为 4.8 KiB，lingui 为 3.7，use-intl 为 13.0，react-i18next 为 20.0](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

在 TanStack Start 上使用同一个 `react-intlayer` 包测得（[基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/tanstack.md)）。逐项功能对比请参阅[为什么选择 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/interest_of_intlayer.md)。

## 在 React Router v7 应用中设置 Intlayer 的分步指南

<Tabs defaultTab="video">
  <Tab label="视频" value="video">

<iframe title="How to translate a React Router v7 app using Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="代码 (基于配置)" value="code-config">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-router-v7-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - 如何使用 Intlayer 实现应用国际化 (基于配置)"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="代码 (基于文件系统的路由)" value="code-fs">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-router-v7-fs-routes-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - 如何使用 Intlayer 实现应用国际化 (基于文件系统的路由)"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="演示 (基于配置)" value="demo">

<iframe
  src="https://react-router-v7.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="演示 Intlayer React Router v7 Template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

请在 GitHub 上查看[基于配置的路由模板](https://github.com/aymericzip/intlayer-react-router-v7-template)或[基于文件系统的路由模板](https://github.com/aymericzip/intlayer-react-router-v7-fs-routes-template)。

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

- 安装适合你技术栈的 Intlayer 包
- 创建配置文件 `intlayer.config.ts`
- 将 Intlayer 类型添加到 `tsconfig.json`，并将 `.intlayer` 添加到 `.gitignore`
- 将 `intlayer()` 插件添加到 `vite.config.ts`
- 如果你的项目使用 ESLint、oxlint 或 Prettier，注册 Intlayer 的 lint 和 Prettier 插件

使用 `--interactive` 时，它还会询问 locale 在 URL 中如何呈现、你如何声明内容，然后让你添加可选工具：AI 翻译、GitHub Actions 工作流、智能体 skills、MCP 服务器、VS Code 扩展和 Studio。

> AI 智能体和 CI 任务无法回答交互式提问：请不带 `--interactive` 运行 `npx intlayer init`。

该命令会跳过已经设置好的部分，因此可以放心重复运行。所有选项和子命令请参阅 [`init` 命令参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md)。

- [`init` 命令参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md)

如果你运行了 `init`，第 2 到 4 步已经完成：检查生成的文件，并在 `intlayer.config.ts` 中添加你的 locale，然后继续第 5 步。

</Step>
<Step number={2} title="安装 Intlayer 包">

使用你的包管理器安装这些包：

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

- **intlayer**

  核心包，提供国际化工具，用于配置管理、翻译、[内容声明](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)、转译和 [CLI 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)。

- **react-intlayer**
  将 Intlayer 与 React 应用集成的包。它为 React 国际化提供了上下文 Provider 和 Hook。

- **vite-intlayer**
  包括用于将 Intlayer 与 [Vite bundler](https://vite.dev/guide/why.html#why-bundle-for-production) 集成的 Vite 插件，以及用于检测用户首选区域设置、管理 cookie 和处理 URL 重定向的中间件。

</Step>
<Step number={3} title="配置您的项目">

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

### 架构

在此架构中，路由在 `app/routes.ts` 中以编程方式定义，并带有可选的 `/:locale?` 动态段。本地化页面、布局和内容声明都组织在 `app/` 目录下：

```bash
.
├── app
│   ├── components
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   ├── localized-link.tsx
│   │   ├── navbar.content.ts
│   │   └── navbar.tsx
│   ├── hooks
│   │   ├── useI18nHTMLAttributes.tsx
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── about
│   │   │   ├── page.content.ts
│   │   │   └── page.tsx
│   │   ├── page.content.ts
│   │   └── page.tsx
│   ├── root.tsx                      # Root layout for IntlayerProvider
│   └── routes.ts                     # Route definition file
├── intlayer.config.ts
├── package.json
├── react-router.config.ts
├── tsconfig.json
└── vite.config.ts
```

### 配置

声明应用支持的语言：

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

### 架构

`flatRoutes` 从文件名中读取路由：点号分隔两个 URL 段，`($locale)` 是可选的语言环境：

```bash
.
├── app
│   ├── components
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   ├── localized-link.tsx
│   │   ├── navbar.content.ts
│   │   └── navbar.tsx
│   ├── hooks
│   │   ├── useI18nHTMLAttributes.tsx
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── ($locale)._index.content.ts
│   │   ├── ($locale)._index.tsx
│   │   ├── ($locale).about.content.ts
│   │   └── ($locale).about.tsx
│   ├── root.tsx                      # Root layout for IntlayerProvider
│   └── routes.ts                     # Route definition file using flatRoutes
├── intlayer.config.ts
├── package.json
├── react-router.config.ts
├── tsconfig.json
└── vite.config.ts
```

### 配置

声明应用支持的语言：

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

</Tab>
</Tabs>

> 通过此配置文件，您可以设置本地化的 URL、中间件重定向、cookie 名称、内容声明的位置和扩展名，禁用控制台中的 Intlayer 日志等。有关可用参数的完整列表，请参阅[配置文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)。

- [配置文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)

</Step>
<Step number={4} title="在您的 Vite 配置中集成 Intlayer">

添加 `intlayer()` 插件：

```typescript fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [reactRouter(), intlayer()],
});
```

> `intlayer()` Vite 插件用于将 Intlayer 与 Vite 集成。它确保构建内容声明文件并在开发模式下监控它们。它在 Vite 应用程序中定义 Intlayer 环境变量。此外，它提供别名以优化性能。

</Step>
<Step number={5} title="配置 React Router v7 Routes">

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

每条路由都以可选的 `/:locale?` 段开头：

```typescript fileName="app/routes.ts"
import { route, type RouteConfig } from "@react-router/dev/routes";

export default [
  route("/:locale?", "routes/page.tsx"), // 本地化主页
  route("/:locale?/about", "routes/about/page.tsx"), // 本地化关于页面
] satisfies RouteConfig;
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

让 `flatRoutes` 读取文件名：

```typescript fileName="app/routes.ts"
import type { RouteConfig } from "@react-router/dev/routes";
import { flatRoutes } from "@react-router/fs-routes";

const routes: RouteConfig = flatRoutes({
  // Ignore content declaration files from being treated as routes
  ignoredRouteFiles: ["**/*.content.*"],
});

export default routes;
```

> The `flatRoutes` function from `@react-router/fs-routes` enables file-system based routing, where the file structure in the `routes/` directory determines your application's routes. The `ignoredRouteFiles` option ensures that Intlayer content declaration files (`.content.ts`, etc.) are not treated as route files.

</Tab>
</Tabs>

</Step>
<Step number={6} title="创建根布局">

根 loader 从 URL 中读取语言环境，`Layout` 再将其传给 `IntlayerProvider`。

#### 根布局

```tsx fileName="app/root.tsx"
import { getLocaleFromPath } from "intlayer";
import { IntlayerProvider } from "react-intlayer";
import {
  data,
  Links,
  Meta,
  Scripts,
  ScrollRestoration,
  useLoaderData,
} from "react-router";
import type { Route } from "./+types/root";

// ... Unchanged App, links and ErrorBoundary code

export async function loader({ request }: Route.LoaderArgs) {
  const locale = getLocaleFromPath(request.url);

  if (!locale) {
    throw data("Language not supported", { status: 404 });
  }

  return { locale };
}

export function Layout({
  children,
}: { children: React.ReactNode } & Route.ComponentProps) {
  const data = useLoaderData<typeof loader>();
  const { locale } = data ?? {};

  return (
    <html lang={locale}>
      <head>
        <meta charSet="utf-8" />
        <meta content="width=device-width, initial-scale=1" name="viewport" />
        <Meta />
        <Links />
      </head>
      <body>
        <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
```

</Step>
<Step number={7} title="声明您的内容">

在页面旁边的文件中，用每种语言声明页面的文本：

```tsx fileName="app/routes/[lang]/page.content.ts"
import { t, type Dictionary } from "intlayer";

const pageContent = {
  key: "page",
  content: {
    title: t({
      zh: "欢迎来到 React Router v7 + Intlayer",
      en: "Welcome to React Router v7 + Intlayer",
      es: "Bienvenido a React Router v7 + Intlayer",
      fr: "Bienvenue sur React Router v7 + Intlayer",
    }),
    description: t({
      zh: "使用 React Router v7 和 Intlayer 轻松构建多语言应用程序。",
      en: "Build multilingual applications with ease using React Router v7 and Intlayer.",
      es: "Cree aplicaciones multilingües fácilmente usando React Router v7 y Intlayer.",
      fr: "Créez des applications multilingues facilement avec React Router v7 et Intlayer.",
    }),
    aboutLink: t({
      zh: "了解我们",
      en: "Learn About Us",
      es: "Aprender Sobre Nosotros",
      fr: "En savoir plus sur nous",
    }),
    homeLink: t({
      zh: "首页",
      en: "Home",
      es: "Inicio",
      fr: "Accueil",
    }),
  },
} satisfies Dictionary;

export default pageContent;
```

> 你的内容声明可以定义在应用的任何位置：项目中所有 `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` 文件都会被读取。如需限制搜索范围，请使用[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)。

> 使用基于文件系统的路由时，请将此文件命名为 `app/routes/($locale)._index.content.ts`。

> 有关更多详细信息，请参阅[content 声明文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)。

- [content 声明文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)

</Step>
<Step number={8} title="创建本地化感知的组件">

三种方式任选其一：一个小组件（最轻量）、`localize()`（保留路由器的类型）或 插件的 `navigation` 选项（无需修改 import，适合现有应用）。

<Tabs group="localized-link">
  <Tab label="组件" value="component">

一个使用 `localizeHref` 本地化目标地址的组件：

```tsx fileName="app/components/localized-link.tsx"
import { localizeHref } from "intlayer";
import { useLocale } from "react-intlayer";
import { Link, type LinkProps } from "react-router";

export const LocalizedLink = ({ to, ...props }: LinkProps) => {
  const { locale } = useLocale();

  return <Link {...props} to={localizeHref(to, locale)} />;
};
```

- 外部链接、相对路径（`#faq`、`../`）和文件（`/logo.png`）保持不变。

在代码中，以同样的方式本地化目标地址。使用下面的 hook，`navigate("/about")` 会跳转到 `/fr/about`：

```tsx fileName="app/hooks/useLocalizedNavigate.ts"
import { localizeHref } from "intlayer";
import { useLocale } from "react-intlayer";
import { type NavigateOptions, type To, useNavigate } from "react-router";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return (to: To, options?: NavigateOptions) =>
    navigate(localizeHref(to, locale), options);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

用 `localize` 包裹 `Link` (`react-router`)：它的 props 和类型保持不变，内部 URL 会按当前语言本地化。法语用户点击 `/about` 时会进入 `/fr/about`。

```tsx fileName="app/components/localized-link.tsx"
import { localize } from "react-intlayer/navigation";
import { Link } from "react-router";

export const LocalizedLink = localize(Link);
```

- 外部链接、相对路径（`#faq`、`../`）和文件（`/logo.png`）保持不变。
- 传入 `locale` 即可链接到其他语言：`<LocalizedLink to="/about" locale="es">` 会链接到 `/es/about`。

`localize` 也可以包裹导航 hooks。使用下面的 hook，`navigate("/about")` 会跳转到 `/fr/about`：

```tsx fileName="app/hooks/useLocalizedNavigate.ts"
import { localize } from "react-intlayer/navigation";
import { useNavigate } from "react-router";

export const useLocalizedNavigate = localize(useNavigate);
```

  </Tab>
  <Tab label="插件" value="plugin">

`navigation` 选项在构建时仅在你的代码中本地化 `Link`, `NavLink`, `Navigate`, `useNavigate` (`react-router`)：import 保持不变，`<Link to="/about">` 会跳转到 `/fr/about`。

```ts fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { reactRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [reactRouter(), intlayer({ navigation: reactRouterNavigation() })],
});
```

使用插件时，链接会跟随当前语言。指向其他语言的链接（例如语言切换器中的链接）请使用 `localize()` 及其 `locale` prop（上一个标签页）。

  </Tab>
</Tabs>

</Step>
<Step number={9} title="在你的页面中使用 Intlayer">

在组件中用 `useIntlayer` 读取内容，在 `meta` 中用 `getIntlayer` 读取。借助 `validatePrefix`，对于您不支持的语言（例如 `/xx`），loader 会返回 404。

#### 本地化主页

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

```tsx fileName="app/routes/page.tsx"
import { getIntlayer, validatePrefix } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { data } from "react-router";

import { LocalizedLink } from "~/components/localized-link";
import type { Route } from "./+types/page";

export const loader = ({ params }: Route.LoaderArgs) => {
  const { locale } = params;

  const { isValid } = validatePrefix(locale);

  if (!isValid) {
    throw data("Locale not supported", { status: 404 });
  }
};

export const meta: Route.MetaFunction = ({ params }) => {
  const content = getIntlayer("page", params.locale);

  return [
    { title: content.title },
    { content: content.description, name: "description" },
  ];
};

export default function Page() {
  const { title, description, aboutLink } = useIntlayer("page");

  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
      <nav>
        <LocalizedLink to="/about">{aboutLink}</LocalizedLink>
      </nav>
    </div>
  );
}
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

```tsx fileName="app/routes/($locale)._index.tsx"
import { getIntlayer, validatePrefix } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { data } from "react-router";

import { LocalizedLink } from "~/components/localized-link";
import type { Route } from "./+types/($locale)._index";

export const loader = ({ params }: Route.LoaderArgs) => {
  const { locale } = params;

  const { isValid } = validatePrefix(locale);

  if (!isValid) {
    throw data("Locale not supported", { status: 404 });
  }
};

export const meta: Route.MetaFunction = ({ params }) => {
  const content = getIntlayer("page", params.locale);

  return [
    { title: content.title },
    { content: content.description, name: "description" },
  ];
};

export default function Page() {
  const { title, description, aboutLink } = useIntlayer("page");

  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
      <nav>
        <LocalizedLink to="/about">{aboutLink}</LocalizedLink>
      </nav>
    </div>
  );
}
```

</Tab>
</Tabs>

> 了解更多关于 `useIntlayer` hook 的信息，请参考[文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/react-intlayer/useIntlayer.md)。

- [useIntlayer Hook 文档 | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/react-intlayer/useIntlayer.md)

> 如果你的应用已经存在，你可以使用 [Intlayer 编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)以及[提取命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md)，在一秒内转换数千个组件。

- [Intlayer 编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)
- [提取命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md)

</Step>
<Step number={10} title="创建语言切换器组件">

每个链接都会以另一种语言打开当前页面，`setLocale` 会保存选择以供下次访问使用。该组件读取一个名为 `locale-switcher` 的内容文件，其中只有一个字段 `localeSwitcherLabel`：

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

```tsx fileName="app/components/locale-switcher.tsx"
import type { FC } from "react";

import {
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
  getPathWithoutLocale,
  defaultLocale,
} from "intlayer";
import { useIntlayer, useLocale } from "react-intlayer";
import { Link, useLocation } from "react-router";

export const LocaleSwitcher: FC = () => {
  const { localeSwitcherLabel } = useIntlayer("locale-switcher");
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeItem) => (
        <li key={localeItem}>
          <Link
            aria-current={localeItem === locale ? "page" : undefined}
            aria-label={`${localeSwitcherLabel.value} ${getLocaleName(localeItem)}`}
            onClick={() => setLocale(localeItem)}
            to={getLocalizedUrl(pathWithoutLocale, localeItem)}
          >
            <span>
              {/* 语言环境代码 - 例如 FR */}
              {localeItem}
            </span>
            <span>
              {/* 用当前语言环境表示的语言 - 例如当前语言环境设置为 Locales.SPANISH 时的 Francés */}
              {getLocaleName(localeItem, locale)}
            </span>
            <span dir={getHTMLTextDir(localeItem)} lang={localeItem}>
              {/* 用其自身语言环境表示的语言 - 例如 Français */}
              {getLocaleName(localeItem)}
            </span>
            <span dir="ltr" lang={defaultLocale}>
              {/* 用英文表示的语言 - 例如 French */}
              {getLocaleName(localeItem, defaultLocale)}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
};
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

```tsx fileName="app/components/locale-switcher.tsx"
import type { FC } from "react";

import {
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
  getPathWithoutLocale,
  defaultLocale,
} from "intlayer";
import { useIntlayer, useLocale } from "react-intlayer";
import { Link, useLocation } from "react-router";

export const LocaleSwitcher: FC = () => {
  const { localeSwitcherLabel } = useIntlayer("locale-switcher");
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeItem) => (
        <li key={localeItem}>
          <Link
            aria-current={localeItem === locale ? "page" : undefined}
            aria-label={`${localeSwitcherLabel.value} ${getLocaleName(localeItem)}`}
            onClick={() => setLocale(localeItem)}
            reloadDocument // Reload the page to apply the new locale
            to={getLocalizedUrl(pathWithoutLocale, localeItem)}
          >
            <span>
              {/* 语言环境代码 - 例如 FR */}
              {localeItem}
            </span>
            <span>
              {/* 用当前语言环境表示的语言 - 例如当前语言环境设置为 Locales.SPANISH 时的 Francés */}
              {getLocaleName(localeItem, locale)}
            </span>
            <span dir={getHTMLTextDir(localeItem)} lang={localeItem}>
              {/* 用其自身语言环境表示的语言 - 例如 Français */}
              {getLocaleName(localeItem)}
            </span>
            <span dir="ltr" lang={defaultLocale}>
              {/* 用英文表示的语言 - 例如 French */}
              {getLocaleName(localeItem, defaultLocale)}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
};
```

</Tab>
</Tabs>

> 了解更多关于 `useLocale` hook 的信息，请参考[文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/react-intlayer/useLocale.md)。

- [useLocale Hook 文档 | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/react-intlayer/useLocale.md)

</Step>
<Step number={11} title="添加 HTML 属性管理">

当语言切换时，这个 hook 会更新 `<html>` 标签上的 `lang` 和 `dir`。`dir` 对阿拉伯语等从右向左书写的语言很重要：

```tsx fileName="app/hooks/useI18nHTMLAttributes.tsx"
import { getHTMLTextDir } from "intlayer";
import { useEffect } from "react";
import { useLocale } from "react-intlayer";

export const useI18nHTMLAttributes = () => {
  const { locale } = useLocale();

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = getHTMLTextDir(locale);
  }, [locale]);
};
```

在 `app/root.tsx` 的 `App` 组件中调用它：

```tsx fileName="app/root.tsx"
import { Outlet } from "react-router";
import { useI18nHTMLAttributes } from "./hooks/useI18nHTMLAttributes";

export default function App() {
  useI18nHTMLAttributes();

  return <Outlet />;
}
```

</Step>
<Step number={12} title="添加中间件">

从 v9 开始，`intlayer()` 插件内置了代理。对于不带语言环境的 URL，它会先读取语言环境 cookie，再读取浏览器语言，然后重定向到正确的语言。使用 `ignore` 可以排除您的 API 路由。代理从 URL 读取语言区域并设置语言 cookie。如果未检测到任何语言，则重定向到默认语言。

> `react-router-serve` 不会运行代理：本地化 URL 仍然有效，但访问者不会被重定向。如需在生产环境中也重定向访问者，请使用 Nitro 构建，其中已包含代理。在您自己的 Node.js 服务器上，将 `vite-intlayer` 中的 [`createIntlayerProxyHandler()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/vite-intlayer/intlayerProxy.md) 挂载为中间件，并把该包移到 `dependencies`。

> 如需关闭，请在 `intlayer.config.ts` 中将 `routing.enableProxy` 设为 `false`。单独注册 `intlayerProxy()` 是可选的：保留它是为了向后兼容，以及满足需要控制插件顺序的配置。

- [v9 发布说明](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/releases/v9.md)

```typescript {10,11,12} fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    reactRouter(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

</Step>
<Step number={13} title="提取组件的内容" isOptional={true}>

如果你有一个现有的代码库，转换数千个文件可能很耗时。

`intlayer extract` 会从组件中提取文本，并在每个组件旁边写入一个 `.content` 文件。编译器会在每次构建时执行同样的操作。

- [编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)
- [提取器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md)

相关选项位于 `intlayer.config.ts` 的 `compiler` 部分：

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... 其余配置
  compiler: {
    /**
     * 指示编译器是否应该被启用。
     */
    enabled: true,

    /**
     * 指示组件在转换后是否应该被保存。
     *
     * - 如果为 `true`，编译器将重新将组件文件写入磁盘。因此转换将是永久的，编译器将跳过下一个过程的转换。这样，编译器可以转换应用，然后可以删除它。
     *
     * - 如果为 `false`，编译器仅在构建输出中注入 `useIntlayer()` 函数调用，并保持基础代码库完整。转换仅在内存中完成。
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value='提取命令'>

运行提取器来转换你的组件并提取内容

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

 </Tab>
 <Tab value='Babel 编译器'>

 <Tabs>
 <Tab value='intlayer >= 9'>

> 自 v9 起，`intlayerCompiler` 已包含在 `intlayer` 插件中。因此你不需要手动添加它。

 </Tab>
 <Tab value='intlayer < 9'>

更新你的 `vite.config.ts` 以包含 `intlayerCompiler` 插件：

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer, intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(),
    intlayerCompiler(), // 添加编译器插件
  ],
});
```

 </Tab>
 </Tabs>

构建你的应用程序来转换你的组件并提取内容

```bash packageManager="npm"
npm run build # 或 npm run dev
```

```bash packageManager="pnpm"
pnpm run build # 或 pnpm run dev
```

```bash packageManager="yarn"
yarn build # 或 yarn dev
```

```bash packageManager="bun"
bun run build # 或 bun run dev
```

 </Tab>
</Tabs>

</Step>

</Steps>

## 配置 TypeScript

Intlayer uses module augmentation to get benefits of TypeScript and make your codebase stronger.引入生成的类型，即可为您的内容获得自动补全和类型错误提示。

`intlayer init` 会自动完成此设置：

```json5 fileName="tsconfig.json"
{
  // ... your existing configurations
  include: [
    // ... your existing includes
    ".intlayer/**/*.ts", // Include the auto-generated types
  ],
}
```

## Git 配置

`.intlayer` 文件夹由您的内容文件生成，因此不要将其纳入 Git。

`intlayer init` 会自动完成此设置：

```plaintext fileName=".gitignore"
# 忽略 Intlayer 生成的文件
.intlayer
```

## VS Code 插件

为了提升使用 Intlayer 的开发体验，您可以安装官方的 **Intlayer VS Code 插件**。

- [在 VS Code 插件市场安装](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![在 Home.tsx 中的 useIntlayer 上按 F12，会打开内容文件 home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

该插件提供以下特性：

- 翻译键的**自动补全**。
- 缺失翻译的**实时错误检测**。
- 翻译内容的**行内悬停预览**。
- 轻松创建和更新翻译的**快速修复操作**。

该扩展还可以提取组件中的文本，并在专用标签页中运行 `build`、`fill` 和 `test`。在其他编辑器中，[LSP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)提供导航和自动补全。

- [Intlayer VS Code 插件文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)

## 深入了解

翻译人员可以直接在运行中的应用里编辑文本，也可以在代码之外的 Intlayer Studio 中编辑：

![可视化编辑器：在应用中选中的文本，侧边面板显示其英语、法语和西班牙语的值](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

## 文档参考

- [Intlayer 文档](https://intlayer.org)
- [React Router v7 文档](https://reactrouter.com/)
- [useIntlayer Hook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/react-intlayer/useIntlayer.md)
- [useLocale Hook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/react-intlayer/useLocale.md)
- [内容声明](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)
- [配置指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)

现在，您的 React Router v7 应用已具备每种语言一个 URL、带类型的内容和语言切换器。

## 常见问题

<FAQ>

<Question title="国际化 React Router v7 应用有哪些不同的解决方案？">

React Router v7 本身不包含消息管理层，因此需要将其与 i18n 库搭配使用：

- **`react-i18next` / `i18next`**：成熟，但默认没有类型，并且按整个命名空间加载。JSON namespace 在运行时加载，还需要把单独的语言检测器接入路由器。
- **`react-intl`** 和 **`Lingui`**：bundle 更轻，有部分类型支持，但目录仍然是集中式的。它们使用 ICU 消息，并带有提取步骤。
- **`Intlayer`**：内容可放在每个组件旁或[集中管理](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/per-component_vs_centralized_i18n.md)，在构建时编译，提供类型化的 key、本地化路由、sitemap、AI 翻译、可视化编辑器和 Intlayer Studio。

请参阅 [为什么选择 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/interest_of_intlayer.md) 和 [性能基准](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)。

- [为什么选择 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/interest_of_intlayer.md)
- [性能基准](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)

</Question>
<Question title="i18n 会给我的 React Router bundle 体积增加多少？">

在 TanStack Start 上，该库 gzip 后为 4.8 KB，而 `use-intl` 为 13.0 KB，`react-i18next` 为 20.0 KB（[TanStack Start 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/tanstack.md)）。这远小于基于 namespace 的方案：服务端渲染的标记在服务器上解析内容，未使用的键和语言会被剔除。其余部分是您自己的文本：使用[动态字典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/index.md)每次只加载一种语言，并通过 `purge` 选项移除未使用的字段（[bundle 优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)）。

- [动态字典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/index.md)
- [Bundle 体积优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)
- [性能基准](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)

</Question>
<Question title="我可以从 react-i18next 或 react-intl 迁移而无需重写组件吗？">

可以。[兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md)提供与 `i18next`、`react-i18next`、`next-i18next`、`next-intl`、`use-intl`、`react-intl`、`vue-i18n` 和 `Lingui` 相同的 API，但读取的是 Intlayer 字典。您的组件保持不变。如需逐步切换到 `useIntlayer`，请参阅[迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration.md)。只有 import 需要改动。

- [react-i18next 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_react-i18next_to_intlayer.md)
- [i18next 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_i18next_to_intlayer.md)
- [兼容性适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md)

</Question>
<Question title="我可以保留现有的 JSON 翻译文件吗？">

可以。让[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)指向您的 JSON 或 gettext PO 文件，Intlayer 就会在原处读写它们。在 v9 中，请使用 [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-json.md) 和 [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-po.md) 插件。`.content` 文件也可以[按语言](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/per_locale_file.md)拆分。使用 sync JSON 插件时，您的 `/messages/{locale}/{namespace}.json` 文件在两个方向上都仍是唯一数据源。

- [JSON 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-json.md)
- [PO 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-po.md)
- [按语言环境组织的文件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/per_locale_file.md)

</Question>
<Question title="我必须逐个键迁移我的内容吗？">

不需要。[`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md) 会从组件中提取文本，并在每个组件旁边写入一个 `.content` 文件。您只需审查一份 diff，而不必逐条把字符串复制到目录中。本指南第 13 步有详细说明。

[编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)在每次构建时做同样的事。每次改动时，它都会扫描 JSX、TSX、Vue 和 Svelte 源码、生成字典，并通过热模块替换保持同步，因此无需手动维护任何键。

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)

仅在运行时存在的文本（例如 API 消息）仍需声明。编译器还需要区分面向用户的文本与 `className="active"`、状态码这类逻辑，在大型代码库中需要添加少量注解。[extract 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md)由您亲自把关，可以避免这一点。

- [extract 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md)

</Question>
<Question title="有哪些可用的编辑器和 AI 代理工具？">

共有 5 个工具，均为可选：

- **[VS Code 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)**：从 `useIntlayer` 键跳转到声明它的内容文件，从组件中提取内容，并从命令面板或专属的 Intlayer 选项卡运行 build、fill、test、push 和 pull。
- **[LSP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)**：在任何支持 LSP 的编辑器中提供相同的感知能力，支持跳转到定义、查找所有引用、悬停预览翻译值、键和字段的自动补全，以及在键未声明时发出警告。它还可以解析 `i18next`、`react-i18next`、`next-intl` 和 `use-intl` 调用，助力平滑迁移。
- **[MCP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)**：向 Cursor、VS Code、Claude Desktop、Claude Code 和 ChatGPT 公开 Intlayer 文档与 CLI，使 AI 助手能够基于最新文档进行准确回答，并能自行运行 `intlayer fill` 等命令。
- **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)**：针对特定领域的技能（如 `intlayer-config`、`intlayer-cli` 和 `intlayer-content`，以及每个框架对应的专属技能），教导 AI 代理您的路由配置和内容节点类型。
- **[ESLint 插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/eslint.md)**：`no-raw-text` 规则标记硬编码字符串，并提供针对静态字典键和未使用内容的额外规则。

</Question>
<Question title="如何在路由中添加语言环境段 (locale segment)？">

让路由以 `/:locale?` 开头；如果使用基于文件系统的路由，则将文件命名为 `($locale).about.tsx`（步骤 5）。在 loader 中，可以用 `validatePrefix` 为不支持的语言返回 404（步骤 9）。`getLocalizedUrl` 会把任意路径改写为目标语言，而 404 可避免渲染重复页面。

</Question>
<Question title="我必须在 URL 中包含语言环境吗？">

不需要。`routing.mode` 接受 `"prefix-no-default"`（默认值：`/about` 和 `/fr/about`）、`"prefix-all"`、`"no-prefix"` 和 `"search-params"`。每种语言也可以有[自己的域名](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/custom_domains.md)。无论哪种情况，`getMultilingualUrls` 都会生成 `hreflang` 链接。请参阅[配置](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)。`prefix-all` 生成 `/en/about`，`search-params` 生成 `/about?locale=fr`，`no-prefix` 则根据 cookie、请求头或域名确定语言。`routing.domains` 将语言映射到对应域名。所有模式下语言区域都会保存在 cookie 中。

- [配置参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)

</Question>
<Question title="它是否适用于带有 SSR 和 loaders 的 React Router 框架模式？">

是的。内容包含在服务器发送的 HTML 中。在 loader 或 action 中，将 `params.locale` 传给 `getIntlayer`，就像步骤 9 中的 `meta` 那样。在客户端导航时，`LocalizedLink` 会保持当前语言。当前语言区域在 loader 和 action 中可用，因此服务器数据与页面在同一过程中完成本地化，客户端导航无需整页刷新即可保持语言。

</Question>
<Question title="如何为 SEO 添加 hreflang 标签？">

使用 `getMultilingualUrls` 生成 URL，并连同一个 `x-default` 条目从路由的 `meta` 函数中返回。对于站点地图，`generateSitemap` 会写入相同的链接。使用 `route("/sitemap.xml", "routes/sitemap.ts")` 声明它的路由。

</Question>
<Question title="如何构建停留在当前页面的语言切换器？">

使用 `getPathWithoutLocale` 从当前路径中移除语言环境，然后将路径传给 `getLocalizedUrl`（步骤 10）。如需保留查询字符串，请将 `useLocation` 中的 `search` 追加到路径。如需保持滚动位置，请为 `Link` 添加 `preventScrollReset`。用户停留在同一页面，而不是跳回首页。`useLocale` 返回当前语言区域和可用语言区域。

</Question>
<Question title="如何使用 AI 自动翻译应用？">

运行 [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/fill.md)。它使用您自己的 AI 提供商和 API 密钥翻译缺失的内容。在 [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/CI_CD.md) 中，添加 `--git-diff` 可以只翻译分支上有改动的内容。

- [fill 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/fill.md)
- [CI/CD 集成](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/CI_CD.md)

</Question>
<Question title="Intlayer 是否支持复数、性别和富文本？">

支持：包括 [复数形式](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/plurial.md)、[基于性别的内容](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/gender.md)、条件渲染、插值用的 [插入内容 (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/insertion.md)、用于长文本的 [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/markdown.md)，以及用于数字、日期和货币的 [格式化工具](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/formatters.md)。

- [复数形式](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/plurial.md)
- [基于性别的内容](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/gender.md)
- [插入内容 (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/markdown.md)
- [格式化工具](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/formatters.md)

</Question>
<Question title="翻译人员如何无需接触代码即可编辑内容？">

在[可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)中，他们点击运行中应用里的文本进行修改，改动会写入您的内容文件。在 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) 中，内容在代码之外管理，[Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/live-sync.md) 无需部署即可更新应用。可视化编辑器可以部署在您自己的基础设施上。

- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

</Question>
<Question title="可视化编辑器的成本是多少？如果我不需要它，会不会显得多余？">

如果未进行配置，Intlayer [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)对您的应用程序是 **零成本** 的。额外的逻辑仅在显式启用并在需要时才会加载。

- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)

即使启用，其开销也极其轻量（仅在激活时动态加载 +5 kB），因为主要逻辑由 [studio.intlayer.org](https://studio.intlayer.org) 上的服务端编辑器或通过 `intlayer-editor` 软件包进行处理。如果您只需要一个无需可视化编辑的简单翻译方案，Intlayer 不会给您的应用带来任何额外负担。

</Question>
<Question title="Intlayer 是免费且开源的吗？">

是的，采用 Apache 2.0 许可证，商业项目也可使用。这包括库、CLI、编译器和可视化编辑器。托管版 Intlayer Studio 是可选的付费服务，您也可以[自行托管](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)。

- [自托管](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)

</Question>

</FAQ>
