---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: 2027 年 Svelte 最佳 i18n 解决方案 - 基准报告
description: 比较 Svelte 国际化（i18n）库，如 svelte-i18n、Paraglide、Tolgee 和 Intlayer。关于Bundle 大小、泄漏和反应性的详细性能报告。
keywords:
  - benchmark
  - i18n
  - intl
  - svelte
  - performance
  - intlayer
slugs:
  - doc
  - benchmark
  - svelte
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n-svelte-template
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "更新基准测试结果"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Update benchmark results"
  - version: 9.5.1
    date: 2026-09-11
    changes: "更新基准测试结果"
  - version: 8.9.8
    date: 2026-05-18
    changes: "添加 GitHub 明星对比"
  - version: 8.7.12
    date: 2026-01-06
    changes: "初始化基准"
---

# Svelte i18n 库 - 2027 基准报告

我用每个 i18n 库构建了同一个 Svelte 应用（10 个页面，10 种语言），并测量了浏览器下载的内容。

## 目录

<Toc/>

## 交互式基准

<I18nBenchmark framework="vite-svelte" vertical/>

## 结果参考：

<ClickToOpenIframe
  src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_svelte.md"
  width="100%"
  height="600px"
  style="border:none;"
/>

- [查看完整的基准测试数据](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_svelte.md)
- [查看完整的基准测试仓库](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## 简介

国际化解决方案是 Svelte 应用中最重的依赖项之一。主要风险是发送不必要的内容：单个路由包中包含其他页面和其他语言的翻译。

随着应用增长，这个问题会迅速增加发送到客户端的 JavaScript，并减慢导航速度。

实际上，对于优化最差的实现，国际化页面的重量可能是非 i18n 版本的几倍。

另一个影响是开发者体验（DX）：如何声明内容、类型、命名空间组织、动态加载以及语言更改时的反应性。

> 想了解这些库的由来，请阅读 JavaScript i18n 的发展史。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)

## TL;DR

- **Intlayer**: 性能最高效的选择（v9.5.10），页面最小：动态加载时为 42.7 KB。
- **Paraglide**: tree-shaking 的有力竞争者，但开发者体验更复杂，且有反应性开销。
- **Tolgee**: 具备上下文内编辑功能的多功能翻译平台，但体积较重（约 13.0kb，约为 Intlayer 的 3.4 倍），且在静态配置下存在显著的页面间翻译泄露（90% 页面泄露）。
- **svelte-i18n**: 功能完善且是 Svelte 的标准，但包重量大得多（约为 Intlayer 的 4.4 倍）。

![4 个 Svelte i18n 库每个页面下载的 JavaScript（static 与 scoped dynamic）：从 svelte-intlayer 的 42.7 KB 到 svelte-i18n 的 106.3 KB，不使用 i18n 时为 31.5 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_svelte.svg?raw=true)

## 测试您的应用

免费的 [i18n SEO 扫描器](https://intlayer.org/i18n-seo-scanner) 可以检查你自己的页面是否存在这些问题。

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## 问题所在

限制多语言应用成本有两个关键杠杆：

- 按页面 / 命名空间拆分内容，这样在不需要时就不会加载整个字典
- 仅在需要时动态加载正确的语言

了解这些方案的技术限制：

**动态加载**

如果没有动态加载，大多数解决方案会从首次渲染开始将消息保留在内存中，这对于具有许多路由和语言的应用会产生显著开销。

使用动态加载，您接受一个权衡：减少初始 JS，但有时在切换语言时会有额外的请求。

**内容拆分**

围绕 `t('a.b.c')` 构建的语法非常方便，但往往鼓励在运行时保留大型 JSON 对象。这种模式使 tree-shaking 变得困难，除非库提供真正的按页面拆分策略。

## 研究方法

在此基准测试中，我们比较了以下库：

- `Base App`（无 i18n 库）
- [`svelte-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/svelte-intlayer/exports.md) (v9.5.10)
- [`svelte-i18n`](https://github.com/kaisermann/svelte-i18n) (v4.0.1)
- [`@tolgee/svelte`](https://github.com/tolgee/tolgee-js) (v7.2.1)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.25.1)

以上是我点评时使用的版本。12 月的报告测量的是更新的版本。下面的体积数据来自该报告。

框架是 `Svelte`，应用包含 **10 个页面** 和 **10 种语言**。

我们比较了 **四种加载策略**：

| 策略         | 无命名空间（全局）                     | 具有命名空间（分层/scoped）                             |
| :----------- | :------------------------------------- | :------------------------------------------------------ |
| **静态加载** | **Static**: 启动时所有内容都在内存中。 | **Scoped static**: 按命名空间拆分；启动时加载所有内容。 |
| **动态加载** | **Dynamic**: 按需按语言加载。          | **Scoped dynamic**: 按命名空间和语言进行细粒度加载。    |

## 策略摘要

- **静态 (Static)**: 简单；初始加载后无网络延迟。缺点：包体积大。
- **动态 (Dynamic)**: 减轻初始重量（懒加载）。当您有多种语言时非常理想。
- **分层静态 (Scoped static)**: 保持代码有序（逻辑分离），无需复杂的额外网络请求。
- **分层动态 (Scoped dynamic)**: _代码拆分_ 和性能的最佳方法。通过仅加载当前视图和活动语言所需的内容来最小化内存使用。

### 我测量了什么:

每个页面都在真实浏览器中打开，体积为 gzip 后的大小。

- **国际化库大小**：在打包、tree-shaking 和 minification 之后，i18n 库的大小是空组件中提供程序 + 存储代码的大小。它不包括翻译文件的加载。

- **每页 JavaScript**：对于每个基准测试路由，浏览器在该访问中拉取多少脚本，在套件中的页面之间平均（以及在报告汇总的区域设置之间）。

- **其他区域设置的泄漏**：同一页面的内容但以另一种语言形式，会被错误地加载到审核页面中。此内容是不必要的，应该避免。（例如 `/fr/about` 页面内容出现在 `/en/about` 页面包中）

- **其他路由的泄漏**：对于**应用中的其他屏幕**也是同样的想法：当你只打开一个页面时，它们的副本是否会被带入。（例如 `/en/about` 页面内容出现在 `/en/contact` 页面包中）。高分数表示分割较弱或包范围过宽。

- **平均组件包大小**：常见的 UI 组件**一次一个**地测量，而不是隐藏在一个巨大的应用数字中。它展示了国际化是否悄悄地膨胀了日常组件。例如，如果你的组件重新渲染，它会从内存中加载所有这些数据。将一个巨大的 JSON 附加到任何组件就像连接一个大的未使用数据存储，这会减慢你的组件性能。

- **语言切换响应性**：我使用应用自身的控件翻转语言，并计时直到页面清晰地切换为止，这是访问者会注意到的，而不是实验室微步骤。

- **语言更改后的渲染工作**：一个更窄的后续跟进：一旦切换进行中，界面为新语言重新绘制花费了多少工作量。在"感受"时间和框架成本不一致时很有用。

- **初始页面加载时间**：从导航到浏览器认为我测试的场景中的页面完全加载。适合比较冷启动。

- **Hydration 时间**：当应用暴露它时，客户端花费多长时间将服务器 HTML 转换为你实际可以点击的内容。表格中的破折号表示该实现在此基准测试中没有提供可靠的 hydration 数字。

## GitHub 星数

GitHub 星数是项目受欢迎程度、社区信任和长期相关性的有力指标。虽然星数不是技术质量的直接衡量标准，但它们反映了有多少开发人员发现该项目有用、关注其进展并可能采用它。

<GithubStars repositories="kaisermann/svelte-i18n,opral/paraglide-js,tolgee/tolgee-js,aymericzip/intlayer" />

## 提交活跃度

Star 反映受欢迎程度，提交次数反映项目投入的工作量。截至撰写时，Intlayer 约有 8,700 次提交，多于这里比较的大多数库，约为 `next-intl` 或 `next-i18next` 的 5 倍。

<GithubCommits repositories="kaisermann/svelte-i18n,opral/paraglide-js,tolgee/tolgee-js,aymericzip/intlayer" />

> Intlayer 是一个 monorepo，因此该数字包含每个框架包、CLI 和文档。请把提交次数视为活跃度的信号，而不是质量的衡量。

## npm 下载量

<NpmDownloads packages="svelte-i18n,@inlang/paraglide-js,@tolgee/svelte,svelte-intlayer" period="last-6-months" />

下载量奖励的是最老的方案，而不是最好的方案。一个多年前发布的库，仍会被当年选择它的每个项目、每次 CI 运行以及每个依赖它的包持续安装。这个数字衡量的更多是惯性，而不是新的选择。

AI 助手放大了这种效应。`next-intl`、`i18next` 和 `vue-i18n` 在它们的训练代码中随处可见，因此 AI 会默认推荐它们，而不去比较其他方案。每一次推荐都带来下载，又进一步推动下一次推荐。请以基准测试而不是下载量来比较。

## 结果详情

### 1 - 应当避免的解决方案

> Svelte 生态系统中没有明确应当避免的解决方案。

### 2 - 可接受的解决方案

<Tabs>

<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.25.1`):

`Paraglide` 提供了一种创新且深思熟虑的方法。在 Vite + Svelte 应用中，他们宣传的 tree-shaking 按预期工作，这很棒。
但在 React + TanStack Start 的情况下，tree-shaking 没有按预期工作，Next.js 也是如此。尽管如此，在 Svelte 和 TanStack Start 项目中使用 Paraglide 还是值得关注的。
工作流程和 DX 也比其他选项更复杂。
我个人不喜欢在每次推送前重新生成 JS 文件，这会通过 PR 在开发者之间造成持续的合并冲突风险。该工具似乎也比 Next.js 更专注于 Vite。
最后，与其他解决方案相比，Paraglide 不使用 store（例如 Svelte store）来检索当前语言以渲染内容。对于解析的每个节点，它都会从 localStorage / cookie 等请求语言。这导致执行不必要的逻辑，从而影响组件的反应性。

> 关于 paraglide 的说明：该解决方案在您的代码库中注入代码进行导入，因此基准报告中的“库大小”指标几乎为 0。代码生成是一件好事，因为使用的函数将仅包含必要的逻辑（全局前缀 vs 无前缀、cookie vs 存储等）。相比之下，Intlayer 在构建期间通过注入环境变量来进行过滤，以迫使打包器根据逻辑对内容进行 tree-shake。得益于此，paraglide 和 intlayer 最终比 i18next 或 next-intl 轻 6 到 10 倍。

</Tab>
<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/svelte@7.2.1`):

`Tolgee` 提供了集上下文内编辑（in-context editing）于一体的本地化平台，并通过 `@tolgee/svelte` 提供官方 Svelte 支持。

该包体积相对较重（约 13.0kb，约为 `svelte-intlayer` 的 3.4 倍）。

由于在 Svelte 中缺乏细粒度的按页面拆分机制，在静态配置下所有翻译都会在启动时直接加载到内存中。这导致严重的包内容泄露（50.0% 语言泄露，90.0% 页面内容泄露），页面平均 JS 大小达到 ~104.1kb（相比之下 Intlayer 仅为 ~62.2kb）。

得益于 Svelte 的响应式 store，语言切换响应极为迅速（0.5ms），不过注水（hydration）开销略高（~6.2ms 对比 Intlayer 的 ~5.2ms）。

</Tab>
<Tab label="svelte-i18n" value="svelte-i18n">

**(svelte-i18n)** (`svelte-i18n@4.0.1`):

此解决方案满足 Svelte 项目中 i18n 的所有需求。但正如 i18next 或其他主流 i18n 解决方案的情况一样，它有点重（~16.6kb，约为 `svelte-intlayer` 的 4.4 倍）。

</Tab>
</Tabs>

### 3 - 建议

<Tabs>

<Tab label="svelte-intlayer" value="svelte-intlayer">

**(Intlayer)** (`svelte-intlayer@9.5.10`):

出于客观性考虑，我个人不会对 `svelte-intlayer` 做出评价，因为它是我的个人解决方案。

</Tab>
</Tabs>

### 个人笔记

此笔记仅代表个人观点，不影响基准测试结果。尽管如此，在 i18n 领域，您经常会看到围绕 `const t = useTranslation('xx')` + `<>{t('xx.xx')}</>` 模式的翻译内容共识。

在 Svelte 应用中，将函数作为 `Slot` 注入在我的观点中是一种反模式。它还增加了可避免的复杂性和 JavaScript 执行开销（即使几乎察觉不到）。

## 常见问题

<FAQ>

<Question title="Svelte 最好的 i18n 库是哪个？">

在 2026 年 12 月的报告中，内容按页面和语言拆分后，使用 `svelte-intlayer` 的页面为 42.7 KB，Tolgee 为 49.0 KB，`svelte-i18n` 为 55.9 KB，Paraglide 为 60.9 KB，而没有 i18n 时为 31.5 KB。`svelte-i18n` 是成熟的常见选择，Tolgee 则增加了 in-context 编辑。`svelte-intlayer` 是我自己开发的库。

</Question>

<Question title="Paraglide 比 svelte-i18n 更小吗？">

取决于内容的加载方式。Paraglide 在你的项目中生成代码，因此其库体积接近零，并且它的 tree-shaking 在 Vite 加 Svelte 应用中有效。静态加载时，它的页面为 60.9 KB，`svelte-i18n` 为 106.3 KB。一旦 `svelte-i18n` 的内容经过拆分并动态加载，`svelte-i18n` 可降到 55.9 KB。

</Question>

<Question title="在 Svelte 应用中 lazy loading 翻译能节省多少体积？">

在本次 benchmark 中，内容按页面和语言拆分后，`svelte-intlayer` 页面从静态加载的 62.2 KB 降到 42.7 KB，`svelte-i18n` 从 106.3 KB 降到 55.9 KB。页面和语言越多，节省越明显。使用 Intlayer 时，通过 `dictionary.importMode: 'dynamic'` 启用，参阅 [bundle 优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)。

</Question>

</FAQ>
