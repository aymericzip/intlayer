---
createdAt: 2026-04-24
updatedAt: 2026-12-23
priority: 9
title: "Astro + Solid (1 & 2) i18n - 翻译你的应用的完整指南"
description: "在使用 Solid 岛屿的 Astro 中配置 Intlayer：翻译后的组件、本地化路由和 hreflang，以及按组件的类型化内容。"
keywords:
  - 国际化
  - 文档
  - Intlayer
  - Astro
  - Solid
  - i18n
  - JavaScript
slugs:
  - doc
  - environment
  - astro
  - solid
applicationTemplate: https://github.com/aymericzip/intlayer-astro-template
applicationShowcase: https://astro.intlayer.org
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "使用内容规则取代 `contentDir` 和 `compiler.output`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "新增本地化链接：`localizeHref`、`localize` 和 `navigation` 选项"
  - version: 9.11.0
    date: 2026-12-08
    changes: "为代码示例添加 Solid 2 / Solid 1 标签页"
  - version: 9.8.2
    date: 2026-11-18
    changes: "说明对 Solid 1 和 Solid 2 的支持"
  - version: 9.5.5
    date: 2026-09-19
    changes: "在 Astro 页面中使用 astro-intlayer 的 useIntlayer / useLocale Hook"
  - version: 8.9.0
    date: 2026-05-04
    changes: "更新 Solid useIntlayer API 用法以直接访问属性"
  - version: 8.7.7
    date: 2026-04-24
    changes: "Astro + Solid 的初始文档"
author: aymericzip
---

# 使用 Intlayer 翻译您的 Astro + Solid 网站

<Tabs defaultTab="code">
  <Tab label="代码" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-astro-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - 如何使用 Intlayer 国际化您的应用程序"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="演示" value="demo">

<iframe
  src="https://astro.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="演示 - intlayer-astro-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## 目录

<TOC/>

## 为什么选择 Intlayer 而不是其他方案？

与“astro-i18n”或“i18next”等主要解决方案相比，Intlayer是一个具有集成优化的解决方案，例如：

<AccordionGroup>
<Accordion header="Full Astro coverage">

Intlayer 经过优化，可与 Astro 完美配合，提供**多语言路由**、**站点地图**以及扩展国际化 (i18n) 所需的所有功能。

</Accordion>
<Accordion header="打包体积 (Bundle Size)">

页面只加载自己用到的内容，而不是整个 JSON 文件。Intlayer 可帮助您**将 bundle 和页面体积减少多达 50%**。

</Accordion>
<Accordion header="可维护性">

按组件划分的内容**更易维护**：复制或删除某个功能文件夹时，无需检查整个内容代码库。内容还是**完全类型化**的。这在大型应用中尤为重要。

</Accordion>
<Accordion header="AI Agent 支持">

内容就近组织 (Co-location) **显著减少了大型语言模型 (LLM) 所需的上下文**。Intlayer 还配备了一套完整工具链，例如用于检测缺失翻译的 **CLI**、**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)**、**[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)** 以及 **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)**，让 AI 智能体的开发体验 (DX) 更加流畅丝滑。

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)
- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)

</Accordion>
<Accordion header="自动化">

在 CI/CD 流水线中，使用您自选的 LLM（直接基于您自有的 AI 提供商 API 计费）实现自动化翻译。Intlayer 还提供了可自动提取内容的 **编译器**，并配备了 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) 以便在后台管理系统中执行翻译。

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

## 在 Astro + Solid 中配置 Intlayer 的分步指南

在 GitHub 上查看[应用程序模板](https://github.com/aymericzip/intlayer-astro-template)。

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
- 将 `intlayer()` 集成添加到 `astro.config.mjs`
- 如果你的项目使用 ESLint、oxlint 或 Prettier，注册 Intlayer 的 lint 和 Prettier 插件

使用 `--interactive` 时，它还会询问 locale 在 URL 中如何呈现、你如何声明内容，然后让你添加可选工具：AI 翻译、GitHub Actions 工作流、智能体 skills、MCP 服务器、VS Code 扩展和 Studio。

> AI 智能体和 CI 任务无法回答交互式提问：请不带 `--interactive` 运行 `npx intlayer init`。

该命令会跳过已经设置好的部分，因此可以放心重复运行。所有选项和子命令请参阅 [`init` 命令参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md)。

- [`init` 命令参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md)

如果你运行了 `init`，第 2 到 4 步已经完成：检查生成的文件，并在 `intlayer.config.ts` 中添加你的 locale，然后继续第 5 步。

</Step>
<Step number={2} title="安装 Intlayer 包">

使用你的包管理器安装这些包：

<Tabs group="solid-version">
<Tab label="Solid 2" value="solid-2">

`@astrojs/solid-js` 8 及更高版本运行于 Solid 2，并需要 `@solidjs/web`：

```bash packageManager="npm"
npm install intlayer astro-intlayer solid-js @solidjs/web solid-intlayer @astrojs/solid-js
```

```bash packageManager="pnpm"
pnpm add intlayer astro-intlayer solid-js @solidjs/web solid-intlayer @astrojs/solid-js
```

```bash packageManager="yarn"
yarn add intlayer astro-intlayer solid-js @solidjs/web solid-intlayer @astrojs/solid-js
```

```bash packageManager="bun"
bun add intlayer astro-intlayer solid-js @solidjs/web solid-intlayer @astrojs/solid-js
```

</Tab>
<Tab label="Solid 1" value="solid-1">

Solid 1 需要 `@astrojs/solid-js` 7：

```bash packageManager="npm"
npm install intlayer astro-intlayer solid-js@1 solid-intlayer @astrojs/solid-js@7
```

```bash packageManager="pnpm"
pnpm add intlayer astro-intlayer solid-js@1 solid-intlayer @astrojs/solid-js@7
```

```bash packageManager="yarn"
yarn add intlayer astro-intlayer solid-js@1 solid-intlayer @astrojs/solid-js@7
```

```bash packageManager="bun"
bun add intlayer astro-intlayer solid-js@1 solid-intlayer @astrojs/solid-js@7
```

</Tab>
</Tabs>

- **intlayer**
  核心软件包，提供用于配置管理、翻译、[内容声明](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)、编译和 [CLI 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)的国际化工具。

- **astro-intlayer**
  包含用于将 Intlayer 与 [Vite 打包器](https://vite.dev/guide/why.html#why-bundle-for-production) 集成的 Astro 集成插件、将每个请求的语言环境解析到 `Astro.locals.intlayer` 的中间件，以及 `useIntlayer` / `useDictionary` / `useLocale` Hook。相同的导入路径在 `.astro` frontmatter 中解析为服务端实现，在 `<script>` 块中解析为客户端实现（由 `vanilla-intlayer` 支持）。

- **solid-js**
  核心 Solid 软件包。

- **solid-intlayer**
  面向 Solid 应用的 Intlayer：提供 `IntlayerProvider` 以及 `useIntlayer` / `useLocale` 原语。

> `solid-intlayer` 使用同一个包和同一套 API 同时支持 Solid 1.9 和 Solid 2。它会在运行时检测已安装的 `solid-js` 版本，而 Solid 的 Vite 插件会使用你应用自身的 Solid 运行时编译它的组件（通过 `solid` 导出条件）。无需任何配置。

- **@astrojs/solid-js**
  官方 Astro 集成，允许使用 Solid 组件岛 (islands)。

</Step>
<Step number={3} title="配置您的项目">

### 架构

在 `astro.config.ts` 中注册的 `intlayer()` 集成会构建您的字典，并添加一个中间件，把每个请求的 locale 放到 `Astro.locals.intlayer` 上。页面位于 rest 段 `src/pages/[...locale]/` 下：默认 locale 没有前缀，其他每个 locale 都有自己的 URL。`.astro` 文件通过 `useIntlayer` / `useLocale` 读取内容，内容声明与组件一起放在 `src/` 中。Solid 岛屿（`src/components/solid/SolidIsland.tsx`）以 prop 形式接收服务器检测到的语言环境，并将其交给 `solid-intlayer` 处理交互部分。

```bash
.
├── src
│   ├── app.content.tsx               # App content declaration
│   ├── components
│   │   └── solid
│   │       ├── LocaleSwitcher.tsx    # Locale switcher rendered inside the island
│   │       ├── SolidIsland.tsx       # Solid island wrapping the tree in IntlayerProvider
│   │       └── LocalizedLink.tsx
│   ├── lib
│   │   └── localizedNavigate.ts
│   └── pages
│       ├── [...locale]
│       │   └── index.astro           # Localized page mounting the island
│       ├── robots.txt.ts             # robots.txt endpoint
│       └── sitemap.xml.ts            # Localized sitemap endpoint
├── astro.config.ts                   # Astro config with the intlayer() and solid() integrations
├── intlayer.config.ts
├── package.json
└── tsconfig.json
```

### 配置

创建一个配置文件来定义您的应用程序语言：

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // 您的其他语言
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

> 通过此配置文件，您可以配置本地化 URL、中间件重定向、Cookie 名称、内容声明的位置和扩展名、在控制台中禁用 Intlayer 日志等。有关可用参数的完整列表，请参阅[配置文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)。

- [配置文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)

</Step>
<Step number={4} title="在 Astro 配置中集成 Intlayer">

将 intlayer 插件和 Solid 集成添加到您的 Astro 配置中。

```typescript fileName="astro.config.ts"
// @ts-check

import { intlayer } from "astro-intlayer";
import solid from "@astrojs/solid-js";
import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
  site: "https://example.com",
  integrations: [intlayer(), solid()],
});
```

> `intlayer()` 集成插件用于将 Intlayer 与 Astro 集成。它确保内容声明文件的构建并在开发模式下进行监视。它在 Astro 应用程序中定义 Intlayer 环境变量，并提供别名以优化性能。`site` 用于设置 `Astro.site`，下面的 canonical 和 hreflang 链接需要它。

> `solid()` 集成允许通过 `client:only="solid-js"` 使用 Solid 组件岛。

</Step>
<Step number={5} title="声明您的内容">

创建并管理您的内容声明以存储翻译：

```tsx fileName="src/app.content.tsx"
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: t({
      en: "Hello World",
      fr: "Bonjour le monde",
      es: "Hola mundo",
      zh: "你好，世界",
    }),
  },
} satisfies Dictionary;

export default appContent;
```

> 你的内容声明可以定义在应用的任何位置：项目中所有 `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` 文件都会被读取。如需限制搜索范围，请使用[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)。

> 有关更多信息，请参阅[内容声明文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)。

- [内容声明文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)

</Step>
<Step number={6} title="在 Astro 中使用内容">

使用 `astro-intlayer` 导出的 Hook在 `.astro` 文件中使用你的字典。它们与 `react-intlayer` 具有相同的签名：`useIntlayer("key")` 返回字典内容，`useLocale()` 返回当前语言环境，无需传递参数。

语言环境来自 `astro-intlayer` 中间件，集成会自动在你的 `src/middleware.ts` 之前注册该中间件。它会依次从 URL 前缀、客户端持久化的语言环境（Cookie 或标头）、`Accept-Language` 解析每个请求的语言环境，并将其存储在 `Astro.locals.intlayer` 中。预渲染页面仅使用 URL，因为它们只为每个访客渲染一次。

您还应在每个页面添加 SEO 元数据（如 hreflang 和规范链接），并为客户端交互内容引入 Solid 岛。

```astro fileName="src/pages/[...locale]/index.astro"
---
import { useIntlayer, useLocale } from "astro-intlayer";
import {
  getLocalizedUrl,
  getPrefix,
  localeMap,
  defaultLocale,
  getHTMLTextDir,
} from "intlayer";
import { SolidIsland } from "../../components/solid/SolidIsland";

export const getStaticPaths = () => {
  return localeMap(({ locale }) => ({
    params: { locale: getPrefix(locale).localePrefix },
  }));
};

// 中间件解析的语言环境（例如 /zh/about -> 'zh'）
const { locale } = useLocale();

// 该语言环境的 'app' 字典内容
const { title } = useIntlayer("app");
---

<!doctype html>
<html lang={locale} dir={getHTMLTextDir(locale)}>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <title>{title}</title>

    <!-- 规范链接：通知搜索引擎此页面的主版本 -->
    <link
      rel="canonical"
      href={new URL(getLocalizedUrl(Astro.url.pathname, locale), Astro.site)}
    />

    <!-- Hreflang：通知 Google 所有本地化版本 -->
    {
      localeMap(({ locale: mapLocale }) => (
        <link
          rel="alternate"
          hreflang={mapLocale}
          href={new URL(
            getLocalizedUrl(Astro.url.pathname, mapLocale),
            Astro.site
          )}
        />
      ))
    }

    <!-- x-default：语言不匹配用户时的回退选项 -->
    <link
      rel="alternate"
      hreflang="x-default"
      href={new URL(
        getLocalizedUrl(Astro.url.pathname, defaultLocale),
        Astro.site
      )}
    />
  </head>
  <body>
    <!-- Solid 岛渲染所有交互式内容，包括语言切换器 -->
    <SolidIsland locale={locale} client:only="solid-js" />
  </body>
</html>
```

> 如果要在 `string` 属性（`alt`、`title`、`href`、`aria-label` 等）中使用内容，请使用节点的 value：

> ```tsx
> <img src={content.image.src.value} alt={content.image.value} />
> <img src={content.image.src.toString()} alt={content.image.toString()} />
> <img src={String(content.image.src)} alt={String(content.image)} />
> ```

> `Astro.locals.intlayer` 还向你自己的中间件和端点公开 `locale`、`defaultLocale` 和 `availableLocales`。将语言环境或选择器作为第二个参数传递（`useIntlayer("app", "fr")`、`useIntlayer("faq", { item: 2 })`）可在单次调用中覆盖请求语言环境。

> **关于路由配置的说明：**
> 目录结构取决于 `intlayer.config.ts` 中的 `routing.mode` 设置：
>
> - **`prefix-no-default`（默认）：** 默认 locale 没有前缀，其他 locale 有。使用 `[...locale]`。
> - **`prefix-all`：** 所有 URL 都带 locale 前缀。如果不需要单独处理根路径，使用标准的 `[locale]` 文件夹即可。
> - **`search-params` 或 `no-prefix`：** 不需要 locale 文件夹。locale 来自查询参数或 cookie。

</Step>
<Step number={7} title="创建 Solid 岛组件">

创建一个包装 Solid 应用程序并接收服务端检测到的语言的岛组件：

```tsx fileName="src/components/solid/SolidIsland.tsx"
/** @jsxImportSource @solidjs/web */ // Solid 1: solid-js
import { IntlayerProvider, useIntlayer } from "solid-intlayer";
import { type LocalesValues } from "intlayer";
import { LocaleSwitcher } from "./LocaleSwitcher";

function App() {
  const content = useIntlayer("app");

  return (
    <div>
      <h1>{content.title}</h1>
      <LocaleSwitcher />
    </div>
  );
}

export function SolidIsland({ locale }: { locale: LocalesValues }) {
  return (
    <IntlayerProvider locale={locale}>
      <App />
    </IntlayerProvider>
  );
}
```

> `locale` 属性从 Astro 页面（服务端检测）传递到 `IntlayerProvider`，使其成为树中所有 Solid 基元的初始语言。

> 在 Solid 中，`useIntlayer` 返回一个 **访问器 (accessor)** 函数（例如：`content.）。您必须调用此函数来访问响应式内容。

### 国际化链接

岛组件中的 `<a href="/about">` 会把法语读者带到英文页面。使用 `localizeHref` 将链接本地化为岛组件的语言：

```tsx fileName="src/components/solid/LocalizedLink.tsx"
/** @jsxImportSource @solidjs/web */ // Solid 1: solid-js
import { localizeHref } from "intlayer";
import type { JSX } from "@solidjs/web"; // Solid 1: solid-js
import { useLocale } from "solid-intlayer";

export const LocalizedLink = (
  props: JSX.AnchorHTMLAttributes<HTMLAnchorElement>
) => {
  const { locale } = useLocale();

  return <a {...props} href={localizeHref(props.href, locale())} />;
};
```

外部链接、相对路径（`#faq`、`../`）和文件（`/logo.png`）保持不变。

<Tabs group="localized-link">
  <Tab label="组件" value="component">

在岛组件中，以同样的方式本地化 `navigate`（`astro:transitions/client`）的目标地址。使用下面的函数，`localizedNavigate("/about")` 会跳转到 `/fr/about`：

```ts fileName="src/lib/localizedNavigate.ts"
import { navigate } from "astro:transitions/client";
import { getLocaleFromPath, localizeHref } from "intlayer";

export const localizedNavigate = (
  href: string,
  options?: Parameters<typeof navigate>[1]
) =>
  navigate(
    localizeHref(href, getLocaleFromPath(window.location.href)),
    options
  );
```

  </Tab>
  <Tab label="localize()" value="localize">

在岛组件或 `<script>` 中，用 `localize` 包装 `navigate`（`astro:transitions/client`）：`localizedNavigate("/about")` 会跳转到 `/fr/about`。

```ts fileName="src/lib/localizedNavigate.ts"
import { navigate } from "astro:transitions/client";
import { localize } from "astro-intlayer/navigation";

export const localizedNavigate = localize(navigate);
```

- 传入 `locale` 即可跳转到其他语言：`localize(navigate, { locale: "es" })("/about")` 会跳转到 `/es/about`。

  </Tab>
  <Tab label="插件" value="plugin">

`navigation` 选项在构建时仅在你的代码中本地化岛组件里的 `navigate`（`astro:transitions/client`）和 `.astro` 文件的 `<a>` 元素：导入保持不变，`navigate("/about")` 会跳转到 `/fr/about`。

```ts fileName="astro.config.ts"
import solid from "@astrojs/solid-js";
import { intlayer } from "astro-intlayer";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://example.com",
  integrations: [intlayer({ navigation: true }), solid()],
});
```

岛组件中的 `<a>` 元素继续使用 `LocalizedLink`。在 `.astro` 文件中，指向其他语言的链接用 `hreflang` 指明该语言：`<a href="/about" hreflang="es">` 会跳转到 `/es/about`。

  </Tab>
</Tabs>

</Step>
<Step number={8} title="添加语言切换器">

创建一个 Solid 组件 `LocaleSwitcher`，该组件读取可用语言，并在用户选择新语言时导航到本地化 URL：

```tsx fileName="src/components/solid/LocaleSwitcher.tsx"
/** @jsxImportSource @solidjs/web */ // Solid 1: solid-js
import { useLocale } from "solid-intlayer";
import { getLocalizedUrl, getLocaleName, type LocalesValues } from "intlayer";

export function LocaleSwitcher() {
  const { locale, availableLocales, setLocale } = useLocale({
    onLocaleChange: (newLocale: LocalesValues) => {
      // 更改语言时导航到本地化 URL
      window.location.href = getLocalizedUrl(
        window.location.pathname,
        newLocale
      );
    },
  });

  return (
    <div class="locale-switcher">
      <span class="switcher-label">切换语言：</span>
      <div class="locale-buttons">
        {availableLocales.map((localeItem) => (
          <button
            onClick={() => setLocale(localeItem)}
            class={`locale-btn ${localeItem === locale() ? "active" : ""}`}
            disabled={localeItem === locale()}
          >
            <span class="ls-own-name">{getLocaleName(localeItem)}</span>
            <span class="ls-current-name">
              {getLocaleName(localeItem, locale())}
            </span>
            <span class="ls-code">{localeItem.toUpperCase()}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
```

> **关于 Solid 响应性的说明：**
> 在 Solid 中，`locale` 是一个响应式信号访问器--始终像 `locale()` 这样调用它来获取当前值。

> **关于持久性的说明：**
> `setLocale` 会把偏好保存到 cookie 中，然后 `onLocaleChange` 通过 `window.location.href` 加载本地化 URL，因此下次访问时仍会记住该选择。

> `LocaleSwitcher` 必须在 `IntlayerProvider` 内部渲染--在您的岛组件中使用它（如第六步所示）。

</Step>
<Step number={9} title="站点地图和 Robots.txt">

Intlayer 提供了实用工具来动态创建您的本地化站点地图和 robots.txt 文件。

#### 站点地图

Intlayer 附带一个内置的站点地图生成器，可帮助您轻松为应用程序创建站点地图。它能够处理本地化路由，并为搜索引擎添加必要的元数据。

> Intlayer 生成的站点地图支持 `xhtml:link` 命名空间（Hreflang XML 扩展）。与仅列出原始 URL 的默认站点地图生成器不同，Intlayer 会自动在页面的所有语言版本（例如 `/about`、`/fr/about` 和 `/es/about`）之间创建所需的双向链接。这确保了搜索引擎能够正确索引并向合适的受众提供正确的语言版本。

创建 `src/pages/sitemap.xml.ts` 以生成包含所有本地化路由的站点地图。

```typescript fileName="src/pages/sitemap.xml.ts"
import type { APIRoute } from "astro";
import { generateSitemap, type SitemapUrlEntry } from "intlayer";

const pathList: SitemapUrlEntry[] = [
  { path: "/", changefreq: "daily", priority: 1.0 },
  { path: "/about", changefreq: "monthly", priority: 0.7 },
];

export const GET: APIRoute = () => {
  const xmlOutput = generateSitemap(pathList, {
    siteUrl: "https://example.com",
  });

  return new Response(xmlOutput, {
    headers: { "Content-Type": "application/xml" },
  });
};
```

#### Robots.txt

创建 `src/pages/robots.txt.ts` 以控制搜索引擎抓取。

```typescript fileName="src/pages/robots.txt.ts"
import type { APIRoute } from "astro";
import { getMultilingualUrls } from "intlayer";

const getAllMultilingualUrls = (urls: string[]) =>
  urls.flatMap((url) => Object.values(getMultilingualUrls(url)) as string[]);

const disallowedPaths = getAllMultilingualUrls(["/admin", "/private"]);

export const GET: APIRoute = ({ site }) => {
  const robotsTxt = [
    "User-agent: *",
    "Allow: /",
    ...disallowedPaths.map((path) => `Disallow: ${path}`),
    "",
    `Sitemap: ${new URL("/sitemap.xml", site).href}`,
  ].join("\n");

  return new Response(robotsTxt, {
    headers: { "Content-Type": "text/plain" },
  });
};
```

</Step>
<Step number={10} title="提取组件中的内容（可选）" isOptional={true}>

如果您有现有的代码库，转换数千个文件可能会非常耗时。

为了简化此过程，Intlayer 提供了 [编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md) / [提取器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md) 来转换您的组件并提取内容。

- [编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)
- [提取器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md)

要进行设置，您可以在 `intlayer.config.ts` 文件中添加 `compiler` 部分：

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... 您的其他配置
  compiler: {
    /**
     * 指示是否应启用编译器。
     */
    enabled: true,

    /**
     * 指示在转换后是否应保存组件。这样，编译器只需运行一次即可转换应用程序，然后即可将其删除。
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value='提取命令'>

运行提取器以转换组件并提取内容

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

### TypeScript 配置

Intlayer 使用模块扩展来利用 TypeScript，使您的代码库更加健壮。

<Columns>
  <Column>

![自动补全](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)

  </Column>
  <Column>

![翻译错误](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

  </Column>
</Columns>

确保您的 TypeScript 配置包含自动生成的类型。

```json5 fileName="tsconfig.json"
{
  // ... 您现有的 TypeScript 配置
  "include": [
    // ... 您现有的 TypeScript 配置
    ".intlayer/**/*.ts", // 包含自动生成的类型
  ],
}
```

### Git 配置

建议忽略 Intlayer 生成的文件。这可以避免将它们提交到您的 Git 仓库。

为此，您可以将以下说明添加到 `.gitignore` 文件中：

```bash
# 忽略 Intlayer 生成的文件
.intlayer
```

### VS Code 扩展

为了改善使用 Intlayer 的开发体验，您可以安装**官方 Intlayer VS Code 扩展**。

- [从 VS Code Marketplace 安装](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

此扩展提供：

- 翻译键的**自动补全**。
- 缺失翻译的**实时错误检测**。
- 翻译内容的**内联预览**。
- 轻松创建和更新翻译的**快速操作**。

有关使用该扩展的更多信息，请参阅 [Intlayer VS Code 扩展文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)。

- [Intlayer VS Code 扩展文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)

### 深入了解

如果您想了解更多，还可以实现[可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)或使用 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) 将您的内容外部化。

![可视化编辑器：在应用中选中的文本，侧边面板显示其英语、法语和西班牙语的值](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

## 常见问题

<FAQ>

<Question title="Intlayer 支持 Solid 2 吗？">

支持。`solid-intlayer` 通过同一个包、同一套 API（`IntlayerProvider`、`useIntlayer`、`useLocale` 等）同时适用于 Solid 1.9 和 Solid 2。它会在运行时检测已安装的 `solid-js` 版本并使用对应的原语，例如动态字典在 Solid 1 中使用 `<Suspense>`，在 Solid 2 中使用 `<Loading>`。使用哪个 Solid 版本由你的框架决定，Intlayer 会随之适配。完整的 Solid 2 配置可参考 [Vite + Solid 示例](https://github.com/aymericzip/intlayer/tree/main/examples/vite-solid-app)。

- [Vite + Solid 示例](https://github.com/aymericzip/intlayer/tree/main/examples/vite-solid-app)

</Question>
<Question title="国际化带有 Solid 孤岛 (islands) 的 Astro 站点有哪些不同的解决方案？">

Astro 内置的 `i18n` 选项仅处理语言前缀和重定向，并不包含内容层本身，因此您仍然需要消息层。此外，孤岛带来了第二个问题：孤岛运行的是 Solid，而不是 Astro。

- **Astro `i18n` 加上手写字典，并在孤岛内部使用 `@solid-primitives/i18n`**：需要维护两个保持同步的内容源，且两者之间没有共享的类型支持。
- **`Intlayer`**：为两者提供统一的内容层。`astro-intlayer` 负责 `.astro` 页面，`solid-intlayer` 负责 Solid 孤岛，共同读取相同的内容声明。

只需声明一次文本标签，即可在静态页面和交互式孤岛中共同使用，这是在此类场景下选择统一内容层的关键原因。请参阅 [为什么选择 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/interest_of_intlayer.md)。

- [为什么选择 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/interest_of_intlayer.md)

</Question>
<Question title="i18n 会给我的 Astro bundle 体积增加多少？">

远少于基于命名空间的方案，因为页面从不下载它不渲染的目录。构建时渲染的 Astro 页面只输出翻译好的 HTML，不带任何字典，只有群岛会收到字典。编译器把每次内容调用解析为组件实际使用的条目，[动态字典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/index.md)再按 locale 拆分其余部分。与常见替代方案相比，Intlayer 可将 bundle 和页面体积减少多达 50%。参见 [bundle 优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)和[基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)。

- [动态字典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/index.md)
- [Bundle 体积优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)
- [性能基准](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)

</Question>
<Question title="我可以从 @solid-primitives/i18n 或 i18next 迁移而无需重写组件吗？">

大部分可以。按照 [i18next 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_i18next_to_intlayer.md)迁移内容。如需逐步迁移，[JSON 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-json.md)会保留您的 JSON 目录作为单一事实来源，并据此生成字典，您可以逐个迁移组件。迁移期间两层保持同步。

- [i18next 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_i18next_to_intlayer.md)
- [JSON 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-json.md)

</Question>
<Question title="我可以保留现有的 JSON 翻译文件吗？">

可以。[JSON 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-json.md) 将您的 `/messages/{locale}/{namespace}.json` 文件作为单一真实来源（source of truth），并双向生成 Intlayer 字典。[PO 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-po.md) 对 gettext 目录执行相同的操作，而 [按语言环境组织的文件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/per_locale_file.md) 允许您按语言拆分内容，而不是将所有语言打包到一个文件中。

- [JSON 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-json.md)
- [PO 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-po.md)
- [按语言环境组织的文件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/per_locale_file.md)

</Question>
<Question title="我必须逐个键迁移我的内容吗？">

不需要。`npx intlayer extract` 会把组件中面向用户的字符串提取到各组件旁的 `.content` 文件中，您只需审查 diff。参见本指南第 10 步。您无需逐条把字符串复制到目录中。

如需全自动流程，[Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md) 可在构建时执行相同操作：它在每次更改时扫描您的 JSX、TSX、Vue 和 Svelte 源代码，生成字典并通过模块热替换 (HMR) 保持同步，因此完全无需手动维护键名。

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)

编译器有两个限制。它依靠静态分析，因此无法处理仅在运行时存在的字符串（API 错误码、CMS 字段）。它还必须区分面向用户的文本和 `className="active"` 或状态码这类逻辑，在大型代码库中需要少量标注。[extract 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md)让您参与审查，从而避开这两个问题。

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
<Question title="我是否需要在 Solid 孤岛内单独安装 i18n 库？">

不需要。`solid-intlayer` 读取与 Astro 侧相同的字典，因此您无需在孤岛中安装 `@solid-primitives/i18n`。第 7 步展示了孤岛组件直接从页面接收活动语言环境，而无需在浏览器中重新检测。

</Question>
<Question title="孤岛如何知道页面正在渲染哪种语言？">

Astro 页面将语言环境作为 prop 传入，岛屿中的 `IntlayerProvider` 接收它，因此岛屿以与页面相同的语言渲染。自行在浏览器中检测语言环境的岛屿，可能会先闪现默认语言。

</Question>
<Question title="翻译内容是否会以静态 HTML 输出？">

对 Astro 部分来说是的：它们在构建时渲染，爬虫无需执行 JavaScript 即可将本地化页面读取为纯静态 HTML。只有岛屿会收到词典，且仅限其渲染的语言环境。

</Question>
<Question title="如何设置支持语言环境的路由和语言切换器？">

第 8 步介绍了切换器。`routing.mode` 决定 URL 方案：`"prefix-no-default"`（默认，`/about` 与 `/fr/about`）、`"prefix-all"`、`"no-prefix"` 或 `"search-params"`，而 `routing.domains` 可将语言环境映射到其独立域名。`getLocalizedUrl` 会重写当前路径，使切换语言时读者保留在同一页面。请参阅 [配置参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)。

- [配置参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)

</Question>
<Question title="如何生成本地化站点地图和 hreflang 标签？">

第 9 步介绍 `sitemap.xml` 和 `robots.txt`。`getMultilingualUrls` 为每个已声明的 locale 生成备用 URL。请像第 6 步那样，用 `getLocalizedUrl` 和 `defaultLocale` 添加 `x-default`。搜索引擎利用这些链接（包括 `x-default`）提供页面的正确语言版本。

</Question>
<Question title="如何使用 AI 自动翻译站点？">

运行 `npx intlayer fill`。它会使用您选择的 LLM、您自己的提供商和 API 密钥填充缺失的翻译，并且 `--git-diff` 参数可将处理范围限制在当前分支修改的内容。请参阅 [fill 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/fill.md) 和 [CI/CD 集成](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/CI_CD.md)。

- [fill 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/fill.md)
- [CI/CD 集成](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/CI_CD.md)

</Question>
<Question title="Intlayer 是否支持复数、性别和富文本？">

支持：包括 [复数形式](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/plurial.md)、[基于性别的内容](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/gender.md)、条件渲染、插值用的 [插入内容 (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/insertion.md)、长文本使用的 [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/markdown.md)，以及用于数字、日期和货币的 [格式化工具](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/formatters.md)。

- [复数形式](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/plurial.md)
- [基于性别的内容](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/gender.md)
- [插入内容 (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/markdown.md)
- [格式化工具](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/formatters.md)

</Question>
<Question title="翻译人员如何无需接触代码即可编辑内容？">

可以通过自托管的 [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)（任何人都可以直接在运行中的应用上就地修改文案），或通过 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) 进行无需重新部署的内容外部化更新。

- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

</Question>
<Question title="可视化编辑器的成本是多少？如果我不需要它，会不会显得多余？">

如果未进行配置，Intlayer [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)对您的应用程序是 **零成本** 的。额外的逻辑仅在显式启用并在需要时才会加载。

- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)

即使启用，其开销也极其轻量（仅在激活时动态加载 +5 kB），因为主要逻辑由 [studio.intlayer.org](https://studio.intlayer.org) 上的服务端编辑器或通过 `intlayer-editor` 软件包进行处理。如果您只需要一个无需可视化编辑的简单翻译方案，Intlayer 不会给您的应用带来任何额外负担。

</Question>
<Question title="Intlayer 是免费且开源的吗？">

是的，基于 Apache 2.0 许可证开源，包含商业用途。托管版 Studio 是可选的付费服务，同时完全支持 [自托管](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)。

- [自托管](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)

</Question>

</FAQ>
