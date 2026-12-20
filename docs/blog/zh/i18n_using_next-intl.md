---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "Next.js 16 中使用 next-intl：App Router 配置指南"
description: "在 Next.js 16 中逐步配置 next-intl：getRequestConfig、proxy.ts 语言路由、NextIntlClientProvider、useTranslations 与 getTranslations 的区别，以及 SEO。"
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - Next.js i18n
  - Next.js 国际化
slugs:
  - blog
  - nextjs-internationalization-using-next-intl
applicationTemplate: https://github.com/aymericzip/next-intl-template
history:
  - version: 7.0.0
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# 如何在 Next.js 16（App Router）中配置 next-intl

`next-intl` 是一个为 Next.js App Router 打造的 i18n 库。它负责语言路由、ICU 消息，以及服务端组件和客户端组件中的翻译。

本指南基于 [next-intl 模板](https://github.com/aymericzip/next-intl-template)（Next.js 16、next-intl 4）的代码，在 Next.js 16 应用中完成配置。还在挑选库？请先阅读 [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/next-i18next_vs_next-intl_vs_intlayer.md)。

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/next-i18next_vs_next-intl_vs_intlayer.md)

## 目录

<TOC/>

## 快速开始

1. 从 npm 安装 `next-intl` 包。
2. 创建 `src/i18n.ts`，在其中定义 locales、请求配置（`getRequestConfig`）和路由辅助函数。
3. 在 `next.config.ts` 中通过 `createNextIntlPlugin("./src/i18n.ts")` 注册该文件。
4. 从 `src/proxy.ts` 导出 next-intl 中间件。Next.js 16 用 `proxy.ts` 取代了 `middleware.ts`。
5. 把路由移到 `app/[locale]` 下，在 layout 中调用 `setRequestLocale`，并用 `NextIntlClientProvider` 包裹客户端组件。

## 逐步配置

<iframe
  src="https://ide.intlayer.org/aymericzip/next-intl-template?file=src/i18n.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="演示 CodeSandbox - 如何使用 Intlayer 实现应用国际化"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

项目结构：

```bash
.
├── global.ts
├── next.config.ts
├── locales
│   ├── en
│   │  ├── common.json
│   │  └── about.json
│   ├── fr
│   │  ├── common.json
│   │  └── about.json
│   └── es
│      ├── common.json
│      └── about.json
└── src
    ├── i18n.ts
    ├── proxy.ts
    ├── app
    │   └── [locale]
    │       ├── layout.tsx
    │       ├── (home) # /（路由组，避免其他页面加载首页资源）
    │       │   ├── layout.tsx
    │       │   └── page.tsx
    │       └── about # /about
    │           ├── layout.tsx
    │           └── page.tsx
    └── components
        ├── ClientComponent.tsx
        └── ServerComponent.tsx
```

<Steps>
<Step number={1} title="安装 next-intl">

```bash packageManager="npm"
npm install next-intl
```

```bash packageManager="pnpm"
pnpm add next-intl
```

```bash packageManager="yarn"
yarn add next-intl
```

</Step>
<Step number={2} title="使用 getRequestConfig 创建请求配置">

`src/i18n.ts` 存放 locales、消息加载器和路由辅助函数。它的默认导出就是请求配置：next-intl 在每次请求时调用它，获取 locale 以及服务端组件可以读取的消息。

```tsx fileName="src/i18n.ts"
import { notFound } from "next/navigation";
import createMiddleware from "next-intl/middleware";
import { createNavigation } from "next-intl/navigation";

export const locales = ["en", "fr", "es"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export function isRTL(locale: Locale | (string & {})) {
  return /^(ar|fa|he|iw|ur|ps|sd|ug|yi|ckb|ku)(-|$)/i.test(locale);
}

// 每个 locale 的 JSON 文件都会成为独立的 chunk
async function loadMessages(locale: Locale) {
  const [common, home, about] = await Promise.all([
    import(`../locales/${locale}/common.json`).then((m) => m.default),
    import(`../locales/${locale}/home.json`).then((m) => m.default),
    import(`../locales/${locale}/about.json`).then((m) => m.default),
  ]);

  return { common, home, about } as const;
}

// 生成本地化 URL：默认 locale 为 /about，其他 locale 为 /fr/about
export function localizedPath(locale: string, path: string) {
  return locale === defaultLocale ? path : `/${locale}${path}`;
}

// 请求配置：每次请求都会运行
export default async function getRequestConfig({
  requestLocale,
}: {
  requestLocale: Promise<string | undefined>;
}) {
  const requested: Locale = ((await requestLocale) as Locale) ?? defaultLocale;

  if (!locales.includes(requested)) notFound();

  return {
    locale: requested,
    messages: await loadMessages(requested),
  };
}

export function getCookie(locale: Locale) {
  return [
    `NEXT_LOCALE=${locale}`,
    "Path=/",
    `Max-Age=${60 * 60 * 24 * 365}`, // 1 年
    "SameSite=Lax",
  ].join("; ");
}

const routingOptions = {
  locales,
  defaultLocale,
  localePrefix: "as-needed", // 使用 /about 而不是 /en/about
  // 可选：本地化路径名
  // pathnames: {
  //   '/': '/',
  //   '/about': {en: '/about', fr: '/a-propos', es: '/acerca-de'},
  // }
} as const;

// 感知 locale 的 Link、redirect、usePathname 和 useRouter
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routingOptions);

export const proxy = createMiddleware(routingOptions);
```

> 当前的 next-intl 版本已将 `requestLocale` 和 `setRequestLocale` 标记为弃用，推荐改用 Next.js 的 `next/root-params`。两者目前仍可正常使用，模板中也在使用它们。

</Step>
<Step number={3} title="在 next.config.ts 中注册插件">

该插件告诉 next-intl 请求配置文件的位置。如果不传路径，它会查找 `i18n/request.ts` 或 `src/i18n/request.ts`。

```ts fileName="next.config.ts"
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n.ts");

const nextConfig: NextConfig = {};

export default withNextIntl(nextConfig);
```

</Step>
<Step number={4} title="使用 proxy.ts（createMiddleware）进行语言路由">

Next.js 16 弃用了 `middleware.ts`，改用 `proxy.ts`。该文件必须导出一个名为 `proxy` 的函数或一个默认函数。从 `src/i18n.ts` 导出的 `proxy` 来自 `createMiddleware`。它依次从 URL 前缀、`NEXT_LOCALE` cookie、`Accept-Language` 请求头和默认 locale 中确定 locale，然后把请求路由到该 locale。在 Next.js 15 上，把同样的代码放进 `middleware.ts` 即可。

```ts fileName="src/proxy.ts"
import { proxy } from "@/i18n";

export default proxy;

export const config = {
  // 跳过 API 路由、Next.js 内部路径和带扩展名的文件
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
```

</Step>
<Step number={5} title="添加 [locale] layout">

所有路由都位于 `app/[locale]` 下，因此每个 locale 都有自己的 URL 段（`/about`、`/fr/about`）。该 layout 在 `<html>` 上设置 `lang` 和 `dir`，并预渲染所有 locale。

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import { isRTL, locales } from "@/i18n";

// 在构建时预渲染所有 locale
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // 告诉 getTranslations() 在静态渲染时使用哪个 locale
  setRequestLocale(locale);

  return (
    <html lang={locale} dir={isRTL(locale) ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
```

</Step>
<Step number={6} title="创建翻译文件">

每个 locale 和命名空间对应一个 JSON 文件，这样每个页面只加载自己用到的内容。

<Tabs group="locale">
 <Tab value='en' label='英语'>

```json fileName="locales/en/common.json"
{
  "welcome": "Welcome",
  "greeting": "Hello, world!"
}
```

 </Tab>
 <Tab value='fr' label='法语'>

```json fileName="locales/fr/common.json"
{
  "welcome": "Bienvenue",
  "greeting": "Bonjour le monde!"
}
```

 </Tab>
</Tabs>

<Tabs group="locale">
 <Tab value='en' label='英语'>

```json fileName="locales/en/about.json"
{
  "title": "About",
  "description": "About page description",
  "counter": {
    "label": "Counter",
    "increment": "Increment"
  }
}
```

 </Tab>
 <Tab value='fr' label='法语'>

```json fileName="locales/fr/about.json"
{
  "title": "À propos",
  "description": "Description de la page À propos",
  "counter": {
    "label": "Compteur",
    "increment": "Incrémenter"
  }
}
```

 </Tab>
</Tabs>

</Step>
<Step number={7} title="使用 NextIntlClientProvider 只发送所需的消息">

客户端组件从 `NextIntlClientProvider` 读取消息。当 provider 在服务端组件中渲染且省略 `messages` 时，它会从请求配置中获取消息，这意味着所有命名空间都会被发送到浏览器。请改为用 `pick` 传入一个子集。服务端组件不需要这个 provider。

```tsx fileName="src/app/[locale]/about/layout.tsx"
import pick from "lodash/pick";
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";

export default async function AboutLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = await getMessages();

  // 只包含该路由的客户端组件用到的命名空间
  const clientMessages = pick(messages, ["common", "about"]);

  return (
    <NextIntlClientProvider locale={locale} messages={clientMessages}>
      {children}
    </NextIntlClientProvider>
  );
}
```

</Step>
<Step number={8} title="useTranslations 与 getTranslations 的区别">

这两个 API 返回同一个 `t` 函数。根据组件类型选择：

- `getTranslations`（来自 `next-intl/server`）是异步的。在异步服务端组件（如 page 和 layout）、`generateMetadata` 以及 Server Actions 中使用。
- `useTranslations`（来自 `next-intl`）是一个 hook。在 `NextIntlClientProvider` 内的客户端组件中使用，也可以在非异步的服务端组件中使用。

`getFormatter` 和 `useFormatter` 的分工也一样。

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getFormatter, getTranslations } from "next-intl/server";
import ClientComponent from "@/components/ClientComponent";
import ServerComponent from "@/components/ServerComponent";

export default async function AboutPage() {
  const tAbout = await getTranslations("about");
  const tCounter = await getTranslations("about.counter");
  const format = await getFormatter();

  return (
    <main>
      <h1>{tAbout("title")}</h1>
      <ClientComponent />
      <ServerComponent
        formattedCount={format.number(0)}
        label={tCounter("label")}
        increment={tCounter("increment")}
      />
    </main>
  );
}
```

```tsx fileName="src/components/ClientComponent.tsx"
"use client";

import { useState } from "react";
import { useFormatter, useTranslations } from "next-intl";

const ClientComponent = () => {
  // 从 NextIntlClientProvider 读取，作用域限定在嵌套 key 上
  const t = useTranslations("about.counter");
  const format = useFormatter();
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>{format.number(count)}</p>
      <button aria-label={t("label")} onClick={() => setCount((c) => c + 1)}>
        {t("increment")}
      </button>
    </div>
  );
};

export default ClientComponent;
```

```tsx fileName="src/components/ServerComponent.tsx"
// 接收已翻译的字符串，因此无需导入 next-intl
type ServerComponentProps = {
  formattedCount: string;
  label: string;
  increment: string;
};

const ServerComponent = ({
  formattedCount,
  label,
  increment,
}: ServerComponentProps) => (
  <div>
    <p>{formattedCount}</p>
    <button aria-label={label}>{increment}</button>
  </div>
);

export default ServerComponent;
```

模板通过 props 把字符串传给 `ServerComponent`。由于它不是异步组件，也可以直接在其中调用 `useTranslations("about.counter")`。

</Step>
<Step number={9} title="添加语言切换器和本地化链接" isOptional={true}>

切换器链接到另一个 locale 下的同一路径，并把用户的选择保存在 `NEXT_LOCALE` cookie 中。

```tsx fileName="src/components/LocaleSwitcher.tsx"
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { defaultLocale, getCookie, type Locale, locales } from "@/i18n";

const getLocaleLabel = (locale: Locale): string => {
  try {
    const displayNames = new Intl.DisplayNames([locale], { type: "language" });
    return displayNames.of(locale) ?? locale.toUpperCase();
  } catch {
    return locale.toUpperCase();
  }
};

export default function LocaleSwitcher() {
  const activeLocale = useLocale();
  const pathname = usePathname();

  // 去掉 locale 前缀，得到基础路径
  const getBasePath = (path: string) => {
    for (const locale of locales) {
      if (path.startsWith(`/${locale}`)) {
        return path.slice(locale.length + 1) || "/";
      }
    }
    return path;
  };

  const basePath = getBasePath(pathname);

  return (
    <nav aria-label="语言选择器">
      {(locales as readonly Locale[]).map((locale) => {
        const href =
          locale === defaultLocale ? basePath : `/${locale}${basePath}`;
        return (
          <Link
            key={locale}
            href={href}
            aria-current={locale === activeLocale ? "page" : undefined}
            onClick={() => {
              document.cookie = getCookie(locale);
            }}
          >
            {getLocaleLabel(locale)}
          </Link>
        );
      })}
    </nav>
  );
}
```

页面内的链接请使用 `src/i18n.ts` 中 `createNavigation` 返回的 `Link`。它会自动加上当前 locale 的前缀：

```tsx fileName="src/components/AboutLink.tsx"
import { useTranslations } from "next-intl";
import { Link } from "@/i18n";

export const AboutLink = () => {
  const t = useTranslations("about");

  return <Link href="/about">{t("title")}</Link>;
};
```

</Step>
<Step number={10} title="在 Server Actions 中读取 locale" isOptional={true}>

`next-intl/server` 中的 `getLocale` 可以在 Server Actions 和 Route Handlers 中使用，例如用来选择邮件模板。

```ts fileName="src/app/actions/contact.ts"
"use server";

import { getLocale } from "next-intl/server";

export async function handleContactForm(formData: FormData) {
  const locale = await getLocale();

  console.log(`Contact form received in locale ${locale}`);
}
```

</Step>
<Step number={11} title="本地化元数据、sitemap 和 robots.txt" isOptional={true}>

搜索引擎需要翻译后的标题和描述，以及指向页面所有语言版本的 `hreflang` alternates。

```tsx fileName="src/app/[locale]/about/layout.tsx"
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locales, localizedPath } from "@/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });

  const url = "/about";
  const languages = Object.fromEntries(
    locales.map((locale) => [locale, localizedPath(locale, url)])
  );

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: localizedPath(locale, url),
      languages: { ...languages, "x-default": url },
    },
  };
}

// ... 第 7 步中的 AboutLayout
```

sitemap 中每个页面只列出一次，并把它的各语言版本作为 alternates：

```tsx fileName="src/app/sitemap.ts"
import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/i18n";

const origin = "https://example.com";

const formatterLocalizedPath = (locale: string, path: string) =>
  locale === defaultLocale ? `${origin}${path}` : `${origin}/${locale}${path}`;

// { en: "https://example.com/about", fr: "https://example.com/fr/about", ..., "x-default": ... }
const getLocalizedMap = (path: string) =>
  Object.fromEntries([
    ...locales.map((locale) => [locale, formatterLocalizedPath(locale, path)]),
    ["x-default", formatterLocalizedPath(defaultLocale, path)],
  ]);

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/about"].map((path) => ({
    url: formatterLocalizedPath(defaultLocale, path),
    lastModified: new Date(),
    alternates: { languages: getLocalizedMap(path) },
  }));
}
```

`robots.txt` 必须在所有 locale 下屏蔽私有路由，而不只是默认 locale：

```tsx fileName="src/app/robots.ts"
import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/i18n";

const origin = "https://example.com";

// /admin、/fr/admin、/es/admin
const withAllLocales = (path: string) => [
  path,
  ...locales
    .filter((locale) => locale !== defaultLocale)
    .map((locale) => `/${locale}${path}`),
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/"],
      disallow: [...withAllLocales("/dashboard"), ...withAllLocales("/admin")],
    },
    host: origin,
    sitemap: `${origin}/sitemap.xml`,
  };
}
```

</Step>
<Step number={12} title="为 key 添加类型" isOptional={true}>

扩展 next-intl 的 `AppConfig`，即可获得 key 的自动补全和类型错误提示：

```ts fileName="global.ts"
import type { locales } from "@/i18n";

type Messages = {
  common: typeof import("./locales/en/common.json");
  home: typeof import("./locales/en/home.json");
  about: typeof import("./locales/en/about.json");
};

declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof locales)[number];
    Messages: Messages;
  }
}
```

每新增一个 JSON 文件，都必须同时加到 `loadMessages` 和这个类型中。

</Step>
</Steps>

## 基准测试对 next-intl 的结论

[Next.js 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/nextjs.md) 用每种方案（`next-intl` 4.14.2）构建同一个包含 10 个页面、10 种语言的应用，并测量发送到浏览器的内容。

- [Next.js 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

关键数据（gzip）：

| 方案                             |  库体积 | 页面 JS 平均 | 其他语言泄漏 | 其他页面泄漏 |
| :------------------------------- | ------: | -----------: | -----------: | -----------: |
| 基准（无 i18n）                  |       - |     141.0 KB |         0.0% |         0.0% |
| `next-intl`                      | 14.7 KB |     153.6 KB |         4.2% |        89.8% |
| `@intlayer/next-intl` (compat)   |  8.0 KB |     148.7 KB |         0.0% |         0.0% |
| `next-intlayer`（原生 Intlayer） |  5.5 KB |     141.3 KB |         0.0% |         0.0% |

- 当所有消息都在共享 layout 中加载时，发送到浏览器的翻译内容中约 89.8% 属于其他页面。按路由使用 `pick`（第 7 步）可以消除这部分内容，但命名空间列表需要手动维护。
- `next-intl` 运行时为每个页面增加约 14.7 KB。

> 如果您已经在使用 next-intl，[`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/next-intl.md) 兼容适配器会保留 `useTranslations`、`getTranslations`、`useFormatter` 和 `next-intl/navigation`，只替换底层的运行时。它需要执行 `npx intlayer init`，并在 `next.config.ts` 中添加一个插件。在基准测试中，它的体积为 8.0 KB，泄漏为 0%。

- [`@intlayer/next-intl` 兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/next-intl.md)

## 常见问题

<FAQ>

<Question title="next-intl 支持 Next.js 16 和 proxy.ts 吗？">

支持。Next.js 16 弃用了 `middleware.ts`，改用 `proxy.ts`。从 `src/proxy.ts` 导出由 `createMiddleware` 创建的中间件（作为默认导出，或命名为 `proxy` 的函数），并保留相同的 `matcher`。

</Question>

<Question title="一定需要 NextIntlClientProvider 吗？">

只有调用 `useTranslations` 或 `useFormatter` 等 next-intl hooks 的客户端组件才需要。服务端组件会直接读取请求配置。如果 provider 在服务端组件中渲染且没有传入 `messages` prop，它会转发该请求的所有消息，所以请用 `pick` 只传入您用到的命名空间。

</Question>

<Question title="应该用 useTranslations 还是 getTranslations？">

在异步服务端组件、`generateMetadata` 和 Server Actions 中用 `getTranslations`。在客户端组件和非异步的服务端组件中用 `useTranslations`。

</Question>

<Question title="如何只加载页面所需的消息？">

把 JSON 拆分为多个命名空间，然后用 `pick` 只把路由用到的命名空间传给 `NextIntlClientProvider`。基准测试发现，如果不这样做，发送到浏览器的内容中约 89.8% 属于其他页面。

</Question>

<Question title="选 next-intl 还是 next-i18next？">

两者都支持 App Router。next-intl 使用 ICU 消息，next-i18next 使用 i18next 的格式和插件。[next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/next-i18next_vs_next-intl_vs_intlayer.md) 对比了 bundle 体积、类型和服务端组件支持。

</Question>

</FAQ>

## 延伸阅读

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/next-i18next_vs_next-intl_vs_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/next-intl_vs_intlayer-next-intl.md)
- [在 Next.js 中配置 next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/i18n_using_next-i18next.md)
- [在 Next.js 16 中使用 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_16.md)
- [国际化与 SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/internationalization_and_SEO.md)
- [i18n 基准测试套件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)
- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)
