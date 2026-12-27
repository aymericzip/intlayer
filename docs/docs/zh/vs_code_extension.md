---
createdAt: 2025-03-17
updatedAt: 2026-12-26
priority: 6
title: 官方 VS Code 扩展
description: 学习如何在 VS Code 中使用 Intlayer 扩展以提升您的开发工作流程。快速在本地化内容之间导航并高效管理您的词典。
keywords:
  - VS Code 扩展
  - Intlayer
  - 本地化
  - 开发工具
  - React
  - Next.js
  - JavaScript
  - TypeScript
slugs:
  - doc
  - vs-code-extension
history:
  - version: 10.0.0
    date: 2026-12-25
    changes: "新增兼容的 i18n 库和重命名命令"
  - version: 10.0.0
    date: 2026-12-25
    changes: "在 Intlayer 标签中显示缺失的翻译，并支持按文本搜索"
  - version: 10.0.0
    date: 2026-12-23
    changes: "当已安装的 Intlayer 版本与扩展不兼容时发出警告"
  - version: 7.3.0
    date: 2025-11-25
    changes: "新增提取内容命令"
  - version: 6.1.5
    date: 2025-09-30
    changes: "添加演示动图"
  - version: 6.1.0
    date: 2025-09-24
    changes: "新增环境选择章节"
  - version: 6.0.0
    date: 2025-09-22
    changes: "Intlayer 标签页 / 填充与测试命令"
  - version: 5.5.10
    date: 2025-06-29
    changes: "初始化历史"
author: aymericzip
---

# 官方 VS Code 扩展

## 概述

[**Intlayer**](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) 是 **Intlayer** 的官方 Visual Studio Code 扩展，旨在提升开发者在项目中处理本地化内容时的体验。

- [扩展链接](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)

![Intlayer VS Code 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vs_code_extension_demo.webp?raw=true)

## 功能

### 提取内容

从您的 React / Vue / Svelte / Angular 组件中提取内容，可一次性全部提取，也可通过每行末尾的 `Extract · Ignore` 提示逐条提取。

![提取内容](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_extract_content.webp?raw=true)

### 填充词典

使用 AI 翻译内容文件中缺失的语言。

![填充词典](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_fill_active_dictionary.webp?raw=true)

### 即时导航

将鼠标悬停在键上即可查看其翻译，点击即可跳转到对应的内容文件。

![在组件与其内容文件之间导航](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_navigation.webp?raw=true)

### 重命名键

在词典键上按 `F2`，即可在其内容文件和所有使用它的组件中重命名。

![重命名词典键](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_rename_key.webp?raw=true)

### 内容声明生成器

以多种格式创建词典内容文件（TypeScript、ESM、CommonJS、JSON、JSONC、JSON5、Markdown、YAML）。

![创建内容文件](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_create_content_file.webp?raw=true)

### 测试词典

测试词典中缺失的翻译。

![测试词典](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_test_missing_dictionary.webp?raw=true)

### 保持词典最新

使您的词典内容保持与项目最新内容同步。

![重建词典](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_rebuild_dictionary.webp?raw=true)

### 项目扫描

列出文本仍为硬编码的组件，以及代码从未使用的词典。

![未提取的组件和未使用的内容](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_not_extracted.webp?raw=true)

## 兼容的 i18n 库

使用该扩展无需重写代码。Intlayer 为下列每个库都提供了适配器：您的 import 和翻译调用保持不变，内容由 Intlayer 提供。

![在 react-i18next 键上悬停并跳转到定义](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_compat.webp?raw=true)

对于这些调用，您可以使用行尾文本、悬停预览、跳转到定义、**Active File** 列表以及未使用内容检测。

| 库                                                                                                          | 适配器                    | 扩展支持的调用                                                                                        |
| ----------------------------------------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------- |
| [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/i18next.md)                  | `@intlayer/i18next`       | `i18next.t('key')`, `i18next.getFixedT(lng, 'ns')`                                                    |
| [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/react-i18next.md)      | `@intlayer/react-i18next` | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/next-i18next.md)        | `@intlayer/next-i18next`  | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/next-intl.md)              | `@intlayer/next-intl`     | `useTranslations('ns')`, `await getTranslations('ns')`, `t('key')`                                    |
| [use-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/next-intl.md)               | `@intlayer/use-intl`      | `useTranslations('ns')`, `createTranslator({ namespace })`, `t('key')`                                |
| [react-intl (FormatJS)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/react-intl.md) | `@intlayer/react-intl`    | `intl.formatMessage({ id })`, `<FormattedMessage id="key" />`                                         |
| [vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/vue-i18n.md)                | `@intlayer/vue-i18n`      | `useI18n()`, `t('key')`, `$t('key')`, 模板中同样支持                                                  |
| [@nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/nuxtjs-i18n.md)         | `@intlayer/nuxtjs-i18n`   | `useI18n()`, `t('key')`                                                                               |
| [svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/svelte-i18n.md)          | `@intlayer/svelte-i18n`   | `$_('key')`, `$t('key')`, `$_({ id: 'key' })`                                                         |
| [ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/ngx-translate.md)      | `@intlayer/ngx-translate` | `translate.instant('key')`, `translate.get('key')`, `{{ 'key' \| translate }}`, `[translate]="'key'"` |
| [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/lingui.md)                    | `@intlayer/lingui`        | `useLingui()`, `` t`…` ``, `i18n._('id')`, `<Trans id="key" />`                                       |

当您打开的项目使用了其中某个库但尚未使用 Intlayer 时，扩展会提示配置适配器。选择 **Set up Intlayer** 即可运行 `intlayer init`。

## 使用方法

### 快速导航

1. 打开一个使用 Intlayer 或[兼容的 i18n 库](#兼容的-i18n-库)的项目。
2. 找到对 `useIntlayer()` 的调用，例如：

   ```tsx
   const content = useIntlayer("app");
   ```

3. **命令点击**（macOS 上为 `⌘+点击`，Windows/Linux 上为 **Ctrl+点击**）键（例如 `"app"`）。
4. VS Code 会自动打开对应的字典文件，例如 `src/app.content.ts`。

### Intlayer 侧边栏（活动栏）

在专用侧边标签中查看哪些词典缺少翻译、填充这些翻译，并按键或文本搜索内容。

![Intlayer 侧边栏标签 (活动栏)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_search_dictionary.webp?raw=true)

使用侧边栏浏览和管理字典：

- 打开活动栏中的 Intlayer 图标。图标上的徽标显示缺少翻译的词典数量。
- **Actions** 的顶部是您的 Studio 账户：点击即可登录、打开 Studio 或退出登录。下方可运行所有 Intlayer 命令：内容（Fill、Review、Test、Build、Extract）、Studio（Pull、Push）、工具和设置（AI 提供商、MCP 服务器、agent skills、语言服务器、lint 规则、CI 等）。
- **Active File** 列出当前文件使用或声明的词典，以及每个字段的文本。点击字段即可打开其声明。如果文件中包含硬编码文本，可以在这里提取。
- **Missing Translations** 列出不完整的词典及其缺少的语言。缺少的语言显示为警告；如果该语言属于 `requiredLocales`，则显示为错误。
- **All Dictionaries** 列出所有词典及其状态。悬停在某一行上可预览其翻译，点击可打开内容文件。编辑器中当前打开的内容文件会被选中。
- **Not Extracted** 列出文本仍为硬编码的组件。展开该部分即可扫描项目，然后直接在对应行提取组件。
- **Unused Content** 列出代码从未使用的词典。展开该部分即可扫描项目。
- 使用 **All Dictionaries** 的放大镜（**Intlayer: Search Dictionaries**），可以按键查找词典，或按应用中显示的文本查找字段。
- 使用某一行的魔棒可填充其缺失的翻译。右键点击某一行可执行 pull 或 push。

### 访问命令

轻松构建、推送、拉取、填充和测试内容词典。

![列出命令](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_list_commands.webp?raw=true)

你可以通过 **命令面板** 访问这些命令。

```sh
Cmd + Shift + P（macOS）/ Ctrl + Shift + P（Windows/Linux）
```

- **构建字典**
- **推送字典**
- **拉取字典**
- **填充字典**
- **测试字典**
- **创建字典文件**

### 版本兼容性

扩展与 Intlayer 的主版本保持一致。当项目使用较旧的主版本时（例如 Intlayer v9 搭配 v10 扩展），内容文件格式、配置和语言服务器都不同，因此扩展会显示警告，并提供两个操作：

- **Run intlayer upgrade**：在终端中运行新版本的 [`upgrade` 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/upgrade.md)。它会先升级包，再迁移配置和内容文件。
- **Migration guide**：打开需要依次迁移的每个主版本的发布说明。

该命令只迁移上一个主版本的文件。如果版本更旧（例如 v6），请按顺序遵循各迁移指南。升级未完成时，扩展也会指向这些指南。

### 加载环境变量

请将您的 AI API 密钥以及 Intlayer 客户端 ID 和密钥存储在环境变量中。

当 `intlayer.config` 读取 `process.env` 时，扩展会加载在项目中找到的第一个 env 文件来运行 Intlayer 命令。

- **加载顺序（优先级）**：`.env.<env>.local` → `.env.<env>` → `.env.local` → `.env`
- **非破坏性**：不会覆盖已有的 `process.env` 值。
- **作用域**：文件从 Intlayer 项目所在目录读取。在 monorepo 中，每个项目使用各自的文件。

#### 选择当前环境

打开命令面板并运行 `Intlayer: Select Environment`，然后选择环境（例如 `development`、`staging`、`production`）。默认值为 `development`。

## 常见问题

<FAQ>

<Question title="如何在 VS Code 中查找缺失的翻译？">

打开 Activity Bar 中的 Intlayer 图标。徽标显示不完整字典的数量，**Missing Translations** 逐个列出它们缺少的 locale。`requiredLocales` 中的 locale 显示为错误，其他显示为警告。某一行上的魔棒图标用 AI 补齐缺口。

</Question>

<Question title="如何在 VS Code 中把硬编码字符串提取到翻译文件？">

打开 React、Vue、Svelte 或 Angular 组件，用行尾的 `Extract · Ignore` 提示处理单条文本，或运行 extract 操作一次性把全部文本移到内容文件。要查找尚未处理的组件，展开 Intlayer 标签页中的 **Not Extracted**。

</Question>

<Question title="除 VS Code 扩展外还需要单独安装 Intlayer LSP 吗？">

不需要。[language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md) 随扩展打包并自行启动，因此跳转定义、悬停预览和 key 补全无需额外配置即可使用。只有其他编辑器或 agent（如 Neovim、Helix 或 Claude Code）才需要自己安装 `@intlayer/lsp`。

</Question>

</FAQ>
