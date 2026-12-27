---
createdAt: 2026-09-09
updatedAt: 2026-12-26
priority: 9
title: "Remix 3 i18n - 完整的应用多语言国际化翻译指南"
description: "在 Remix 3 中配置 Intlayer：在路由中间件中检测语言，翻译路由处理器和视图，并生成本地化 URL。"
keywords:
  - 国际化
  - 文档
  - Intlayer
  - Remix 3
  - Remix
  - JavaScript
  - TypeScript
  - Web 标准
slugs:
  - doc
  - environment
  - remix-3
applicationTemplate: https://github.com/aymericzip/intlayer-remix-3-template
applicationShowcase: https://remix-3.intlayer.org
history:
  - version: 9.12.0
    date: 2026-12-12
    changes: "新增本地化链接：`localizeHref`、`localize(redirect)` 和 `remix-intlayer` 的 JSX 运行时"
  - version: 9.5.5
    date: 2026-09-19
    changes: "使用 remix-intlayer 中间件和Hook"
  - version: 9.5.0
    date: 2026-09-09
    changes: "Remix 3 初始文档"
author: aymericzip
---

# 使用 Intlayer 翻译您的 Remix 3 网站

使用 **Intlayer** 为 **Remix 3** 应用配置 i18n：语言环境感知路由、类型安全的内容声明和服务端渲染的 JSX 组件，支持 Node.js、Bun、Deno 和 Cloudflare Workers。

## 什么是 Remix 3？

**Remix 3** 是一个**完全基于 Web 标准构建的、可组合且与运行时无关的 Web 框架**。它不绑定任何打包工具或专有服务器 API，以单一用途的软件包形式发布：

- **`remix/fetch-router`** (或 `remix/router`): 基于 Fetch API (`Request` 与 `Response`) 构建的轻量且符合规范的路由。
- **`remix/component`**: JSX 组件模型 (`jsxImportSource: "remix/component"`)。组件是一个接收 Handle 并返回渲染函数的设置函数，外观类似 React，但状态保存在纯 JavaScript 闭包中。
- **`remix/middleware/render`**: 为每个请求挂载 `context.render(<Page />)`，将 JSX 树以流式传输转换为 HTML `Response`。
- **`remix/node-fetch-server`**: Node.js 服务器适配器，原生支持 Bun、Deno 与边缘运行时。
- **`remix/cookie`**: 具备加密安全性的 Cookie 解析与序列化工具。

**`remix-intlayer`** 提供语言环境中间件，以及绑定到 Remix 请求上下文的 `react-intlayer` 的 `useIntlayer` / `useDictionary` / `useLocale` Hook。借助 **Intlayer**，你将获得编译时安全性、自动化 AI 翻译、零开销服务端渲染和语言环境路由。

## 目录

<TOC/>

## 为什么选择 Intlayer 而不是其他方案？

与 `i18next` 或自定义翻译加载器相比，Intlayer 提供：

<AccordionGroup>
<Accordion header="全面支持 Remix 3 和 Web 标准">

`remix-intlayer` 作为基于 Web 标准（`Request`、`Response`、`Headers`、`URL`）的中间件接入 Remix 3 的 Fetch 路由器。它从 URL 路径、Cookie 或 `Accept-Language` 标头读取语言环境，并提供给处理程序、视图和 `remix/component` 组件，无需层层传递，也不会将你锁定在某个运行时。

</Accordion>
<Accordion header="类型安全的内容声明">

没有松散的 JSON 键，也不会因缺少键而在运行时崩溃。TypeScript 会检查每个已声明的语言环境，并在翻译缺失或无效时于构建时发出警告。

![home.content.ts 中的 TypeScript 错误：缺少 en 翻译](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

</Accordion>
<Accordion header="服务端零打包体积开销">

Remix 3 在服务端渲染 JSX 并流式传输 HTML，因此输出中只包含所请求语言环境的文本。除非组件被标记为 `clientEntry`，否则无需水合包或翻译目录。

</Accordion>
<Accordion header="原生支持 AI 智能体与自动化">

内容声明（`.content.ts`）与路由逻辑放在一起，从而减少大语言模型（LLM）所需的上下文。`intlayer fill` 和 `intlayer test` 可在 CI/CD 中自动翻译，费用即你自己的 AI 提供商费用。

</Accordion>
<Accordion header="可视化编辑器与 Intlayer Studio">

自托管的[可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)和 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) 让非技术编辑、翻译人员和文案无需重新部署代码即可更新内容。

![可视化编辑器：在应用中选中的文本，侧边面板显示其英语、法语和西班牙语的值](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## 分步指南

<Tabs defaultTab="code">
  <Tab label="代码" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-remix-3-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - 如何使用 Intlayer 实现应用国际化"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="演示" value="demo">

<iframe
  src="https://remix-3.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo Intlayer Remix 3 模板"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

在 GitHub 上查看 [应用模板](https://github.com/aymericzip/intlayer-remix-3-template)。

<Steps>
<Step number={1} title="安装依赖">

使用你喜欢的包管理器安装 `intlayer`、`remix-intlayer` 和 `remix`（版本 3）：

```bash packageManager="npm"
npm install intlayer remix-intlayer remix
```

```bash packageManager="pnpm"
pnpm add intlayer remix-intlayer remix
```

```bash packageManager="yarn"
yarn add intlayer remix-intlayer remix
```

```bash packageManager="bun"
bun add intlayer remix-intlayer remix
```

- **`intlayer`**: 核心国际化引擎，负责配置管理、字典声明 (`t()`, `Dictionary`)、CLI 工具和运行时解释器。
- **`remix-intlayer`**：Remix 3 集成：解析每个请求语言环境的 `intlayer()` 路由器中间件，以及在下游任何位置读取它的 `useIntlayer`、`useDictionary` 和 `useLocale` Hook。
- **`remix`**: 统一的 Remix 3 框架包，导出 `remix/router`、`remix/routes`、`remix/component`、`remix/middleware/render` 以及 `remix/node-fetch-server`。

</Step>
<Step number={2} title="配置 Intlayer">

### 架构

`intlayer()` 在 `createRouter()` 中注册于 `render()` 之前。它在路由匹配前去掉语言环境前缀，因此 `src/routes.ts` 中每条路由只需声明一次，无需 `:locale` 段。请求的其余部分在 `AsyncLocalStorage` 作用域内运行，`useIntlayer` / `useLocale` 无需参数即可读取语言环境。内容声明放在 `src/` 中的视图旁边：

```bash
.
├── src
│   ├── home.content.ts               # Home page content declaration
│   ├── router.tsx                    # createRouter() with the intlayer() and render() middleware
│   ├── routes.ts                     # Type-safe routes, declared once without locale segment
│   ├── server.ts                     # fetch handler (Node.js, Bun, Deno, Cloudflare Workers)
│   └── views
│       ├── document.tsx              # HTML shell setting <html lang dir> from the locale
│       └── home.tsx                  # Localized page using useIntlayer / useLocale
├── intlayer.config.ts
├── package.json
└── tsconfig.json
```

### 配置

在项目根目录下创建 `intlayer.config.ts`，声明支持的语言及国际化设置：

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.CHINESE,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.mjs" codeFormat="esm"
import { Locales } from "intlayer";

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.CHINESE,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.cjs" codeFormat="commonjs"
const { Locales } = require("intlayer");

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.CHINESE,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

module.exports = config;
```

> 更多配置项说明请参阅 [配置文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)。

- [配置文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)

</Step>
<Step number={3} title="声明多语言内容">

在 `.content.ts` 文件中声明本地化内容：

```typescript fileName="src/home.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      zh: "欢迎使用 Remix 3",
      en: "Welcome to Remix 3",
      fr: "Bienvenue sur Remix 3",
      es: "Bienvenido a Remix 3",
    }),
    description: t({
      zh: "基于 Web 标准构建并具备原生多语言支持的组合式应用。",
      en: "A composable, web-standard application with native i18n.",
      fr: "Une application composable basée sur les standards web avec i18n native.",
      es: "Una aplicación componible basada en estándares web con i18n nativa.",
    }),
    switchLanguage: t({
      zh: "切换语言：",
      en: "Switch language:",
      fr: "Changer de langue :",
      es: "Cambiar idioma:",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

> Intlayer 还支持 JSON、YAML 和 CommonJS 声明格式。请参阅 [内容声明文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)。

- [内容声明文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)

![在 Home.tsx 中的 useIntlayer 上按 F12，会打开内容文件 home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

</Step>
<Step number={4} title="构建 Intlayer 字典">

编译字典声明以生成 TypeScript 类型与运行时定义：

```bash packageManager="npm"
npx intlayer build
```

```bash packageManager="pnpm"
pnpm dlx intlayer build
```

```bash packageManager="yarn"
yarn dlx intlayer build
```

```bash packageManager="bun"
bun x intlayer build
```

此操作会将内容编译至 `.intlayer` 产物目录中，提供完整的 TypeScript 自动补全和快速字典查询。

</Step>
<Step number={5} title="添加 Intlayer 中间件">

Remix 3 通过 `createRouter({ middleware: [...] })` 提供可组合的中间件流水线。

`remix-intlayer` 提供 `intlayer()` 中间件，它是 `next-intlayer` 和 `vite-intlayer` 代理在 Remix 中的对应实现。对于每个传入请求，它会：

1. 按照 `routing.mode`（默认 `prefix-no-default`）**路由语言环境**。没有语言前缀的 URL 会重定向到检测到的语言环境（存储 Cookie `INTLAYER_LOCALE` 或自定义标头 `x-intlayer-locale`，然后是标准 `Accept-Language` 协商，最后是 `defaultLocale`）的本地化 URL，除非该语言不需要前缀。`/fr/about` 这类带前缀的 URL 以法语**从 `/about` 路由**提供，`/en/about` 重定向到 `/about`，`routing.rewrite` 规则双向生效（`/fr/about` → `/fr/a-propos`）。在 `search-params` 模式下，URL 以 `?locale=` 携带语言环境。静态资源以及 `routing.domains` 配置下的语言域名，处理方式与其他集成相同。
2. 将**解析出的语言环境**写入 Remix 请求上下文，即 `context.intlayer`（或 `context.get(Intlayer)`），包含 `locale`、`defaultLocale` 和 `availableLocales`。
3. 通过配置的 Cookie / 标头**持久化语言环境**，使后续请求解析出相同的语言环境。

因此在任何路由模式下，路由都只需声明一次，无需 `:locale` 段。请求的其余部分在绑定到请求上下文的 `AsyncLocalStorage` 作用域内运行，Hook 在路由处理程序、视图和 `remix/component` 组件中无需参数即可读取语言环境：

```typescript
import { useIntlayer, useLocale } from "remix-intlayer";

// 中间件下游的任何位置
const { locale, availableLocales } = useLocale();
const { title } = useIntlayer("home");
```

`useIntlayer("home", "fr")` 或 `useIntlayer("faq", { item: 2 })` 可在单次调用中覆盖请求语言环境，而 `useDictionary(homeContent)` 读取导入的字典而不是键。在请求之外，Hook会回退到默认语言环境。

> 中间件还会在服务器启动时准备 Intlayer 字典，因此即使缺少 `intlayer build` 也不会导致注册表为空。

> 在 `intlayer.config.ts` 中设置 `routing.enableProxy: false`，即可只保留语言环境解析，并自行处理路由。`intlayer({ ignore })` 会让匹配的请求保持不变（例如 API 前缀），而 `intlayer({ isDevServer })` 控制在默认的 `enableProxy` 自动模式下，存储的语言环境是否驱动重定向。

</Step>
<Step number={6} title="定义类型安全路由">

使用 `remix/routes` 的 `route()` 定义应用路由。只需声明一次，不带语言段。中间件会基于它们提供所有语言：

```typescript fileName="src/routes.ts" codeFormat={["typescript", "esm"]}
import { route } from "remix/routes";

export const routes = route({
  home: "/",
});
```

`route()` 在整个应用中提供类型安全的 URL 生成，`getLocalizedPath` 则对其应用路由模式：

```typescript
import { getLocalizedPath } from "intlayer";

routes.home.href(); // "/"
getLocalizedPath(routes.home.href(), "fr"); // "/fr"
getLocalizedPath(routes.home.href(), "en"); // "/" (default locale)
```

</Step>
<Step number={7} title="使用 JSX 渲染本地化页面">

Remix 3 使用来自 `remix/component` 的 JSX 组件渲染 UI。组件是一个接收 `Handle` 并返回**渲染函数**的**设置函数**。设置函数每个实例仅执行一次，渲染函数在每次更新时执行，并通过 `handle.props` 读取属性。

从一个共享的 `Document` 外壳开始，它根据中间件解析的语言环境设置 `<html lang="..." dir="...">` 属性：

```tsx fileName="src/views/document.tsx" codeFormat={["typescript", "esm"]}
import { getHTMLTextDir } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, RemixNode } from "remix/component";

type DocumentProps = {
  title: string;
  children?: RemixNode;
};

export const Document = (handle: Handle<DocumentProps>) => () => {
  const { title, children } = handle.props;
  const { locale } = useLocale();

  return (
    <html lang={locale} dir={getHTMLTextDir(locale)}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
      </head>
      <body>{children}</body>
    </html>
  );
};
```

然后创建主页。它使用 `useIntlayer` 读取本地化字典，并根据路由器在第 8 步传入的 `pathname` 属性渲染语言切换器：

```tsx fileName="src/views/home.tsx" codeFormat={["typescript", "esm"]}
import { getLocaleName, getLocalizedUrl, getPathWithoutLocale } from "intlayer";
import { useIntlayer, useLocale } from "remix-intlayer";
import type { Handle } from "remix/component";
import { Document } from "./document";

export const HomePage = (handle: Handle<{ pathname: string }>) => () => {
  const { locale, availableLocales } = useLocale();
  const home = useIntlayer("home");
  const pathWithoutLocale = getPathWithoutLocale(handle.props.pathname);

  return (
    <Document title={home.title}>
      <header>
        <nav aria-label="Languages">
          <span>{home.switchLanguage}</span>
          <ul>
            {availableLocales.map((localeItem) => {
              const isActive = localeItem === locale;

              return (
                <li key={localeItem} class="p-1">
                  <a
                    href={getLocalizedUrl(pathWithoutLocale, localeItem)}
                    hreflang={localeItem}
                    class={isActive ? "active" : undefined}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {getLocaleName(localeItem, locale)}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>
      <main>
        <h1>{home.title}</h1>
        <p>{home.description}</p>
      </main>
    </Document>
  );
};
```

> Remix JSX 不是 React：`class` 原样书写（也接受 `className`），并且通过 `handle.update()` 显式触发重新渲染。插值会自动转义。Intlayer Hook是读取请求作用域的普通函数，因此可以从 setup 函数或 render 函数中调用。

</Step>
<Step number={8} title="串联路由器与服务器">

在 Intlayer 中间件旁添加来自 `remix/middleware/render` 的 `render()` 中间件。它会在每个请求上挂载 `context.render(node, init)`，将 JSX 树流式转换为 HTML `Response`（在最前添加 `<!DOCTYPE html>` 并设置 `Content-Type` 请求头）：

```tsx fileName="src/router.tsx" codeFormat={["typescript", "esm"]}
import { intlayer } from "remix-intlayer";
import { render } from "remix/middleware/render";
import { createRouter } from "remix/router";
import { routes } from "./routes";
import { HomePage } from "./views/home";

// 1. Initialize router with Intlayer + render middleware
export const router = createRouter({
  middleware: [intlayer(), render()],
});

// 2. Map route handlers: `/`, `/fr`, `/es`… → `home`
router.map(routes, {
  actions: {
    home(context) {
      return context.render(<HomePage pathname={context.url.pathname} />);
    },
  },
});
```

> `context.render` 接受可选的 `ResponseInit` 作为第二个参数，例如 `context.render(<NotFoundPage />, { status: 404 })`。解析后的语言环境仍可作为 `context.intlayer.locale` 从处理程序访问，例如用于构建 `Response.json` 响应体。

最后，通过标准 `fetch` 处理函数暴露路由器。同一个路由器可无缝运行在 Node.js、Bun、Deno 及 Cloudflare Workers 上：

```typescript fileName="src/server.ts" codeFormat={["typescript", "esm"]}
import * as http from "node:http";
import { createRequestListener } from "remix/node-fetch-server";
import { router } from "./router";

const PORT = Number(process.env.PORT || 3000);

// Node.js
if (!process.versions.bun) {
  const server = http.createServer(
    createRequestListener((request) => router.fetch(request))
  );

  server.listen(PORT, () => {
    console.log(`服务器运行在 http://localhost:${PORT}`);
  });
}

// Bun / Deno / Cloudflare Workers
export default {
  port: PORT,
  fetch(request: Request) {
    return router.fetch(request);
  },
};
```

</Step>
<Step number={9} title="国际化链接" isOptional={true}>

中间件会把法语访问者从 `/about` 重定向到 `/fr/about`。直接链接到本地化的 URL，可以省去这次重定向，搜索引擎也能拿到正确的 URL。此组件会根据请求的语言本地化其 `href`：

```tsx fileName="src/views/localized-link.tsx" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, Props } from "remix/component";

export const LocalizedLink =
  (handle: Handle<Props<"a"> & { href: string }>) => () => {
    const { locale } = useLocale();

    return (
      <a {...handle.props} href={localizeHref(handle.props.href, locale)} />
    );
  };
```

外部链接、相对路径（`#faq`、`../`）和文件（`/logo.png`）保持不变。

<Tabs group="localized-link">
  <Tab label="组件" value="component">

在路由处理函数中，以同样的方式本地化重定向。使用下面的函数，`localizedRedirect("/about")` 会重定向到 `/fr/about`：

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = (
  location: string,
  init?: ResponseInit | number
) => {
  const { locale } = useLocale();

  return redirect(localizeHref(location, locale), init);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

在路由处理函数中，用 `localize` 包装 `redirect`（`remix/response/redirect`）：`localizedRedirect("/about")` 会重定向到 `/fr/about`。

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localize } from "remix-intlayer/navigation";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = localize(redirect);
```

- 传入 `locale` 即可重定向到其他语言：`localize(redirect, { locale: "es" })("/about")` 会重定向到 `/es/about`。

  </Tab>
  <Tab label="插件" value="plugin">

将 JSX import 源从 `remix/component` 改为 `remix-intlayer`：视图中的 `<a>` 元素会在渲染时被本地化，无需 `LocalizedLink`，`<a href="/about">` 会跳转到 `/fr/about`。

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "remix-intlayer"
  }
}
```

使用插件时，链接会跟随请求的语言。指向其他语言的链接（例如语言切换器中的链接）用 `hreflang` 指明该语言：`<a href="/about" hreflang="es">` 会跳转到 `/es/about`。重定向请使用 `localize(redirect)`（上一个标签页）。

  </Tab>
</Tabs>

</Step>
<Step number={10} title="审计并自动填充翻译">

Intlayer 提供 CLI 工具来审计缺失的翻译并借助 AI 自动补充：

```bash packageManager="npm"
# 审计缺失翻译
npx intlayer test

# 使用 AI 填充缺失翻译
npx intlayer fill
```

```bash packageManager="pnpm"
# 审计缺失翻译
pnpm dlx intlayer test

# 使用 AI 填充缺失翻译
pnpm dlx intlayer fill
```

```bash packageManager="yarn"
# 审计缺失翻译
yarn dlx intlayer test

# 使用 AI 填充缺失翻译
yarn dlx intlayer fill
```

```bash packageManager="bun"
# 审计缺失翻译
bun x intlayer test

# 使用 AI 填充缺失翻译
bun x intlayer fill
```

</Step>
</Steps>

## TypeScript 配置

将 JSX 指向 `remix/component` 运行时，并确保您的 `tsconfig.json` 包含生成的 `.intlayer` 类型：

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "moduleResolution": "Bundler",
    "module": "ESNext",
    "target": "ESNext",
    "jsx": "react-jsx",
    "jsxImportSource": "remix/component",
    "skipLibCheck": true,
    "strict": true
  },
  "include": ["src/**/*", ".intlayer/**/*.ts"]
}
```

> `jsxImportSource: "remix/component"` 使得 `<HomePage />` 会被解析为 Remix 的 `createElement` 而非 React 的。

## 结论

Remix 3 与 Intlayer 为你提供基于开放 Web 标准、精简、类型完备且可跨运行时移植的技术栈，从本地化营销页面到全球分布、边缘渲染的服务皆可胜任。

## 常见问题

<FAQ>

<Question title="在 Remix 3 中如何检测用户语言？">

在 `createRouter()` 中于 `render()` 之前注册 `intlayer()`。默认路由模式下，它优先使用 URL 前缀。没有前缀时，读取存储的 locale（`INTLAYER_LOCALE` cookie 或 `x-intlayer-locale` header），然后是 `Accept-Language`，最后是你的 `defaultLocale`。在请求中任意位置用 `useLocale()` 读取结果，或在 handler 中通过 `context.intlayer.locale` 读取。

</Question>

<Question title="如何给 Remix 3 应用添加 hreflang 标签？">

在文档组件的 `<head>` 中为每个 locale 渲染一个 `<link rel="alternate">`。`intlayer` 的 `getMultilingualUrls` 返回某路径在每个已声明 locale 下的本地化 URL：

```tsx
{
  Object.entries(getMultilingualUrls(pathWithoutLocale)).map(([lang, url]) => (
    <link rel="alternate" hreflang={lang} href={url} />
  ));
}
```

搜索引擎要求绝对的 `hreflang` 链接，因此请给每个 URL 加上站点 origin 前缀。

</Question>

<Question title="Intlayer 能在 Cloudflare Workers 或 Bun 上配合 Remix 3 使用吗？">

能。`remix-intlayer` 是一个 Fetch router middleware，因此同一个 router 可运行在 Node.js、Bun、Deno 和 Cloudflare Workers 上。它用 `node:async_hooks` 的 `AsyncLocalStorage` 保存请求的 locale。在 Cloudflare Workers 上，请在 Wrangler 配置中启用 `nodejs_compat` 兼容性标志，使该模块可用。

</Question>

</FAQ>
