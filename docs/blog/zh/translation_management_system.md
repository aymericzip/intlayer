---
createdAt: 2026-12-10
updatedAt: 2026-12-20
priority: 8
title: "什么是翻译管理系统（TMS）？2027 指南"
description: "翻译管理系统做什么、TMS 如何收费、哪些 TMS 是开源的，以及用 AI 翻译的开发团队什么时候可以不用 TMS。"
keywords:
  - 翻译管理系统
  - TMS
  - 什么是 TMS
  - 开源翻译管理系统
  - 翻译管理软件
  - 免费翻译管理系统
slugs:
  - blog
  - translation-management-system
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=69s
---

# 什么是翻译管理系统，你还需要它吗？

翻译管理系统（TMS，translation management system）是一种软件：它以所有语言保存产品的文本，把文本发给译者或机器翻译，再把翻译好的文件交回产品。它位于使用字符串的代码和翻译这些字符串的人之间。

二十年来，这个中间层一直是必需的：译者无法在 Git 仓库里工作，而翻译又慢又贵，需要一套专门的工作流。后来大语言模型让翻译变得又快又便宜，这套工作流存在的理由也少了很多。下面介绍：TMS 如今做什么、如何收费、哪些是开源的，以及开发团队什么时候可以不用它。

## 目录

<TOC/>

## TMS 做什么

大多数 TMS 覆盖相同的工作：

- 与代码同步：通过 CLI 或 Git 集成把源字符串推送到平台，再以文件或 pull request 的形式拉回译文。
- 译者编辑器：一次一个字符串，附带原文、注释、截图或页面实时预览。
- 翻译记忆库和术语表：复用已经翻译过的句子，并强制使用约定的术语。
- 机器翻译和 AI 翻译：由 DeepL、Google 或大语言模型生成初稿。
- 工作流：分配语言、审校、批准，按 locale 跟踪进度。
- 质量检查：缺失的占位符、长度限制、不一致的术语。
- 交付：放进仓库的文件，或通过 CDN 为移动应用提供 over-the-air 更新。

## TMS 如何收费

三种计量方式，常常组合使用：

| 计量方式        | 计算什么                             | 示例                                                   |
| :-------------- | :----------------------------------- | :----------------------------------------------------- |
| Hosted words    | 存储期间的源词数乘以目标语言数       | Crowdin：500 个词翻成 10 种语言占用 5,000 hosted words |
| Processed words | 由人、导入或 AI 新建或修改的每一个词 | Lokalise：对修改过的文本再跑一遍 AI 会重新计数         |
| 席位            | 有访问权限的人数，有时按角色区分     | 开发者、译者和审校者的席位价格不同                     |

除平台费用外，一些厂商还按词出售人工翻译。Phrase 标注的专业翻译价格从每词 0.06 美元起。

比较价格时，请按自己的增长来估算：每新增一个 locale，hosted words 就会增加；每次修改（包括 AI 修改）都会增加 processed words；席位则随团队扩大而增加。

## TMS 概览

价格取自各厂商 2026 年 12 月 10 日的定价页面。

| TMS      | 许可证                                    | 自托管         | 计费依据                                        |
| :------- | :---------------------------------------- | :------------- | :---------------------------------------------- |
| Crowdin  | 专有                                      | 否             | Hosted words，Pro 每月 75 美元起（按年付费）    |
| Lokalise | 专有                                      | 否             | Processed words，每月 149 美元起                |
| Phrase   | 专有                                      | 否             | 平台套餐，外加按词计费的翻译                    |
| Locize   | 专有，由 i18next 团队开发                 | 否             | 词数和语言数，免费套餐之后每月 7 美元起         |
| Tolgee   | Open core：Apache-2.0 加 EE 许可证        | 是             | 云服务每月 59 欧元起（按年付费），EE 许可证密钥 |
| Weblate  | GPL-3.0                                   | 是             | 自托管免费，托管服务收费                        |
| Intlayer | MIT (Studio: Apache 2.0 + Commons Clause) | 是，无使用限制 | 自托管免费，云端套餐                            |

一些 TMS 厂商也资助 i18n 库。i18next 的 README 把 Locize 介绍为其作者的官方服务。Crowdin 赞助过 `next-intl`、Lingui 和 `vue-i18n`。Paraglide 于 2026 年 11 月加入了 General Translation。一个由按词收费的平台资助的库，没有什么理由让你仓库里的翻译变成免费的。

## 开源 TMS

如果你需要自己拥有平台，可以看看这三个：

- Weblate 基于 GPL 完全开源，能读取大多数文件格式。它是最接近传统托管式 TMS 的开源方案，包括翻译记忆库。
- Tolgee 是 open core。大部分代码是 Apache-2.0，但官方二进制文件包含另行授权的企业模块，需要密钥解锁。
- Intlayer 从头到尾都是 MIT (Studio: Apache 2.0 + Commons Clause)：库、CLI、可视化编辑器、CMS 后端和仪表盘。在自托管模式下，后端没有席位、词数或项目数量的限制，AI 使用你自己的服务商运行。它只面向 JavaScript 框架，也没有翻译记忆库。

- [Intlayer 自托管指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)

## 你还需要 TMS 吗？

<iframe title="关于 i18n 的一切：Web 国际化完整指南" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=69&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

TMS 的前提是每个 locale 有一个中央目录，由不使用 Git 的人在代码之外编辑。如果情况正是如此，它就是合适的工具。

以下情况你很可能需要它：

- 译者或翻译公司承担大部分工作，需要翻译记忆库和术语表；
- 产品横跨多个平台：Web、原生 iOS 和 Android、后端邮件、文档；
- 每个字符串在发布前都必须经过法务或品牌审核批准。

以下情况你很可能可以不用：

- 开发者撰写文案，并在 pull request 中审查翻译；
- 由 AI 模型生成每个 locale 的初稿；
- 应用只用一个 JavaScript 框架构建。

在第二种情况下，TMS 的工作转移到了仓库里。内容就放在组件旁边，CLI 用你自己的 AI 密钥补齐缺失的 locale，缺少翻译时 CI 会失败，不写代码的人则使用可视化编辑器或 CMS。[Intlayer TMS](https://intlayer.org/tms) 正是围绕这种方式构建的。

- [Intlayer TMS](https://intlayer.org/tms)
- [在 CI/CD 中自动化翻译](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/i18n_in_ci_cd_pipelines.md)
- [按组件 i18n 与集中式 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/per-component_vs_centralized_i18n.md)

## 常见问题

<FAQ>

<Question title="TMS 和 CAT 工具有什么区别？">

CAT（计算机辅助翻译）工具是译者工作时使用的编辑器，带有翻译记忆库和术语建议。TMS 管理围绕它的整个流程：项目、文件、人员、截止日期和交付。大多数现代 TMS 都内置了 CAT 编辑器。

</Question>

<Question title="TMS 和 CMS 有什么区别？">

CMS 管理内容：页面、文章、产品数据，通常先以一种语言编写。TMS 管理存放在别处的内容的翻译。内置本地化功能的无头 CMS（例如 Intlayer Studio）让应用内容的这条界线变得模糊。

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

</Question>

<Question title="有免费的翻译管理系统吗？">

Weblate 和 Intlayer 自托管免费，且没有使用限制。Tolgee 的自托管版本中 Apache-2.0 部分是免费的。Crowdin 对公开的开源项目免费，另外有几个托管式 TMS 提供小型免费套餐。

</Question>

<Question title="哪个 TMS 最适合开发者？">

取决于由谁来翻译。如果是译者，就选择与你的技术栈 Git 集成最好、计量方式符合你发布节奏的 TMS。如果是开发者和 AI，那么在 CLI 中提供 AI 翻译的库可以彻底省掉同步这一步。[替代方案页面](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/l10n_platform_alternative/crowdin.md)比较了主要选项。

- [替代方案页面](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/l10n_platform_alternative/crowdin.md)

</Question>

</FAQ>

## 延伸阅读

- [Crowdin 替代方案](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/l10n_platform_alternative/crowdin.md)
- [Lokalise 替代方案](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/l10n_platform_alternative/Lokalise.md)
- [Phrase 替代方案](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/l10n_platform_alternative/phrase.md)
- [面向 JavaScript 应用的软件本地化工具](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/software_localization_tools.md)
- [什么是国际化](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/what_is_internationalization.md)
