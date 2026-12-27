---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: 2027 年 Solid 最佳 i18n 解决方案 - 基准报告
description: 比较 Solid 国际化（i18n）库，如 solid-primitives、solid-i18next、Tolgee 和 Intlayer。关于Bundle 大小、泄漏和反应性的详细性能报告。
keywords:
  - benchmark
  - i18n
  - intl
  - solid
  - performance
  - intlayer
slugs:
  - doc
  - benchmark
  - solid
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n-solid-template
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
  - version: 8.7.12
    date: 2026-01-06
    changes: "初始化基准"
---

# Solid i18n 库 - 2027 基准报告

我用每个 i18n 库构建了同一个 Solid 应用（10 个页面，10 种语言），并测量了浏览器下载的内容。

## 目录

<Toc/>

## 交互式基准

<I18nBenchmark framework="vite-solid" vertical/>

## 结果参考：

<ClickToOpenIframe
  src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_solid.md"
  width="100%"
  height="600px"
/>

- [查看完整的基准测试数据](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_solid.md)
- [查看完整的基准测试仓库](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## 简介

国际化解决方案是 Solid 应用中最重的依赖项之一。主要风险是发送不必要的内容：单个路由包中包含其他页面和其他语言的翻译。

随着应用增长，这个问题会迅速增加发送到客户端의 JavaScript，并减慢导航速度。

实际上，对于优化最差的实现，国际化页面的重量可能是非 i18n 版本的几倍。

另一个影响是开发者体验（DX）：如何声明内容、类型、命名空间组织、动态加载以及语言更改时的反应性。

> 想了解这些库的由来，请阅读 JavaScript i18n 的发展史。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)

## TL;DR

- **Intlayer**: 需要高级功能和优化的专业 Solid 应用的推荐选择（v9.5.6）。
- **@solid-primitives/i18n**: 简单项目的绝佳轻量级替代方案，但缺乏延迟加载等高级功能。
- **solid-i18next**: 标准但沉重的选项（约为 Intlayer 的 3.9 倍），具有与 React i18next 相同的缺点。
- **Tolgee**: 功能丰富的翻译平台，但体积较重（约 12.6kb，约为 Intlayer 的 2.8 倍），缺乏原生 Solid 原语支持（依赖 @tolgee/web），且在静态配置下存在显著的页面间翻译泄露（90% 页面泄露）。
- **Paraglide**: 创新的方法，但在某些设置中 DX 复杂且存在 tree-shaking 问题。

![5 个 Solid i18n 库每个页面下载的 JavaScript（static 与 scoped dynamic）：从 solid-intlayer 的 30.4 KB 到 solid-i18next 的 96.5 KB，不使用 i18n 时为 21.2 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_solid.svg?raw=true)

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
- [`solid-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/solid-intlayer/exports.md) (v9.5.10)
- [`@solid-primitives/i18n`](https://github.com/solidjs-community/solid-primitives/tree/main/packages/i18n) (v2.2.1)
- [`i18next`](https://github.com/i18next/i18next) (v26.0.8) + [`@mbarzda/solid-i18next`](https://github.com/mbarzda/solid-i18next) (v1.4.1)
- [`@tolgee/web`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.25.1)

以上是我点评时使用的版本。12 月的报告测量的是更新的版本。下面的体积数据来自该报告。

框架是 `Solid`，应用包含 **10 个页面** 和 **10 种语言**。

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

### 我测量的内容：

每个页面都在真实浏览器中打开，体积为 gzip 后的大小。

- **国际化库大小**：在打包、树形摇晃和最小化后，i18n 库的大小是空组件中提供程序 + hooks/基元代码的大小。它不包括加载翻译文件。

- **每页 JavaScript**：对于每个基准测试路由，浏览器在该访问中提取的脚本量，在套件中的页面之间平均（以及在报告汇总的语言之间）。

- **来自其他语言的泄漏**：这是同一页面但以另一种语言显示的内容，会被错误地加载到已审核页面中。此内容是不必要的，应该避免。（例如 `/fr/about` 页面内容在 `/en/about` 页面包中）

- **来自其他路由的泄漏**：对于应用中的**其他屏幕**也是相同的概念：当您只打开一个页面时，它们的副本是否会随之而来。（例如 `/en/about` 页面内容在 `/en/contact` 页面包中）。高分数表示分割较弱或包过于宽泛。

- **平均组件包大小**：常见的 UI 部分被**一次一个**测量，而不是隐藏在一个巨大的应用数字中。它显示国际化是否悄悄地增加了日常组件的大小。例如，如果您的组件重新渲染，它将从内存加载所有该数据。将一个巨大的 JSON 附加到任何组件就像连接一个大量未使用数据的仓库，这会减慢您组件的性能。

- **语言切换响应性**：我使用应用自己的控件翻转语言，并计时直到页面明显切换需要多长时间，这是访问者会注意到的，而不是实验室微步骤。

- **语言更改后的渲染工作**：一个更狭隘的后续：界面为新语言重新绘制需要花费多少工作量，一旦切换进行中。当"感知"时间和框架成本不同时很有用。

- **初始页面加载时间**：从导航到浏览器认为页面对我测试的场景完全加载。适合比较冷启动。

- **水合时间**：当应用公开它时，客户端花费多长时间将服务器 HTML 转换为您实际可以点击的内容。表格中的破折号表示该实现在此基准测试中没有提供可靠的水合数据。

## GitHub 星数

GitHub 星数是项目受欢迎程度、社区信任和长期相关性的有力指标。虽然星数不是技术质量的直接衡量标准，但它们反映了有多少开发人员发现该项目有用、关注其进展并可能采用它。

<GithubStars repositories="solidjs-community/solid-primitives,mbarzda/solid-i18next,opral/paraglide-js,tolgee/tolgee-js,aymericzip/intlayer" />

## 提交活跃度

Star 反映受欢迎程度，提交次数反映项目投入的工作量。截至撰写时，Intlayer 约有 8,700 次提交，多于这里比较的大多数库，约为 `next-intl` 或 `next-i18next` 的 5 倍。

<GithubCommits repositories="solidjs-community/solid-primitives,mbarzda/solid-i18next,opral/paraglide-js,tolgee/tolgee-js,aymericzip/intlayer" />

> Intlayer 是一个 monorepo，因此该数字包含每个框架包、CLI 和文档。请把提交次数视为活跃度的信号，而不是质量的衡量。

## npm 下载量

<NpmDownloads packages="@solid-primitives/i18n,@mbarzda/solid-i18next,@inlang/paraglide-js,@tolgee/web,solid-intlayer" period="last-6-months" />

下载量奖励的是最老的方案，而不是最好的方案。一个多年前发布的库，仍会被当年选择它的每个项目、每次 CI 运行以及每个依赖它的包持续安装。这个数字衡量的更多是惯性，而不是新的选择。

AI 助手放大了这种效应。`next-intl`、`i18next` 和 `vue-i18n` 在它们的训练代码中随处可见，因此 AI 会默认推荐它们，而不去比较其他方案。每一次推荐都带来下载，又进一步推动下一次推荐。请以基准测试而不是下载量来比较。

## 结果详情

### 1 - 应当避免的解决方案

> Solid 生态系统中没有明确应当避免的解决方案。

### 2 - 可接受的解决方案

<Tabs>

<Tab label="solid-i18next" value="solid-i18next">

**(solid-i18next)** (`i18next@26.0.8`):

`solid-i18next` 可能是最受欢迎的选项，因为它是最早满足 JavaScript 应用 i18n 需求的解决方案之一。它还拥有一套广泛的社区插件来解决特定问题。

该包很重（~17.5kb，约为 `solid-intlayer` 的 3.9 倍）。

尽管如此，它与基于 `t('a.b.c')` 构建的栈具有相同的主要缺点：优化是可能的，但非常耗时，且大型项目面临不良实践（命名空间 + 动态加载 + 类型）的风险。

</Tab>
<Tab label="@solid-primitives/i18n" value="@solid-primitives/i18n">

**(@solid-primitives/i18n)** (`@solid-primitives/i18n@2.2.1`):

Solid primitive 非常轻量且高效，我推荐将其用于轻量级项目，但对于包含 cookie 管理、代理重定向、格式化器等在内的专业解决方案，它可能会迅速显现功能不足。
它还缺乏延迟加载和分层命名空间以进行页面大小优化。

在 12 月的报告中，使用它的页面仍有 80.8 KB，页面泄漏率为 90%。

</Tab>
<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/web@7.2.0`):

`Tolgee` 提供了功能完善的翻译管理平台，并具备上下文内编辑（in-context editing）功能。

在 Solid 上，目前还没有官方的原生适配器（例如 `@tolgee/solid`），需要开发者通过 `@tolgee/web` 结合自定义信号进行集成。

该包体积相对较重（约 12.6kb，约为 `solid-intlayer` 的 2.8 倍）。

由于在 Solid 中缺乏细粒度的按页面命名空间拆分机制，在静态配置下所有翻译都会在启动时加载到内存中。这导致严重的包内容泄露（50.0% 语言泄露，90.0% 页面内容泄露），页面平均 JS 大小达到 ~92.3kb（相比之下 Intlayer 仅为 ~36.4kb）。

语言切换响应极为迅速（0.6ms），契合 Solid 的细粒度响应式系统，不过注水（hydration）开销略高（~5.6ms 对比 Intlayer 的 ~3.4ms）。

</Tab>
<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.25.1`):

`Paraglide` 提供了一种创新且深思熟虑的方法。尽管如此，在此基准测试中，他们宣传的 tree-shaking 在我的实现中没有按预期工作。工作流程和 DX 也比其他选项更复杂。
我个人不喜欢在每次推送前重新生成 JS 文件，这会通过 PR 在开发者之间造成持续的合并冲突风险。
最后，与其他解决方案相比，Paraglide 不使用 store（例如 Solid signal）来检索当前语言以渲染内容。对于解析的每个节点，它都会从 localStorage / cookie 等请求语言。这导致执行不必要的逻辑，从而影响组件的反应性。

</Tab>
</Tabs>

### 3 - 建议

<Tabs>

<Tab label="solid-intlayer" value="solid-intlayer">

**(Intlayer)** (`solid-intlayer@9.5.10`):

出于客观性考虑，我个人不会对 `solid-intlayer` 做出评价，因为它是我的个人解决方案。

</Tab>
</Tabs>

### 个人笔记

此笔记仅代表个人观点，不影响基准测试结果。尽管如此，在 i18n 领域，您经常会看到围绕 `const t = useTranslation('xx')` + `<>{t('xx.xx')}</>` 模式的翻译内容共识。

在 Solid 应用中，将函数作为 `JSX.Element` 注入在我的观点中是一种反模式。它还增加了可避免的复杂性和 JavaScript 执行开销（即使几乎察觉不到）。

## 常见问题

<FAQ>

<Question title="SolidJS 最好的 i18n 库是哪个？">

在 2026 年 12 月的报告中，内容按页面和语言拆分后，使用 `solid-intlayer` 的页面为 30.4 KB，Tolgee 为 38.1 KB，`solid-i18next` 为 40.3 KB，Paraglide 为 41.1 KB，而没有 i18n 时为 21.2 KB。`@solid-primitives/i18n` 仍为 80.8 KB，因为它不拆分内容。`solid-intlayer` 是我自己开发的库。

</Question>

<Question title="@solid-primitives/i18n 足够用于生产环境的 SolidJS 应用吗？">

对于只需要用极轻量的库做翻译查找的小项目来说足够了。较大的应用通常还需要 cookie 管理、proxy 重定向、formatters、lazy loading 和 namespace 作用域，这些都得自己实现。在 2026 年 12 月的报告中，其页面为 80.8 KB，页面泄漏率为 90%，因此其他页面的内容会随应用一起增长。

</Question>

<Question title="为什么我的 SolidJS 页面包含了其他页面的翻译？">

共享的 messages 对象会把所有 key 保留在内存中，而 `t('a.b.c')` 查找让 bundler 很难丢弃未使用的 key。请按页面或组件拆分内容，并只加载当前 locale。使用 `solid-intlayer` 时，内容按组件声明，`dictionary.importMode: 'dynamic'` 则按 locale 加载。参阅 [bundle 优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)。

</Question>

</FAQ>
