---
createdAt: 2026-04-20
updatedAt: 2026-12-23
priority: 8
title: 2027 年 Next.js 最佳 i18n 解决方案 - 基准测试报告
description: 对比 next-intl、next-i18next 和 Intlayer 等 Next.js 国际化 (i18n) 库。关于打包体积、泄漏和响应性的详细性能报告。
keywords:
  - benchmark
  - i18n
  - intl
  - nextjs
  - 性能
  - intlayer
slugs:
  - doc
  - benchmark
  - nextjs
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "更新基准测试结果"
  - version: 9.5.7
    date: 2026-09-23
    changes: "更新基准测试结果"
  - version: 9.5.1
    date: 2026-09-11
    changes: "更新基准测试结果"
  - version: 8.9.8
    date: 2026-05-18
    changes: "添加 GitHub 明星对比"
  - version: 8.7.5
    date: 2026-01-06
    changes: "初始化基准测试"
---

# Next.js i18n 库 - 2027 年基准测试报告

我用每个 i18n 库构建了同一个 Next.js 应用（10 个页面，10 种语言），并测量了浏览器下载的内容。

## TL;DR

- **页面最轻**: `next-intlayer` 和 `next-translate`，比没有 i18n 的应用多 1 到 2 KB。
- **最热门**: `next-intl`。它比较重（约为 `next-intlayer` 的 2.6 倍），在大型应用中优化起来很复杂。
- **流行且插件丰富**: `next-i18next`。这个库同样很重（约为 `next-intlayer` 的 4.1 倍）。
- **应避免**: `gt-next` 和 `lingo.dev`，因为存在严重的性能问题、供应商锁定以及导致构建失败的 Bug。

![13 种 Next.js i18n 方案在 static 和 scoped dynamic 下每个页面下载的 JavaScript：从 next-intlayer 的 145.2 KB 到 tolgee 的 281.4 KB，没有 i18n 时为 144.3 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## 目录

<Toc/>

## 交互式基准测试

<I18nBenchmark framework="nextjs" vertical/>

数据来自 2026 年 12 月 5 日的报告：[完整数据](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md)、[源代码](https://github.com/intlayer-org/benchmark-i18n)。

## 为什么 i18n 会让页面变重

一个页面只需要自己的文本，并且只需要访问者的语言。但另外两类文本经常会泄漏到它的 bundle 中：

- **其他语言**: 打开 `/en/about` 时加载了 `/fr/about` 的内容。
- **其他页面**: 打开 `/en/about` 时加载了 `/en/contact` 的内容。

最坏的情况下，页面体积会接近原来的 2 倍。泄漏多少取决于加载策略：

| 策略               | 下载的内容         | 权衡                             |
| :----------------- | :----------------- | :------------------------------- |
| **Static**         | 所有页面，所有语言 | 简单，没有额外请求，bundle 最大  |
| **Dynamic**        | 所有页面，当前语言 | 一次额外请求，适合语言较多的情况 |
| **Scoped static**  | 当前页面，所有语言 | 内容按命名空间拆分，没有额外请求 |
| **Scoped dynamic** | 当前页面，当前语言 | 下载量最小，一次额外请求         |

![10 个页面、10 种语言下的理论内容泄漏：内容按范围拆分且动态加载时为 30 KB，只做其中一项时为 300 KB，两项都没有时为 3000 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

### 按语言拆分

即使使用了 `[locale]/page.tsx` 和 `generateStaticParams`，Next.js 在构建时也不会把 `locale` 当作常量。因此 Webpack 和 Turbopack 可能会把所有语言都放进每个页面。动态导入可以避免这一点：

```ts
const messages = await import(`./locales/${locale}.json`);
```

这样 Next.js 会为每种语言生成一个 JS 文件，浏览器通过一次额外的 HTTP 请求获取它。`Tolgee`（对 `/public` 下的 JSON 文件使用 `fetch()`）和 `next-translate`（`getStaticProps`）同样需要一次额外请求。

### 按页面拆分

使用 `t('my-object.my-key')` 时，库通常需要整个 JSON 才能找到对应的键，因此未使用的内容也会一起发送。各个库有三种解决方式：

| 方式                                                   | 库                                                                            |
| :----------------------------------------------------- | :---------------------------------------------------------------------------- |
| 由你声明每个页面加载的命名空间                         | `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international` |
| 构建前把每个键转换为函数，打包工具就能移除未使用的部分 | `Paraglide`                                                                   |
| 构建时把 `useIntlayer('my-key')` 替换为对应内容        | `Intlayer`                                                                    |

## 各库点评

以下是我集成每个库之后的个人看法，对应标题中标注的版本。体积数据来自最新报告。

### 应避免的解决方案

两者都既有供应商锁定，又会污染你的代码库。我花了很多时间，但始终没能让它们在 Next.js 或 TanStack Start 上正常运行。

#### gt-next (11.1.24)

- 给 144 KB 的页面增加约 55 KB。
- 第一次构建就提示 `Quota Exceeded, please upgrade your plan`。
- 翻译没有渲染：`Error: <T> used on the client-side outside of <GTProvider>`，看起来是库的 Bug。
- 应用因 `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser` 而崩溃。在[我反馈](https://github.com/generaltranslation/gt/issues/1210#event-24510646961)后，维护者 24 小时内就修复了。
- 会阻塞 Next.js 页面的静态渲染。

#### @lingo.dev/compiler (0.4.12)

- 超出 AI 配额会阻断构建，所以不付费就无法发布到生产环境。
- 编译器漏掉了将近 40% 的内容。我不得不把每个 `.map` 都改写成扁平的组件块。
- CLI 有不少 Bug，曾经无故重置配置文件。
- 添加内容会在构建时抹掉已生成的 JSON 文件：几个新键就可能清除 300 多个现有的键。

### 实验性解决方案

#### wuchale (0.26.6)

想法很有意思，但还不可行。我遇到了响应性问题，不得不强制 provider 重新渲染。文档也相当不清晰，上手更加困难。

#### @inlang/paraglide-js (2.15.1)

这种方式很创新，也经过深思熟虑，但宣传的 tree-shaking 在我的 Next.js 和 TanStack Start 项目中没有生效。它的工作流也比其他选项更复杂，而且似乎更侧重 Vite 而不是 Next.js。

- 所有语言都留在 bundle 中，而且无法懒加载，因此每增加一种语言，页面就会变大。
- 没有用于保存当前语言的 store（例如 React context）。每个节点都要从 cookie 或 localStorage 读取，这种不必要的工作会影响组件的响应性。
- 我不喜欢每次 push 之前都要重新生成 JS 文件：这会一直带来合并冲突的风险。

它的库体积接近于零，因为代码直接生成在你的代码库中，并且只包含用到的逻辑。Intlayer 通过在构建时注入环境变量达到类似的效果。最终两者都比 `next-intl` 和 `next-i18next` 轻 2.6 到 9 倍。参见 [Intlayer 比 Paraglide 更轻吗？](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/is_intlayer_lighter_than_paraglide.md)

### 可接受的解决方案

#### @tolgee/react (7.2.0)

它解决了上面的许多问题，但我觉得它比同类工具更难上手。它没有类型安全：我不得不封装它的函数来检测缺失的键。这个库相对较重（14.3 KB，约为 `next-intlayer` 的 2.8 倍）。

#### next-intl (4.14.2)

最热门的选项，也是 AI Agent 推荐最多的，但在我看来这是错误的。入门很容易，但限制泄漏很复杂：把动态加载、命名空间和 TypeScript 类型结合起来会大大拖慢开发速度。`NextIntlClientProvider` 和 `useTranslations` 的体积为 13.2 KB（约为 `next-intlayer` 的 2.6 倍）。

它过去会阻塞静态渲染。`setRequestLocale()` 辅助函数似乎为 `en.json` 这样的集中式文件解决了这个问题，但当内容拆分为 `en/shared.json` 这样的命名空间时，静态渲染仍然会失效。

#### next-i18next (16.3.0)

可能是最流行的选项，因为它是最早的方案之一，拥有许多社区插件。它的主要缺点与 `next-intl` 相同，`I18nProvider` 加 `useTranslation` 的体积为 21.3 KB（约为 `next-intlayer` 的 4.1 倍）。它使用自己的消息格式，而 `next-intl` 使用 ICU MessageFormat。

#### next-international (1.3.1)

它与 `next-intl` 或 `next-i18next` 差别不大。用于单个命名空间翻译的 `scopedT()` 函数对 bundle 体积基本没有影响。

#### @lingui/core (6.6.0)

它经常受到称赞。我觉得 `lingui extract` / `lingui compile` 工作流比其他方案更复杂，却没有明显的好处。不一致的语法（`t()`、`t''`、`i18n.t()`、`<Trans>`）也会让 AI 混淆。

### 推荐

#### next-translate (3.2.0)

如果你喜欢 `t()` 风格的 API，这是我的首选推荐，也是最轻的库之一（3.2 KB）。`next-translate-plugin` 通过 `getStaticProps` 加载命名空间。在配置中按页面声明命名空间，比 `next-intl` 或 `next-i18next` 更容易维护。

在 `3.1.2` 版本中，静态渲染不起作用：Next.js 会回退到动态渲染。

#### next-intlayer (9.5.10)

这是我自己的方案，所以我不做评价。

### 关于 t() 的个人看法

大多数 i18n 库都采用 `const t = useTranslation('xx')` 和 `<>{t('xx.xx')}</>`。在 React 中，把函数作为 `ReactNode` 注入，在我看来是一种反模式。它增加了可以避免的复杂性，以及一些 JavaScript 执行开销，尽管几乎察觉不到。

## 流行度与活跃度

### GitHub Star

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

### 提交

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

Intlayer 是一个 monorepo：它的提交数包含所有框架的包、CLI 和文档。

### npm 下载量

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

下载量偏向最老的库，因为多年前选择它们的每个项目和每次 CI 运行仍在安装它们。AI 助手进一步放大了这一点：它们默认推荐 `next-intl` 或 `i18next`，因为训练时见得最多。请用基准测试来比较，而不是下载量。

## 测试方法

应用运行在使用 App Router 的 Next.js `16.5.0` 上。每个页面都在真实浏览器中打开，体积为 gzip 后的大小。库体积是指在空组件中 provider 和 hooks 的开销，不包含任何翻译。

在此基准测试中，我们对比了以下库：

- `Base App`（无 i18n 库）
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/next-intlayer/exports.md) (v9.5.10)
- [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/next-intl.md) (v9.5.10)
- [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/next-i18next.md) (v9.5.10)
- [`next-i18next`](https://github.com/i18next/next-i18next) (v16.3.0)
- [`next-intl`](https://github.com/amannn/next-intl) (v4.14.2)
- [`@lingui/core`](https://github.com/lingui/js-lingui) (v6.6.0)
- [`next-translate`](https://github.com/aralroca/next-translate) (v3.2.0)
- [`next-international`](https://github.com/QuiiBz/next-international) (v1.3.1)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.15.1)
- [`@tolgee/react`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`@lingo.dev/compiler`](https://github.com/lingodotdev/lingo.dev) (v0.4.12)
- [`wuchale`](https://github.com/wuchalejs/wuchale) (v0.26.6)
- [`gt-next`](https://github.com/generaltranslation/gt) (v11.1.24)

以上是我点评时使用的版本。12 月的报告测量的是更新的版本。

`wuchale` 在上面有点评，但报告中没有它的 Next.js 数据。如果缺少 hydration 时间，说明该库没有给出可靠的数值。

## 测试你的应用

免费的 [i18n SEO 扫描器](https://intlayer.org/i18n-seo-scanner) 可以检查你自己的页面是否存在这些问题。

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

更多基准测试：[TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/tanstack.md)、[Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/vue.md)、[Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/solid.md)、[Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/svelte.md)。想了解这些库的由来，请阅读 [JavaScript i18n 的历史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)。
