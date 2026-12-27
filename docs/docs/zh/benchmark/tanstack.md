---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: "TanStack Start 最佳 i18n 方案：2027 基准测试"
description: 对比 react-i18next、use-intl 和 Intlayer 等 TanStack Start 国际化库。关于打包体积、泄漏和响应性的详细性能报告。
keywords:
  - benchmark
  - i18n
  - intl
  - tanstack
  - 性能
  - intlayer
slugs:
  - doc
  - benchmark
  - tanstack
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n-tanstack-start-template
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

# TanStack Start i18n 库 - 2027 年基准测试报告

我用每个 i18n 库构建了同一个 TanStack Start 应用（10 个页面，10 种语言），并测量了浏览器下载的内容。

## 目录

<Toc/>

## 交互式基准测试

<I18nBenchmark framework="tanstack" vertical/>

## 结果参考：

<ClickToOpenIframe
  src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-tanstack.md"
  width="100%"
  height="600px"
  style="border:none;"
/>

- [查看完整的基准测试数据](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-tanstack.md)
- [查看完整的基准测试仓库](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## 简介

国际化解决方案是 React 应用中最重型的依赖之一。在 TanStack Start 上，主要风险在于发送了不必要的内容：同个路由的打包包中包含了其他页面和其他语言环境的翻译。

随着应用规模的增长，这个问题会使发送到客户端的 JavaScript 体积迅速膨胀，并拖慢导航速度。

在优化最差的方案中，国际化后的页面体积是不使用 i18n 时的两倍以上。

另一个影响是开发体验（DX）：内容声明方式、类型、命名空间组织、动态加载以及语言环境更改时的响应性。

> 想了解这些库的由来，请阅读 JavaScript i18n 的发展史。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)

## TL;DR

- **Intlayer** (v9.5.10)：在 TanStack Start 上性能最佳，并且在功能相当的方案中页面最轻（127.8 KB），没有其他页面或其他 locale 的泄漏。另外三个更轻的方案要么功能不够完整，要么在别处付出代价：`lingo.dev` 遗漏了近 40% 的内容，`wuchale` 仍会加载其他页面的内容，`lingui` 切换语言需要 42.1 ms，而 Intlayer 为 6.0 ms。
- **react-i18next** & **use-intl**: 拥有庞大生态系统的成熟替代方案，但体积显著更大且优化更为复杂。
- **Paraglide**: 创新的 Tree-shaking 理念，但在实际应用中并未生效。在 TanStack Start 中 DX 复杂且存在响应性开销。
- **应当避免**: **General Translation (GT)** 和 **Lingo.dev**。由于严重的性能问题、AI 配额限制以及供应商锁定 (vendor lock-in)。

![13 种 TanStack Start i18n 方案在 static 和 scoped dynamic 下每个页面下载的 JavaScript：从 lingo.dev 的 120.8 KB 到 @intlayer/use-intl 的 199.3 KB，没有 i18n 时为 117.3 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_tanstack.svg?raw=true)

## 测试你的应用

免费的 [i18n SEO 扫描器](https://intlayer.org/i18n-seo-scanner) 可以检查你自己的页面是否存在这些问题。

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## 问题所在

要限制多语言应用的成本，有两个关键手段：

- 按页面/命名空间拆分内容，这样在不需要时就不会加载整个字典
- 仅在需要时动态加载正确的语言环境

理解这些方法的技术限制：

**动态加载**

如果没有动态加载，大多数解决方案会从第一次渲染开始就将消息保留在内存中，这对于路由和语言环境较多的应用来说会产生巨大的开销。

采用动态加载意味着需要权衡：初始 JS 减少了，但有时切换语言时会多出一次请求。

**内容拆分**

围绕 `const t = useTranslation()` + `t('a.b.c')` 构建的语法非常方便，但往往鼓励在运行时保留大型 JSON 对象。除非库提供了真正的按页拆分策略，否则这种模型很难进行 Tree-shaking。

## 方法论

在此基准测试中，我们对比了以下库：

- `Base App`（无 i18n 库）
- [`react-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/react-intlayer/exports.md) (v9.5.10)
- [`@intlayer/use-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/next-intl.md) (v9.5.10)
- [`@intlayer/lingui`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/lingui.md) (v9.5.10)
- [`@intlayer/react-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/react-i18next.md) (v9.5.10)
- [`react-i18next`](https://github.com/i18next/react-i18next) (v17.0.13)
- [`use-intl`](https://github.com/amannn/next-intl/tree/main/packages/use-intl) (v4.14.2)
- [`@lingui/core`](https://github.com/lingui/js-lingui) (v6.6.0)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.15.1)
- [`@tolgee/react`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`react-intl`](https://github.com/formatjs/formatjs) (v10.1.26)
- [`wuchale`](https://github.com/wuchalejs/wuchale) (v0.26.6)
- [`gt-react`](https://github.com/generaltranslation/gt) (v10.18.3)
- [`lingo.dev`](https://github.com/lingodotdev/lingo.dev) (v0.138.7)

以上是我点评时使用的版本。12 月的报告测量的是更新的版本。

框架使用 `TanStack Start`，构建了一个拥有 **10 个页面**和 **10 种语言**的多语言应用。

我们对比了**四种加载策略**：

| 策略         | 无命名空间（全局）                 | 有命名空间（局部/作用域）                                    |
| :----------- | :--------------------------------- | :----------------------------------------------------------- |
| **静态加载** | **Static**: 启动时全部加载到内存。 | **Scoped static**: 按命名空间拆分；启动时全部加载。          |
| **动态加载** | **Dynamic**: 按语言环境按需加载。  | **Scoped dynamic**: 按命名空间和语言环境进行更细粒度的加载。 |

## 策略总结

- **Static (静态)**: 简单；初始加载后无网络延迟。缺点：打包体积大。
- **Dynamic (动态)**: 减轻初始重量（懒加载）。适用于语言环境较多的情况。
- **Scoped static (局部静态)**: 保持代码组织良（逻辑分离），且无需复杂的额外网络请求。
- **Scoped dynamic (局部动态)**: 代码分割和性能的最佳方案。通过仅加载当前视图和活动语言环境所需的内容来最小化内存占用。

### 我测量的内容：

每个页面都在真实浏览器中打开，体积为 gzip 后的大小。

- **国际化库体积**: 在打包、Tree-shaking 和压缩后，i18n 库的体积，即一个空组件中 Provider（如 `NextIntlClientProvider`）+ Hook（如 `useTranslations`）代码的体积。这不包括翻译文件的加载。

- **每页 JavaScript 量**: 对于基准测试中的每条路由，浏览器访问该页面时拉取的脚本量，按套件中的页面进行平均（如果报告有汇总，则按语言环境平均）。

- **来自其他地区的泄漏**：这是同一页面但用另一种语言编写的内容，会被错误地加载到审计页面中。此内容是不必要的，应该避免。（例如，`/en/about` 页面包中的 `/fr/about` 页面内容）

- **来自其他路由的泄漏**：对于应用中的**其他屏幕**有相同的想法：当你只打开一个页面时，它们的副本是否会随之传输。（例如，`/en/contact` 页面包中的 `/en/about` 页面内容）。高分提示弱分割或过宽的包。

- **平均组件打包大小**：常见 UI 片段被**一次测量一个**而不是隐藏在一个巨大的应用编号中。它展示了国际化是否悄悄地膨胀日常组件。例如，如果你的组件重新渲染，它将从内存中加载所有该数据。将一个巨大的 JSON 附加到任何组件就像连接一个大的未使用数据存储，这会减慢你的组件性能。

- **语言切换响应速度**：我使用应用自己的控件来切换语言，并计时直到页面明确切换需要多长时间，这是访问者会注意到的，而不是实验室微步。

- **语言更改后的渲染工作**：一个更窄的后续问题：一旦切换进行中，界面为新语言重绘需要多少工作量。当"感觉"时间和框架成本不同时很有用。

- **初始页面加载时间**：从导航到浏览器认为页面完全加载的时间，用于我测试的场景。很好用于比较冷启动。

- **水合时间**：当应用公开时，客户端将服务器 HTML 转换为可以实际点击的内容所花费的时间。表中的破折号意味着该实现在此基准中没有提供可靠的水合数据。

## GitHub 星数

GitHub 星数是项目受欢迎程度、社区信任和长期相关性的有力指标。虽然星数不是技术质量的直接衡量标准，但它们反映了有多少开发人员发现该项目有用、关注其进展并可能采用它。

<GithubStars repositories="formatjs/formatjs,i18next/react-i18next,lingui/js-lingui,amannn/next-intl,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

## 提交活跃度

Star 反映受欢迎程度，提交次数反映项目投入的工作量。截至撰写时，Intlayer 约有 8,700 次提交，多于这里比较的大多数库，约为 `next-intl` 或 `next-i18next` 的 5 倍。

<GithubCommits repositories="formatjs/formatjs,i18next/react-i18next,lingui/js-lingui,amannn/next-intl,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

> Intlayer 是一个 monorepo，因此该数字包含每个框架包、CLI 和文档。请把提交次数视为活跃度的信号，而不是质量的衡量。

## npm 下载量

<NpmDownloads packages="react-intl,react-i18next,@lingui/react,use-intl,@inlang/paraglide-js,@tolgee/react,gt-react,lingo.dev,wuchale,react-intlayer" period="last-6-months" />

下载量奖励的是最老的方案，而不是最好的方案。一个多年前发布的库，仍会被当年选择它的每个项目、每次 CI 运行以及每个依赖它的包持续安装。这个数字衡量的更多是惯性，而不是新的选择。

AI 助手放大了这种效应。`next-intl`、`i18next` 和 `vue-i18n` 在它们的训练代码中随处可见，因此 AI 会默认推荐它们，而不去比较其他方案。每一次推荐都带来下载，又进一步推动下一次推荐。请以基准测试而不是下载量来比较。

## 结果详情

### 1 - 应当避免的解决方案

应当明确避开诸如 `gt-react` 或 `lingo.dev` 之类的解决方案。它们结合了供应商锁定和代码库污染。更糟的是：尽管投入了大量时间尝试实施，但我从未让它们在 TanStack Start 上正常工作（类似于 Next.js 下的 `gt-next`）。

遇到的问题：

<Tabs>

<Tab label="gt-react" value="gt-react">

**(General Translation)** (`gt-react@10.18.3`):

- 它给一个 117 KB 的页面增加约 64 KB（静态加载），约为 `react-intlayer` 所增加的 18 KB 的 3.6 倍。从开发者体验来看，存在严重的质量问题。
- 第一次使用 General Translation 构建就提示 `Quota Exceeded, please upgrade your plan`。
- 翻译未渲染；我收到了错误 `Error: <T> used on the client-side outside of <GTProvider>`，这似乎是库的一个 Bug。
- 在实施 **gt-tanstack-start-react** 时，我还遇到了该库的一个[问题](https://github.com/generaltranslation/gt/issues/1210#event-24510646961)：`does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`，这导致应用崩溃。在报告此问题后，维护者在 24 小时内修复了它。
- 这些库通过 `initializeGT()` 函数使用了一种反模式，阻碍了打包包进行干净的 Tree-shaking。

</Tab>
<Tab label="lingo.dev" value="lingo.dev">

**(Lingo.dev)** (`lingo.dev@0.138.7`):

- AI 配额超出（或服务端依赖受阻），使得不付钱的情况下构建或部署极具风险。
- 编译器丢失了近 40% 的翻译内容。我不得不将所有的 `.map` 重写为扁平的组件块才使其工作。
- 它们的 CLI 存在 Bug，会无故重置配置文件。
- 构建时，当有新内容添加时，它会完全抹除生成的 JSON 文件。结果是几个键的改动就可能抹去数百个现有键。
- 我曾在 TanStack Start 上遇到该库的响应性问题：切换语言环境时，我必须强制重新渲染 Provider 才能使其生效。

</Tab>
</Tabs>

### 2 - 实验性解决方案

<Tabs>

<Tab label="wuchale" value="wuchale">

**(Wuchale)** (`wuchale@0.26.6`):

`Wuchale` 背后的想法很有趣，但尚非可行方案。我遇到了该库的响应性问题，不得不强制重新渲染 Provider 才能让应用在 TanStack Start 上运行。文档也相当模糊，增加了上手难度。

</Tab>
</Tabs>

### 3 - 可接受的解决方案

<Tabs>

<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.15.1`):

`Paraglide` 提供了一种创新且经过深思熟虑的方法。即便如此，在此基准测试中，其公司宣称的 Tree-shaking 在我的 Next.js 实现或 TanStack Start 中并未生效。工作流和 DX 也比其他选项更复杂。就个人而言，我不喜欢每次推送到代码库前都要重新生成 JS 文件，这通过 PR 产生了持续的合并冲突风险。
没有用于保存当前语言的 store（例如 React context）。每个节点都要从 cookie 或 localStorage 读取，这种不必要的工作会影响组件的响应性。

> 关于 paraglide 的说明：该解决方案通过将代码注入到您的代码库中进行导入，因此基准测试报告中的“库体积”指标几乎为 0。代码生成是一件好事，因为所使用的函数将仅包含必要的逻辑（全部前缀 vs 无前缀、cookie vs 存储等）。相比之下，Intlayer 通过在构建中注入环境变量来进行过滤，以强制打包工具根据逻辑对内容进行 Tree-shake。得益于此，paraglide 和 intlayer 最终成为比 react-i18next 或 use-intl 轻 2.7-12 倍的解决方案。

</Tab>
<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/react@7.2.0`):

`Tolgee` 解决了前面提到的许多问题。我发现它比其他采用类似方法的工具更难上手。它不提供类型安全，这极大增加了在编译时捕捉缺失键的难度。我不得不使用自己的 API 封装 Tolgee 的 API 以添加缺失键检测。

该 package 相当重（~13.8kb，大约是 `react-intlayer` 的 2.9 倍）。

在 TanStack Start 上我也遇到了响应性问题：切换语言环境时，我必须强制 Provider 重新渲染并订阅语言环境更改事件，切换后的加载才能正常进行。

</Tab>
<Tab label="use-intl" value="use-intl">

**(use-intl)** (`use-intl@4.14.2`):

`use-intl` 是 React 生态中最时髦的“intl”成员（与 `next-intl` 同系），常被 AI Agent 推荐，但在我看来，在性能优先的环境下这是错误的。入门相对简单，但在实践中，优化和限制泄漏的过程相当复杂。同样，结合动态加载 + 命名空间 + TypeScript 类型会极大降低开发速度。该 package 也相当重（~13.0kb，大约是 `react-intlayer` 的 2.7 倍）。

在 TanStack Start 上你可以避开 Next.js 特有的陷阱（`setRequestLocale`、静态渲染），但核心问题是一样的：如果没有严格的规范，打包包很快会承载过多消息，而且维护每条路由的命名空间会变得非常痛苦。

</Tab>
<Tab label="react-i18next" value="react-i18next">

**(react-i18next)** (`react-i18next@17.0.13`):

`react-i18next` 可能最受欢迎，因为它是最早满足 JavaScript 应用 i18n 需求的方案之一。它还针对特定问题拥有广泛的社区插件。

尽管如此，它与基于 `t('a.b.c')` 的技术栈有着相同的重大缺点：优化是可能的，但非常耗时，且大型项目容易陷入不良实践（命名空间 + 动态加载 + 类型）。

该 package 特别重（~20.0kb，约为 `react-intlayer` 的 4.2 倍）。

消息格式也不同：`use-intl` 使用 ICU MessageFormat，而 `i18next` 使用自己的格式--如果混合使用它们，会增加工具链或迁移的复杂度。

</Tab>
<Tab label="lingui" value="lingui">

**(Lingui)** (`@lingui/core@6.6.0`):

`Lingui` 常受赞誉。就个人而言，我觉得围绕 `lingui extract` / `lingui compile` 的工作流比其他方案更复杂，且在此 TanStack Start 基准测试中没有明显的优势。我还注意到语法不统一，容易误导 AI（例如 `t()`、`t''`、`i18n.t()`、`<Trans>`）。

</Tab>
<Tab label="react-intl" value="react-intl">

**(react-intl)** (`react-intl@10.1.26`):

`react-intl` 是来自 Format.js 团队的高性能实现。但 DX 依然繁琐：`const intl = useIntl()` + `intl.formatMessage({ id: "xx.xx" })` 增加了复杂度和额外的 JavaScript 开销，并将全局 i18n 实例绑定到了 React 树中的许多节点。

该 package 也很重（~15.8kb，大约是 `react-intlayer` 的 3.3 倍）。

</Tab>
</Tabs>

### 4 - 推荐方案

在本次 TanStack Start 基准测试中，没有与 `next-translate`（Next.js 插件 + `getStaticProps`）直接对应的方案。对于那些确实想要 `t()` API 且拥有成熟生态的团队，`react-i18next` 和 `use-intl` 仍是“合理”的选择，但要做好投入大量时间进行优化以避免泄漏的准备。

<Tabs>

<Tab label="react-intlayer" value="react-intlayer">

**(Intlayer)** (`react-intlayer@9.5.10`):

出于客观性考量，我不会亲自评价 `react-intlayer`，因为这是我自己的解决方案。

</Tab>
</Tabs>

### 个人见解

此见解纯属个人观点，不影响基准测试结果。尽管如此，在 i18n 领域，常能看到关于 `const t = useTranslation('xx')` + `<>{t('xx.xx')}</>` 模式的共识。

在 React 应用中，我个人认为将函数作为 `ReactNode` 注入是一种反模式。它还会增加可避免的复杂性和 JavaScript 执行开销（即使几乎察觉不到）。

## 常见问题

<FAQ>

<Question title="TanStack Start 应该使用哪个 i18n 库？">

在 2026 年 12 月的报告中，内容按页面和语言拆分后，使用 `react-intlayer` 的页面为 127.8 KB，`use-intl` 为 130.5 KB，`react-i18next` 为 137.0 KB，而没有 i18n 时为 117.3 KB。`react-i18next` 和 `use-intl` 是生态庞大的成熟选择，但优化起来工作量更大。`react-intlayer` 是我自己开发的库，请据此权衡我的推荐。

</Question>

<Question title="在 TanStack Start 中 react-i18next 和 use-intl 有什么区别？">

`use-intl` 使用 ICU MessageFormat，而 `react-i18next` 使用 i18next 格式，如果要在两者之间迁移，这一点很重要。`use-intl` 也更轻：库体积约 13.0 KB，对比 20.0 KB。两者都使用 `t()` 函数，并且需要手动维护 namespaces 和动态加载，才能避免其他页面和语言进入某个路由的 bundle。

</Question>

<Question title="如何在 TanStack Start 中按 locale 懒加载翻译？">

使用 Intlayer 时，在 `intlayer.config.ts` 中将 `dictionary.importMode` 设为 `'dynamic'`，每个字典就只会加载当前 locale。使用 `t()` 风格的库时，请按语言和 namespace 拆分消息文件，然后为每个路由动态 import。

```ts
dictionary: {
  importMode: "dynamic";
}
```

参阅 [bundle 优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)。

</Question>

</FAQ>
