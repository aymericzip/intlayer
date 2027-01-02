---
createdAt: 2026-04-02
updatedAt: 2026-12-26
priority: 8
title: "自定义域名：每个语言一个域名"
description: 了解如何在 Intlayer 中配置基于域名的语言路由，以便从专用主机名提供不同的语言版本。
keywords:
  - 自定义域名
  - 域名路由
  - 路由
  - 国际化
  - i18n
slugs:
  - doc
  - concept
  - custom_domains
history:
  - version: 9.4.0
    date: 2026-08-22
    changes: "根据 routing.domains 收窄 getLocalizedUrl 和 getLocalizedPath 的返回类型，并生成区分域名的 sitemap alternates。"
  - version: 8.7.0
    date: 2026-04-03
    changes: "通过 routing.domains 配置添加基于域名的语言路由。"
author: aymericzip
---

# 自定义域名

Intlayer 支持基于域名的语言路由，允许您从专用主机名提供特定语言。例如，可以将中国访问者引导至 `intlayer.cn` 而不是 `intlayer.org/zh`。

## 工作原理

`routing` 中的 `domains` 映射将每种语言与一个主机名关联。Intlayer 在两个地方使用此映射：

1. **URL 生成** (`getLocalizedUrl`)：当目标语言位于与当前页面 _不同_ 的域名上时，返回绝对 URL（例如 `https://intlayer.cn/about`）。当两个域名匹配时，返回相对 URL（例如 `/fr/about`）。
2. **服务器代理** (Next.js & Vite)：进入的请求根据到达到达的域名进行重定向或重写。

### 专用域名 vs 共享域名

- **专用域名** - 只有一种语言映射到该主机名（例如 `zh → intlayer.cn`）。域名本身标识了语言，因此路径中不添加语言前缀。`https://intlayer.cn/about` 提供中文内容。
- **共享域名** - 多种语言映射到同一个主机名（例如 `en` 和 `fr` 都映射到 `intlayer.org`）。应用正规的基于前缀的路由。`intlayer.org/fr/about` 提供法语内容。

## 配置

```typescript fileName="intlayer.config.ts"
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
  routing: {
    mode: "prefix-no-default",
    domains: {
      // 共享域名 - en 和 fr 在 intlayer.org 上使用前缀路由
      en: "intlayer.org",
      // 专用域名 - zh 有其自己的主机名，不需要 /zh/ 前缀
      zh: "intlayer.cn",
    },
  },
};

export default config;
```

末在 `domains` 中列出的语言将继续使用标准前缀路由，没有任何域名覆盖。

## URL 生成

### 同域名语言（相对 URL）

```ts
// 当前页面: intlayer.org/about
getLocalizedUrl("/about", "fr", { currentDomain: "intlayer.org" });
// → "/fr/about"

getLocalizedUrl("/about", "en", { currentDomain: "intlayer.org" });
// → "/about"  (默认语言，无前缀)
```

### 跨域名语言（绝对 URL）

```ts
// 当前页面: intlayer.org/about
getLocalizedUrl("/about", "zh", { currentDomain: "intlayer.org" });
// → "https://intlayer.cn/about"  (专用域名，无 /zh/ 前缀)
```

### 从语言自己的域名提供服务

```ts
// 当前页面: intlayer.cn/about
getLocalizedUrl("/about", "zh", { currentDomain: "intlayer.cn" });
// → "/about"  (已在正确的域名上 - 相对 URL)

getLocalizedUrl("/about", "fr", { currentDomain: "intlayer.cn" });
// → "https://intlayer.org/fr/about"  (跨域名链接回到 intlayer.org)
```

### 当前域名自动检测

`currentDomain` 是可选的。省略时，`getLocalizedUrl` 按此顺序解析：

1. 绝对输入 URL 的主机名（例如 `https://intlayer.org/about` → `intlayer.org`）。
2. 浏览器环境中的 `window.location.hostname`。
3. 如果两者都不可用（SSR、静态生成），则返回该语言域名上的绝对 URL，这是安全的回退方案。此时相对 URL 不可信：独占域名语言的前缀已被去除，它会在提供页面的域名上解析为错误的语言。

```ts
// 浏览器 - window.location.hostname === 'intlayer.org'
getLocalizedUrl("/about", "zh");
// → "https://intlayer.cn/about"  (从 window 自动检测)

// 从绝对 URL - 自动检测域名
getLocalizedUrl("https://intlayer.org/about", "zh");
// → "https://intlayer.cn/about"
```

### 带有域名的 `getMultilingualUrls`

`getMultilingualUrls` 为每种语言调用 `getLocalizedUrl`，因此它根据调用者的域名产生相对和绝对 URL 的混合：

```ts
// currentDomain: 'intlayer.org'
getMultilingualUrls("/about", { currentDomain: "intlayer.org" });
// {
//   en: "/about",
//   fr: "/fr/about",
//   es: "/es/about",
//   zh: "https://intlayer.cn/about",
// }
```

这些绝对 URL 已准备好用于 SEO 的 `<link rel="alternate" hreflang="...">` 标签。

## 类型推断

`routing.domains` 被序列化到生成的模块扩展中，因此 `getLocalizedUrl` 和 `getLocalizedPath` 将它们的返回类型缩小到域路由区域设置解析到的确切 URL，包括前缀抑制。

```ts
// routing: { mode: 'prefix-no-default', domains: { en: 'intlayer.org', zh: 'intlayer.cn' } }

getLocalizedUrl("/about", "zh");
//     ^? "https://intlayer.cn/about" | "/about"

getLocalizedPath("/about", "zh");
//     ^? "/about"   (永远不会是源，也没有 /zh/ 前缀)
```

URL 类型是函数可以返回的两个值的 **联合**：区域设置域上的绝对 URL，以及当渲染的页面已经存在于该域上时它返回的相对 URL。`getLocalizedPath` 没有这样的歧义，它永远不会发出源，所以它保持单个字面量。

共享域的区域设置在类型中也保持它们的正常前缀：

```ts
getLocalizedUrl("/about", "fr");
//     ^? "https://intlayer.org/fr/about" | "/fr/about"
```

> 更改 `routing.domains` 后重新生成类型（`npx intlayer build`，或任何开发服务器运行），缩小来自生成的 `__RoutingRegistry`，而不是来自配置文件本身。

## 代理行为

### Next.js

`intlayerProxy` 中间件自动处理域名路由。将其添加到您的 `middleware.ts` 中：

```typescript fileName="middleware.ts"
export { intlayerProxy as default } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|.*\\..*|_next).*)",
};
```

**重定向** - 请求到达了给定语言前缀的错误域名：

```
GET intlayer.org/zh/about
→ 307 https://intlayer.cn/about
```

**重写** - 请求到达了语言的专用域名且没有前缀：

```
GET intlayer.cn/about
→ 重写至 /zh/about  (仅 Next.js 内部路由，URL 保持简洁)
```

### Vite

`intlayerProxy` Vite 插件在开发期间应用相同的逻辑：

> 从 Intlayer v9 开始，`intlayerProxy()` 已直接内置集成到 `intlayer()` 插件中，并通过 `routing.enableProxy` 选项默认启用（`true` 为默认值）。如下所示单独注册现已成为可选项，保留它是为了向后兼容性以及需要控制插件顺序的设置。设置 `routing.enableProxy: false` 以选择退出。

- [v9 发布说明](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/releases/v9.md)

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

> **注意**: 在本地开发中，您通常位于 `localhost`，因此跨域名重定向将指向实时域名，而不是另一个本地端口。如果需要在本地测试多域名路由，请使用 hosts 文件覆盖（例如 `127.0.0.1 intlayer.cn`）或反向代理。

## 语言切换器

来自 `next-intlayer` 的 `useLocale` hook 自动处理域名感知的导航。当用户切换到不同域名上的语言时，该 hook 会执行全页面导航 (`window.location.href`) 而不是客户端路由推送，因为 Next.js 路由无法跨越源 (origins)。

```tsx fileName="components/LocaleSwitcher.tsx"
"use client";

import { useLocale } from "next-intlayer";

export const LocaleSwitcher = () => {
  const { availableLocales, locale, setLocale } = useLocale();

  return (
    <ul>
      {availableLocales.map((localeEl) => (
        <li key={localeEl}>
          <button
            onClick={() => setLocale(localeEl)}
            aria-current={localeEl === locale ? "true" : undefined}
          >
            {l.toUpperCase()}
          </button>
        </li>
      ))}
    </ul>
  );
};
```

无需额外配置 - `useLocale` 内部检测 `window.location.hostname` 并决定是进行 `router.replace`（同域名）还是 `window.location.href`（跨域名）。

## SEO: `hreflang` 备用链接

基于域名的路由通​​常与 `hreflang` 一起使用，以告诉搜索引擎为每种语言索引哪个 URL。使用 `getMultilingualUrls` 生成全套备用 URL：

```tsx fileName="app/[locale]/layout.tsx"
import { getMultilingualUrls } from "intlayer";
import type { Metadata } from "next";

export const generateMetadata = (): Metadata => {
  const alternates = getMultilingualUrls("/", {
    currentDomain: process.env.NEXT_PUBLIC_DOMAIN, // 例如 "intlayer.org"
  });

  return {
    alternates: {
      languages: alternates,
    },
  };
};
```

这会产生：

```html
<link rel="alternate" hreflang="en" href="https://intlayer.org/" />
<link rel="alternate" hreflang="fr" href="https://intlayer.org/fr/" />
<link rel="alternate" hreflang="es" href="https://intlayer.org/es/" />
<link rel="alternate" hreflang="zh" href="https://intlayer.cn/" />
```

## 核心实用程序

| 实用程序                                          | 描述                                                        |
| ------------------------------------------------- | ----------------------------------------------------------- |
| `getLocalizedUrl(url, locale, { currentDomain })` | 返回相对或绝对 URL，取决于目标语言是否在当前域名上。        |
| `getMultilingualUrls(url, { currentDomain })`     | 返回语言键控的本地化 URL 映射，根据需要混合相对和绝对 URL。 |
| `getPrefix(locale, { domains })`                  | 为专用域名语言返回空前缀，否则返回普通前缀。                |
| `getLocalizedPath(path, locale, { domains })`     | 返回在该语言域名上提供的路径，不带前缀，且从不包含 origin。 |
| `generateSitemap(entries, { domains })`           | 生成指向各语言自身域名的 `hreflang` alternates。            |

## 常见问题

<FAQ>

<Question title="在 Intlayer 中能为每种语言使用 fr.example.com 这样的子域名吗？">

可以。`routing.domains` 的每个值都是一个 hostname，因此子域名和独立域名的工作方式一样。配置 `{ en: "example.com", fr: "fr.example.com" }` 时，法语页面由 `fr.example.com` 提供，不带 `/fr` 前缀，因为该 hostname 只属于一个 locale。把每个子域名指向同一个应用，Intlayer proxy 会从请求的 hostname 读取 locale。

</Question>

<Question title="多语言网站应该用独立域名、子域名还是子目录？">

Intlayer 三种都支持。子目录（`/fr/about`）是默认方式，只需要一个 hostname。子域名（`fr.example.com`）和国家域名（`example.fr`）通过 `routing.domains` 配置，每个 hostname 都需要设置 DNS 和托管。只要页面声明了 `hreflang` alternates，搜索引擎接受任意一种布局。也可以混用：给某个 locale 单独的域名，其他的保留前缀。参阅[路由配置](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)。

</Question>

<Question title="用户选择的语言能在不同语言域名之间保留吗？">

使用前缀路由时，映射到单一 locale 的域名自行决定语言：无论之前存储的是什么 locale，`intlayer.cn/about` 都提供中文。浏览器还会把 cookie 和 `localStorage` 限定在各自的 host，因此在 `intlayer.org` 上保存的选择在 `intlayer.cn` 上读不到。请使用链接到目标域名的语言切换器，`next-intlayer` 的 `useLocale` 会替你完成。

</Question>

</FAQ>
