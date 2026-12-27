---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: 2027 年 Vue 最佳 i18n 解决方案 - 基准报告
description: 比较 Vue 国际化（i18n）库，如 vue-i18n、fluent-vue, Tolgee 和 Intlayer。关于Bundle 大小、泄漏和反应性的详细性能报告。
keywords:
  - benchmark
  - i18n
  - intl
  - vue
  - performance
  - intlayer
slugs:
  - doc
  - benchmark
  - vue
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n-vue-template
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "更新基准测试结果"
  - version: 9.5.7
    date: 2026-09-23
    changes: "更新基准测试结果并添加 Tolgee"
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

# Vue i18n 库 - 2027 基准报告

我用每个 i18n 库构建了同一个 Vue 应用（10 个页面，10 种语言），并测量了浏览器下载的内容。

## 目录

<Toc/>

## 交互式基准

<I18nBenchmark framework="vite-vue" vertical/>

## 结果参考：

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_vue.md"
width="100%"
height="600px"
style="border:none;"
/>

- [查看完整的基准测试数据](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_vue.md)
- [查看完整的基准测试仓库](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## 简介

国际化解决方案是 Vue 应用中最重的依赖项之一。主要风险是发送不必要的内容：单个路由包中包含其他页面和其他语言的翻译。

随着应用增长，这个问题会迅速增加发送到客户端的 JavaScript，并减慢导航速度。

实际上，对于优化最差的实现，国际化页面的重量可能是非 i18n 版本的几倍。

另一个影响是开发者体验（DX）：如何声明内容、类型、命名空间组织、动态加载以及语言更改时的反应性。

> 想了解这些库的由来，请阅读 JavaScript i18n 的发展史。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)

## TL;DR

- **Intlayer**（v9.5.10）：12 月报告中体积最小的库（gzip 后 5.3 KB），内置分层（scoping）和动态加载。
- **Tolgee**：动态模式下的动态加载有效，且没有语言区域泄漏，但体积较重（约为 Intlayer 的 2.6 倍），且缺乏编译时内置的类型安全。
- **vue-i18n**: 具有丰富生态系统的行业标准，但在大型应用中可能会显著变重且难以进行代码拆分优化。
- **fluent-vue**: 创新的消息组织方式，但缺乏类型安全且极其沉重。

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

围绕 `const { t } = useI18n()` + `t('a.b.c')` 构建的语法非常方便，但往往鼓励在运行时保留大型 JSON 对象。除非库提供真正的按页面拆分策略，否则这种模式使 tree-shaking 变得困难。

## 研究方法

在此基准测试中，我们比较了以下库：

- `Base App`（无 i18n 库）
- [`vue-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/vue-intlayer/exports.md) (v9.5.10)
- [`@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/vue-i18n.md) (v9.5.10)
- [`vue-i18n`](https://github.com/intlify/vue-i18n) (v11.4.0)
- [`fluent-vue`](https://github.com/fluent-vue/fluent-vue) (v3.8.2)
- [`@tolgee/vue`](https://github.com/tolgee/tolgee-js) (v7.2.0)

以上是我点评时使用的版本。12 月的报告测量的是更新的版本。

框架是 `Vue`，应用包含 **10 个页面** 和 **10 种语言**。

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

### 我测量了什么：

每个页面都在真实浏览器中打开，体积为 gzip 后的大小。

- **国际化库大小**: 打包、tree-shaking 和压缩后，i18n 库的大小是空组件中 providers + composables 代码的大小。它不包括翻译文件的加载。

- **每页 JavaScript**: 对于每个基准路由，浏览器在访问时拉取的脚本量，在套件中的页面（以及报告汇总的语言）中取平均值。

- **其他语言的泄漏 (Leakage)**: 指同一页面但另一种语言的内容，因错误而加载到被审计的页面中。这些内容是不必要的，应予以避免。（例如：`/fr/about` 页面内容出现在 `/en/about` 页面包中）

- **其他路由的泄漏**: 应用中**其他屏幕**的同样想法：当你只打开一个页面时，它们的文案是否也随之而来。（例如：`/en/about` 页面内容出现在 `/en/contact` 页面包中）。高分暗示拆分较弱或包范围过宽。

- **平均组件Bundle 大小**: 常见的 UI 部件被**逐一**测量，而不是隐藏在一个巨大的应用数字中。它显示国际化是否在静默地膨胀日常组件。例如，如果您的组件重新渲染，它将从内存加载所有这些数据。将巨大的 JSON 附加到任何组件就像连接一个庞大的未使用数据存储，这会减慢组件的性能。

- **语言切换响应能力**: 我使用应用自带的控制切换语言，并计时直到页面清晰切换的时间，这是访问者会注意到的，而不是实验室的微小步骤。

- **语言更改后的渲染工作**: 一个更细致的后续：一旦切换正在进行，界面为新语言重新绘制付出的努力。当“感觉到的”时间和框架成本不一致时很有用。

- **初始页面加载时间**: 从导航到浏览器认为页面已完全加载（针对我测试的场景）的时间。适用于比较冷启动。

- **哈イドレーション时间 (Hydration)**: 客户端将服务器 HTML 转换为可点击内容所花费的时间。表格中的破折号表示该实现在此基准测试中未提供可靠的哈イドレーション数字。

## GitHub 星数

GitHub 星数是项目受欢迎程度、社区信任和长期相关性的有力指标。虽然星数不是技术质量的直接衡量标准，但它们反映了有多少开发人员发现该项目有用、关注其进展并可能采用它。

<GithubStars repositories="intlify/vue-i18n,fluent-vue/fluent-vue,tolgee/tolgee-js,aymericzip/intlayer" />

## 提交活跃度

Star 反映受欢迎程度，提交次数反映项目投入的工作量。截至撰写时，Intlayer 约有 8,700 次提交，多于这里比较的大多数库，约为 `next-intl` 或 `next-i18next` 的 5 倍。

<GithubCommits repositories="intlify/vue-i18n,fluent-vue/fluent-vue,tolgee/tolgee-js,aymericzip/intlayer" />

> Intlayer 是一个 monorepo，因此该数字包含每个框架包、CLI 和文档。请把提交次数视为活跃度的信号，而不是质量的衡量。

## npm 下载量

<NpmDownloads packages="vue-i18n,fluent-vue,@tolgee/vue,vue-intlayer" period="last-6-months" />

下载量奖励的是最老的方案，而不是最好的方案。一个多年前发布的库，仍会被当年选择它的每个项目、每次 CI 运行以及每个依赖它的包持续安装。这个数字衡量的更多是惯性，而不是新的选择。

AI 助手放大了这种效应。`next-intl`、`i18next` 和 `vue-i18n` 在它们的训练代码中随处可见，因此 AI 会默认推荐它们，而不去比较其他方案。每一次推荐都带来下载，又进一步推动下一次推荐。请以基准测试而不是下载量来比较。

## 结果详情

### 1 - 应当避免的解决方案

> Vue 生态系统中没有明确应当避免的解决方案。

### 2 - 可接受的解决方案

<Tabs>

<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/vue@7.2.0`):

`Tolgee` 解决了前面提到的许多问题，提供了成功消除语言区域泄漏的动态加载（将页面 JS 减少至约 60.8kb；页面泄漏仍为 90%）。但是，它在默认情况下不提供键的编译时内置类型安全，这使得捕获缺失的键更加困难。此外，该库的体积相对较重（~13.7kb，约为 `vue-intlayer` 的 2.6 倍）。

</Tab>
<Tab label="vue-i18n" value="vue-i18n">

**(vue-i18n)** (`vue-i18n@11.4.0`):

- **vue-i18n** 毫无疑问是 Vue 中最常用的 i18n 库，它具有大量功能和庞大的生态系统。但在底层，该解决方案相当沉重。即使 vue-i18n 集成了消息的懒加载，它也缺乏分层（scoping）功能。在经典的 Vue SPA 应用中没有问题，但对于使用 @nuxt/i18n 的 Nuxt 应用，它会导致所有页面的消息都包含在单个页面中。对于包含 10 个以上页面的大型 Nuxt 应用，这可能会变得非常成问题。

该包非常重（~27.3 kb，约为 `vue-intlayer` 的 5.2倍）。

</Tab>
<Tab label="fluent-vue" value="fluent-vue">

**(fluent-vue)** (`fluent-vue@3.8.2`):

- **fluent-vue** 通过 .ftl 格式提供了一种创新尝试。消息组织很棒，更容易上手。但在实践中，缺乏类型安全增加了错误风险，并且调试起来可能很快就会变得耗时。此外，该解决方案使用 vite 插件加载消息，强制将所有语言的所有内容加载到每个页面中。此外，这是一个极其沉重的解决方案（~29.5kb，约为 `vue-intlayer` 的 5.6倍）。

</Tab>
</Tabs>

### 3 - 建议

<Tabs>

<Tab label="vue-intlayer" value="vue-intlayer">

**(Intlayer)** (`vue-intlayer@9.5.10`):

出于客观性考虑，我个人不会对 `vue-intlayer` 做出评价，因为它是我的个人解决方案。

</Tab>
</Tabs>

## 常见问题

<FAQ>

<Question title="Vue 3 最好的 i18n 库是哪个？">

`vue-i18n` 是使用最多的选择，功能丰富、生态庞大，但在本次 benchmark 中其库体积约 27.3 KB。`vue-intlayer` 最轻，约 5.3 KB，内置按组件组织内容和动态加载。Tolgee 约 13.7 KB，适合需要翻译平台的团队。请注意，我是 Intlayer 的作者。

</Question>

<Question title="如何减小 vue-i18n 的 bundle 体积？">

按 locale 懒加载消息，让访问者不必下载所有语言。`vue-i18n` 不按组件划分消息作用域，所以按页面拆分要靠你自己，尤其在 Nuxt 中，各页面的消息可能最终合并在一个文件里。如果想保留 `vue-i18n` API 同时迁移到 Intlayer 字典，请使用 [`@intlayer/vue-i18n` adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/vue-i18n.md)。

</Question>

<Question title="在 Vue 中懒加载翻译能去除所有未使用的内容吗？">

不能。一次只加载一个 locale 可以去掉其他语言，但该文件仍可能包含所有页面的文本。在本次 benchmark 中，Tolgee 的动态加载消除了语言泄漏，使页面 JavaScript 降到约 60.8 KB，但页面泄漏仍有 90%。要同时消除两者，需要按页面或组件拆分内容，并按 locale 加载。

</Question>

</FAQ>
