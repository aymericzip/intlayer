---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "在 Next.js 16 App Router 中使用 next-i18next：配置指南"
description: "在 Next.js 16 App Router 应用中配置 next-i18next v16：proxy.ts、服务端组件中的 getT、客户端组件中的 useT、命名空间和 SEO 元数据。"
keywords:
  - next-i18next
  - next-i18next app router
  - i18next
  - i18next nextjs
  - nextjs i18n
  - 国际化
  - 博客
  - Next.js
  - JavaScript
  - React
slugs:
  - blog
  - nextjs-internationalization-using-next-i18next
applicationTemplate: https://github.com/aymericzip/next-i18next-template
history:
  - version: 7.0.6
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# 如何在 Next.js 16 App Router 中配置 next-i18next

## 目录

<TOC/>

## 什么是 next-i18next？

[next-i18next](https://github.com/i18next/next-i18next) 是构建在 `i18next` 和 `react-i18next` 之上的一层轻量封装，负责处理与 Next.js 的对接：在 proxy 中检测语言、区分服务端与客户端，以及把已加载的翻译传给浏览器。

从 16 版开始，它支持 App Router。服务端组件调用 `await getT()`，客户端组件调用 `useT()`，`createProxy()` 则在 `proxy.ts` 中检测语言。Pages Router 的 API（`appWithTranslation`、`serverSideTranslations`）仍然保留在 `next-i18next/pages` 下。

它支持 React Server Components：任何服务端组件、layout 或 `generateMetadata` 都可以直接 `await getT("namespace")`，无需通过 props 向下传递 `t`。

还在挑选库？请阅读 [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/next-i18next_vs_next-intl_vs_intlayer.md)，或 [next-intl 指南](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/i18n_using_next-intl.md)。

## 在 Next.js App Router 中配置 next-i18next

本指南使用 next-i18next 16 和 Next.js 16，并把 locale 放在 URL 中（`/en/about`、`/fr/about`）。最终的项目结构如下：

```bash
.
├── i18n.config.ts
├── proxy.ts
├── types
│   └── i18next.d.ts
├── components
│   ├── Counter.tsx
│   └── LanguageSwitcher.tsx
└── app
    ├── sitemap.ts
    ├── i18n
    │   └── locales
    │       ├── en
    │       │   ├── common.json
    │       │   └── home.json
    │       └── fr
    │           ├── common.json
    │           └── home.json
    └── [lng]
        ├── layout.tsx
        └── page.tsx
```

<Steps>
<Step number={1} title="安装 next-i18next、i18next 和 react-i18next">

```bash packageManager="npm"
npm install next-i18next i18next react-i18next
```

```bash packageManager="pnpm"
pnpm add next-i18next i18next react-i18next
```

```bash packageManager="yarn"
yarn add next-i18next i18next react-i18next
```

</Step>
<Step number={2} title="按命名空间创建翻译文件">

每个 locale 的每个命名空间对应一个 JSON 文件。页面只加载它用到的命名空间。

<Tabs group="locale">
 <Tab value='en' label='英语'>

```json fileName="app/i18n/locales/en/common.json"
{
  "appTitle": "Next.js i18n App"
}
```

```json fileName="app/i18n/locales/en/home.json"
{
  "title": "Home",
  "description": "Home page description",
  "counter": {
    "label": "Counter",
    "increment": "Increment"
  }
}
```

 </Tab>
 <Tab value='fr' label='法语'>

```json fileName="app/i18n/locales/fr/common.json"
{
  "appTitle": "Application Next.js i18n"
}
```

```json fileName="app/i18n/locales/fr/home.json"
{
  "title": "Accueil",
  "description": "Description de la page d'accueil",
  "counter": {
    "label": "Compteur",
    "increment": "Incrémenter"
  }
}
```

 </Tab>
</Tabs>

> 放在 `public/locales/` 中的文件也能用，但仅限于普通的 Node 服务器。在 Vercel 或其他 serverless 平台上，运行时 `public/` 并不在文件系统中，所以请把文件放在应用内部，并通过 `resourceLoader` 加载（见下一步）。

</Step>
<Step number={3} title="配置 next-i18next">

```ts fileName="i18n.config.ts"
import type { I18nConfig } from "next-i18next/proxy";

const i18nConfig: I18nConfig = {
  supportedLngs: ["en", "fr"],
  fallbackLng: "en",
  defaultNS: "common",
  ns: ["common", "home"],
  resourceLoader: (language, namespace) =>
    import(`./app/i18n/locales/${language}/${namespace}.json`),
};

export default i18nConfig;
```

从 `next-i18next/proxy` 导入类型，这样该配置在 proxy 中加载时也是安全的。如果默认语言不需要前缀（使用 `/about` 而不是 `/en/about`），请设置 `hideDefaultLocale: true`。

</Step>
<Step number={4} title="在 proxy.ts 中检测 locale（Next.js 16 中间件）">

Next.js 16 用 `proxy.ts` 取代了 `middleware.ts`：

```ts fileName="proxy.ts"
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";

export const proxy = createProxy(i18nConfig);

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|assets|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
```

proxy 依次从 cookie、`Accept-Language` 请求头和 `fallbackLng` 中读取语言，并把 `/about` 重定向到 `/en/about`。在 Next.js 15 或更早的版本中，请在 `middleware.ts` 中使用 `next-i18next/middleware` 提供的 `createMiddleware`。

</Step>
<Step number={5} title="在根 layout 中加载翻译">

```tsx fileName="app/[lng]/layout.tsx"
import {
  initServerI18next,
  getT,
  getResources,
  generateI18nStaticParams,
} from "next-i18next/server";
import { I18nProvider } from "next-i18next/client";
import i18nConfig from "../../i18n.config";

initServerI18next(i18nConfig);

export async function generateStaticParams() {
  return generateI18nStaticParams();
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lng: string }>;
}) {
  const { lng } = await params;
  const { i18n } = await getT();
  const resources = getResources(i18n, ["common", "home"], [lng, "en"]);

  return (
    <html lang={lng} dir={i18n.dir(lng)}>
      <body>
        <I18nProvider language={lng} resources={resources}>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
```

`generateI18nStaticParams()` 为每种语言预渲染每个页面的一个版本。`getResources()` 负责序列化客户端组件需要的翻译。如果不传第二个和第三个参数，它会把所有支持语言的所有命名空间都写进 HTML，所以请列出客户端组件用到的命名空间，以及当前语言和回退语言。

</Step>
<Step number={6} title="在服务端组件中通过 getT 使用翻译">

```tsx fileName="app/[lng]/page.tsx"
import { getT } from "next-i18next/server";
import Counter from "../../components/Counter";

export default async function HomePage() {
  const { t } = await getT("home");

  return (
    <main>
      <h1>{t("title")}</h1>
      <Counter />
    </main>
  );
}
```

在 Next.js 16.3 及更高版本中，`getT()` 从 `[lng]` 段读取语言，不会让路由变成动态路由，因此静态预渲染依然有效。Route Handlers 和 Server Actions 没有路由段：请自行用 `getT("home", { lng })` 传入语言。

如果要在服务端组件中使用 `<Trans>`，请从 `react-i18next/TransWithoutContext` 导入，并同时传入 `t` 和 `i18n`。

</Step>
<Step number={7} title="在客户端组件中通过 useT 使用翻译">

```tsx fileName="components/Counter.tsx"
"use client";

import { useState } from "react";
import { useT } from "next-i18next/client";

export default function Counter() {
  const { t, i18n } = useT("home");
  const [count, setCount] = useState(0);

  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      {t("counter.increment")}:{" "}
      {new Intl.NumberFormat(i18n.language).format(count)}
    </button>
  );
}
```

`useT` 之所以可用，是因为根 layout 用 `I18nProvider` 包裹了整个应用。客户端组件用的 `<Trans>` 由 `next-i18next/client` 导出。

</Step>
<Step number={8} title="为翻译 key 添加类型">

让 `i18next` 指向您的英文文件。之后 TypeScript 会检查传给 `t()` 的每个 key，服务端和客户端都一样。

```ts fileName="types/i18next.d.ts"
import "i18next";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    resources: {
      common: typeof import("../app/i18n/locales/en/common.json");
      home: typeof import("../app/i18n/locales/en/home.json");
    };
  }
}
```

配置完成后，`t("counter.increment")` 可以通过编译，而 `t("counter.incremnt")` 会报错。TypeScript 不会检查法语文件是否包含相同的 key。

</Step>
<Step number={9} title="切换语言" isOptional={true}>

locale 放在 URL 中时，切换语言就是跳转到另一个前缀下的同一路径：

```tsx fileName="components/LanguageSwitcher.tsx"
"use client";

import { usePathname, useRouter } from "next/navigation";

export default function LanguageSwitcher({
  supportedLngs,
}: {
  supportedLngs: string[];
}) {
  const pathname = usePathname();
  const router = useRouter();

  const switchLocale = (locale: string) => {
    const segments = pathname.split("/");
    segments[1] = locale;
    router.push(segments.join("/"));
  };

  return (
    <nav aria-label="语言选择器">
      {supportedLngs.map((locale) => (
        <button key={locale} type="button" onClick={() => switchLocale(locale)}>
          {locale}
        </button>
      ))}
    </nav>
  );
}
```

proxy 会把新语言保存在 cookie 中，供下次访问使用。如果 URL 中不包含 locale（`localeInPath: false`），请改用 `next-i18next/client` 提供的 `useChangeLanguage()` hook。

</Step>
<Step number={10} title="翻译元数据并添加 hreflang" isOptional={true}>

`getT` 同样可以在 `generateMetadata` 中使用。添加 `alternates.languages`，Next.js 就会渲染 `hreflang` 链接：

```tsx fileName="app/[lng]/page.tsx"
import type { Metadata } from "next";
import { getT } from "next-i18next/server";
import i18nConfig from "../../i18n.config";

const origin = "https://example.com";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lng: string }>;
}): Promise<Metadata> {
  const { lng } = await params;
  const { t } = await getT("home", { lng });

  const languages = Object.fromEntries(
    i18nConfig.supportedLngs.map((language) => [
      language,
      `${origin}/${language}`,
    ])
  );

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `${origin}/${lng}`,
      languages: {
        ...languages,
        "x-default": `${origin}/${i18nConfig.fallbackLng}`,
      },
    },
  };
}
```

</Step>
<Step number={11} title="在 sitemap 中列出所有 locale" isOptional={true}>

```ts fileName="app/sitemap.ts"
import type { MetadataRoute } from "next";
import i18nConfig from "../i18n.config";

const origin = "https://example.com";
const paths = ["", "/about"];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({
    url: `${origin}/${i18nConfig.fallbackLng}${path}`,
    lastModified: new Date(),
    alternates: {
      languages: Object.fromEntries(
        i18nConfig.supportedLngs.map((language) => [
          language,
          `${origin}/${language}${path}`,
        ])
      ),
    },
  }));
}
```

这就是上面的 proxy matcher 排除 `sitemap.xml` 和 `robots.txt` 的原因：否则它们会被重定向到 `/en/sitemap.xml`。在 `robots.txt` 中，请在每个前缀下都屏蔽私有路由（`/dashboard`、`/en/dashboard`、`/fr/dashboard`）。其余内容请参阅 [i18n 与 SEO 指南](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/internationalization_and_SEO.md)。

</Step>
</Steps>

### Pages Router

Pages Router 项目继续使用 `next-i18next/pages` 中的 v15 API：在 `_app` 中使用 `appWithTranslation`，在 `getStaticProps` 中使用 `serverSideTranslations`。迁移期间，两种 router 可以在同一个应用中共存；具体配置见 [next-i18next README](https://github.com/i18next/next-i18next)。

## 基准测试对 next-i18next 的结论

[Next.js i18n 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/nextjs.md) 用每个库构建同一个包含 10 个页面、10 种语言的 Next.js 应用，并测量最终到达浏览器的内容。测试使用的 `next-i18next` 版本为 16.3.0。

<I18nBenchmark framework="nextjs" packages="next-i18next,@intlayer/next-i18next,next-intlayer" vertical/>

| 方案（gzip）                      |  库体积 | 页面 JS 平均 | 其他语言泄漏 | 其他页面泄漏 |
| :-------------------------------- | ------: | -----------: | -----------: | -----------: |
| 基准（无 i18n）                   |       - |     141.0 KB |         0.0% |         0.0% |
| `next-i18next`                    | 19.7 KB |     169.5 KB |        50.0% |        89.8% |
| `@intlayer/next-i18next` (compat) |  9.4 KB |     150.7 KB |         0.0% |         0.0% |
| `next-intlayer`（原生 Intlayer）  |  5.5 KB |     141.3 KB |         0.0% |         0.0% |

要点：

- 当所有命名空间都在根部加载时，页面收到的翻译内容中有 89.8% 属于其他页面。请在每个页面中调用 `getT("namespace")`，并只把客户端组件用到的命名空间传给 `getResources()`。
- 要让其他 locale 不出现在 HTML 中，请像第 5 步那样，把当前语言和回退语言传给 `getResources()`。
- 无论内容多少，provider 和 hook 在每个页面上都约占 19.7 KB（gzip）。

## 已经在用 next-i18next？

[`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/next-i18next.md) 适配器通过 `next.config.ts` 中的一个插件替换运行时，您的 next-i18next 导入和组件保持不变。它就是上表中的 "compat" 一行。对于纯 i18next 代码，可以使用 [`@intlayer/i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/i18next.md)。[迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_next-i18next_to_intlayer.md) 一步步介绍了如何切换。

## 常见问题

<FAQ>

<Question title="next-i18next 支持 Next.js App Router 吗？">

支持，从 16 版开始。它为服务端组件提供 `getT()`，为客户端组件提供 `useT()`，并通过 `createProxy()` 检测 locale。Pages Router 的 API 已移至 `next-i18next/pages`。

</Question>

<Question title="如何在服务端组件中使用 next-i18next？">

在任意服务端组件、layout 或 `generateMetadata` 中调用 `const { t } = await getT("namespace")`。在此之前，先在根 layout 中调用一次 `initServerI18next(config)`。在 Route Handlers 和 Server Actions 中，用 `getT("namespace", { lng })` 传入语言。

</Question>

<Question title="如何只加载页面需要的命名空间？">

在服务端，`getT("home")` 会为该页面加载 `home` 命名空间。对于客户端，请把命名空间和语言列表传给 `getResources(i18n, namespaces, languages)`，否则它会把全部内容都序列化。

</Question>

<Question title="应该选 next-i18next 还是 next-intl？">

两者都支持 App Router 和服务端组件。next-intl 读取 ICU 消息。next-i18next 保留了 i18next 生态：插件、后端以及 `_one` / `_other` 复数 key。[对比文章](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/next-i18next_vs_next-intl_vs_intlayer.md) 从 bundle 体积、类型和路由等方面进行了比较。

</Question>

<Question title="还需要 middleware.ts 吗？">

在 Next.js 16 上，请使用 `proxy.ts` 搭配 `createProxy`。`next-i18next/middleware` 中的 `createMiddleware` 保留给 Next.js 15 及更早的版本使用。

</Question>

</FAQ>

## 延伸阅读

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/next-i18next_vs_next-intl_vs_intlayer.md)
- [在 Next.js 中配置 next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/i18n_using_next-intl.md)
- [在 Next.js 16 中配置 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_16.md)
- [i18next vs @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/i18next_vs_intlayer-i18next.md)
- [Next.js i18n 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/nextjs.md)
- [国际化与 SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/internationalization_and_SEO.md)
- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)

<Sponsor startDate="2026-08-24" endDate="2027-08-24">

当您通过 i18next 的模块增强为 common.json 和 about.json 这样的命名空间添加类型时，实际上就已经定义了一个内容 schema。接下来的问题是：这个 schema 放在哪里，由谁来编辑。Sanity 把它当作一等公民：您在代码中建模字段、引用和校验规则，编辑人员则在 Sanity Studio 中基于同一个模型工作，而不必为每种语言手动编辑 JSON。

内容以结构化 JSON 的形式存放在 Content Lake 中，可以通过 GROQ 查询并经由 API 提供，locale 是一个字段而不是一个文件夹。对于 Next.js App Router 项目，您可以在服务端获取某个命名空间，按照本文的模式把它传给 i18n provider，并让同一个数据源同时为应用、邮件和 agent 提供内容。随着语言和使用场景的增加，schema 始终是约定，交付层依然是 i18next。

</Sponsor>
