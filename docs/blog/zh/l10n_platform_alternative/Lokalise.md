---
createdAt: 2025-12-18
updatedAt: 2026-12-10
priority: 8
title: "面向 JavaScript 应用的开源 Lokalise 替代方案"
description: "Lokalise 现在按处理词数计费，AI 翻译也算在内。Intlayer 是面向 JS 应用的开源替代方案：可自托管，使用你自己的 AI 密钥，内容带类型。"
keywords:
  - lokalise 替代
  - lokalise 竞品
  - lokalise 价格
  - 开源 lokalise 替代
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - lokalise
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: 初始版本
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# 面向 JavaScript 应用的开源 Lokalise 替代方案

Lokalise 是靠"开发者不反感使用的翻译管理系统（TMS）"出名的：简洁的编辑器、可靠的 API、Figma 插件、移动应用的 over-the-air 更新。对于用同一套 key 发布 Web、iOS 和 Android 的产品团队，它现在依然做得很好。

Lokalise 现在按 processed words 计费，AI 翻译也计入其中。如果大部分翻译由 AI 生成，那么你是在按计划的单词费率，为一项在模型提供商那里便宜得多的工作付费。

## 目录

<TOC/>

## 简短回答

以下情况请继续使用 Lokalise：

- 你发布原生 iOS 和 Android 应用，并依赖字符串的 over-the-air 更新；
- 设计师在开发者写代码之前就在 Figma 里打磨文案；
- 你想要一个托管平台，不需要自己运维任何基础设施。

以下情况可以考虑 Intlayer：

- 你的产品是基于 React、Next.js、Vue、Nuxt、Svelte、Angular 或其他 JavaScript 框架构建的 Web 应用；
- 大部分翻译由 AI 完成，你实际上是在为 processed words 配额付费；
- 你希望内容在代码库中带类型，或者需要自托管。

## Lokalise 现在如何计费

Lokalise 的计划基于 processed words，而不是 key 数或席位数。根据其帮助中心，只要某个操作在基础语言或目标语言中创建或更新了内容，无论是手动、导入、AI 还是机器翻译，词数都会被计入。删除后重新导入的 key 会再计一次。

2026 年 12 月 10 日 Lokalise 价格页面列出的计划：

| 计划       | 价格            |
| :--------- | :-------------- |
| Explorer   | 每月 149 美元   |
| Growth     | 每月 379 美元   |
| Advanced   | 每月 1,049 美元 |
| Enterprise | 需咨询          |

对于以 AI 为主的团队，每次修改源文本并重新触发 AI，都会重新计算词数，而 AI 翻译的价格由计划决定，而不是模型的实际成本。

## 用 Intlayer 完成同样的流程

<iframe title="为你的 Web 应用提供可视化编辑器 + CMS：Intlayer 详解" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer 把这个流程留在你的仓库和 CI 中：

- 每个组件都有一个包含所有语言环境的 `.content.ts` 或 JSON 文件。类型是生成的，所以 `tsc` 能发现缺失的 key，构建能发现缺失的语言环境。
- `npx intlayer fill` 只把新增或修改的字段发送给你的提供商（OpenAI、Anthropic、Mistral、Gemini），或通过 Ollama、LM Studio 发送给本地模型。一个 journal 文件记录已经翻译过的内容，所以未改动的文本绝不会被发送两次。
- 非开发人员在可视化编辑器中编辑文本，它运行在你的应用之上，并把修改写回内容文件。需要无需部署就能变更的内容由 CMS 处理。
- 你可以使用 Intlayer 云，也可以用 Docker 自托管 CMS 和编辑器。自托管版本采用 Apache-2.0 + Commons Clause，没有席位、词数或项目数量的限制。
- `intlayer scan` 审计已部署的页面：`hreflang`、canonical 链接、`<html lang>`，以及其他语言环境的内容是否泄漏到 JavaScript bundle 中。TMS 不会检查这些。

- [fill 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/fill.md)
- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [自托管指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)
- [scan 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/scan.md)

## 对比

|                  | Lokalise                         | Intlayer                                  |
| :--------------- | :------------------------------- | :---------------------------------------- |
| 许可证           | 专有                             | MIT (Studio: Apache 2.0 + Commons Clause) |
| 托管             | Lokalise 云                      | 免费自托管，或 Intlayer 云                |
| 计费             | Processed words，按计划          | 自托管免费，只付模型费用                  |
| AI 翻译          | 内置，计为 processed words       | 你自己的密钥或本地模型                    |
| 单一事实来源     | 与仓库同步的 Lokalise 项目       | 仓库，可选 CMS                            |
| 类型安全         | 取决于你的 i18n 库               | 由内容生成                                |
| 设计工具         | Figma 插件                       | 无                                        |
| 移动端           | iOS 和 Android SDK，over-the-air | 仅 React Native 和 Expo                   |
| 平台             | 全部                             | 仅 JavaScript 框架                        |
| i18n 与 SEO 审计 | 无                               | `intlayer scan`、Chrome 扩展              |

## Intlayer 的不足

- 它只覆盖 JavaScript 框架：不支持原生 iOS 或 Android，也不支持 PHP、Ruby、Python、Java 或 .NET。
- 没有与设计工具的集成，所以在 Figma 里写的文案需要手动搬运。
- 没有翻译记忆，也没有术语表管理。术语和语气写在 `applicationContext` 提示词中。
- 自托管需要投入运维时间。如果你不想运维任何东西，请使用云版本，或继续使用托管式 TMS。

## 常见问题

<FAQ>

<Question title="对于由开发者主导的团队，开源 i18n 库和 TMS 哪个更合适？">

如果文案由开发者编写和审核，在 CLI 中集成 AI 翻译的库通常更有优势：单一事实来源、无需同步、每个 key 都有类型。当大部分内容由非开发人员翻译，或者产品跨越了库不支持的平台时，TMS 才有它的价值。

</Question>

<Question title="Lokalise 的主要竞品有哪些？">

托管式 TMS：Crowdin、Phrase、Transifex、Smartling。开源方案：基于 GPL 的 Weblate，以及开放核心模式的 Tolgee。对于用 AI 翻译的 JavaScript 应用，Intlayer 用一个库、一个 CLI 和一个可自托管的 CMS 取代了 TMS。

</Question>

<Question title="没有运维人员的初创公司适合用哪个翻译平台？">

托管式的。用 Intlayer 的话，就是云版本，或者只用 CLI：`fill` 和 `test` 在你现有的 CI 中运行，无需服务器。自托管是免费的，但备份和升级就要由你负责。

</Question>

<Question title="能否在不重写组件的情况下迁出 Lokalise？">

可以。从 Lokalise 下载你的文件，然后使用你所用库的兼容适配器（`react-i18next`、`next-intl`、`vue-i18n`、`react-intl`、Lingui）或 JSON 同步插件。组件保持现有的 API。

- [兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md)
- [JSON 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-json.md)

</Question>

</FAQ>

## 延伸阅读

- [Crowdin 替代方案](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/l10n_platform_alternative/crowdin.md)
- [Phrase 替代方案](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/l10n_platform_alternative/phrase.md)
- [在 CI/CD 中自动化翻译](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/i18n_in_ci_cd_pipelines.md)
- [检测缺失的翻译](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/detecting_missing_translations.md)
