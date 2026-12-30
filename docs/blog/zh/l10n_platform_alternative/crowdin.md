---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "面向 JavaScript 应用的开源 Crowdin 替代方案"
description: "在找更便宜的 Crowdin 替代方案？Intlayer 开源、可免费自托管，并使用你自己的 AI 密钥翻译。价格、局限与迁移方法。"
keywords:
  - crowdin 替代
  - crowdin 替代方案
  - 开源 crowdin 替代
  - crowdin 价格
  - crowdin vs lokalise
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - crowdin
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: 初始版本
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# 面向 JavaScript 应用的开源 Crowdin 替代方案

Crowdin 是一个成熟的翻译管理系统（TMS）。它几乎能读取任何文件格式，拥有庞大的译者社区，并且对公开的开源项目免费。如果你在同一个地方本地化移动应用、PHP 后端和帮助中心，它很难被替代。

本文讨论的是一个更具体的场景：一个 JavaScript 或 TypeScript 应用，大部分翻译已经由 AI 模型生成，再由开发者审核。在这种情况下，托管式 TMS 会额外带来一个同步步骤、一份按词计费的账单，以及代码旁边的第二份内容副本。

## 目录

<TOC/>

## 简短回答

以下情况请继续使用 Crowdin：

- 你还要翻译 JavaScript 以外的内容：Android XML、iOS strings、PHP、Office 文档；
- 志愿者或翻译公司的译者每天都在 Crowdin 的编辑器里工作；
- 你的项目是公开的开源项目，Free 计划就能覆盖。

以下情况可以考虑 Intlayer：

- 你的应用运行在 React、Next.js、Vue、Nuxt、Svelte、Angular、Solid 或其他 JavaScript 框架上；
- 大部分翻译由 AI 完成，你宁愿直接付钱给模型提供商，而不是付给按词计费的平台；
- 你需要自托管，或者希望内容带类型，并在代码库中审核。

## Crowdin 的费用

Crowdin 按 hosted words 计费：源文件中的词数乘以目标语言数量。在一个有 10 种目标语言的项目中放入一个 500 词的文件，会消耗 5,000 hosted words。

2026 年 12 月 10 日 Crowdin 价格页面列出的计划：

| 计划     | 价格（按年付费） | Hosted words                   |
| :------- | :--------------- | :----------------------------- |
| Free     | 0 美元           | 40,000，一个私有项目，公开项目 |
| Pro      | 每月 75 美元起   | 80,000                         |
| Team     | 每月 450 美元起  | 500,000                        |
| Business | 需咨询           | 定制                           |

一个有 8,000 个源词、翻译成 10 种语言的应用，就已经用满 Pro 计划，而每新增一个语言环境，都会再次计入全部源文本。

## Crowdin 与 i18n 库

Crowdin 资助了 JavaScript i18n 生态中相当大的一部分：

- `next-intl` 在 4.15 版本之前一直在 README 中将 Crowdin 列为合作伙伴；
- Lingui 的 README 带有 Crowdin 合作伙伴标志，其第二活跃的提交者是 Crowdin 的工程负责人；
- Crowdin 在 GitHub 上赞助 `vue-i18n` 的维护者。

Crowdin 并没有收购这些项目，它们仍然采用 MIT 许可证。这些资金让项目得以维持，同时也影响着它们的路线图。Crowdin 靠存储和处理在其平台上的词语赚钱，所以一个在你的仓库里、用你自己的模型、免费翻译你应用的库，会与它的核心产品形成竞争。

Intlayer 不按词出售任何东西。`fill` 命令用你自己的密钥调用模型，自托管的 CMS 与云版本是同一份代码，没有任何限制。

## Intlayer 的不同之处

<iframe title="为你的 Web 应用提供可视化编辑器 + CMS：Intlayer 详解" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer 最初是一个 i18n 库，后来围绕它发展出了 CMS。可以替代 TMS 的部分包括：

- 每个组件在旁边的 `.content.ts` 或 JSON 文件中声明自己的内容。类型由这些内容生成，因此缺少某个语言环境会导致构建失败，也不存在需要同步的远程项目。
- `npx intlayer fill` 使用你自己的 OpenAI、Anthropic、Mistral 或 Gemini 密钥，或通过 Ollama、LM Studio 使用本地模型，翻译新增或修改的字段。费用直接付给提供商。
- CMS 和可视化编辑器以 Docker 镜像形式提供，可以是一个一体化容器，也可以是一个 Compose 栈。全部采用 Apache-2.0 + Commons Clause，没有席位、词数或项目数量的限制。
- 在可视化编辑器中，你点击正在运行的应用里的文本即可编辑。修改会写回正确的内容文件，并走你平常的审核流程。
- 在 CI 中，`intlayer test` 列出缺失的翻译，`intlayer scan` 审计已部署的页面：`hreflang`、canonical 链接、`<html lang>`，以及 JavaScript 中携带了多少其他语言环境的内容。
- 兼容适配器保留了 `next-intl`、`vue-i18n`、Lingui、`react-i18next` 和 `react-intl` 的 API，你的 JSON 或 PO 文件也留在原处。

- [自托管指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)
- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [scan 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/scan.md)
- [兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md)

## 对比

|                  | Crowdin                                        | Intlayer                                  |
| :--------------- | :--------------------------------------------- | :---------------------------------------- |
| 许可证           | 专有平台，CLI 和 SDK 开源                      | MIT (Studio: Apache 2.0 + Commons Clause) |
| 托管             | Crowdin 云                                     | 免费自托管，或 Intlayer 云                |
| 计费             | Hosted words，按计划                           | 自托管免费，只付模型费用                  |
| AI 翻译          | 内置，按 Crowdin 计划                          | 你自己的密钥或本地模型                    |
| 单一事实来源     | 与仓库同步的 Crowdin 项目                      | 仓库，可选 CMS                            |
| 类型安全         | 取决于你的 i18n 库                             | 由内容生成                                |
| 上下文内编辑     | 支持                                           | 支持，写回内容文件                        |
| 文件格式         | 数十种：JSON、XLIFF、PO、Android、iOS、Office… | JSON、PO、`.content.ts`、Markdown         |
| 平台             | 全部                                           | 仅 JavaScript 框架                        |
| 人工译者         | 供应商市场和社区                               | 你自己的审核人员                          |
| i18n 与 SEO 审计 | 无                                             | `intlayer scan`、Chrome 扩展              |

## Intlayer 的不足

- 它只覆盖 JavaScript 框架。不支持 PHP、Ruby、Python、Java、.NET、原生 iOS 或原生 Android。支持 React Native 和 Expo。
- 没有翻译记忆、术语表管理或供应商市场。术语和语气写在 AI 配置的 `applicationContext` 提示词中。
- 自托管不需要许可证费用，但备份、升级、邮件服务器和模型费用都由你自己负责。
- 生态更小。Crowdin 与设计工具、帮助中心和翻译公司有多年的集成。

## 从 Crowdin 迁移

<Steps>
<Step number={1} title="最后一次下载你的翻译">

运行 `crowdin download`，让仓库保存每个语言环境的最新版本。

</Step>
<Step number={2} title="保留你现在的库">

安装对应库的兼容适配器，或 JSON、PO 同步插件。组件和消息文件保持不变。

- [JSON 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-json.md)
- [PO 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-po.md)

</Step>
<Step number={3} title="先在本地翻译，再在 CI 中翻译">

在 `intlayer.config.ts` 中添加一个 AI 提供商，运行 `npx intlayer fill` 并审核 diff。然后在每个 pull request 的 CI 中运行同样的命令。

- [CI/CD 指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/CI_CD.md)

</Step>
<Step number={4} title="如有需要，为非开发人员提供编辑器">

开发者负责的内容使用可视化编辑器，营销团队负责的内容使用自托管的 CMS。

</Step>
</Steps>

<iframe title="如何使用 Intlayer 自动化您的 next-intl JSON 翻译" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## 常见问题

<FAQ>

<Question title="Crowdin 是开源的吗？">

不是。平台本身是专有的。它的 CLI 和多个 SDK 在 GitHub 上开源，公开的开源项目可以免费使用该平台。

</Question>

<Question title="有免费的 Crowdin 替代方案吗？">

对于 JavaScript 应用，自托管的 Intlayer 免费且没有使用限制，你只需支付 AI 提供商的费用。如果需要支持任意文件格式，Weblate 是基于 GPL 的完全开源 TMS，工作方式更接近 Crowdin。Tolgee 是开放核心模式：大部分代码采用 Apache-2.0，企业功能需要许可证密钥。

</Question>

<Question title="有没有用 AI 代替人工译者、比 Crowdin 更便宜的替代方案？">

有。使用 Intlayer 时，AI 调用直接从你的机器或 CI 发送到你的提供商，所以翻译成本就是模型对 token 收取的费用，没有按词加价。

</Question>

<Question title="选 Crowdin 还是 Lokalise？">

两者都是按词计费的托管式 TMS，只是计量方式不同。Crowdin 计算 hosted words，即存储的词数乘以目标语言数。Lokalise 计算 processed words，即每个被创建或更新的词，包括由 AI 或机器翻译产生的。内容稳定时 Lokalise 的模式更划算，更新频繁时 Crowdin 的模式更划算。参见 [Lokalise 替代方案](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/l10n_platform_alternative/Lokalise.md)。

- [Lokalise 替代方案](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/l10n_platform_alternative/Lokalise.md)

</Question>

<Question title="我可以继续使用 next-intl、Lingui 或 vue-i18n 吗？">

可以。兼容适配器保留了它们的 API，所以你可以先引入 CLI、编辑器和 CMS，之后再按需迁移组件。

</Question>

</FAQ>

## 延伸阅读

- [Phrase 替代方案](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/l10n_platform_alternative/phrase.md)
- [Lokalise 替代方案](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/l10n_platform_alternative/Lokalise.md)
- [在 CI/CD 中自动化翻译](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)
- [最适合 React 的 i18n 库](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/how_to_pick_react_i18n_library.md)
