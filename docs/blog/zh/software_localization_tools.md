---
createdAt: 2026-12-10
updatedAt: 2026-12-29
priority: 8
title: "面向 JavaScript 应用的软件本地化工具（2027）"
description: "JavaScript 应用需要的本地化工具：i18n 库、字符串提取、AI 或机器翻译、TMS 或 CMS、CI 检查和 SEO 审计。"
keywords:
  - 本地化软件
  - 本地化工具
  - 软件本地化工具
  - 本地化平台
  - 应用本地化
  - i18n 工具
slugs:
  - blog
  - software-localization-tools
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# 软件本地化工具：JavaScript 应用的技术栈

"本地化软件"涵盖的东西差别很大：一个 React 库、一个提取字符串的命令、一个翻译平台、一个机器翻译 API、一项 CI 检查。本地化工具清单通常把它们混在一起，因此很难比较。

本指南把这项工作分成六层，列出每层的常用工具，并给出三种适用于 JavaScript 应用的技术栈。它不涉及原生移动应用、游戏和文档，这些领域的工具不同。

## 目录

<TOC/>

## 六个层次

| 层次          | 作用                             | 常用工具                                                                     |
| :------------ | :------------------------------- | :--------------------------------------------------------------------------- |
| 1. i18n 库    | 渲染正确的文本、复数、日期和数字 | `react-i18next`、`next-intl`、`vue-i18n`、`react-intl`、Lingui、Intlayer     |
| 2. 提取       | 把硬编码的字符串移出组件         | `i18next-cli`、`formatjs extract`、`lingui extract`、`intlayer extract`      |
| 3. 翻译       | 生成其他 locale                  | 译者、DeepL、Google 翻译、LLM（OpenAI、Anthropic、Mistral）                  |
| 4. 管理       | 让人编辑和审校翻译               | TMS（Crowdin、Lokalise、Phrase、Tolgee、Weblate、Locize）、CMS、可视化编辑器 |
| 5. 质量检查   | 在发布前发现缺失或损坏的翻译     | 类型、缺失 key 测试、伪 locale、ICU 校验                                     |
| 6. 交付与 SEO | 为用户和爬虫提供正确的 locale    | locale 路由、`hreflang`、本地化 sitemap、bundle 审计                         |

第 4 层最受关注，因为它背后有销售团队。根据我的经验，生产环境的 bug 来自第 1、5、6 层。

## 1. i18n 库

库决定内容放在哪里，以及其中有多少会到达浏览器。在 [TanStack Start 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/tanstack.md)中，大多数库在手动拆分 namespace 之前，都会把所有其他页面的内容一起发送（约占 bundle 中翻译内容的 90%）。请依据这一点来选，而不是看下载量。[React 指南](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/how_to_pick_react_i18n_library.md)详细介绍了如何选择。

- [TanStack Start 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/tanstack.md)
- [React 指南](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/how_to_pick_react_i18n_library.md)

## 2. 提取

<iframe title="关于 i18n 的一切：Web 国际化完整指南" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

提取工具分三个层级。key 提取工具（`formatjs extract`、`i18next-cli extract`）收集你已经用函数包裹的 key，并写入目录文件。消息提取工具（`lingui extract`）把原文当作 key，所以你用宏包裹文本，而不必自己想 key。代码改写工具会自己找出硬编码的文本：`i18next-cli localize` 用 `t()` 包裹它并把项目连接到 Locize，Intlayer 编译器则把它移到仓库中每个组件旁边的内容文件里。

- [Intlayer 编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)
- [编译器与声明式 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/compiler_vs_declarative_i18n.md)

## 3. 翻译

三种来源，常常混合使用：

- 人工译者，无论是内部团队还是通过翻译公司，最适合营销文案和法律文本，但也是最慢、最贵的选择。
- 机器翻译（DeepL、Google 翻译）又快又便宜，但它逐句处理，对你的产品一无所知。
- 大语言模型可以接收上下文：组件、语气、需要保留的术语。因此许多团队现在都先用 LLM 生成 UI 翻译的初稿。

模型调用发生在哪里，会影响账单。在 TMS 内，AI 翻译按平台的条款计费。从你自己的 CLI 调用，则直接付费给模型服务商。

## 4. 管理

这就是人们所说的"本地化平台"那一层。有两种模式：

- TMS 保存每个字符串的副本，并与仓库同步。适合译者或翻译公司承担大部分工作的情况。参见[翻译管理系统做什么](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/translation_management_system.md)。
- 仓库仍是唯一可信来源，在其之上为不写代码的人提供可视化编辑器或 CMS。适合开发者和 AI 承担大部分工作的情况。

- [翻译管理系统做什么](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/translation_management_system.md)

## 5. 质量检查

翻译 bug 之所以进入生产环境，是因为没人检查。以下四项检查能拦住大部分问题：

- 为 key 加上类型，让 `t("checkout.totl")` 导致 build 失败。
- 在 CI 中运行缺失翻译测试，避免只翻译了一半的 locale 上线。
- 校验占位符和复数，避免 `{count}` 被翻译成 `{数量}`。
- 使用伪 locale，找出硬编码的字符串和遇到较长文本就会错乱的布局。

- [检测缺失的翻译](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/detecting_missing_translations.md)
- [测试翻译](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/i18n_testing_strategies.md)

## 6. 交付与 SEO

搜索引擎找不到的翻译页面，或者在 JavaScript 里带着另外九种语言的翻译页面，只完成了一半。请检查 URL 中的 locale、`<html lang>`、互相指向的 `hreflang` alternate、本地化的 sitemap，以及有多少其他 locale 的内容进入了 bundle。[i18n SEO 扫描器](https://intlayer.org/i18n-seo-scanner)可以对任何公开 URL 执行这些检查，`npx intlayer scan` 则在 CI 中运行它们。

- [i18n SEO 扫描器](https://intlayer.org/i18n-seo-scanner)
- [scan 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/scan.md)
- [hreflang 指南](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/hreflang_guide_multilingual_seo.md)

## 三种行之有效的技术栈

<Tabs defaultTab="classic">
  <Tab label="以 TMS 为中心" value="classic">

适用于有译者或翻译公司、覆盖多个平台的产品。

- 库：`react-i18next`、`next-intl` 或 `vue-i18n`
- 提取：库自带的提取工具
- 翻译：TMS 中的译者，机器翻译作为初稿
- 管理：Crowdin、Lokalise 或 Phrase，通过它们的 GitHub 集成同步
- 检查：CI 中的缺失 key 脚本

这套技术栈久经验证，文档完善。你按词或按席位付费，并且两次同步之间仓库和平台的内容可能不一致。

  </Tab>
  <Tab label="以仓库为中心" value="repo">

适用于由开发者负责文案、由 AI 撰写初稿的 JavaScript 应用。

- 库和提取：Intlayer，使用编译器或 `.content.ts` 文件
- 翻译：用你自己的 AI 密钥或本地模型运行 `intlayer fill`
- 管理：pull request，加上可视化编辑器或自托管 CMS
- 检查：生成的类型，CI 中的 `intlayer test` 和 `intlayer scan`

你只有一个可信来源，也没有按词计费的账单，但这套技术栈只适用于 JavaScript 框架，并且没有翻译记忆库。

  </Tab>
  <Tab label="混合" value="hybrid">

适用于已有一个库、且市场团队在使用 TMS 的团队。

- 库：保留现有的库，通过 Intlayer 兼容适配器或 JSON 同步插件接入
- 翻译：应用用 `intlayer fill`，营销页面用 TMS
- 管理：译者用 TMS，开发者用可视化编辑器
- 检查：CI 中的 `intlayer test`

无需重写，就能降低应用字符串的按词计费成本。

- [兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md)
- [内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)

  </Tab>

</Tabs>

## 常见问题

<FAQ>

<Question title="什么是本地化软件？">

让产品适配其他语言和地区的软件。对一个应用来说，它指代码中的 i18n 库，以及用于提取、翻译、审校、测试和交付文本的工具。翻译管理系统是这些工具之一，而不是整个技术栈。

</Question>

<Question title="有免费的本地化软件吗？">

有。i18n 库都是开源的。在翻译管理方面，Weblate 和 Intlayer 自托管免费，Intlayer 的 CLI 使用你自己的 AI 密钥进行翻译。托管式 TMS 通常提供小型免费套餐。

</Question>

<Question title="AI 能取代本地化工具吗？">

AI 取代的是翻译步骤的大部分，而不是其余部分。你仍然需要一个库来渲染文本，需要检查来拦住模型遗漏的问题，也需要一种让人审校和修改的方式。

</Question>

</FAQ>

## 延伸阅读

- [什么是翻译管理系统](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/translation_management_system.md)
- [如何把应用翻译成多种语言](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/how_to_translate_an_app.md)
- [Crowdin 替代方案](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/l10n_platform_alternative/crowdin.md)
- [Lokalise 替代方案](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/l10n_platform_alternative/Lokalise.md)
- [Phrase 替代方案](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/l10n_platform_alternative/phrase.md)
- [i18n 库基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)
