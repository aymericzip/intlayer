---
createdAt: 2025-11-01
updatedAt: 2026-12-25
priority: 9
title: "Next.js 16 中使用 next-intl：App Router 配置指南"
description: "在 Next.js 16 中使用 next/root-params 和 proxy.ts 配置 next-intl，了解 Next.js 14 和 15 的差异，再用 Intlayer 自动完成翻译。"
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - next/root-params
  - setRequestLocale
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

从 Next.js 16.3 开始，next-intl 从 `next/root-params` 读取 locale。无需 `setRequestLocale`，页面也能保持静态。第一部分完成这项配置，第二部分让 Intlayer 提取并翻译同一个应用的内容。

## 目录

<TOC/>

## 不同 Next.js 版本的差异

| Next.js      | 路由文件        | next-intl 如何读取 locale           | 如何保持页面静态                                                    |
| :----------- | :-------------- | :---------------------------------- | :------------------------------------------------------------------ |
| 16.3+        | `proxy.ts`      | `next/root-params`                  | 根布局中的 `generateStaticParams`                                   |
| 16.0 至 16.2 | `proxy.ts`      | `next/root-params`，需开启 flag     | 根布局中的 `generateStaticParams`                                   |
| 15.5         | `middleware.ts` | `next/root-params`，需开启 flag     | 根布局中的 `generateStaticParams`                                   |
| 15.4 及更早  | `middleware.ts` | `requestLocale`，由 middleware 传入 | `generateStaticParams`，并在每个布局和页面中调用 `setRequestLocale` |

该 flag 是 `next.config.ts` 中的 `experimental: { rootParams: true }`。`requestLocale` 和 `setRequestLocale` 在新版本中仍可使用，但 next-intl 现在将它们称为 legacy。

## 第一部分：配置 next-intl

如果由编程 agent 编写配置，请把这段提示词交给它，再用下面的步骤检查结果：

```text
Set up next-intl in this Next.js App Router project.
- Locales: en, fr, es. Default: en, without a prefix in the URL.
- Check the installed Next.js version first. From 16.3, read the locale with
  next/root-params in src/i18n/request.ts and do not use setRequestLocale.
- Put the routing config in src/i18n/routing.ts, the middleware in src/proxy.ts
  (src/middleware.ts before Next.js 16) and the messages in messages/{locale}.json.
- Move the routes under src/app/[locale] and add generateStaticParams to its layout.
- Run the build: every page under [locale] must be static.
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

然后注册它的插件。插件会自动找到 `src/i18n/request.ts`。

```ts fileName="next.config.ts"
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

export default withNextIntl({});
```

</Step>
<Step number={2} title="声明 locale 和 proxy.ts">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr", "es"],
  defaultLocale: "en",
  localePrefix: "as-needed", // /about, /fr/about
});
```

proxy 依次从 URL、`NEXT_LOCALE` cookie 和浏览器语言中确定 locale。

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
```

</Step>
<Step number={3} title="使用 getRequestConfig 加载消息">

为每个 locale 创建一个 JSON 文件。第一层 key 就是 namespace。

```json fileName="messages/en.json"
{
  "about": {
    "title": "About"
  }
}
```

request config 负责加载这些文件。因 Next.js 版本而异的正是这个文件。

<Tabs>
 <Tab value='root-params' label='Next.js 15.5 及更高版本'>

```ts fileName="src/i18n/request.ts"
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
  const requested = locale ?? (await rootParams.locale());

  if (!hasLocale(routing.locales, requested)) notFound();

  return {
    locale: requested,
    messages: (await import(`../../messages/${requested}.json`)).default,
  };
});
```

`rootParams.locale` 的名称来自 `[locale]` 文件夹。在 16.3 之前，请开启 `rootParams` flag，否则构建会在这个 import 处失败。

 </Tab>
 <Tab value='request-locale' label='Next.js 15.4 及更早版本'>

```ts fileName="src/i18n/request.ts"
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
```

在每个布局和页面中调用 `setRequestLocale(locale)`，并且要先于其他任何 next-intl 函数。漏掉它的页面会在每次请求时渲染。

 </Tab>
</Tabs>

</Step>
<Step number={4} title="将路由移到 app/[locale] 下">

`[locale]/layout.tsx` 必须是根布局，也就是渲染 `<html>` 的那个布局。否则 `locale` 不是 root param。

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";

export const generateStaticParams = () =>
  routing.locales.map((locale) => ({ locale }));

const LocaleLayout = async ({ children }: { children: ReactNode }) => (
  <html lang={await getLocale()}>
    <body>
      <NextIntlClientProvider>{children}</NextIntlClientProvider>
    </body>
  </html>
);

export default LocaleLayout;
```

`NextIntlClientProvider` 会把所有消息发送到浏览器，包括其他页面的消息。在大型应用中，请给它传入 `messages` prop，只包含该页面需要的 namespace。

</Step>
<Step number={5} title="读取消息：useTranslations 与 getTranslations 的区别">

| 位置                                        | API                                                     |
| :------------------------------------------ | :------------------------------------------------------ |
| 异步 Server Components、`generateMetadata`  | `await getTranslations("about")`                        |
| Client Components、非异步 Server Components | `useTranslations("about")`                              |
| Server Actions, Route Handlers              | `await getTranslations({ locale, namespace: "about" })` |

Server Actions 和 Route Handlers 中没有 root params，因此需要自行传入 locale。

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getTranslations } from "next-intl/server";

const AboutPage = async () => {
  const t = await getTranslations("about");

  return <h1>{t("title")}</h1>;
};

export default AboutPage;
```

</Step>
</Steps>

运行 `next build` 检查结果。每个页面在每个 locale 下都应列出一次，并带有 `●`。`ƒ` 表示该页面在每次请求时渲染。

关于 `hreflang`、sitemap 和 `robots.txt`，请参阅[国际化与 SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/internationalization_and_SEO.md)。

- [国际化与 SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/internationalization_and_SEO.md)

## 第二部分：用 Intlayer 自动处理内容

next-intl 负责显示消息。编写 key、把字符串移到 JSON、翻译每个文件仍要由你完成。Intlayer 可以接手这些工作，而不替换你的 `useTranslations` 调用。

<Steps>
<Step number={1} title="运行 intlayer init">

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

它会检测到 next-intl，并更改四处内容：

| 对象                 | 更改                                                                                               |
| :------------------- | :------------------------------------------------------------------------------------------------- |
| 依赖包               | 添加 `intlayer`、`next-intlayer` 和 `@intlayer/next-intl`，并将 `next-intl` 移到 `devDependencies` |
| `next.config.ts`     | 从 `@intlayer/next-intl/plugin` 导入插件                                                           |
| `intlayer.config.ts` | 新文件，包含你的 locale 和 JSON 消息的路径                                                         |
| 类型、`.gitignore`   | 添加生成的 `.intlayer` 文件夹                                                                      |

你的组件、路由和 JSON 文件保持不变。

</Step>
<Step number={2} title="检查路由">

代码中的 `next-intl` 导入现在由 [`@intlayer/next-intl` 适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/next-intl.md)处理。运行 `init` 后需要检查两点：

- 在 `intlayer.config.ts` 中，将 `routing.enableProxy` 设为 `true`。你的 `proxy.ts` 现在经由 Intlayer 运行，该值为 `false` 时它不起任何作用。
- 适配器目前还不读取 `next/root-params`。请像在 Next.js 15.4 中一样，在布局和页面中调用 `setRequestLocale`，使它们保持静态。

- [`@intlayer/next-intl` 适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/next-intl.md)

</Step>
<Step number={3} title="提取硬编码文本">

用普通文本编写组件，然后运行：

```bash
npx intlayer extract -f src/components/Promo.tsx
```

文本会进入内容文件，组件再从中读取：

```tsx
// Before
<h2>Free shipping</h2>

// After
<h2>{content.freeShipping}</h2>
```

默认情况下，文本会写入组件旁边的 `.content.ts` 文件。要把所有内容保留在 next-intl 的 JSON 文件中，请添加一条[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)：

```ts fileName="intlayer.config.ts"
content: [
  { format: "next-intl", content: ({ locale }) => `/messages/${locale}.json` },
  { format: "next-intl", code: "src/**/*.tsx" },
],
```

- [内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)

</Step>
<Step number={4} title="或者交给编译器">

[Intlayer 编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)在 Next.js 构建时提取文本，不会改动你的组件。安装 `@intlayer/babel`，然后启用它：

```ts fileName="intlayer.config.ts"
compiler: {
  enabled: true,
  saveComponents: false, // true rewrites the components, like extract
},
```

| 你想要                           | 使用               |
| :------------------------------- | :----------------- |
| 逐一检查每处更改，或整理现有应用 | `intlayer extract` |
| 编写普通文本，完全不管理 key     | 编译器             |

- [Intlayer 编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)

</Step>
<Step number={5} title="翻译缺失的内容">

```bash
npx intlayer fill
```

`fill` 使用 `intlayer.config.ts` 中设置的 AI 提供商和密钥翻译缺失的 locale，并保留已有的翻译。请在生产构建之前运行它：新的内容文件只有默认 locale，在其他 locale 补齐之前 TypeScript 会报错。`npx intlayer test` 会列出缺失的内容，例如可以在 CI 中使用。

- [`fill` 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/fill.md)
- [`test` 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/test.md)

</Step>
<Step number={6} title="配置编辑器和 agent">

```bash
npx intlayer init vscode-extension
npx intlayer init skills
npx intlayer init mcp
```

[VS Code 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)能识别 `useTranslations` 和 `getTranslations`。将鼠标悬停在 key 上可查看翻译，点击可打开对应消息，还可以通过行尾的提示提取文本。

[Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md) 和 [MCP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)为你的编程 agent 提供 Intlayer 的文档和命令，因此你可以让它“提取并翻译定价页面”。

- [VS Code 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)
- [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)
- [MCP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)

</Step>
</Steps>

[next-intl 模板](https://github.com/aymericzip/next-intl-template)是一个基于该适配器运行的完整应用。

## Bundle 大小：next-intl 与适配器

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

在 `next-intl` 配置中，所有消息都在共享布局中加载。因此，发送到某个页面的文本中有 89.8% 属于其他页面。

## 常见问题

<FAQ>

<Question title="使用 next-intl 还需要 setRequestLocale 吗？">

从 Next.js 16.3 开始，如果 `src/i18n/request.ts` 从 `next/root-params` 读取 locale，就不需要了。在 15.5 至 16.2 中，请先开启 `experimental.rootParams`。在更早的版本中，请在每个需要保持静态的布局和页面中调用它。

</Question>

<Question title="next-intl 支持 Next.js 16 和 proxy.ts 吗？">

支持。Next.js 16 将 `middleware.ts` 重命名为 `proxy.ts`。文件内容不变。

</Question>

<Question title="一定需要 NextIntlClientProvider 吗？">

只有调用 next-intl hook 的 Client Components 才需要。Server Components 直接读取 request config。

</Question>

<Question title="使用 Intlayer 需要重写 next-intl 代码吗？">

不需要。`@intlayer/next-intl` 的 API 相同，因此 `useTranslations` 和 `getTranslations` 调用都会保留。你可以逐个组件迁移到 `useIntlayer`，也可以一直不迁移。

</Question>

<Question title="选 next-intl 还是 next-i18next？">

两者都支持 App Router。next-intl 使用 ICU 消息，next-i18next 使用 i18next 的格式和插件。请参阅 [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/next-i18next_vs_next-intl_vs_intlayer.md)。

</Question>

</FAQ>

## 延伸阅读

- [从 next-intl 迁移到 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_next-intl_to_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/next-intl_vs_intlayer-next-intl.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/next-i18next_vs_next-intl_vs_intlayer.md)
- [在 Next.js 16 中使用 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_16.md)
- [`intlayer init` 参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md)
- [i18n 基准测试套件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)
