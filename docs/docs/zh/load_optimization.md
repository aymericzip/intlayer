---
createdAt: 2026-12-03
updatedAt: 2026-12-23
priority: 8
title: "加载优化 - 无需等待即可渲染动态翻译"
description: "了解 Intlayer 如何提前加载动态字典，让页面在首次加载、客户端导航和切换语言时立即显示文本，无需加载占位内容。"
keywords:
  - 加载优化
  - 动态字典
  - Suspense
  - 水合
  - 预加载
  - Intlayer
  - Next.js
  - TanStack Start
  - React Router
  - Nuxt
  - SolidStart
  - Vite
  - React
slugs:
  - doc
  - concept
  - load-optimization
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Svelte、Lit、vanilla 和 Solid 页面在水合前等待字典；集合和变体也会预加载"
  - version: 9.10.0
    date: 2026-12-03
    changes: "为 TanStack Start、React Router、Nuxt 和 SolidStart 添加由服务端声明的 chunk 预加载。初始文档：chunk 分组、提前预加载、导航等待及 Next.js 服务端到客户端传输"
author: aymericzip
---

# 加载优化：无需等待即可渲染动态翻译

[Bundle 优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)决定用户下载**什么**：仅当前页面、当前 locale 的内容。加载优化决定内容**何时**到达，让页面无需等待。

- [Bundle 优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)

**无需任何配置。** 本页所有优化都会在生产构建中自动应用。继续从同一入口导入并调用 `useIntlayer`，无需列出页面所需的字典。

## 目录

<TOC />

## 为什么动态模式需要关注加载

使用 `importMode: 'static'`（默认）时，组件内容内联到其 JavaScript chunk 中。组件渲染时，文本已经就绪。

使用 `importMode: 'dynamic'` 时，每个字典按 locale 拆成小型 JSON chunk。阅读英文站点的用户不会下载法语内容，但组件必须先下载 chunk 才能显示文本。

若不进行优化，下载只会在组件渲染时开始。页面会经历以下步骤：

<Steps spacing="sm">
<Step number={1}>

下载并执行路由的 JavaScript。

</Step>
<Step number={2}>

组件渲染并请求字典。

</Step>
<Step number={3}>

字典尚未就绪，组件挂起，显示加载占位内容（或不显示任何内容）。

</Step>
<Step number={4}>

字典到达，组件再次渲染，此时显示文本。

</Step>
</Steps>

用户会看到第 3 步。在 React 19 中，这至少耗时 **300 ms**：一旦显示 Suspense fallback，React 会将内容展示推迟 300 ms 以避免闪烁，即使字典在 10 ms 后就已到达。

这种等待可能出现在三个时刻：

| 时刻                       | 未优化加载时的行为                                                                                      |
| :------------------------- | :------------------------------------------------------------------------------------------------------ |
| **首次加载（SSR + 水合）** | 服务端已将文本渲染到 HTML，但浏览器要等 JavaScript 运行后才发现所需字典，并需等待字典下载完成才能水合。 |
| **客户端导航**             | 点击链接后，新页面在字典到达前渲染，显示占位内容。                                                      |
| **切换 locale**            | 必须下载新 locale 的字典，才能更新文本。                                                                |

加载优化消除前两种等待，并尽可能缩短第三种。

![没有加载优化时，词典在组件渲染之后才下载，期间显示 fallback。启用后，词典与路由的 JavaScript 同时下载，不显示 fallback](https://github.com/aymericzip/intlayer/blob/main/docs/assets/how_works/load_timeline.svg?raw=true)

## Intlayer 做了什么

无论使用哪种框架，Intlayer 都遵循三个思路：

1. **提前开始下载**，在需要字典的代码加载时启动，而非等到组件渲染。
2. **等待内容就绪再显示页面**，避免页面缺少文本。
3. **利用服务端已知的信息**：服务端渲染了页面，因此可以直接发送其读取的字典（Next.js），或告诉浏览器立即下载哪些字典（Vite 服务端框架）。

这些优化都基于 Intlayer 为动态字典生成的文件：每个 locale 一个 JSON 文件，以及将 locale 映射到加载函数的入口文件。

```js fileName=".intlayer/dynamic_dictionary/about-page.mjs (generated, simplified)"
const content = {
  en: () =>
    import("./json/about-page/en.json").then((module) => module.default),
  fr: () =>
    import("./json/about-page/fr.json").then((module) => module.default),
};

export default content;
```

构建时，`useIntlayer` 调用会被改写为读取此入口：

```tsx
// Your code
const content = useIntlayer("about-page");

// After the build (simplified)
import aboutPage from ".intlayer/dynamic_dictionary/about-page.mjs";

const content = useDictionaryDynamic(aboutPage, "about-page");
```

框架随后决定何时调用加载函数以及何时渲染页面。不同方案的区别就在这里。

<Tabs>
 <Tab label="Vite" value="vite">

### Vite（单页应用）

适用于使用 Vite 构建的 React、Vue、Svelte、Solid、Preact、Lit 和原生应用。

**1. 每个页面区块一次请求。** 构建时，Intlayer 将每个懒加载页面的字典按 locale 合并为一个 chunk。多页面共享的字典进入主 chunk，或仅由这些页面共享的 chunk，因此页面不会下载其他页面的内容。

```bash
# Without grouping: one request per dictionary
assets/about-page.en-a1b2.js
assets/about-hero.en-c3d4.js
assets/about-team.en-e5f6.js

# With grouping: one request for the whole page
assets/about.en-g7h8.js
```

**2. 页面代码加载时就开始下载。** 每个字典入口一经求值，就开始加载访客的 locale：

```js fileName="about-page.mjs (after the Intlayer build, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// Starts loading the current locale now, without blocking the module
registerDictionaryPreload(import.meta.url, content);

export default content;
```

**3. 路由器等待内容。** Intlayer 包装应用的 `import()` 调用，使加载页面时也加载字典，只有字典进入内存后才兑现 Promise：

```tsx
// Your code
const AboutPage = lazy(() => import("./pages/AboutPage"));

// After the build (simplified)
const AboutPage = lazy(() =>
  awaitDictionaryPreloads(
    import("./pages/AboutPage"), // the page code
    aboutPageDictionaryChunks // its dictionary chunks, per locale
  )
);
```

字典 chunk 与页面代码同时请求，两者都就绪后才渲染页面，无需 fallback。若路由器在悬停时预取页面，也会预取字典。

**4. 从 HTML 预加载首个页面。** Intlayer 在 `index.html` 中添加小型脚本，检测访客 locale，并与主 JavaScript 文件并行预加载首页字典：

```html fileName="dist/index.html (simplified)"
<script>
  // Resolves the locale (URL, cookie, browser language), then:
  // <link rel="modulepreload" href="/assets/home.fr-k9l0.js">
</script>
<script type="module" src="/assets/index-m1n2.js"></script>
```

**5. Svelte、Lit、vanilla 和 Solid 在首次渲染前等待。** 字典加载期间，React、Preact 和 Vue 会保留服务端渲染的文本。其他框架会清空文本，因此主文件会等待首页字典，而 HTML 已经请求了这些字典：

```js fileName="src/main.ts (after the Intlayer build, simplified)"
await awaitStartupDictionaries(); // dictionaries of the first page

mount(App, { target: document.getElementById("app") });
```

该等待使用顶层 `await`，Vite 默认的 `build.target` 支持它。如果使用更旧的 target（例如 `es2020`），页面会立即渲染，并在字典到达后填入文本。

**6. 集合和变体也会预加载。** 每个条目都有自己的 chunk。在 Svelte、Lit、vanilla 和 Solid 应用中，Intlayer 会预加载代码中写明的条目，例如 `useIntlayer("hero", { variant: "promo" })`。如果选择器只有在运行时才能确定，例如 `() => ({ variant })`，则预加载：

- `default` 变体（如果存在）；
- 否则预加载所有变体，最多五个；
- 对于集合中的单个条目，不预加载任何内容，因此读取一个条目绝不会下载整个集合。

 </Tab>
 <Tab label="TanStack Start" value="tanstack-start">

### TanStack Start

TanStack Start 基于 Vite，因而拥有 **Vite** 选项卡中的相同优化：分组、随页面代码启动下载，以及等待字典的 `import()` 调用。

TanStack Router 将每个路由拆成独立 chunk，通过 `import()` 加载。Intlayer 包装该调用，使路由仅在字典加载完成后就绪：

```tsx fileName="src/routes/{-$locale}/about.tsx"
export const Route = createFileRoute("/{-$locale}/about")({
  component: AboutPage,
});

const AboutPage = () => {
  const content = useIntlayer("about-page"); // read synchronously, no Suspense
  return <h1>{content.title}</h1>;
};
```

```tsx fileName="Generated by the router, after the Intlayer build (simplified)"
const AboutPage = lazyRouteComponent(() =>
  awaitDictionaryPreloads(
    import("./about.tsx?tsr-split=component"),
    aboutRouteDictionaryChunks
  )
);
```

**客户端导航。** 设置 `defaultPreload: "intent"` 后，悬停链接会预加载路由代码和字典。点击时页面即可立即显示。

```tsx fileName="src/router.tsx"
export const getRouter = () =>
  createRouter({
    routeTree,
    defaultPreload: "intent", // preloads code and dictionaries on hover
  });
```

**首次加载。** 服务端渲染带文本的页面，并在 `<head>` 中声明页面读取的、访客 locale 对应的字典 chunk：

```html fileName="HTML sent by the server (simplified)"
<head>
  <link
    rel="modulepreload"
    href="/assets/intlayer-about-194f8g-fr-Cm4jlUiY.js"
  />
  <link
    rel="modulepreload"
    href="/assets/index-ntXB9wJr.js"
    fetchpriority="low"
  />
</head>
```

浏览器将它们与路由代码并行下载，hydration 时已经就绪：没有额外的 round trip，也没有 fallback。代价是每个 chunk 一个 HTML 标签，浏览器端不增加 JavaScript。

 </Tab>
 <Tab label="React Router, Nuxt, SolidStart" value="vite-ssr">

### React Router、Nuxt、SolidStart

这些框架基于 Vite，因而拥有 **Vite** 选项卡中相同的构建优化：分组，以及页面代码一加载就开始下载。

**首次加载。** 与 TanStack Start 一样，服务端通过框架自身的 head 机制，声明页面读取的、访客 locale 对应的字典 chunk：

| 框架             | 渠道                                                    |
| :--------------- | :------------------------------------------------------ |
| **React Router** | React 19 `preloadModule`，提升到 `<head>`               |
| **Nuxt**         | Nuxt 的 head 管理器，使用你的 `cdnURL` 或 `app.baseURL` |
| **SolidStart**   | Solid 的服务端 assets，注入到 `<head>`                  |

浏览器与页面 JavaScript 一起下载这些 chunk，因此水合无需等待。

**客户端导航。** Nuxt 和 SolidStart 通过由 Intlayer 包装的 `import()` 加载每个页面，因此页面带着词典一起渲染。React Router 从自身的 runtime 加载路由模块，所以要等路由模块执行时才请求词典。这会多出一次 round trip，期间屏幕上保留上一个页面：没有 fallback。

> Astro 先构建服务端再构建客户端，服务端无法得知客户端 chunk 的名称：其页面仍按原方式水合，在 island 代码运行后才下载字典。SvelteKit 目前还没有服务端声明机制，但其页面会在水合前等待字典：这会多一次往返，文本则始终保留在屏幕上。

 </Tab>
 <Tab label="Next.js" value="nextjs">

### Next.js

`withIntlayer` 会完成全部配置。无需向组件或布局添加内容。

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({/* your config */});
```

**1. 客户端导航。** 仅在浏览器 bundle 中，Intlayer 让每个字典入口在加载完成前等待当前 locale 就绪：

```js fileName="about-page.mjs (browser bundle, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// The module finishes loading once the current locale is in memory
await awaitDynamicEntry(content, "about-page");

export default content;
```

Next.js 会等待下一页的模块就绪再显示页面，预取时也一样。页面直接显示文本，无需 fallback。使用 `<Link>` 预取时，字典在点击前就会下载。

**2. 首次加载（服务端到客户端传输）。** 服务端读取客户端组件的字典以生成 HTML。Intlayer 将其放入 HTML 流发送，避免浏览器重复下载：

1. 服务端渲染时，Intlayer 记录客户端组件读取的当前 locale 的每个动态字典。
2. 将其写入小型内联脚本，放在使用这些字典的标记之前。
3. 浏览器组件从脚本读取内容，水合开始时无需任何字典请求。

```html fileName="HTML sent by the server (simplified)"
<script>
  (self.__INTLAYER_DICTIONARIES__ ||= []).push({
    "about-page.fr": { title: "À propos", description: "..." },
  });
</script>
<h1>À propos</h1>
```

脚本仅包含页面实际读取的当前 locale 内容。服务端组件读取的字典不包含在内，因为文本已在 HTML 中。节省的是请求，而非字节数。

> 这些优化需要使用 webpack 的 Next.js 15，或使用 webpack 或 Turbopack 的 Next.js 16。Next.js 14 以及使用 Turbopack 的 Next.js 15 无法获得其中任何一项。

 </Tab>
</Tabs>

## 各框架支持情况

| 框架                                                     | 分组 | 提前下载 | 无 fallback 导航 |   首次加载无需等待   |
| :------------------------------------------------------- | :--: | :------: | :--------------: | :------------------: |
| **Vite**（React、Vue、Svelte、Solid、Preact、Lit、原生） |  ✅  |    ✅    |        ✅        |          ➖          |
| **TanStack Start**                                       |  ✅  |    ✅    |        ✅        |  ✅（chunk 预加载）  |
| **React Router**                                         |  ✅  |    ✅    | ✅（+1 次往返）  |  ✅（chunk 预加载）  |
| **Nuxt**                                                 |  ✅  |    ✅    |        ✅        |  ✅（chunk 预加载）  |
| **SolidStart**                                           |  ✅  |    ✅    |        ✅        |  ✅（chunk 预加载）  |
| **Astro**                                                |  ✅  |    ✅    |        ➖        |          ❌          |
| **Next.js 16**（Turbopack 和 webpack）                   |  ➖  |    ✅    |        ✅        | ✅（内容在 HTML 中） |
| **Next.js 15**（webpack）                                |  ➖  |    ✅    |        ✅        | ✅（内容在 HTML 中） |
| **Next.js 14**，以及使用 Turbopack 的 **15**             |  ➖  |    ❌    |        ❌        |          ❌          |

- ➖：不适用。Vite 单页应用没有服务端渲染，Astro 站点在完整页面之间跳转，Next.js 自行分组 chunk。
- SvelteKit 拥有 **Vite** 选项卡中的构建优化，其页面在字典进入内存后水合。所需时间尚未测量。
- **chunk 预加载**：服务端声明页面的字典 chunk，浏览器与页面 JavaScript 一起下载。**内容在 HTML 中**：服务端直接发送内容本身，浏览器完全不发请求。

## 实测结果

在网络延迟 50 ms 的生产构建中测得：

| 场景                      | 优化前              | 优化后                  |
| :------------------------ | :------------------ | :---------------------- |
| Next.js 16，客户端导航    | 307 ms，有 fallback | 4 至 10 ms，无 fallback |
| Next.js 16，SSR 页面水合  | ~345 ms，有字典请求 | ~262 ms，无请求         |
| Vite 单页应用，客户端导航 | 361 ms，有 fallback | 58 ms，无 fallback      |
| TanStack Start，水合      | 210 ms              | 168 ms（静态：170 ms）  |
| React Router，水合        | 181 ms              | 137 ms（静态：135 ms）  |
| Nuxt，水合                | 241 ms              | 185 ms（静态：184 ms）  |
| SolidStart，水合          | 192 ms              | 133 ms（静态：128 ms）  |

Vite 服务端框架的水合在 HTTP/2 下测量。动态模式的运行时开销约为每页 **100 至 170 字节** JavaScript，静态模式则**没有开销**。Vite 服务端框架的 chunk 预加载完全不增加 JavaScript，只在 HTML 中为每个 chunk 添加一个 `<link>` 标签。

## 切换 locale

访客切换 locale 时，Intlayer 下载当前页面的新 locale 字典，每个页面区块一次请求，然后更新文本。

Intlayer 不会提前加载其他 locale。大多数访客从不切换语言。预加载所有 locale 会抵消动态模式的主要优势：只下载访客的 locale。

在 Next.js 上，为上一个 locale 传输的内容仍留在 HTML 中，但永远不会显示：每个词典按键**和** locale 存储（`about-page.fr`、`about-page.es`），因此西班牙语组件只读取西班牙语内容。

## 最佳实践

- **按页面区块分组，而非按小组件。** 每个区块（页头、价格表、FAQ）一个字典，可减少请求并形成合理的 chunk。多个 `.content` 文件可以共用键，Intlayer 会合并它们。
- **让小型通用内容保持静态。** 每页都有的导航栏和页脚从动态模式获益有限。对此使用 `importMode: 'static'`，长页面内容和多 locale 应用则使用 `'dynamic'`。
- **允许路由器预取。** 悬停或进入可见区域时预取页面，也会下载字典，点击即可显示。
- **检查网络面板。** 生产构建中，客户端导航时字典 chunk 应与页面 JavaScript 一起下载。服务端渲染的 Next.js 页面应能在没有字典请求的情况下水合，TanStack Start、React Router、Nuxt 或 SolidStart 页面则应在 HTML 中以 `<link rel="modulepreload">` 列出其字典 chunk。
- **通过 HTTP/2 提供服务。** 在 HTTP/1.1 下，浏览器对每个主机只开启六个连接。已预加载六个脚本的页面（Nuxt 中很常见）会让第七个请求（无论是什么）延迟一次往返。

## 常见问题

<FAQ>

<Question title="需要修改代码或配置吗？">

不需要。继续从原 package 调用 `useIntlayer`。在 Next.js 中，用 `withIntlayer` 包装配置即可启用本页全部功能。

</Question>
<Question title="开发环境也适用吗？">

不适用。这些优化只在生产构建中执行。开发时字典按需加载，以保持快速重建。

</Question>
<Question title="服务端到客户端传输会增大 HTML 吗？">

会略微增加，但这部分内容浏览器原本也需要下载。仅包含服务端渲染期间客户端组件读取的当前 locale 动态字典。Next.js 服务端组件的字典不包含在内，因为文本已在 HTML 中。

</Question>
<Question title="为什么我的 Nuxt 或 TanStack Start 页面在首次加载时仍会请求字典？">

服务器只是预告它们，并不发送内容。它们与页面的 JavaScript 同时下载，因此 hydration 不需要等待。若像 Next.js 那样在 HTML 中发送内容，服务器就必须持有与浏览器读取的完全相同的 chunk，而 Vite 的服务端 build 读取的是完整词典。

</Question>
<Question title="这与 `getStaticProps` 一样吗？">

思路相同：服务端把用过的数据交给浏览器，避免重复请求。区别在于无需编写代码。Intlayer 自动检测渲染时读取的字典，并只发送这些字典。

</Question>
<Question title="对静态模式有帮助吗？">

静态模式不需要：内容已在各组件的 JavaScript 中，无需等待。加载优化让动态模式在屏幕上表现得像静态模式，同时保留更小的下载量。

</Question>

</FAQ>
