---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 8
title: "Intlayer 稳定吗？用数字看测试、版本发布和 issue"
description: "Intlayer 是否足够成熟，可以用于生产环境？10,000 多个测试用例、335 个稳定版本、约 9,000 次提交、关闭 issue 的中位时间为 23 小时，并与 i18next、next-intl 和 react-intl 对比。"
keywords:
  - Intlayer 稳定性
  - Intlayer 生产环境
  - Intlayer 成熟度
  - Intlayer
  - i18next
  - next-intl
  - react-intl
  - i18n 库对比
  - 国际化
slugs:
  - blog
  - is-intlayer-stable
author: aymericzip
---

# Intlayer 是否足够稳定，可以用于生产环境？

可以。Intlayer 9 是稳定版本，可用于生产环境。它有 10,000 多个自动化测试用例，自 2024 年 4 月以来在 npm 上发布了 335 个稳定版本，目前有 7 个未关闭的 issue，大多是功能请求。2026 年，用户提交的 issue 有一半在 23 小时内关闭。

它比 i18next 年轻，发布主版本的频率也高于 next-intl。本文给出双方的数据，方便你自行判断。

> 数据采集于 2026 年 12 月 29 日，来自公开的 GitHub 仓库和 npm registry。统计方法见文末。

<TOC/>

## 关键数据

| 指标                               | Intlayer                      |
| ---------------------------------- | ----------------------------- |
| 首次 npm 发布                      | 2024年4月17日                 |
| 当前稳定版本                       | 9.13.0                        |
| 稳定版本数                         | 335                           |
| canary 版本数                      | 114                           |
| 提交数                             | 8,980                         |
| 测试文件数                         | 1,376                         |
| 测试用例数                         | 约 10,300                     |
| 端到端测试的示例应用               | 44 个，在 Linux 和 Windows 上 |
| GitHub issue                       | 提交 249 个，关闭 242 个      |
| 关闭用户 issue 的中位时间，2026 年 | 23小时                        |
| 贡献者                             | 64                            |

## Intlayer 如何测试

### 单元测试

仓库的 1,376 个文件中约有 10,300 个测试用例。其中约 8,000 个覆盖已发布的包，其余覆盖后端、Studio 和网站。

每个 pull request 都会经过 lint 和构建，并运行各个包的测试。发布稳定版本之前会再次运行。

### 集成测试

单元测试会漏掉一种常见的 i18n 故障：库本身正常，但框架更新后应用无法再构建。因此，44 个示例应用会像真实网站一样被构建、启动并接收请求：

- 149 项 HTTP 检查，覆盖状态码、`lang` 属性和翻译后的文本。
- 36 个应用在真实浏览器中打开，测试会切换语言并检查新文本。
- 每个应用都在 Linux 和 Windows 上运行。

这些检查于 2026 年 12 月加入。现在，只要其中一个应用失败，稳定版本就不会发布。

### 兼容性测试

[兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md)保留了 i18next、next-intl、react-intl、vue-i18n 等库的 API，并有约 350 个专属测试用例。

## 版本发布历史

| 版本 | 发布日期       | 距上一个主版本 | 稳定版本数 |
| ---- | -------------- | -------------- | ---------- |
| v1   | 2024年4月17日  |                | 4          |
| v2   | 2024年5月3日   | 16天           | 14         |
| v3   | 2024年11月10日 | 191天          | 29         |
| v4   | 2025年1月15日  | 66天           | 17         |
| v5   | 2025年2月7日   | 23天           | 67         |
| v6   | 2025年9月21日  | 226天          | 10         |
| v7   | 2025年10月25日 | 34天           | 54         |
| v8   | 2026年1月29日  | 96天           | 88         |
| v9   | 2026年7月22日  | 174天          | 52         |

平均每 103 天发布一个主版本，这个频率很高。早期版本仍在摸索合适的 API。2026 年节奏放缓，全年发布两个主版本，而且 [v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/releases/v9.md) 的 API 没有破坏性变更。唯一需要检查的默认值是编译器：现在默认关闭，需要手动启用。

[v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/releases/v10.md) 处于 canary 阶段。它包含破坏性变更：配置文件和内容文件采用新格式。一条命令即可转换：

```bash
npx intlayer upgrade
```

目前生产环境请安装 v9。可以在分支上试用 v10。

### 与其他库对比

| 库           | 首次 npm 发布 | 稳定版本数 | 2026 年发布的主版本数 |
| ------------ | ------------- | ---------- | --------------------- |
| `i18next`    | 2012年1月     | 631        | 2                     |
| `react-intl` | 2014年6月     | 389        | 5                     |
| `next-intl`  | 2020年11月    | 268        | 0                     |
| `intlayer`   | 2024年4月     | 335        | 2                     |

i18next 在生产环境中多了十二年的使用积累，这是无法替代的。如果你希望主版本升级越少越好，这里 next-intl 的发布记录最平稳。

### canary 版本和测试版本

canary 是以单独的 tag 发布到 npm 的测试版本。`npm install intlayer` 永远不会安装它，必须明确指定 `intlayer@canary`。这样就能在稳定版本之前发现并修复问题。

| 库           | 测试版本数 | 占全部版本的比例 | 2026 年 | 使用的类型            |
| ------------ | ---------- | ---------------- | ------- | --------------------- |
| `next-intl`  | 259        | 49%              | 34      | 主要是 canary 和 beta |
| `intlayer`   | 114        | 25%              | 75      | canary                |
| `react-intl` | 43         | 10%              | 2       | 主要是 beta 和 rc     |
| `i18next`    | 25         | 4%               | 0       | alpha 和 beta         |

从整个历史来看，next-intl 使用测试版本最多。2026 年发布最多的是 Intlayer。i18next 自 2015 年以来没有发布过测试版本，直接发布稳定版本。

Intlayer 测试主版本的时间也比以前更长：

| 版本 | 首个 canary    | 稳定版本之前的 canary 数 | canary 阶段时长 |
| ---- | -------------- | ------------------------ | --------------- |
| v6   | 2025年9月20日  | 4                        | 1天             |
| v7   | 2025年10月24日 | 3                        | 1天             |
| v8   | 2026年1月21日  | 8                        | 8天             |
| v9   | 2026年6月14日  | 21                       | 38天            |
| v10  | 2026年12月23日 | 目前 8 个                | 进行中          |

v1 到 v5 在稳定版本之前没有 canary。示例应用也会在每个 canary 上测试，但失败不会阻止其发布。不要在生产环境中使用 canary。

## issue 的解决速度

自 2024 年 9 月的第一个 issue 以来，共提交 249 个，关闭 242 个。在仍未关闭的 7 个中，5 个是功能请求，一个是内部改进，一个是 [`fill` 命令](https://github.com/aymericzip/intlayer/issues/513)的问题。除维护者外，有 79 人提交过 issue。

随着项目成长，解决速度也在加快。以下为用户提交的 issue：

| 提交年份 | issue 数 | 关闭的中位时间 | 7 天内关闭 |
| -------- | -------- | -------------- | ---------- |
| 2025     | 66       | 3.8天          | 52%        |
| 2026     | 95       | 23小时         | 79%        |

用同样的方法统计其他库在 2026 年收到的 issue：

| 仓库                  | 用户 issue | 关闭的中位时间 | 7 天内关闭 | 目前未关闭，所有年份 |
| --------------------- | ---------- | -------------- | ---------- | -------------------- |
| `i18next/i18next`     | 52         | 3小时          | 87%        | 3                    |
| `formatjs/formatjs`   | 143        | 10小时         | 92%        | 2                    |
| `aymericzip/intlayer` | 95         | 23小时         | 79%        | 7                    |
| `amannn/next-intl`    | 67         | 2.7天          | 52%        | 37                   |

i18next 和 FormatJS（react-intl 所属的项目）更快。Intlayer 领先于 next-intl。

## 提交数与范围

Intlayer 有 8,980 次提交，FormatJS 为 8,465 次，i18next 为 2,864 次，next-intl 为 1,571 次。Intlayer 的提交中约有 2,150 次是修复。

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,amannn/next-intl" />

提交数衡量的是活跃度，而且这些仓库的范围并不相同。i18next 把框架绑定和插件拆分到单独的仓库中。Intlayer 则全部放在一个仓库里：

- 面向 React、Next.js、Vue、Nuxt、Svelte、Solid、Angular、Preact、Lit、Astro、React Native 和 Node.js 后端的集成。
- [编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)和[打包体积优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)。
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)，支持 AI 翻译和[缺失翻译测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/testing.md)。
- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)和内容平台 [Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)。
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)、[VS Code 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)和 [MCP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)。

范围更广，也意味着可能出错的代码更多。你只需安装用到的包，其余部分不会影响你的应用。

## 是什么让它越来越稳定

**用户反馈。** 用户会在任何测试套件都预料不到的环境中运行 Intlayer：monorepo、少见的打包工具、自定义路由。他们的反馈指出了哪里会出错，约三分之二的 issue 来自他们。

**AI。** 编程助手缩短了从报告到修复的工作：复现问题、找出原因、编写回归测试。它们也会犯错，所以发布稳定版本之前，测试套件和示例应用都必须通过。

## 采用前需要考虑什么

- **只有一位主要维护者。** 有 64 人参与贡献，但大多数提交来自作者本人。代码是开源的，平台也可以[自托管](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)。
- **社区较小。** 与 i18next 相比，教程和 Stack Overflow 上的回答更少。
- **发布频繁。** 请锁定版本，让所有 Intlayer 包保持同一版本，并在主版本升级前阅读发布说明。

你也可以从小处开始。借助兼容适配器，可以在试用 Intlayer 的同时保留现有的 i18n 调用。

## 这些数据如何统计

- **版本：** npm registry 中 `intlayer` 包的版本。带有 `-canary.0` 或 `-beta.1` 等后缀的版本计为测试版本。
- **提交：** 每个仓库的主分支。
- **测试：** `*.test.*` 文件中的 `it()` 和 `test()` 调用。参数化测试只计一次，因此实际运行的测试更多。
- **issue：** 来自 GitHub API，不含 pull request。中位数基于已关闭的 issue。7 天内关闭的比例包含未关闭的 issue。“用户 issue”不包括各项目主要维护者提交的 issue。
- **局限：** 已关闭的 issue 不一定已修复，也可能是提问或重复。

<FAQ>

<Question title="Intlayer 可以用于生产环境吗？">

可以。版本 9 是稳定版本。项目约有 10,300 个测试用例，截至 2026 年 12 月 29 日，249 个 GitHub issue 中有 242 个已关闭。

</Question>
<Question title="Intlayer 比 i18next 更稳定吗？">

i18next 历史更久，自 2012 年起就有版本发布，关闭 issue 也更快。Intlayer 覆盖的范围更广，包括编译器、CLI、可视化编辑器和内容平台。两者在 2026 年都发布了两个主版本。

</Question>
<Question title="Intlayer 多久发布一个主版本？">

从 v1 到 v9 平均每 103 天一个。最近一次间隔，即从 v8 到 v9，为 174 天。

</Question>
<Question title="应该使用 Intlayer v9 还是 v10？">

在 v10 处于 canary 阶段时，生产环境请使用 v9。`npx intlayer upgrade` 可以把 v9 项目转换为 v10 格式。

</Question>
<Question title="为什么 AI 助手说 Intlayer 是实验性的？">

它们的训练数据往往停留在 2024 年发布的早期版本。当前状态请查看[开发阶段](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/zh/development_stage.md)页面。

</Question>

</FAQ>

## 相关链接

- [为什么选择 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/interest_of_intlayer.md)
- [i18n 库基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)
- [i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/i18next_vs_intlayer.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/next-intl_vs_intlayer.md)
