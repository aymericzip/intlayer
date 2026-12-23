---
createdAt: 2025-08-23
updatedAt: 2026-12-10
priority: 9
title: "next-intl vs next-i18next vs Intlayer（2026 对比）"
description: "在 Next.js 16 App Router 上对比 next-intl、next-i18next 16 和 Intlayer：服务端组件、proxy.ts、bundle 体积、内容泄漏和类型化 key。"
keywords:
  - next-intl vs i18next
  - next-intl vs next-i18next
  - next-intl
  - next-i18next
  - Intlayer
  - Next.js i18n
  - 服务端组件
  - 国际化
  - 博客
  - Next.js
  - React
slugs:
  - blog
  - next-i18next-vs-next-intl-vs-intlayer
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1465s
---

# next-intl vs next-i18next vs Intlayer：2026 年该选哪个 Next.js i18n 库？

![next-intl vs next-i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/compare/next-i18next_vs_next-intl_vs_intlayer.svg?raw=true)

这三个库都能翻译 Next.js 16 App Router 应用，包括服务端组件和 `proxy.ts`。它们的区别在于：内容存放在哪里、有多少内容会到达浏览器，以及类型和拆分有多少需要你自己来接。

完整的配置步骤请参考 [next-intl 教程](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/i18n_using_next-intl.md) 或 [next-i18next 教程](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/i18n_using_next-i18next.md)。

- [next-intl 教程](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/i18n_using_next-intl.md)
- [next-i18next 教程](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/i18n_using_next-i18next.md)

<TOC/>

## 简而言之

- **已经在用 next-i18next 或 i18next**：继续用 next-i18next。16 版支持 App Router（服务端组件中的 `getT()`、客户端组件中的 `useT()`、用于 `proxy.ts` 的 `createProxy()`），并保留整个 i18next 插件生态。
- **新的 App Router 应用，想要文档最完善的方案**：next-intl。它的 `useTranslations` 可以在客户端组件和非异步服务端组件中使用，并原生支持 ICU 消息。
- **页面和语言很多，并且在意每个页面下载了什么**：Intlayer。在 Next.js 基准测试中，只有 `next-intlayer` 及其两个兼容适配器在不手动拆分消息的情况下，让每个页面的其他页面内容和其他语言内容都保持在 0%。当消息在 layout 中加载时，next-intl 和 next-i18next 发送的内容中约 90% 属于其他页面。
- **不想手动维护类型化 key**：Intlayer 从内容文件生成类型。next-intl（通过 `AppConfig`）和 i18next（通过 `CustomTypeOptions`）则依赖一份需要你手动保持同步的声明来为 key 提供类型。
- **翻译由 TMS 或翻译公司以 ICU JSON 交付**：next-intl。next-i18next 需要 `i18next-icu` 插件。Intlayer 通过 `format: "icu"` 读取 ICU，但它按组件拆分的文件需要借助工具，才能交给译者一个统一的 catalog。

Intlayer 的局限：它需要一个构建插件，生态较小，而且分散在各个组件中的内容更难交给 TMS。它的兼容适配器保留了 next-intl 或 next-i18next 的 API，所以迁移不必从重写开始（见常见问题）。

## 功能对比

| 功能                    | `next-intl`                                          | `next-i18next` 16               | Intlayer (`next-intlayer`)                      |
| :---------------------- | :--------------------------------------------------- | :------------------------------ | :---------------------------------------------- |
| 内容存放位置            | 每个 locale 一个 JSON                                | 每个 locale 和命名空间一个 JSON | 组件旁的 `.content.ts`（或 JSON、Markdown）     |
| 服务端组件              | `useTranslations`（同步）、`getTranslations`（异步） | `getT()`（需 await）            | `useIntlayer`（同步）                           |
| 客户端组件              | `useTranslations`                                    | `useT()`                        | `useIntlayer`，与服务端使用同一个导入           |
| `proxy.ts` 中的语言路由 | `createMiddleware(routing)`                          | `createProxy(config)`           | `intlayerProxy`                                 |
| 按页面加载内容          | 手动：按路由传入消息子集                             | 手动：按页面划分命名空间        | 自动，由构建插件完成                            |
| 类型化 key              | 可选（`AppConfig`）                                  | 可选（`CustomTypeOptions`）     | 默认生成                                        |
| 缺失的翻译              | 运行时回退                                           | 运行时回退                      | 构建警告，CI 中使用 `npx intlayer content test` |
| ICU 消息                | 原生支持                                             | `i18next-icu` 插件              | `format: "icu"`                                 |
| 富文本                  | `t.rich`                                             | `<Trans>`                       | 内容中的 JSX、Markdown 和 HTML                  |
| hreflang / sitemap      | alternate `Link` 响应头，sitemap 需手写              | 手写                            | `getMultilingualUrls` 辅助函数                  |
| AI 翻译                 | 未内置                                               | 未内置                          | `intlayer fill`，使用你自己的 API key           |
| 可视化编辑              | 通过外部 TMS                                         | 通过外部 TMS                    | 本地可视化编辑器，可选 CMS                      |
| 生态                    | 大                                                   | 最大（i18next）                 | 较小                                            |

## Bundle 体积与内容泄漏

[Next.js 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/nextjs.md) 用每个库构建同一个包含 10 个页面、10 种语言的 App Router 应用，并测量页面下载的内容。本次运行的版本：Next.js 16.3.4、`next-intl` 4.14.2、`next-i18next` 16.3.0、Intlayer 9.5.10。

- [Next.js 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-i18next,next-intl,next-intlayer" vertical/>

关键数据（gzip）：

| 方案                              |  库体积 | 页面 JS 平均 | 其他语言泄漏 | 其他页面泄漏 | 组件平均 |
| :-------------------------------- | ------: | -----------: | -----------: | -----------: | -------: |
| 基准（无 i18n）                   |       - |     141.0 KB |         0.0% |         0.0% |   0.9 KB |
| `next-intl`（static）             | 14.7 KB |     153.6 KB |         4.2% |        89.8% |  21.8 KB |
| `next-intl`（dynamic）            | 14.7 KB |     153.6 KB |         9.7% |        89.9% |  21.8 KB |
| `@intlayer/next-intl` (compat)    |  8.0 KB |     148.7 KB |         0.0% |         0.0% |   8.1 KB |
| `next-i18next`（static）          | 19.7 KB |     218.5 KB |         0.0% |        89.8% |  78.5 KB |
| `next-i18next`（dynamic）         | 19.7 KB |     169.5 KB |        50.0% |        89.8% |  26.1 KB |
| `@intlayer/next-i18next` (compat) |  9.4 KB |     150.7 KB |         0.0% |         0.0% |   9.7 KB |
| `next-intlayer`（原生 Intlayer）  |  5.5 KB |     141.3 KB |         0.0% |         0.0% |   6.9 KB |

"其他页面泄漏" 指页面上的翻译内容中属于其他路由的比例。"其他语言泄漏" 指以其他语言写成的内容所占的比例。在一个 10 页面、10 种语言的应用中，如果把所有内容都发送出去，一次访问下载的内容最多可达实际渲染内容的 100 倍。

![按架构划分的理论内容泄漏](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

- **next-intl 和 next-i18next**：当消息在 layout 中加载时，页面收到的内容中约 90% 属于其他页面。按路由限定作用域可以消除这部分内容（在 `NextIntlClientProvider` 之前使用 `pick`，在 next-i18next 中使用命名空间），但没有任何机制强制这样做。一个读取 `common` key 的共享组件，会让 `common` 成为每个路由的依赖。
- **使用动态加载的 next-i18next** 在本次运行中仍有 50% 的内容来自其他语言。在 layout 中调用 `getResources(i18n, namespaces, languages)` 时请显式传入参数：不传的话，所有语言都会被序列化到 HTML 中。
- **Intlayer** 在构建时按组件解析内容，因此页面只携带自己的、当前语言的内容。代价是需要构建插件（`@intlayer/swc` 或 `@intlayer/babel`），并在配置中设置 `importMode: "dynamic"`。

原始结果见 [基准测试仓库](https://github.com/intlayer-org/benchmark-i18n)。

## 服务端组件与 proxy.ts

三个库都原生支持 App Router 的服务端组件。区别在于 API 的形式：

- **next-intl**：`useTranslations` 可以在非异步服务端组件中使用。`getTranslations` 用于异步组件和 `generateMetadata`。
- **next-i18next 16**：在服务端组件中 await `next-i18next/server` 的 `getT()`，客户端组件则使用 `next-i18next/client` 的 `useT()`。被两种组件树共用的组件只能二选一。
- **Intlayer**：`useIntlayer` 在服务端是同步的。从 9.4 版开始，`next-intlayer` 的同一个导入可以同时用于服务端组件和客户端组件。

同一个服务端组件在各个库中的写法：

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```json fileName="messages/en.json"
{
  "about": {
    "counter": { "label": "Counter" }
  }
}
```

```tsx fileName="src/components/CounterLabel.tsx"
import { useTranslations } from "next-intl";

export const CounterLabel = () => {
  const t = useTranslations("about.counter");

  return <p>{t("label")}</p>;
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```json fileName="app/i18n/locales/en/about.json"
{
  "counter": { "label": "Counter" }
}
```

```tsx fileName="app/[lng]/about/CounterLabel.tsx"
import { getT } from "next-i18next/server";

export const CounterLabel = async () => {
  const { t } = await getT("about");

  return <p>{t("counter.label")}</p>;
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/components/CounterLabel/counter.content.ts"
import { t, type Dictionary } from "intlayer";

const counterContent = {
  key: "counter",
  content: {
    label: t({ zh: "计数器", en: "Counter", fr: "Compteur" }),
  },
} satisfies Dictionary;

export default counterContent;
```

```tsx fileName="src/components/CounterLabel/index.tsx"
import { useIntlayer } from "next-intlayer";

export const CounterLabel = () => {
  const { label } = useIntlayer("counter");

  return <p>{label}</p>;
};
```

  </Tab>
</Tabs>

Next.js 16 把 `middleware.ts` 重命名为 `proxy.ts`。各个库中的语言检测和重定向：

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr"],
  defaultLocale: "en",
});
```

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```ts fileName="proxy.ts"
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";

export const proxy = createProxy(i18nConfig);

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/proxy.ts"
export { intlayerProxy as proxy } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|_next|.*\\..*).*)",
};
```

locales 和路由模式在 `intlayer.config.ts` 中设置。

  </Tab>
</Tabs>

## 内容组织与 TMS 工作流

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```bash
.
├── messages
│   ├── en.json
│   └── fr.json
└── src
    ├── proxy.ts
    ├── i18n
    │   ├── routing.ts
    │   └── request.ts
    └── app
        └── [locale]
            ├── layout.tsx
            └── about
                └── page.tsx
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```bash
.
├── i18n.config.ts
├── proxy.ts
└── app
    ├── i18n
    │   └── locales
    │       ├── en
    │       │   ├── common.json
    │       │   └── about.json
    │       └── fr
    │           ├── common.json
    │           └── about.json
    └── [lng]
        ├── layout.tsx
        └── about
            └── page.tsx
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```bash
.
├── intlayer.config.ts
└── src
    ├── proxy.ts
    ├── app
    │   └── [locale]
    │       ├── layout.tsx
    │       └── about
    │           ├── page.tsx
    │           └── page.content.ts
    └── components
        └── Navbar
            ├── index.tsx
            └── index.content.ts
```

  </Tab>
</Tabs>

集中式 catalog（next-intl、next-i18next）很容易导出到 Crowdin、Phrase 或 Lokalise 等 TMS，而且相关集成早已存在。代价会随着应用变大而显现：每个 locale 一个共享文件、没人敢删的 key，以及需要手动维护的按路由作用域。

Intlayer 把每个字典放在对应组件旁边，所以内容会随代码一起移动和删除。取舍在于 TMS：期望每个 locale 一个扁平 JSON 的工具需要一个导出步骤。Intlayer 自身也覆盖了这套工作流：`intlayer fill`（使用你自己的 key 进行 AI 翻译）、可视化编辑器，以及在 CI 中报告缺失翻译的 CLI。

## 流行度与活跃度

[![Star History Chart](https://api.star-history.com/chart?repos=i18next/next-i18next%2Camannn/next-intl%2Caymericzip/intlayer&type=date&legend=top-left)](https://star-history.com/#i18next/next-i18next&amannn/next-intl&aymericzip/intlayer)

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,aymericzip/intlayer" />

Intlayer 是一个 monorepo，所以它的 commit 数包含了所有框架包、CLI 和文档。请把它当作活跃度的信号，而不是质量的信号。

<NpmDownloads packages="next-i18next,next-intl,next-intlayer" period="last-6-months" />

下载量更有利于先发布的库：多年前选用它们的每个项目，在每次 CI 运行时仍会安装它们。AI 助手也在推高这个数字，因为它们倾向于推荐训练时见得最多的库。

## 结论

这三个库都能覆盖 App Router。next-i18next 保留了 i18next 生态以及团队随之形成的习惯。当应用规模较小或中等、catalog 采用集中式管理时，next-intl 依然是文档完善且最简单的选择。Intlayer 自己处理按页面拆分、key 类型和缺失翻译检查，代价是需要构建插件，生态也更年轻。

## 常见问题

<FAQ>

<Question title="Next.js App Router 该用 next-intl 还是 i18next？">

两者都可以。next-intl 是为 App Router 设计的：一个请求配置、两端通用的 `useTranslations` 以及 ICU 消息。i18next 通过 next-i18next 16 带来了更大的插件生态，以及与 `react-i18next` 相同的 API。如果你的团队或其他应用已经在用 i18next，就选它。

</Question>

<Question title="next-i18next 支持服务端组件吗？">

支持，从 16 版开始原生支持。在服务端组件中使用 `next-i18next/server` 的 `getT()`，在客户端组件中使用 `next-i18next/client` 的 `useT()` 和 `I18nProvider`，路由则使用 `next-i18next/proxy` 的 `createProxy()`。Pages Router 的 API 已移至 `next-i18next/pages`。16 版之前的指南会手动接入 `i18next` 和 `react-i18next`，现在已不再需要。

</Question>

<Question title="哪个库的 bundle 最小？">

在上面的基准测试中，i18n 运行时的体积分别为：`next-intlayer` 5.5 KB、next-intl 14.7 KB、next-i18next 19.7 KB（gzip）。页面平均体积在最佳情况下分别为 141.3 KB、153.6 KB 和 169.5 KB，而无 i18n 时为 141.0 KB。内容作用域比运行时体积更重要：请看泄漏那几列。

</Question>

<Question title="能否在不重写组件的情况下从 next-intl 或 next-i18next 迁移？">

基本可以。`@intlayer/next-intl` 保留了 `useTranslations` 和 `getTranslations`，`@intlayer/next-i18next` 保留了 `getT`、`useT` 和 `createProxy`。两者都会读取你现有的消息，在基准测试中都达到了 0% 泄漏，且运行时比原库更小。

- [`@intlayer/next-intl` 兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/next-intl.md)
- [`@intlayer/next-i18next` 兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/next-i18next.md)

</Question>

<Question title="哪些库支持 Next.js 16 的 proxy.ts？">

三个都支持。next-intl 的 `createMiddleware` 可以直接从 `proxy.ts` 导出。next-i18next 16 提供了 `createProxy`，并为 Next.js 15 及更早版本保留了 `createMiddleware`。Intlayer 导出 `intlayerProxy`。

</Question>

</FAQ>

## 延伸阅读

<iframe title="关于 i18n 的一切：Web 国际化完整指南" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1465&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [i18n 基准测试概览，涵盖所有框架](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)
- [在 Next.js 16 中配置 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_16.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/next-intl_vs_intlayer.md)
- [i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/i18next_vs_intlayer.md)
- [如何选择 React i18n 库](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/how_to_pick_react_i18n_library.md)
- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)
