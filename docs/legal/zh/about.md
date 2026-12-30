---
createdAt: 2026-12-12
updatedAt: 2026-12-20
priority: 7
title: 关于 Intlayer
description: Intlayer 是由 Aymeric 创立的开源 JavaScript 应用 i18n 套件，包含 i18n 库、多语言 CMS、SEO 扫描器和 AI 翻译，免费且可自托管。
keywords:
  - JavaScript 国际化
  - 开源 i18n
  - 多语言 CMS
  - content leakage
  - Aymeric
  - Intlayer
slugs:
  - about
author: aymericzip
---

# 关于 Intlayer

Intlayer 是面向 JavaScript 应用的最先进的国际化（i18n）解决方案。更广义地说，它是一个 Multilingual Content Management System，将一整套工具汇集在一起：i18n 框架、多语言 CMS、存放内容的数据库、审查网站国际化 SEO 的扫描器，以及面向代码编辑器、终端和 AI 智能体的开发者工具。全部开源、免费，并可部署在你自己的基础设施上。

## 基本信息

- **创始人：** Aymeric，法国软件工程师
- **最早的代码：** 2022 年，诞生于一个内部项目
- **首个公开版本：** 2024 年
- **提交数：** [公开 GitHub 仓库](https://github.com/aymericzip/intlayer)中超过 8,000 次
- **许可证：** MIT (Studio: Apache 2.0 + Commons Clause)
- **融资：** 从未融资
- **费用：** 免费；所有工具均可自托管
- **支持的框架：** React、Next.js、Vue、Nuxt、Svelte、Angular、Solid、Preact、Astro、Lit、React Native 和 Node.js 后端

## Intlayer 包含哪些内容？

- **适用于各个框架的 i18n 库。** 内容以带作用域的字典形式声明在代码库中的任意位置，并据此生成 TypeScript 类型。
- **编译器**，提取组件中硬编码的字符串，无需手动重写即可翻译现有应用。
- **带可视化编辑器的多语言 [CMS](https://intlayer.org/cms)。** 编辑人员直接在线上页面修改文本，无论文本随代码发布还是存储在远程。
- **内容数据库**，保存在 CMS 中管理的字典，让内容在部署后仍可修改。
- **扫描器**，包括免费的 [i18n SEO 扫描器](https://intlayer.org/i18n-seo-scanner)，可检查 hreflang 标签、`html lang`、canonical 链接、sitemap 和 robots.txt。
- **开发者工具**：CLI、VS Code 扩展、供 AI 智能体使用的 MCP 服务器、Chrome 扩展，以及标记硬编码字符串的 lint 规则。
- **AI 翻译**，使用你选择的服务商，在 CLI 中或 CI/CD 中运行。
- **兼容适配器**，支持 i18next、next-intl、vue-i18n、react-intl 等库，迁移时可保留它们的 API。

## 谁创立了 Intlayer？

Intlayer 由专注于 Web 开发的法国软件工程师 Aymeric（[GitHub](https://github.com/aymericzip)）创立。他已在国际化领域投入近五年。

在多个多语言项目中，他需要同时管理两类内容：存放在本地翻译文件中的界面文本，以及从 headless CMS 获取的编辑内容。两者各自处于独立的系统和工作流中，需求却完全相同：管理多语言内容，无论是远程还是本地，部署后可编辑还是固定在页面中。Intlayer 正是从这一观察出发。同一个字典模型既能描述随代码发布的按钮标签，也能描述编辑团队每周更新的文章。

## 为什么页面会加载从不显示的翻译？

许多 i18n 方案会给每个页面附带一个很大的 JSON 文件。这个文件包含其他页面的文本，而且往往还包含其他语言的文本。这就是所谓的 content leakage：一个有 10 个页面、10 种语言的应用，可能在访客只需要一个页面时发送 100 个页面的内容。按页面、按语言手动拆分这个 JSON 既耗时又容易出错。

Intlayer 在构建时完成拆分。它的构建插件（Vite、webpack、Babel、SWC）会分析每个组件使用了哪些字典，因此每个区块只加载自己的内容，并且只加载当前语言。[bundle 优化指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)介绍了具体原理。

## Intlayer 与 i18next 或 next-intl 有何不同？

i18next 和 next-intl 确立了许多团队至今仍在使用的标准，例如按 key 查找文本和处理复数。但它们设计于构建时优化和 AI 翻译普及之前，在这两方面依然有限：翻译存放在由开发者手动拆分的 JSON 文件或 namespace 中，翻译本身也是一套独立的工作流。

Intlayer 伴随 AI 时代而生，从头重新思考这一层。内容带有类型和作用域，可声明在代码库中的任意位置，构建只加载页面实际用到的内容，AI 智能体可以在代码编辑器、CLI 或 CI/CD 中翻译缺失的内容。已经在使用 i18next 或 next-intl 的团队，可以通过兼容适配器迁移，无需重写调用代码。

## 从内部项目到 8,000 多次提交

Aymeric 于 2022 年在一个连接多个应用的内部系统中写下了 Intlayer 的第一行代码。首个公开版本于 2024 年发布。此后项目持续迭代，如今已有超过 8,000 次提交。

## 谁在开发 Intlayer，资金从何而来？

Intlayer 由其社区开发。员工和开源贡献者都参与过这个项目，[贡献者页面](https://intlayer.org/contributors)列出了他们。所有代码均以 MIT (Studio: Apache 2.0 + Commons Clause) 许可证开源。

Intlayer 从未融资。与以销售翻译为业务的方案不同，它希望保持开源，并由社区驱动。

## 使用 Intlayer 翻译需要多少费用？

Intlayer 不销售翻译。你可以接入自己选择的 AI 智能体或服务商，在代码编辑器或 CLI 中翻译，也可以在 CI/CD 中以较低成本自动化翻译。Intlayer 不收取任何佣金：如果你使用付费模型，只需按实际消耗的 token 直接向服务商付费。
