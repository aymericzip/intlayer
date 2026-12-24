---
createdAt: 2025-08-06
updatedAt: 2026-12-23
priority: 9
title: "Solid Start i18n - 翻译你的应用的完整指南"
description: "在 SolidStart 中配置 Intlayer：服务端渲染的语言路由、响应式翻译内容、hreflang 和多语言站点地图。"
keywords:
  - Internationalization
  - Documentation
  - Intlayer
  - SolidStart
  - Solid
  - i18n
  - TypeScript
  - Locale Routing
  - Sitemap
slugs:
  - doc
  - environment
  - solid-start
applicationTemplate: https://github.com/aymericzip/intlayer-solid-start-template
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "使用内容规则取代 `contentDir` 和 `compiler.output`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "使用 `localize` 实现本地化链接和导航"
  - version: 9.11.0
    date: 2026-12-08
    changes: "说明 SolidStart 需要 Solid 1.9"
  - version: 9.8.2
    date: 2026-11-18
    changes: "说明对 Solid 1 和 Solid 2 的支持"
  - version: 9.1.3
    date: 2025-08-06
    changes: "初始历史"
author: aymericzip
---

# 使用 Intlayer 翻译你的 SolidStart 网站

<Tabs defaultTab="video">
  <Tab label="视频" value="video">

<iframe title="Vite 和 Solid 的最佳 i18n 解决方案？探索 Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?si=VaKmrYMmXjo3xpk2"/>

  </Tab>
  <Tab label="代码" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-solid-start-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="演示 CodeSandbox - 如何使用 Intlayer 实现应用程序国际化"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>

<Tab label="演示" value="demo">

<iframe
  src="https://solid-start.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo Intlayer Solid Start Template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## 目录

<TOC/>

本指南将搭建一个**服务端渲染**的 SolidStart 应用：根据请求检测语言，服务器用该语言渲染页面，并输出搜索引擎所需的 `<html lang>`、`hreflang` 和 sitemap 信号。

## 为什么选择 Intlayer 而不是其他替代方案？

Intlayer 与 `@solid-primitives/i18n` 和 `i18next` 的不同之处：

<AccordionGroup>
<Accordion header="全面支持 Solid">

Intlayer 经过优化，可与 Solid 完美配合，提供**组件级内容划分**、**响应式翻译**以及扩展国际化 (i18n) 所需的所有功能。

</Accordion>
<Accordion header="打包体积 (Bundle Size)">

页面只加载其组件用到的内容，而不是整个 JSON 文件。这样可以减小打包体积和页面大小。在 [Solid 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/solid.md)中，`solid-i18next` 的体积约为 `solid-intlayer` 的 3.5 倍，`@tolgee/web` 约为 3.0 倍。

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

## 在 SolidStart 应用程序中设置 Intlayer 的分步指南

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
npm install intlayer solid-intlayer vite-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer solid-intlayer vite-intlayer
```

```bash packageManager="yarn"
yarn add intlayer solid-intlayer vite-intlayer
```

```bash packageManager="bun"
bun add intlayer solid-intlayer vite-intlayer
```

- **intlayer**

  核心包，提供用于配置管理、翻译、[内容声明](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)、转译和 [CLI 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md) 的国际化工具。

- **solid-intlayer**

  将 Intlayer 与 Solid 应用程序集成的软件包。它为 Solid 国际化提供上下文 Provider (context providers) 和 Hook (hooks)。

> `solid-intlayer` 以同一个 package 和同一套 API 同时支持 Solid 1.9 和 Solid 2。SolidStart 目前仍需要 Solid 1.9，因此本指南使用 Solid 1。当 SolidStart 迁移到 Solid 2 时，您的 Intlayer 代码保持不变。

- **vite-intlayer**

  包含用于将 Intlayer 与 [Vite 打包器](https://vite.dev/guide/why.html#why-bundle-for-production) 集成的 Vite 插件，以及检测用户偏好语言、管理 cookie 和处理 URL 重定向的语言路由句柄。

> 这里 `vite-intlayer` 是一个服务端关注点，不仅是构建时的关注点：它提供了 SolidStart 的 Nitro 服务器运行的请求句柄。将其保留在 `dependencies` 中是安全的默认设置，仅当你要部署包含 Nitro 内联句柄的构建后的 `.output` 目录时，才可以将其移动到 `devDependencies`。

</Step>
<Step number={3} title="配置你的项目">

创建一个配置文件来配置应用程序的语言：

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // 你的其他语言
    ],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
  },
};

export default config;
```

使用 `prefix-no-default`，默认语言从无前缀的 URL 提供：

```plaintext
/            /about          → 英语  (默认语言)
/fr          /fr/about       → 法语
/es          /es/about       → 西班牙语
```

> 通过此配置文件，你可以设置本地化 URL、中间件重定向、cookie 名称、内容声明的位置和扩展名、禁用控制台中的 Intlayer 日志等。有关可用参数的完整列表，请参阅[配置文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)。

- [配置文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)

</Step>
<Step number={4} title="在 Vite 配置中集成 Intlayer">

将 Intlayer 插件添加到你的配置中：

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { solidStart } from "@solidjs/start/config";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [solidStart(), nitro(), intlayer()],
});
```

> `intlayer()` Vite 插件构建你的内容声明文件，在开发模式下监视它们，并在应用程序内部定义 Intlayer 环境变量。它还提供可优化性能的别名。

### 语言路由随插件一起提供

SolidStart 运行在 [Nitro](https://nitro.build) 上，并且 `intlayer()` 将其语言路由句柄直接注册到 Nitro 的服务端处理链路中（通过 `routing.enableProxy` 选项，只要未设为 `false` 即启用）。无需配置其他内容：在构建好的服务器上，每个请求在到达路由器之前都会经过检查，并且

- 语言从 URL 前缀读取，其次是 `INTLAYER_LOCALE` cookie，然后是 `Accept-Language` 请求头；
- 当解析出的语言不是默认语言时，无前缀的 URL 会重定向到对应的本地化页面（`/` → `/fr`）；
- 冗余前缀的 URL 会重定向回其规范形式（`/en/about` → `/about`）；
- 语言 cookie 会在响应中写回。

</Step>
<Step number={5} title="声明你的内容">

创建并管理你的内容声明以存储翻译：

```tsx fileName="src/contents/home.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type Dictionary, t } from "intlayer";

const homeContent = {
  key: "home-page",
  content: {
    title: t({
      en: "Hello world!",
      fr: "Bonjour le monde !",
      es: "¡Hola mundo!",
    }),
    metaTitle: "SolidStart + Intlayer",
    metaDescription: t({
      en: "A SolidStart application internationalized with Intlayer.",
      fr: "Une application SolidStart internationalisée avec Intlayer.",
      es: "Una aplicación SolidStart internacionalizada con Intlayer.",
    }),
    documentation: t({
      en: "Visit start.solidjs.com to learn how to build SolidStart apps.",
      fr: "Visitez start.solidjs.com pour apprendre à créer des applications SolidStart.",
      es: "Visita start.solidjs.com para aprender a crear aplicaciones SolidStart.",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

```json fileName="src/contents/home.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home-page",
  "content": {
    "title": {
      "$t": {
        "en": "Hello world!",
        "fr": "Bonjour le monde !",
        "es": "¡Hola mundo!"
      }
    },
    "metaTitle": "SolidStart + Intlayer",
    "metaDescription": {
      "$t": {
        "en": "A SolidStart application internationalized with Intlayer.",
        "fr": "Une application SolidStart internationalisée avec Intlayer.",
        "es": "Una aplicación SolidStart internacionalizada con Intlayer."
      }
    },
    "documentation": {
      "$t": {
        "en": "Visit start.solidjs.com to learn how to build SolidStart apps.",
        "fr": "Visitez start.solidjs.com pour apprendre à créer des applications SolidStart.",
        "es": "Visita start.solidjs.com para aprender a crear aplicaciones SolidStart."
      }
    }
  }
}
```

> ⚠️ **SolidStart 特别注意点**：`src/routes` 下的每个 `.ts` / `.tsx` 文件都会成为一个路由，而 `.content.ts` 文件具有默认导出，因此它会被误识别为一个页面。请将**页面**的内容声明保留在 routes 目录之外（`src/contents/` 效果很好）。**组件**的内容可以保持就近维护 (Co-location)，因为文件系统路由器不会扫描 `src/components`。

> 你的内容声明可以定义在应用的任何位置：项目中所有 `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` 文件都会被读取。如需限制搜索范围，请使用[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)。
>
> 有关更多详细信息，请参阅[内容声明文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)。

- [内容声明文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)

</Step>
<Step number={6} title="添加本地化路由">

本步骤的目标是赋予每种语言自己的 URL，这也是搜索引擎进行索引的内容。

将你的页面移动到**可选动态段**下。在 SolidStart 的文件系统路由器中，`[[locale]]` 编译为 `:locale?` 路径模式：

```plaintext
src/routes/
  [[locale]].tsx          ← 验证动态段的 layout
  [[locale]]/
    index.tsx             → /        以及 /fr        以及 /es
    about.tsx             → /about   以及 /fr/about  以及 /es/about
  [...404].tsx            → 捕获其他任何内容的 catch-all
```

布局文件的唯一工作是将该动态段约束为已配置的语言：

```tsx fileName="src/routes/[[locale]].tsx" codeFormat="typescript"
import type { RouteSectionProps } from "@solidjs/router";
import { locales } from "intlayer";

export const route = {
  matchFilters: {
    locale: locales,
  },
};

export default function LocaleLayout(props: RouteSectionProps) {
  return <>{props.children}</>;
}
```

`@solidjs/router` 将 `:locale?` 扩展为两种模式（一种带有段，一种不带段）并按特异性递减进行匹配。`matchFilters` 是区分正常设置与令人困惑的设置的关键所在：

| URL         | 没有 `matchFilters`                     | 带有 `matchFilters`           |
| ----------- | --------------------------------------- | ----------------------------- |
| `/fr/about` | 法语关于页面                            | 法语关于页面                  |
| `/about`    | 关于页面 (静态段胜出)                   | 关于页面                      |
| `/unknown`  | **主页**，静默处理，且 `locale=unknown` | 不匹配 → 回退到 catch-all 404 |

> 如果你使用 `'prefix-all'` 路由模式，请首选 `[locale]`（必需），如果是 `'no-prefix'` 或 `'search-params'`，则完全放弃该段。

</Step>
<Step number={7} title="为你的应用程序提供语言 locale">

URL 是语言 locale 的唯一真理来源：中间件已经将请求重定向到其本地化路径，因此在根布局中读取路径可使服务端渲染与客户端水化（hydration）保持一致，并使每次客户端导航都自动更新语言 locale。

```tsx fileName="src/app.tsx" codeFormat="typescript"
import { MetaProvider } from "@solidjs/meta";
import { Router, useLocation } from "@solidjs/router";
import { FileRoutes } from "@solidjs/start/router";
import { defaultLocale, getHTMLTextDir, getLocaleFromPath } from "intlayer";
import { IntlayerProvider } from "solid-intlayer";
import { createEffect, type ParentProps, Suspense } from "solid-js";
import { isServer } from "solid-js/web";
import { Nav } from "~/components/Nav";
import "./app.css";

const RootLayout = (props: ParentProps) => {
  const location = useLocation();
  const locale = () => getLocaleFromPath(location.pathname) ?? defaultLocale;

  // 服务端在 entry-server.tsx 中渲染 <html>；
  // 语言之间的客户端导航必须自行更新这些属性。
  createEffect(() => {
    if (isServer) return;

    document.documentElement.lang = locale();
    document.documentElement.dir = getHTMLTextDir(locale());
  });

  return (
    <MetaProvider>
      <IntlayerProvider locale={locale()}>
        <Nav />
        <Suspense>{props.children}</Suspense>
      </IntlayerProvider>
    </MetaProvider>
  );
};

export default function App() {
  return (
    <Router root={RootLayout}>
      <FileRoutes />
    </Router>
  );
}
```

> `IntlayerProvider` 会对其 `locale` prop 作出响应，因此在 JSX 中传递访问器调用 `locale()` 就足够了，Solid 会将其编译为一个 getter，当 URL 改变时整个树都会以新语言重新渲染。

</Step>
<Step number={8} title="在服务端设置 HTML 的 lang 和 dir 属性">

`<html>` 元素由 `entry-server.tsx` 在 `Router` 之外渲染。改为从请求 URL 读取语言 locale：

```tsx fileName="src/entry-server.tsx" codeFormat="typescript"
// @refresh reload
import { createHandler, StartServer } from "@solidjs/start/server";
import { defaultLocale, getHTMLTextDir, getLocaleFromPath } from "intlayer";
import { getRequestEvent } from "solid-js/web";

export default createHandler(() => (
  <StartServer
    document={({ assets, children, scripts }) => {
      const url = getRequestEvent()?.request.url ?? "/";
      const locale = getLocaleFromPath(url) ?? defaultLocale;

      return (
        <html dir={getHTMLTextDir(locale)} lang={locale}>
          <head>
            <meta charset="utf-8" />
            <meta
              name="viewport"
              content="width=device-width, initial-scale=1"
            />
            <link rel="icon" href="/favicon.ico" />
            {assets}
          </head>
          <body>
            <div id="app">{children}</div>
            {scripts}
          </body>
        </html>
      );
    }}
  />
));
```

网络爬虫现在可以在首个字节接收到正确的语言：

```html
<html dir="ltr" lang="fr"></html>
```

</Step>
<Step number={9} title="在页面中使用 Intlayer">

在整个应用程序中访问你的内容字典：

```tsx fileName="src/routes/[[locale]]/index.tsx" codeFormat="typescript"
import { Meta, Title } from "@solidjs/meta";
import { useIntlayer } from "solid-intlayer";
import Counter from "~/components/Counter";

export default function Home() {
  const content = useIntlayer("home-page");

  return (
    <main>
      <Title>{content.metaTitle.value}</Title>
      <Meta content={content.metaDescription.value} name="description" />
      <h1>{content.title}</h1>
      <Counter />
      <p>{content.documentation}</p>
    </main>
  );
}
```

> 在 Solid 中，`useIntlayer` 返回响应式内容（例如 `content`）。你可以直接访问其属性。

> 如果你想在 `string` 属性中使用内容，例如 `alt`、`title`、`href`、`aria-label` 等，可以使用该函数的值，如下所示：
>
> ```tsx
> <img src={content.image.src.value} alt={content.image.value} />
> <img src={content.image.src.toString()} alt={content.image.toString()} />
> <img src={String(content.image.src)} alt={String(content.image)} />
> ```

> 要了解有关 `useIntlayer` Hook的更多信息，请参阅[文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/solid-intlayer/useIntlayer.md)。

- [useIntlayer Hook Documentation | solid-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/solid-intlayer/useIntlayer.md)

内容节点不仅限于纯文本翻译。例如复数形式的计数器：

```typescript fileName="src/components/Counter.content.ts" codeFormat="typescript"
import { type Dictionary, plural, t } from "intlayer";

const counterContent = {
  key: "counter",
  content: {
    clicks: plural({
      one: t({
        en: "{{count}} click",
        fr: "{{count}} clic",
        es: "{{count}} clic",
      }),
      other: t({
        en: "{{count}} clicks",
        fr: "{{count}} clics",
        es: "{{count}} clics",
      }),
    }),
  },
} satisfies Dictionary;

export default counterContent;
```

```tsx fileName="src/components/Counter.tsx" codeFormat="typescript"
import { useIntlayer } from "solid-intlayer";
import { createSignal } from "solid-js";

export default function Counter() {
  const [count, setCount] = createSignal(0);
  const content = useIntlayer("counter");

  return (
    <button onClick={() => setCount(count() + 1)} type="button">
      {content.clicks(count())}
    </button>
  );
}
```

`plural()` 通过针对当前语言的 `Intl.PluralRules` 选择类别，因此拥有两种以上复数形式的语言无需任何额外代码即可工作。

</Step>
<Step number={10} title="创建本地化链接组件">

三种方式任选其一：一个小组件（最轻量）、`localize()`（保留路由器的类型）或 插件的 `navigation` 选项（无需修改 import，适合现有应用）。

<Tabs group="localized-link">
  <Tab label="组件" value="component">

一个使用 `localizeHref` 本地化目标地址的组件：

```tsx fileName="src/components/LocalizedLink.tsx" codeFormat="typescript"
import { A } from "@solidjs/router";
import { localizeHref } from "intlayer";
import type { ComponentProps } from "solid-js";
import { useLocale } from "solid-intlayer";

export const LocalizedLink = (props: ComponentProps<typeof A>) => {
  const { locale } = useLocale();

  return <A {...props} href={localizeHref(props.href, locale())} />;
};
```

- 外部链接、相对路径（`#faq`、`../`）和文件（`/logo.png`）保持不变。

在代码中，以同样的方式本地化目标地址。使用下面的 hook，`navigate("/about")` 会跳转到 `/fr/about`：

```tsx fileName="src/hooks/useLocalizedNavigate.ts" codeFormat="typescript"
import { type NavigateOptions, useNavigate } from "@solidjs/router";
import { localizeHref } from "intlayer";
import { useLocale } from "solid-intlayer";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return (to: string, options?: Partial<NavigateOptions>) =>
    navigate(localizeHref(to, locale()), options);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

用 `localize` 包裹 `A` (`@solidjs/router`)：它的 props 和类型保持不变，内部 URL 会按当前语言本地化。法语用户点击 `/about` 时会进入 `/fr/about`。

```tsx fileName="src/components/LocalizedLink.tsx" codeFormat="typescript"
import { A } from "@solidjs/router";
import { localize } from "solid-intlayer/navigation";

export const LocalizedLink = localize(A);
```

- 外部链接、相对路径（`#faq`、`../`）和文件（`/logo.png`）保持不变。
- 传入 `locale` 即可链接到其他语言：`<LocalizedLink href="/about" locale="es">` 会链接到 `/es/about`。

`localize` 也可以包裹导航 hooks。使用下面的 hook，`navigate("/about")` 会跳转到 `/fr/about`：

```tsx fileName="src/hooks/useLocalizedNavigate.ts" codeFormat="typescript"
import { useNavigate } from "@solidjs/router";
import { localize } from "solid-intlayer/navigation";

export const useLocalizedNavigate = localize(useNavigate);
```

  </Tab>
  <Tab label="插件" value="plugin">

`navigation` 选项在构建时仅在你的代码中本地化 `A`, `Navigate`, `useNavigate` (`@solidjs/router`)：import 保持不变，`<A href="/about">` 会跳转到 `/fr/about`。

```ts fileName="vite.config.ts"
import { solidStart } from "@solidjs/start/config";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { solidRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [
    solidStart(),
    nitro(),
    intlayer({ navigation: solidRouterNavigation() }),
  ],
});
```

使用插件时，链接会跟随当前语言。指向其他语言的链接（例如语言切换器中的链接）请使用 `localize()` 及其 `locale` prop（上一个标签页）。

  </Tab>
</Tabs>

```tsx fileName="src/components/Nav.tsx" codeFormat="typescript"
import { useIntlayer } from "solid-intlayer";
import type { Component } from "solid-js";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { LocalizedLink } from "./LocalizedLink";

export const Nav: Component = () => {
  const content = useIntlayer("nav");

  return (
    <nav>
      <LocalizedLink href="/">{content.home}</LocalizedLink>
      <LocalizedLink href="/about">{content.about}</LocalizedLink>
      <LocaleSwitcher />
    </nav>
  );
};
```

`Nav` 读取包含 `home` 和 `about` 字段的 `nav` 内容文件。现在只需编写一次 `href="/about"`，即可根据活动语言生成 `/about`、`/fr/about` 或 `/es/about`，页面中的任何位置都无需手动添加前缀。

</Step>
<Step number={11} title="创建语言切换器组件">

将切换器渲染为**真实的 `<a>` 锚点**而非 `<select>`：当前页面的每种语言都会变为可爬取的链接，并且可以在新标签页中打开，这是仅依靠 JavaScript 的控件无法提供的。

`getPathWithoutLocale` 会从当前路径中剥离语言段，而 `getLocalizedUrl` 会为目标语言重新构建它，因此这些链接会遵循你的路由模式，无需硬编码任何内容。导航是改变渲染语言的原因，`[[locale]]` 路由从 URL 中推导语言，而 `setLocale` 会将选择保存在 `INTLAYER_LOCALE` cookie 中，以便以后访问无语言前缀的 URL 时能解析为相同的语言。该组件读取 `locale-switcher` 内容文件，其中只有一个字段 `label`。

```tsx fileName="src/components/LocaleSwitcher.tsx" codeFormat={["typescript", "esm"]}
import { A, useLocation } from "@solidjs/router";
import {
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
  getPathWithoutLocale,
} from "intlayer";
import { useIntlayer, useLocale } from "solid-intlayer";
import { type Component, For } from "solid-js";

export const LocaleSwitcher: Component = () => {
  const content = useIntlayer("locale-switcher");
  const location = useLocation();
  const { locale, setLocale, availableLocales } = useLocale();

  // 当前显示页面的规范（无语言段）路径
  const pathWithoutLocale = () => getPathWithoutLocale(location.pathname);

  return (
    <div>
      <button
        aria-label={content.label.value}
        popoverTarget="localePopover"
        type="button"
      >
        {getLocaleName(locale())}
      </button>
      <div id="localePopover" popover="auto">
        <For each={availableLocales}>
          {(localeItem) => (
            <A
              dir={getHTMLTextDir(localeItem)}
              // 仅精确定位，使默认语言链接不会在每个页面上都被标记为 active
              end
              href={getLocalizedUrl(pathWithoutLocale(), localeItem)}
              hreflang={localeItem}
              lang={localeItem}
              onClick={() => setLocale(localeItem)}
              // 确保浏览器的“后退”按钮返回到上一页
              replace
            >
              {/* 各自语言下的语言名称 - 例如 Français */}
              {getLocaleName(localeItem)}
            </A>
          )}
        </For>
      </div>
    </div>
  );
};
```

> 在 Solid 中，来自 `useLocale` 的 `locale` 是一个 **signal 访问器**。使用带有括号的 `locale()` 响应式地读取其当前值。
>
> `getLocaleName(localeItem)` 会以各自的语言渲染每种语言名称，`English / Français / Español`。传递第二个参数可以将其翻译为当前显示语言：例如 `getLocaleName(localeItem, locale())` 在英语中为 `English / French / Spanish`，在法语中为 `Anglais / Français / Espagnol`。
>
> `<A>` 已经在匹配当前 URL 的链接上设置了 `aria-current="page"`，因此无需额外添加处理。`replace` 由路由器从渲染的属性中读取：它会替换历史记录条目而不是推入新条目，因此浏览器的“后退”按钮会返回切换前访问的页面，而不是返回前一种语言的同一页面。
>
> 每个链接上的 `dir` 和 `hreflang` 属性可使从右到左的语言名称保持正确的方向，并告知辅助技术和网络爬虫每个链接指向哪种语言。
>
> 要了解有关 `useLocale` Hook的更多信息，请参阅[文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/solid-intlayer/useLocale.md)。

- [useLocale Hook Documentation | solid-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/solid-intlayer/useLocale.md)

</Step>
<Step number={12} title="生成规范 canonical 和 hreflang 链接" isOptional={true}>

`hreflang` 注释告知搜索引擎 `/about`、`/fr/about` 和 `/es/about` 是不同语言下的同一个页面。`getMultilingualUrls` 根据你的路由模式从规范（无语言段）路径中导出它们，因此无需硬编码任何内容：

```tsx fileName="src/components/AlternateLinks.tsx" codeFormat="typescript"
import {
  defaultLocale,
  getMultilingualUrls,
  getPathWithoutLocale,
} from "intlayer";
import { type Component, For } from "solid-js";

export type AlternateLinksProps = {
  /** 正在渲染的页面的绝对 URL。 */
  url: string;
};

export const AlternateLinks: Component<AlternateLinksProps> = (props) => {
  const multilingualUrls = () => {
    const { origin, pathname } = new URL(props.url);

    return Object.entries(
      getMultilingualUrls(`${origin}${getPathWithoutLocale(pathname)}`)
    );
  };

  const canonicalUrl = () =>
    new URL(props.url).origin + new URL(props.url).pathname;

  return (
    <>
      <link href={canonicalUrl()} rel="canonical" />
      <For each={multilingualUrls()}>
        {([locale, localizedUrl]) => (
          <link href={localizedUrl} hreflang={locale} rel="alternate" />
        )}
      </For>
      <link
        href={
          multilingualUrls().find(([locale]) => locale === defaultLocale)?.[1]
        }
        hreflang="x-default"
        rel="alternate"
      />
    </>
  );
};
```

在可获取请求 URL 的文档 head 中渲染它：

```tsx fileName="src/entry-server.tsx" codeFormat="typescript"
import { AlternateLinks } from "~/components/AlternateLinks";

// … 在 <head> 内部，在其他 meta 标签旁边：
<AlternateLinks url={url} />;
```

随后 `GET /fr/about` 将响应：

```html
<link href="https://example.com/fr/about" rel="canonical" />
<link href="https://example.com/about" hreflang="en" rel="alternate" />
<link href="https://example.com/fr/about" hreflang="fr" rel="alternate" />
<link href="https://example.com/es/about" hreflang="es" rel="alternate" />
<link href="https://example.com/about" hreflang="x-default" rel="alternate" />
```

</Step>
<Step number={13} title="处理未找到 (404) 页面" isOptional={true}>

处于 `src/routes` 根目录的通配符路由（splat route）可以捕获语言段未匹配到的所有路径，包括被 `matchFilters` 拒绝的无效语言前缀。该页面读取包含 `metaTitle`、`title` 和 `backHome` 字段的 `not-found-page` 内容文件。由于语言仍通过根布局来自 URL，因此 404 页面将以访问者的语言显示：

```tsx fileName="src/routes/[...404].tsx" codeFormat="typescript"
import { Title } from "@solidjs/meta";
import { HttpStatusCode } from "@solidjs/start";
import { useIntlayer } from "solid-intlayer";
import { LocalizedLink } from "~/components/LocalizedLink";

export default function NotFound() {
  const content = useIntlayer("not-found-page");

  return (
    <main>
      <Title>{content.metaTitle.value}</Title>
      <HttpStatusCode code={404} />
      <h1>{content.title}</h1>
      <LocalizedLink href="/">{content.backHome}</LocalizedLink>
    </main>
  );
}
```

| 请求              | 预期响应                            |
| ----------------- | ----------------------------------- |
| `/xx`             | `404`，`xx` 不是已配置的语言        |
| `/nonexistent`    | 默认语言下的 `404`                  |
| `/fr/nonexistent` | 法语下的 `404` (`Page introuvable`) |

</Step>
<Step number={14} title="生成多语言 sitemap 站点地图" isOptional={true}>

Intlayer 的 `generateSitemap` 会为每个路径添加所有语言的 `xhtml:link` 替代链接，因此路由只需列出不带语言的规范路径。

> 与仅生成平铺 URL 的基础生成器不同，Intlayer 在每个页面的每个本地化变体之间建立双向链接，这有助于搜索引擎关联本地化 URL 并将正确的页面提供给正确的受众。

SolidStart 将导出 HTTP 方法的文件转换为 API 路由，并从路径中剥离 `.ts` 扩展名，因此 `src/routes/sitemap.xml.ts` 在 `/sitemap.xml` 处提供服务：

```typescript fileName="src/routes/sitemap.xml.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { APIEvent } from "@solidjs/start/server";
import { generateSitemap } from "intlayer";

export const GET = (_event: APIEvent) => {
  const sitemap = generateSitemap(
    [
      { path: "/", changefreq: "daily", priority: 1.0 },
      { path: "/about", changefreq: "monthly", priority: 0.8 },
    ],
    { siteUrl: "https://example.com" }
  );

  return new Response(sitemap, {
    headers: { "Content-Type": "application/xml" },
  });
};
```

```xml fileName="output of GET /sitemap.xml"
<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xhtml="http://www.w3.org/1999/xhtml"
>
  <url>
    <loc>https://example.com/</loc>
    <changefreq>daily</changefreq>
    <priority>1</priority>
    <xhtml:link rel="alternate" hreflang="en" href="https://example.com/"/>
    <xhtml:link rel="alternate" hreflang="fr" href="https://example.com/fr"/>
    <xhtml:link rel="alternate" hreflang="es" href="https://example.com/es"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://example.com/"/>
  </url>
  <url>
    <loc>https://example.com/about</loc>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
    <xhtml:link rel="alternate" hreflang="en" href="https://example.com/about"/>
    <xhtml:link rel="alternate" hreflang="fr" href="https://example.com/fr/about"/>
    <xhtml:link rel="alternate" hreflang="es" href="https://example.com/es/about"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://example.com/about"/>
  </url>
</urlset>
```

> API 路由不支持可选参数，因此请将此文件保留在 `src/routes` 的根目录下，置于 `[[locale]]` 段之外。sitemap 已经包含了每种语言。

你可以使用 `getMultilingualUrls` 以相同方式构建 `robots.txt`，以便 `Disallow` 条目涵盖敏感路径的每个本地化拼写：

```typescript fileName="src/routes/robots.txt.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { getMultilingualUrls } from "intlayer";

const disallowedPaths = ["/admin", "/private"].flatMap((path) =>
  Object.values(getMultilingualUrls(path))
);

export const GET = () =>
  new Response(
    [
      "User-agent: *",
      "Allow: /",
      ...disallowedPaths.map((path) => `Disallow: ${path}`),
      "",
      `Sitemap: https://example.com/sitemap.xml`,
    ].join("\n"),
    { headers: { "Content-Type": "text/plain" } }
  );
```

</Step>
<Step number={15} title="在服务端函数中检索语言 locale" isOptional={true}>

你可能希望在服务端函数或 API 路由内部访问当前语言 locale。

在像这样基于前缀的设置中，**URL 具有权威性**：`getLocaleFromPath` 从请求 URL 中读取前缀。`getLocale` 是不带语言前缀的请求的回退机制，它会检查 `INTLAYER_LOCALE` cookie，然后检查 `x-intlayer-locale` 请求头，接着协商 `Accept-Language`。

```tsx fileName="src/routes/[[locale]]/index.tsx" codeFormat="typescript"
import { createAsync } from "@solidjs/router";
import { getCookie, getIntlayer, getLocale, getLocaleFromPath } from "intlayer";
import { getRequestEvent } from "solid-js/web";

const loadLocalizedData = async () => {
  "use server";

  const request = getRequestEvent()?.request;

  const locale =
    getLocaleFromPath(request?.url) ??
    (await getLocale({
      // 从请求中获取 cookie (默认为 'INTLAYER_LOCALE')
      getCookie: (name) =>
        getCookie(name, request?.headers.get("cookie") ?? ""),
      // 从请求中获取 header (默认为 'x-intlayer-locale')，
      // 回退到 Accept-Language 协商
      getHeader: (name) => request?.headers.get(name) ?? undefined,
    }));

  // 使用 getIntlayer() 在组件外部检索部分内容
  const content = getIntlayer("home-page", locale);

  return { locale, title: String(content.title) };
};

export default function Page() {
  const data = createAsync(() => loadLocalizedData());

  return <p>{data()?.title}</p>;
}
```

> 此处不要仅依赖 `getLocale`：仅当访问者主动切换语言时才会写入语言 cookie，因此首次访问 `/fr/...` 将会被解析为默认语言。

</Step>
<Step number={16} title="提取组件的内容" isOptional={true}>

在现有应用中，您无需手动迁移文本。

`intlayer extract` 会从组件中提取文本，并在每个组件旁边写入一个 `.content` 文件。编译器会在每次构建时执行同样的操作。

- [编译器 (compiler)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)
- [提取器 (extractor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md)

要进行设置，你可以在 `intlayer.config.ts` 文件中添加一个 `compiler` 部分：

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... 其他配置
  compiler: {
    /**
     * 指示是否启用编译器。
     */
    enabled: true,

    /**
     * 指示在转换组件后是否应保存组件。
     *
     * - 如果为 `true`，编译器将在磁盘中重写组件文件。因此转换将是永久性的，编译器在下一次进程中将跳过该转换。通过这种方式，编译器可以转换应用，然后将其移除。
     *
     * - 如果为 `false`，编译器将仅在构建输出的代码中注入 `useIntlayer()` 函数调用，并保持基础代码库完好。转换将仅在内存中完成。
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

> 之后，将生成的页面内容文件移出 `src/routes`，原因如步骤 6 所述。

 </Tab>
 <Tab value='Babel 编译器'>

 <Tabs>
 <Tab value='intlayer >= 9'>

> 从 v9 开始，`intlayerCompiler` 已包含在 `intlayer` 插件中。因此你无需手动添加它。

 </Tab>
 <Tab value='intlayer < 9'>

更新你的 `vite.config.ts` 以包含 `intlayerCompiler` 插件：

```ts fileName="vite.config.ts"
import { solidStart } from "@solidjs/start/config";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer, intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [
    solidStart(),
    nitro(),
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
<Step number={17} title="配置 TypeScript">

Intlayer 使用模块增强 (module augmentation) 为你的内容提供类型。

确保你的 TypeScript 配置包含自动生成的类型：

```json5 fileName="tsconfig.json"
{
  compilerOptions: {
    // ... 你现有的配置
  },
  include: [
    "src",
    "*.ts",
    ".intlayer/**/*.ts", // 包含自动生成的类型
  ],
}
```

字典键和内容路径现在会在编译时进行检查：

```tsx
useIntlayer("home-page"); // ✅
useIntlayer("hom-page"); // ❌ Argument of type '"hom-page"' is not assignable to parameter of type 'keyof __DictionaryRegistry'
```

</Step>

</Steps>

## 验证你的设置

构建并启动服务器，然后检查这些请求是否按预期运行：

```bash
npm run build
node .output/server/index.mjs
```

| 请求                                     | 预期响应                        |
| ---------------------------------------- | ------------------------------- |
| `GET /`                                  | `200`，英语                     |
| `GET /` 带有 `Accept-Language: fr`       | `302` → `/fr`                   |
| `GET /` 带有 cookie `INTLAYER_LOCALE=es` | `302` → `/es`                   |
| `GET /fr`                                | `200`，法语, `<html lang="fr">` |
| `GET /fr/about`                          | `200`，法语关于页面             |
| `GET /en/about`                          | `302` → `/about` (规范重定向)   |
| `GET /xx`                                | `404`                           |
| `GET /fr/nonexistent`                    | `404` 法语                      |
| `GET /sitemap.xml`                       | `200`，多语言 XML sitemap       |

在 `vite dev` 下，这些请求的行为相同，但 cookie 重定向除外：除非 `routing.enableProxy` 为 `true`，否则开发服务器会忽略已存储的语言。

> 请在 Node (`vite dev`) 上运行开发服务器，而不是在 Bun (`bun --bun vite dev`) 上：SolidStart 的 SSR 目前在 Bun 运行时下会失败并显示 `Expected a Response object, but received 'NodeResponse'`。这与 Intlayer 无关，它在纯模板上也会复现，并且只影响开发服务器，不影响 `vite build`。

## Git 配置

`.intlayer` 文件夹由您的内容文件生成，因此不要将其纳入 Git。

`intlayer init` 会自动完成此设置：

```plaintext fileName=".gitignore"
# 忽略 Intlayer 生成的文件
.intlayer
```

## VS Code 插件

为了提升你使用 Intlayer 的开发体验，你可以安装官方的 **Intlayer VS Code 插件**。

- [从 VS Code 插件市场安装](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![在 Home.tsx 中的 useIntlayer 上按 F12，会打开内容文件 home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

该扩展提供：

- 翻译键的**自动补全**。
- 针对缺失翻译的**实时错误检测**。
- 已翻译内容的**行内预览**。
- 轻松创建和更新翻译的**快速操作**。

有关如何使用该扩展的更多详细信息，请参阅 [Intlayer VS Code 扩展文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)。

- [Intlayer VS Code 扩展文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)

## 深入了解

翻译人员可以直接在运行中的应用里编辑文本，也可以在代码之外的 Intlayer Studio 中编辑：

![可视化编辑器：在应用中选中的文本，侧边面板显示其英语、法语和西班牙语的值](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

## 文档参考

- [Intlayer 文档](https://intlayer.org)
- [SolidStart 文档](https://start.solidjs.com)
- [useIntlayer Hook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/solid-intlayer/useIntlayer.md)
- [useLocale Hook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/solid-intlayer/useLocale.md)
- [内容声明](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)
- [配置](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)

## 常见问题

<FAQ>

<Question title="Intlayer 支持 Solid 2 吗？">

支持。`solid-intlayer` 通过同一个包、同一套 API（`IntlayerProvider`、`useIntlayer`、`useLocale` 等）同时适用于 Solid 1.9 和 Solid 2。它会在运行时检测已安装的 `solid-js` 版本并使用对应的原语，例如动态字典在 Solid 1 中使用 `<Suspense>`，在 Solid 2 中使用 `<Loading>`。使用哪个 Solid 版本由你的框架决定，Intlayer 会随之适配。完整的 Solid 2 配置可参考 [Vite + Solid 示例](https://github.com/aymericzip/intlayer/tree/main/examples/vite-solid-app)。

- [Vite + Solid 示例](https://github.com/aymericzip/intlayer/tree/main/examples/vite-solid-app)

</Question>
<Question title="国际化 Solid Start 应用有哪些不同的解决方案？">

- **`@solid-primitives/i18n`**：社区的原语方案，需要开发者自行组装、加载和进行类型标注的扁平字典。
- **带有 Solid 包装层的 `i18next`**：成熟的目录生态，但在 Solid Start 中没有针对支持语言环境的路由或服务端渲染提供开箱即用的支持。
- **`Intlayer`**：最先进的解决方案。内容可以在代码库中的任何位置声明（[靠近每个组件或集中管理](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/per-component_vs_centralized_i18n.md)），并在构建时进行编译，提供本地化路由、服务端语言环境解析、canonical 与 hreflang 链接、多语言站点地图、AI 辅助翻译、可视化编辑器和 Intlayer Studio。

在 Solid Start 上，差异主要体现在服务端能力上，本指南将其作为专门的步骤进行了讲解，而无需开发者从零摸索。请参阅 [为什么选择 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/interest_of_intlayer.md) 和 [Solid i18n 性能基准](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/solid.md)。

- [为什么选择 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/interest_of_intlayer.md)
- [Solid i18n 性能基准](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/solid.md)

</Question>
<Question title="i18n 会给我的 Solid Start bundle 体积增加多少？">

页面不会下载它不渲染的文本：编译器将 `useIntlayer` 调用替换为组件实际使用的条目，[动态词典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/index.md)再按语言拆分。这远小于基于 namespace 的方案：服务端渲染的标记在服务器上解析内容，未使用的键和语言会被剔除。在 [Solid 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/solid.md)的静态配置中，页面包平均大小使用 Intlayer 时约为 35.4 KB，使用 Tolgee 时约为 91.8 KB。请参阅 [bundle 优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)和[基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/solid.md)。

- [动态字典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/index.md)
- [Bundle 体积优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)
- [性能基准](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/solid.md)

</Question>
<Question title="我可以从 @solid-primitives/i18n 或 i18next 迁移而无需重写组件吗？">

基本可以。请按照 [i18next 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_i18next_to_intlayer.md) 迁移内容。您也可以逐步迁移：[JSON 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-json.md) 将现有的 JSON 目录作为单一真实来源（source of truth），并生成 Intlayer 字典，使两个层在逐个组件迁移时保持同步。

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

不需要。运行 `npx intlayer extract`，Intlayer 会读取您的组件，提取面向用户的字符串，并在每个组件旁边生成 `.content` 文件，这样您只需审查 diff，而无需手动逐一复制字符串到语言目录中。本指南的第 16 步详细介绍了此过程。

如需全自动流程，[Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md) 可在构建时执行相同操作：它在每次更改时扫描您的 JSX、TSX、Vue 和 Svelte 源代码，生成字典并通过模块热替换 (HMR) 保持同步，因此完全无需手动维护键名。

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)

开启编译器前有两个限制值得了解：它通过静态分析工作，因此仅在运行时存在的字符串（如 API 错误代码或 CMS 字段）无法被捕获；此外它需要区分用户文本和应用程序逻辑（如 `className="active"` 或状态代码），在大型代码库中需要少量注解。而 [extract 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md) 则通过让您参与审查避免了这两个问题。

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
<Question title="Intlayer 是否支持 Solid Start 服务端渲染 (SSR)？">

是的。第 7 步在服务端为应用提供语言环境，第 8 步在服务端设置 `lang` 和 `dir` 属性，因此首次 HTML 响应就已经包含正确的语言，这正是爬虫与社交预览机器人读取的内容。

</Question>
<Question title="更改语言环境是否会重新渲染整个应用？">

不会。内容由 Solid signals 驱动，因此切换语言仅会更新读取已更改值的 DOM 节点，而无需重新运行外层的组件代码。

</Question>
<Question title="如何添加规范链接 (canonical) 和 hreflang 链接？">

第 12 步对此进行了介绍。`getMultilingualUrls` 会为每个声明的语言环境构建备用链接（包括 `x-default`），第 14 步将相同的数据提供给多语言站点地图，使页面的每个语言版本都能相互链接。

</Question>
<Question title="如何在本地化路由上处理 404 页面？">

见第 13 步。`matchFilters`（第 6 步）在语言段中只接受已声明的语言，因此 `/xx/about` 会落入兜底路由并返回真正的 404，而不会作为重复页面被索引。

</Question>
<Question title="我必须在 URL 中包含语言环境吗？">

不需要。`routing.mode` 支持 `"prefix-no-default"`（默认）、`"prefix-all"`、`"no-prefix"` 和 `"search-params"`，而 `routing.domains` 可将每个语言环境映射到独立域名。请参阅 [配置参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)。

- [配置参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)

</Question>
<Question title="如何在服务端函数 (server function) 中获取语言环境？">

第 15 步对此进行了介绍。为请求解析出的语言环境可在服务端函数内部直接获取，因此在服务端获取的数据可以直接在同一步骤中进行本地化，无需在客户端二次翻译。

</Question>
<Question title="如何使用 AI 自动翻译应用？">

运行 `npx intlayer fill`。它会使用您选择的 LLM、您自己的提供商和 API 密钥填充缺失的翻译，并且 `--git-diff` 参数可将处理范围限制在当前分支修改的内容。请参阅 [fill 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/fill.md) 和 [CI/CD 集成](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/CI_CD.md)。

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

可以通过自托管的 [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)（任何人都可以直接在运行中的应用上就地修改文案），或通过 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) 进行无需重新部署的内容外部化更新。

- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

</Question>
<Question title="Intlayer 是免费且开源的吗？">

是的，基于 Apache 2.0 许可证开源，包含商业用途。托管版 Studio 是可选的付费服务，同时完全支持 [自托管](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)。

- [自托管](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)

</Question>

</FAQ>
