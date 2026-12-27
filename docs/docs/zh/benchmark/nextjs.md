---
createdAt: 2026-04-20
updatedAt: 2026-12-26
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

## 目录

<Toc/>

## 交互式基准测试

<I18nBenchmark framework="nextjs" vertical/>

## 结果参考：

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md"
width="100%"
height="600px"
style="border:none;"
/>

- [查看完整的基准测试数据](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md)（2026 年 12 月 5 日）
- [查看完整的基准测试仓库](https://github.com/intlayer-org/benchmark-i18n)

## 简介

国际化库对你的应用程序有很大影响。主要的风险在于当用户只访问一个页面时，却加载了所有页面和所有语言的内容。

例如，在最糟糕的情况下，国际化后的页面体积可能会增加接近 2 倍。

i18n 库的另一个影响是开发速度变慢。将组件转换为支持多语言的内容非常耗时。

因为这个问题很棘手，所以存在许多解决方案：有些侧重于 DX（开发体验），有些侧重于性能或可扩展性等。Intlayer 尝试在这些维度上进行优化。

> 想了解这些库的由来，请阅读 JavaScript i18n 的发展史。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)

## TL;DR

- **页面最轻**: `next-intlayer` 和 `next-translate`，比没有 i18n 的应用多 1 到 2 KB。
- **最热门**: `next-intl`。它比较重（约为 `next-intlayer` 的 2.6 倍），在大型应用中优化起来很复杂。
- **流行且插件丰富**: `next-i18next`。这个库同样很重（约为 `next-intlayer` 的 4.1 倍）。
- **应避免**: `gt-next` 和 `lingo.dev`，因为存在严重的性能问题、供应商锁定以及导致构建失败的 Bug。

![13 种 Next.js i18n 方案在 static 和 scoped dynamic 下每个页面下载的 JavaScript：从 next-intlayer 的 145.2 KB 到 tolgee 的 281.4 KB，没有 i18n 时为 144.3 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## 测试你的应用

免费的 [i18n SEO 扫描器](https://intlayer.org/i18n-seo-scanner) 可以检查你自己的页面是否存在这些问题。

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## 问题所在

有两种主要方法可以限制多语言应用对打包体积的影响：

- 将 JSON（或内容）拆分到不同的文件/变量/命名空间中，以便打包工具可以对特定页面未使用的内容进行 Tree-shaking。
- 仅按用户的语言动态加载页面内容。

这些方法的技术限制：

**动态加载**

即使使用了 `[locale]/page.tsx` 和 `generateStaticParams`，Next.js 在构建时也不会把 `locale` 当作常量。因此 Webpack 和 Turbopack 可能会把所有语言都放进每个页面。限制这一问题的主要方法是动态导入（例如 `import(`./locales/${locale}.json`)`）。

这样 Next.js 会为每种语言生成一个 JS 文件，浏览器通过一次额外的 HTTP 请求获取它。

> `Tolgee`（对 `/public` 下的 JSON 文件使用 `fetch()`）和 `next-translate`（`getStaticProps`）同样需要一次额外请求。

**内容拆分**

使用 `t('my-object.my-key')` 时，库通常需要整个 JSON 才能找到对应的键，因此未使用的内容也会一起发送。

为了减轻这种情况，一些库要求你声明每个页面要加载哪些命名空间--例如 `next-i18next`、`next-intl`、`lingui`、`next-translate`、`next-international`。

相比之下，`Paraglide` 在构建前增加了一个额外步骤，将 JSON 转换为扁平的符号，如 `const en_my_var = () => 'my value'`。理论上，这可以在页面上实现 Tree-shaking 掉未使用的内容。正如我们将看到的，这种方法仍然存在权衡。

最后，`Intlayer` 应用了构建时优化，使得 `useIntlayer('my-key')` 会被直接替换为相应的内容。

## 方法论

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

应用运行在使用 App Router 的 Next.js `16.5.0` 上。

我构建了一个拥有 **10 个页面**和 **10 种语言**的多语言应用。

我对比了**四种加载策略**：

| 策略         | 无命名空间（全局）                 | 有命名空间（局部/作用域）                                    |
| :----------- | :--------------------------------- | :----------------------------------------------------------- |
| **静态加载** | **Static**: 启动时全部加载到内存。 | **Scoped static**: 按命名空间拆分；启动时全部加载。          |
| **动态加载** | **Dynamic**: 按语言环境按需加载。  | **Scoped dynamic**: 按命名空间和语言环境进行更细粒度的加载。 |

![10 个页面、10 种语言下的理论内容泄漏：内容按范围拆分且动态加载时为 30 KB，只做其中一项时为 300 KB，两项都没有时为 3000 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

## 策略总结

- **Static (静态)**: 简单；初始加载后无网络延迟。缺点：打包体积大。
- **Dynamic (动态)**: 减轻初始重量（懒加载）。适用于语言环境较多的情况。
- **Scoped static (局部静态)**: 保持代码组织良（逻辑分离），且无需复杂的额外网络请求。
- **Scoped dynamic (局部动态)**: 代码分割和性能的最佳方案。通过仅加载当前视图和活动语言环境所需的内容来最小化内存占用。

### 我测量了什么：

每个页面都在真实浏览器中打开，体积为 gzip 后的大小。

- **国际化库体积**: 在打包、Tree-shaking 和压缩后，i18n 库的体积，即一个空组件中 Provider（如 `NextIntlClientProvider`）+ Hook（如 `useTranslations`）代码的体积。这不包括翻译文件的加载。
- **每页 JavaScript 量**: 对于基准测试中的每条路由，浏览器访问该页面时拉取的脚本量，按套件中的页面进行平均（如果报告有汇总，则按语言环境平均）。
- **来自其他语言环境的泄漏**: 同一页面但为其他语言的内容被错误地加载到了审计页面中。这些内容是不必要的，应当避免（例如 `/fr/about` 的页面内容出现在 `/en/about` 的页面包中）。
- **来自其他路由的泄漏**: 应用中**其他屏幕**的相同情况：当你只打开一个页面时，其他页面的文案是否也被打包了（例如 `/en/about` 的页面内容出现在 `/en/contact` 的页面包中）。得分高意味着分割薄弱或打包范围过广。
- **平均组件打包体积**: 通用 UI 组件被**逐个测量**，而不是隐藏在应用的总数据中。这显示了国际化是否会悄悄增加日常组件的体积。例如，如果你的组件重新渲染，它将从内存中加载所有这些数据。
- **语言切换响应性**: 我使用应用自带的控制组件切换语言，并计时直到页面明显完成切换所需的时间--这是访问者能感知到的时间，而非实验室微秒级步骤。
- **语言更改后的渲染工作**: 进一步的跟进：一旦切换开始，界面以新语言重新绘制所需的开销。当“感知”时间和框架开销不一致时非常有用。
- **页面初始加载时间**: 从导航开始到浏览器认为页面已完全加载所需的时间。
- **注水 (Hydration) 时间**: 当应用暴露该数据时，客户端将服务端 HTML 转换为可交互状态所需的时间。表格中的破折号表示该实现在本基准测试中未提供可靠的注水数值。

## GitHub 星数

GitHub 星数是项目受欢迎程度、社区信任和长期相关性的有力指标。虽然星数不是技术质量的直接衡量标准，但它们反映了有多少开发人员发现该项目有用、关注其进展并可能采用它。

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

## 提交活跃度

Star 反映受欢迎程度，提交次数反映项目投入的工作量。截至撰写时，Intlayer 约有 8,700 次提交，多于这里比较的大多数库，约为 `next-intl` 或 `next-i18next` 的 5 倍。

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

> Intlayer 是一个 monorepo，因此该数字包含每个框架包、CLI 和文档。请把提交次数视为活跃度的信号，而不是质量的衡量。

## npm 下载量

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

下载量偏向最老的库，因为多年前选择它们的每个项目和每次 CI 运行仍在安装它们。

AI 助手进一步放大了这一点：它们默认推荐 `next-intl` 或 `i18next`，因为训练时见得最多。请用基准测试来比较，而不是下载量。

## 结果详情

### 1 - 应当避免的解决方案

应当明确避免诸如 `gt-next` 或 `lingo.dev` 之类的解决方案。它们结合了供应商锁定和代码库污染。尽管投入了大量时间尝试实施，但我从未让它们正常工作过--无论是在 TanStack Start 还是 Next.js 上。

遇到的问题：

<Tabs>

<Tab label="gt-next" value="gt-next">

**(General Translation)** (`gt-next@11.1.24`):

- 给 144 KB 的页面增加约 55 KB。
- 第一次使用 General Translation 构建就提示 `Quota Exceeded, please upgrade your plan`（配额超出，请升级计划）。
- 翻译没有渲染：`Error: <T> used on the client-side outside of <GTProvider>`，看起来是库的 Bug。
- 应用因 `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser` 而崩溃。在[我反馈](https://github.com/generaltranslation/gt/issues/1210#event-24510646961)后，维护者 24 小时内就修复了。
- 会阻塞 Next.js 页面的静态渲染。

</Tab>
<Tab label="lingo.dev" value="lingo.dev">

**(Lingo.dev)** (`@lingo.dev/compiler@0.4.12`):

- 超出 AI 配额会阻断构建，所以不付费就无法发布到生产环境。
- 编译器漏掉了将近 40% 的内容。我不得不把每个 `.map` 都改写成扁平的组件块。
- CLI 有不少 Bug，曾经无故重置配置文件。
- 添加内容会在构建时抹掉已生成的 JSON 文件：几个新键就可能清除 300 多个现有的键。

</Tab>
</Tabs>

### 2 - 实验性解决方案

<Tabs>

<Tab label="wuchale" value="wuchale">

**(Wuchale)** (`wuchale@0.26.6`):

想法很有意思，但还不可行。我遇到了响应性问题，不得不强制 provider 重新渲染。文档也相当不清晰，上手更加困难。报告中没有它的 Next.js 数据。

</Tab>
<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.15.1`):

这种方式很创新，也经过深思熟虑，但宣传的 tree-shaking 在我的 Next.js 和 TanStack Start 项目中没有生效。它的工作流也比其他选项更复杂，而且似乎更侧重 Vite 而不是 Next.js。

我不喜欢每次 push 之前都要重新生成 JS 文件：这会一直带来合并冲突的风险。

所有语言都留在 bundle 中，而且无法懒加载，因此每增加一种语言，页面就会变大。

没有用于保存当前语言的 store（例如 React context）。每个节点都要从 cookie 或 localStorage 读取，这种不必要的工作会影响组件的响应性。

> 它的库体积接近于零，因为代码直接生成在你的代码库中，并且只包含用到的逻辑。Intlayer 通过在构建时注入环境变量达到类似的效果。最终两者都比 `next-intl` 和 `next-i18next` 轻 2.6 到 9 倍。

</Tab>
</Tabs>

### 3 - 可接受的解决方案

<Tabs>

<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/react@7.2.0`):

它解决了上面的许多问题，但我觉得它比同类工具更难上手。它没有类型安全：我不得不封装它的函数来检测缺失的键。这个库相对较重（14.3 KB，约为 `next-intlayer` 的 2.8 倍）。

</Tab>
<Tab label="next-intl" value="next-intl">

**(Next Intl)** (`next-intl@4.14.2`):

最热门的选项，也是 AI Agent 推荐最多的，但在我看来这是错误的。入门很容易，但限制泄漏很复杂：把动态加载、命名空间和 TypeScript 类型结合起来会大大拖慢开发速度。`NextIntlClientProvider` 和 `useTranslations` 的体积为 13.2 KB（约为 `next-intlayer` 的 2.6 倍）。它过去会阻塞静态渲染。`setRequestLocale()` 辅助函数似乎为 `en.json` 这样的集中式文件解决了这个问题，但当内容拆分为 `en/shared.json` 这样的命名空间时，静态渲染仍然会失效。

</Tab>
<Tab label="next-i18next" value="next-i18next">

**(Next I18next)** (`next-i18next@16.3.0`):

可能是最流行的选项，因为它是最早的方案之一，拥有许多社区插件。它的主要缺点与 `next-intl` 相同，`I18nProvider` 加 `useTranslation` 的体积为 21.3 KB（约为 `next-intlayer` 的 4.1 倍）。

消息格式也不同：`next-intl` 使用 ICU MessageFormat，而 `i18next` 使用自己的格式。

</Tab>
<Tab label="next-international" value="next-international">

**(Next International)** (`next-international@1.3.1`):

它与 `next-intl` 或 `next-i18next` 差别不大。用于单个命名空间翻译的 `scopedT()` 函数对 bundle 体积基本没有影响。

</Tab>
<Tab label="lingui" value="lingui">

**(Lingui)** (`@lingui/core@6.6.0`):

它经常受到称赞。我觉得 `lingui extract` / `lingui compile` 工作流比其他方案更复杂，却没有明显的好处。不一致的语法（`t()`、`t''`、`i18n.t()`、`<Trans>`）也会让 AI 混淆。

</Tab>
</Tabs>

### 4 - 推荐方案

<Tabs>

<Tab label="next-translate" value="next-translate">

**(Next Translate)** (`next-translate@3.2.0`):

如果你喜欢 `t()` 风格的 API，这是我的首选推荐，也是最轻的库之一（3.2 KB）。`next-translate-plugin` 通过 `getStaticProps` 加载命名空间。在配置中按页面声明命名空间，比 `next-intl` 或 `next-i18next` 更容易维护。在 `3.1.2` 版本中，静态渲染不起作用：Next.js 会回退到动态渲染。

</Tab>
<Tab label="next-intlayer" value="next-intlayer">

**(Intlayer)** (`next-intlayer@9.5.10`):

这是我自己的方案，所以我不做评价。

</Tab>
</Tabs>

### 个人见解

此见解纯属个人观点，不影响基准测试结果。大多数 i18n 库都采用 `const t = useTranslation('xx')` 和 `<>{t('xx.xx')}</>`。

在 React 中，把函数作为 `ReactNode` 注入，在我看来是一种反模式。它增加了可以避免的复杂性，以及一些 JavaScript 执行开销，尽管几乎察觉不到。

## 常见问题

<FAQ>

<Question title="Next.js App Router 最好的 i18n 库是哪个？">

取决于你要优化什么。在 2026 年 12 月的报告中，`next-intlayer` 和 `next-translate` 生成的页面最轻，相比没有 i18n 的同一应用只增加 1 到 2 KB。如果喜欢 `t()` 风格的 API，`next-translate` 是不错的选择。`next-intl` 和 `next-i18next` 很流行，但它们的库体积分别约为 `next-intlayer` 的 2.6 倍和 4.1 倍。请注意，我是 Intlayer 的作者。

</Question>

<Question title="next-intl 和 next-i18next 有什么区别？">

两者都提供 `t()` 函数，并依赖按页面声明的 namespaces 来限制未使用的内容。主要区别在于消息格式和体积：`next-intl` 使用 ICU MessageFormat，而 `next-i18next` 使用 i18next 格式。在本次 benchmark 中，`next-intl` 的 provider 和 hook 为 13.2 KB，`next-i18next` 为 21.3 KB。

</Question>

<Question title="为什么我的 Next.js 页面加载了所有语言的翻译？">

即使使用了 `[locale]/page.tsx` 和 `generateStaticParams`，Next.js 也不会把 `locale` 当作构建时常量，因此 Webpack 或 Turbopack 可能把所有语言打包进每个页面。可以用当前 locale 的动态 import 加载消息，代价是多一个请求。使用 Intlayer 时，将 `dictionary.importMode` 设为 `'dynamic'` 并安装 `@intlayer/swc`。参阅 [bundle 优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)。

</Question>

</FAQ>
