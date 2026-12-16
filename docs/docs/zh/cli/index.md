---
createdAt: 2024-08-11
updatedAt: 2026-12-16
priority: 8
title: "Intlayer CLI：多语言应用的全部命令"
description: 了解如何使用 Intlayer CLI 管理您的多语言网站。按照此在线文档中的步骤，在几分钟内设置您的项目。
keywords:
  - CLI
  - 命令行界面
  - 国际化
  - 文档
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - cli
history:
  - version: 10.0.0
    date: 2026-12-16
    changes: "移除 `intlayer-cli`，请通过 `@intlayer/cli` 安装 CLI"
  - version: 9.5.8
    date: 2026-09-23
    changes: "添加 upgrade 命令"
  - version: 9.5.6
    date: 2026-09-21
    changes: "添加 init infra 命令"
  - version: 9.5.2
    date: 2026-09-12
    changes: "用 `--ci` 标志替换 `ci` 命令"
  - version: 9.0.0
    date: 2026-06-11
    changes: "添加 scan 命令"
  - version: 8.6.4
    date: 2026-03-31
    changes: "添加 standalone 命令内容"
  - version: 7.5.11
    date: 2026-01-06
    changes: "添加 CI 命令内容"
  - version: 7.5.11
    date: 2026-01-06
    changes: "添加 list projects 命令内容"
  - version: 7.5.9
    date: 2025-12-30
    changes: "添加 init 命令内容"
  - version: 7.2.3
    date: 2025-11-22
    changes: "添加 extract 命令内容"
  - version: 7.1.0
    date: 2025-11-05
    changes: "为翻译命令添加 skipIfExists 选项"
  - version: 6.1.4
    date: 2025-01-27
    changes: "添加 CLI 参数和命令的别名"
  - version: 6.1.3
    date: 2025-10-05
    changes: "为命令添加 build 选项"
  - version: 6.1.2
    date: 2025-09-26
    changes: "添加 version 命令内容"
  - version: 6.1.0
    date: 2025-09-26
    changes: "通过 CLI 将 verbose 选项默认设置为 true"
  - version: 6.1.0
    date: 2025-09-23
    changes: "添加 watch 命令和 with 选项"
  - version: 6.0.1
    date: 2025-09-23
    changes: "添加 editor 命令内容"
  - version: 6.0.0
    date: 2025-09-17
    changes: "添加内容测试和列表命令"
  - version: 5.5.11
    date: 2025-07-11
    changes: "更新 CLI 命令参数文档"
  - version: 5.5.10
    date: 2025-06-29
    changes: "初始化历史记录"
author: aymericzip
---

# Intlayer CLI - 适用于多语言网站的所有 Intlayer CLI 命令

## 目录

<TOC/>

## 安装包

使用 npm 安装必要的包：

```bash packageManager="npm"
npm install @intlayer/cli -g
```

```bash packageManager="yarn"
yarn add @intlayer/cli -g
```

```bash packageManager="pnpm"
pnpm add @intlayer/cli -g
```

```bash packageManager="bun"
bun add @intlayer/cli -g
```

> 如果已经安装了 `intlayer` 包，CLI 将自动安装。您可以跳过此步骤。

## @intlayer/cli 包

`@intlayer/cli` 包旨在将您的 [Intlayer 声明](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)转译为字典。

- [Intlayer 声明](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)

该包会转译所有 Intlayer 文件，例如 `src/**/*.content.{ts|js|mjs|cjs|json|tsx|jsx|md|mdx|yaml|yml}`。[查看如何声明您的 Intlayer 声明文件](https://github.com/aymericzip/intlayer/blob/main/packages/intlayer/README.md)。

要解释 Intlayer 字典，您可以使用解释器，例如 [react-intlayer](https://www.npmjs.com/package/react-intlayer) 或 [next-intlayer](https://www.npmjs.com/package/next-intlayer)。

## 配置文件支持

Intlayer 接受多种配置文件格式：

- `intlayer.config.ts`
- `intlayer.config.js`
- `intlayer.config.json`
- `intlayer.config.cjs`
- `intlayer.config.mjs`
- `.intlayerrc`

要了解如何配置可用语言或其他参数，请参阅[此处的配置文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)。

- [此处的配置文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)

## 执行 Intlayer 命令

### 身份验证

- **[Login](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/login.md)** - 在 Intlayer CMS 中进行身份验证并获取访问凭据

> `intlayer login` 生成一个**访问密钥** (`clientId` / `clientSecret`)，每个需要凭证的命令都会使用它。该密钥是服务器端凭证，永远不会到达您的客户端 bundle，请参阅[保持访问密钥安全](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/login.md#keeping-the-access-key-safe)。

- [保持访问密钥安全](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/login.md#keeping-the-access-key-safe)

### 核心命令

- [Build Dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/build.md)
- [Watch Dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/watch.md)
- [Create Standalone Bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/standalone.md)
- [Check CLI Version](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/version.md)
- [List Projects](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/list_projects.md)

### 字典管理

- [Push Dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/push.md)
- [Pull Dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/pull.md)
- [Fill Dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/fill.md)
- [Test Missing Translations](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/test.md)
- [List Content Declaration Files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/list.md)

### 组件管理

- **[Extract Strings](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md)** - 从组件中提取字符串到组件附近的 .content 文件中

### 配置

- [Initialize Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md)
- [配置基础设施](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/infra.md)
- [升级 Intlayer 软件包](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/upgrade.md)
- [Manage Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/configuration.md)

### 文档管理

- [Translate Document](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/doc-translate.md)
- [Review Document](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/doc-review.md)

### 编辑器与实时同步 (Live Sync)

- [Editor Commands](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/editor.md)
- [Live Sync Commands](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/live.md)

### 审计与诊断

- **[扫描网站](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/scan.md)** - 测量页面大小并审计任何公开 URL 的 i18n/SEO 健康状况

### 开发工具

- [CLI SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/sdk.md)
- [Debug Intlayer Command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/debug.md)

## 在 `package.json` 中使用 intlayer 命令

```json fileName="package.json"
"scripts": {
  "intlayer:init": "npx intlayer init",
  "intlayer:infra": "npx intlayer init infra",
  "intlayer:upgrade": "npx intlayer upgrade",
  "intlayer:login": "npx intlayer login",
  "intlayer:build": "npx intlayer build",
  "intlayer:watch": "npx intlayer build --watch",
  "intlayer:standalone": "npx intlayer standalone --packages intlayer vanilla-intlayer",
  "intlayer:push": "npx intlayer push",
  "intlayer:pull": "npx intlayer pull",
  "intlayer:fill": "npx intlayer fill",
  "intlayer:list": "npx intlayer content list",
  "intlayer:test": "npx intlayer content test",
  "intlayer:extract": "npx intlayer extract",
  "intlayer:projects": "npx intlayer projects list",
  "intlayer:doc:translate": "npx intlayer doc translate",
  "intlayer:doc:review": "npx intlayer doc review",
  "intlayer:scan": "npx intlayer scan https://example.com"
}
```

> **注意**：您也可以使用较短的别名：
>
> - `npx intlayer list` 代替 `npx intlayer content list`
> - `npx intlayer test` 代替 `npx intlayer content test`
> - `npx intlayer projects-list` 或 `npx intlayer pl` 代替 `npx intlayer projects list`
