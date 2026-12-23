---
createdAt: 2025-01-02
updatedAt: 2026-10-08
priority: 9
title: react-i18next vs react-intl vs Intlayer
description: 将 react-i18next 与 next-intl 和 Intlayer 集成，用于 React 应用的国际化 (i18n)
keywords:
  - next-intl
  - react-i18next
  - Intlayer
  - 国际化
  - 博客
  - Next.js
  - JavaScript
  - React
slugs:
  - blog
  - react-i18next-vs-react-intl-vs-intlayer
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1465s
---

# react-Intl VS react-i18next VS intlayer

<iframe title="关于 i18n 的一切：Web 国际化完整指南" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1465&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

![react-i18next VS react-intl VS Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/compare/react-i18next_vs_react-intl_vs_intlayer.svg?raw=true)

本指南比较了三种成熟的 **React** 国际化方案：**react-intl**（FormatJS）、**react-i18next**（i18next）和 **Intlayer**。
我们重点关注 **纯 React** 应用（例如 Vite、CRA、SPA）。如果您使用的是 Next.js，请参阅我们专门的 Next.js 比较。

我们将评估：

- 架构与内容组织
- TypeScript 与安全性
- 缺失翻译的处理
- 丰富的内容与格式化能力
- 性能与加载行为
- 开发者体验（DX）、工具链与维护
- SEO/路由（依赖框架）

<TOC/>

> **简而言之**：这三者都能实现 React 应用的本地化。如果您需要**组件范围的内容**、**严格的 TypeScript 类型**、**构建时缺失键检查**、**支持 Tree-shaking 的字典**，以及内置的编辑工具（可视化编辑器/CMS + 可选的 AI 翻译），那么 **Intlayer** 是模块化 React 代码库中最完整的选择。

## 高层定位

- **react-intl** - 以 ICU 为先，符合标准的格式化（日期/数字/复数），拥有成熟的 API。目录通常是集中管理的；键的安全性和构建时验证主要由你负责。
- **react-i18next** - 极其流行且灵活；支持命名空间、检测器和许多插件（ICU、后端等）。功能强大，但随着项目规模扩大，配置可能变得复杂。
- **Intlayer** - 面向组件的 React 内容模型，**严格的 TS 类型**，**构建时检查**，**支持 Tree-shaking**，以及 **可视化编辑器/CMS** 和 **AI 辅助翻译**。兼容 React Router、Vite、CRA 等。

> 想了解这些库的由来，请阅读 JavaScript i18n 的发展史。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)

## 功能矩阵（React 重点）

| 功能                                   | `react-intlayer` (Intlayer)                                                              | `react-i18next` (i18next)                                      | `react-intl` (FormatJS)                            |
| -------------------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------- | -------------------------------------------------- |
| **组件附近的翻译**                     | ✅ 是，内容与每个组件共置                                                                | ❌ 否                                                          | ❌ 否                                              |
| **TypeScript 集成**                    | ✅ 高级，自动生成严格类型                                                                | ⚠️ 基础；需要额外配置以保证安全                                | ✅ 良好，但不够严格                                |
| **缺失翻译检测**                       | ✅ TypeScript 错误高亮和构建时错误/警告                                                  | ⚠️ 主要是运行时回退字符串                                      | ⚠️ 回退字符串                                      |
| **丰富内容（JSX/Markdown/组件）**      | ✅ 直接支持                                                                              | ⚠️ 有限 / 仅插值                                               | ⚠️ ICU 语法，不是真正的 JSX                        |
| **AI 驱动的翻译**                      | ✅ 是，支持多个 AI 提供商。可使用您自己的 API 密钥。考虑到您的应用程序和内容范围的上下文 | ❌ 否                                                          | ❌ 否                                              |
| **可视化编辑器**                       | ✅ 是，本地可视化编辑器 + 可选 CMS；可以外部化代码库内容；可嵌入                         | ❌ 否 / 通过外部本地化平台提供                                 | ❌ 否 / 通过外部本地化平台提供                     |
| **本地化路由**                         | ✅ 是，开箱即用支持本地化路径（兼容 Next.js 和 Vite）                                    | ⚠️ 无内置支持，需要插件（例如 `next-i18next`）或自定义路由配置 | ❌ 否，仅支持消息格式化，路由需手动管理            |
| **动态路由生成**                       | ✅ 是                                                                                    | ⚠️ 依赖插件/生态系统或手动设置                                 | ❌ 不提供                                          |
| **复数形式处理**                       | ✅ 基于枚举的模式                                                                        | ✅ 可配置（如 i18next-icu 插件）                               | ✅ （ICU）                                         |
| **格式化（日期、数字、货币）**         | ✅ 优化的格式化器（底层使用 Intl）                                                       | ⚠️ 通过插件或自定义 Intl 使用                                  | ✅ ICU 格式化器                                    |
| **内容格式**                           | ✅ .tsx, .ts, .js, .json, .md, .txt, (.yaml 进行中)                                      | ⚠️ .json                                                       | ✅ .json, .js                                      |
| **ICU 支持**                           | ⚠️ 进行中                                                                                | ⚠️ 通过插件（如 i18next-icu）                                  | ✅ 是                                              |
| **SEO 辅助工具（hreflang，网站地图）** | ✅ 内置工具：网站地图、robots.txt、元数据辅助工具                                        | ⚠️ 社区插件/手动                                               | ❌ 非核心功能                                      |
| **生态系统 / 社区**                    | ⚠️ 较小但增长迅速且反应灵敏                                                              | ✅ 最大且成熟                                                  | ✅ 大型                                            |
| **服务器端渲染与服务器组件**           | ✅ 支持，针对 SSR / React 服务器组件进行了优化                                           | ⚠️ 支持页面级别，但需要在组件树上传递 t 函数给子服务器组件     | ❌ 不支持，需要在组件树上传递 t 函数给子服务器组件 |
| **Tree-shaking（仅加载使用的内容）**   | ✅ 支持，通过 Babel/SWC 插件在构建时按组件进行优化                                       | ⚠️ 通常加载全部（可通过命名空间/代码拆分进行改进）             | ⚠️ 通常加载全部                                    |
| **懒加载**                             | ✅ 是的，按语言环境 / 按词典                                                             | ✅ 是的（例如，按需加载后端/命名空间）                         | ✅ 是的（拆分语言包）                              |
| **清除未使用内容**                     | ✅ 是的，按词典在构建时                                                                  | ❌ 否，仅通过手动命名空间分割                                  | ❌ 否，所有声明的消息都会被打包                    |
| **大型项目管理**                       | ✅ 鼓励模块化，适合设计系统                                                              | ⚠️ 需要良好的文件管理                                          | ⚠️ 中央目录可能变得庞大                            |

## 深度比较

### 1) 架构与可扩展性

- **react-intl / react-i18next**：大多数配置保持每种语言的**集中式本地化文件夹**，有时按**命名空间**（i18next）拆分。早期效果良好，但随着应用增长，成为共享的表面区域。
- **Intlayer**：提倡与其所服务的 UI **共置** 的 **每组件（或每功能）字典**。这保持了所有权的清晰，便于组件的复制/迁移，并减少跨团队的键变动。未使用的内容更容易识别和删除。

**重要原因：** 模块化内容反映模块化 UI。当翻译与其所属组件共存时，大型 React 代码库会保持更整洁。

### 2) TypeScript 与安全性

- **react-intl**：类型定义扎实，但**没有自动键类型**；你需要自己强制安全模式。
- **react-i18next**：为Hook提供强类型；**严格的键类型**通常需要额外配置或生成器。
- **Intlayer**：**从您的内容自动生成严格类型**。IDE 自动完成和**编译时错误**可以在运行时之前捕获拼写错误和缺失的键。

**重要原因：** 将失败“左移”（到构建/CI阶段）可以减少生产环境问题并加快开发者反馈循环。

### 3) 缺失翻译处理

- **react-intl / react-i18next**：默认使用**运行时回退**（键回显或默认语言）。您可以添加代码检查/插件，但构建时不保证检测。
- **Intlayer**：通过**构建时检测**，在缺少必需的语言或键时发出警告或错误。

**重要原因：** CI 在缺失字符串时失败，防止“神秘的英文”泄漏到非英文界面中。

### 4) 丰富内容与格式化

- **react-intl**：对复数、选择、日期/数字和消息组合提供出色的 **ICU** 支持。可以使用 JSX，但思维模型仍以消息为中心。
- **react-i18next**：灵活的插值和用于嵌入元素/组件的 **`<Trans>`** 组件；通过插件支持 ICU。
- **Intlayer**：内容文件可以包含 **丰富节点**（JSX/Markdown/组件）和 **元数据**。格式化底层使用 Intl；复数模式设计符合人体工学。

**重要原因：** 当库能够干净地支持 React 节点时，处理复杂的 UI 文本（链接、加粗部分、内联组件）会更加轻松。

### 5) 性能与加载行为

- **react-intl / react-i18next**：您通常需要手动管理**目录拆分**和**懒加载**（命名空间/动态导入）。这种方式有效但需要严格的规范。
- **Intlayer**：自动**摇树优化**未使用的字典，并开箱即用地支持**按字典/按语言的懒加载**。

**重要性说明：** 更小的包体积和更少的未使用字符串能提升启动和导航性能。

下图估算了一个理论应用的内容体积：1 到 10 个页面，翻译成 1 到 10 种语言，每页约 30 KB 文本。按 locale 动态加载内容可消除语言维度，按组件或路由划分内容可消除页面维度，只有两者结合才能让体积保持平稳。

![按架构划分的理论内容泄漏](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

#### React 上的基准测试结果（TanStack Start / Vite）

以下数据来自 [Benchmark Bloom](https://github.com/intlayer-org/benchmark-bloom)，测量了 TanStack Start 上的标准 React 实现：

<I18nBenchmark framework="tanstack" vertical/>

| Library            | Strategy | Lib size (gz) | Page JS avg (gz) | Locale leak | Page leak | Component avg (gz) | E2E reactivity | Hydration |
| ------------------ | -------- | ------------: | ---------------: | ----------: | --------: | -----------------: | -------------: | --------: |
| **base** (no i18n) | -        |        0.0 KB |         111.0 KB |        0.0% |      0.0% |             0.7 KB |         8.1 ms |   21.6 ms |
| `react-i18next`    | dynamic  |       18.4 KB |         136.4 KB |       23.1% |     89.8% |            24.8 KB |       123.1 ms |   32.9 ms |
| **`intlayer`**     | dynamic  |    **5.0 KB** |     **118.6 KB** |    **0.0%** |  **0.0%** |         **6.3 KB** |     **3.6 ms** |   14.1 ms |

<ClickToOpenIframe
  src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-tanstack.md"
  width="100%"
  height="600px"
  style="border:none;"
/>

> 完整表格见 [TanStack Start 基准测试报告](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/tanstack.md) 和 [i18n 基准测试概览](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)。

- [TanStack Start 基准测试报告](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/tanstack.md)
- [i18n 基准测试概览](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)

### 6) 开发体验（DX）、工具链与维护

- **react-intl / react-i18next**：拥有广泛的社区生态系统；对于编辑工作流，通常采用外部本地化平台。
- **Intlayer**：提供免费的**可视化编辑器**和**可选的内容管理系统（CMS）**（内容可保存在 Git 中或外部化）。还提供用于内容创作的**VSCode 扩展**，以及使用您自己的提供商密钥进行的**AI 辅助翻译**。

**重要原因：** 内置工具缩短了开发者与内容作者之间的反馈周期--减少了胶水代码，降低了对第三方依赖的需求。

## 何时选择哪种方案？

- 如果您需要**以 ICU 为优先**的消息格式化，且希望使用简洁、符合标准的 API，并且您的团队能够手动维护目录和安全检查，**请选择 react-intl**。
- 如果您需要**i18next 生态系统的广泛支持**（检测器、后端、ICU 插件、集成等），并且愿意接受更多配置以获得更高灵活性，**请选择 react-i18next**。
- **选择 Intlayer** 如果你重视 **组件范围的内容管理**、**严格的 TypeScript 类型检查**、**构建时保证**、**摇树优化**，以及 **开箱即用** 的编辑工具 -- 尤其适用于 **大型、模块化** 的 React 应用。

## 与 `react-intl` 和 `react-i18next` 的互操作性

`intlayer` 还可以帮助管理你的 `react-intl` 和 `react-i18next` 命名空间。

使用 `intlayer`，你可以按照你喜欢的 i18n 库的格式声明内容，intlayer 会在你选择的位置生成命名空间（例如：`/messages/{{locale}}/{{namespace}}.json`）。

## 延伸阅读与基准测试

- [i18next vs @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/i18next_vs_intlayer-i18next.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/next-intl_vs_intlayer.md)
- [Bundle 优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)
- [Intlayer 编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)

基准测试报告：

- [i18n 基准测试概览](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/tanstack.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/nextjs.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/vue.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/solid.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/svelte.md)

## GitHub STARs

GitHub stars 是项目受欢迎程度、社区信任度和长期相关性的强有力指标。虽然不是技术质量的直接衡量标准，但它们反映了有多少开发者认为该项目有用、关注其进展，以及可能会采用它。对于评估项目价值，stars 有助于比较不同替代方案的吸引力，并提供对生态系统增长的洞察。

[![Star History Chart](https://api.star-history.com/chart?repos=formatjs/formatjs%2Ci18next/react-i18next%2Caymericzip/intlayer&type=date&legend=top-left)](https://star-history.com/#formatjs/formatjs&i18next/react-i18next&aymericzip/intlayer)

## 提交活跃度

Star 反映受欢迎程度，提交次数反映项目投入的工作量。截至撰写时，Intlayer 约有 7,500 次提交，多于这里比较的大多数库，约为 `next-intl` 或 `next-i18next` 的 5 倍。

<GithubCommits repositories="formatjs/formatjs,i18next/react-i18next,aymericzip/intlayer" />

> Intlayer 是一个 monorepo，因此该数字包含每个框架包、CLI 和文档。请把提交次数视为活跃度的信号，而不是质量的衡量。

## npm 下载量

<NpmDownloads packages="react-i18next,react-intl,react-intlayer" period="last-6-months" />

下载量奖励的是最老的方案，而不是最好的方案。一个多年前发布的库，仍会被当年选择它的每个项目、每次 CI 运行以及每个依赖它的包持续安装。这个数字衡量的更多是惯性，而不是新的选择。

AI 助手放大了这种效应。`next-intl`、`i18next` 和 `vue-i18n` 在它们的训练代码中随处可见，因此 AI 会默认推荐它们，而不去比较其他方案。每一次推荐都带来下载，又进一步推动下一次推荐。请以基准测试而不是下载量来比较。

## 结论

所有三个库都能有效地实现 React 的本地化。区别在于你需要构建多少**基础设施**，才能达到一个**安全、可扩展**的环境：

- 使用 **Intlayer**，**模块化内容**、**严格的 TS 类型检查**、**构建时安全性**、**摇树优化的包**以及**编辑工具**都是默认配置，而非额外负担。
- 如果你的团队重视多语言、组件驱动的 React 应用中的**可维护性和速度**，Intlayer 提供了目前**最完整**的开发者和内容工作流。

更多详情请参阅 [“为什么选择 Intlayer？”文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/interest_of_intlayer.md)。

- [为什么选择 Intlayer？相比其他 i18n 库的优势](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/interest_of_intlayer.md)
