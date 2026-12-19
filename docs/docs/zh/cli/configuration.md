---
createdAt: 2024-08-11
updatedAt: 2026-12-19
priority: 5
title: "intlayer configuration：获取与推送配置"
description: "使用 Intlayer CLI 输出解析后的配置并推送到 Intlayer CMS，让控制台与项目保持同步。"
keywords:
  - 配置
  - Config
  - CLI
  - Intlayer
  - CMS
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "新增 `configuration migrate` 命令"
author: aymericzip
---

# 管理配置

## 获取配置

`configuration get` 命令用于检索当前 Intlayer 的配置，特别是语言环境设置。这对于验证您的设置非常有用。

```bash packageManager="npm"
npx intlayer configuration get
```

```bash packageManager="yarn"
yarn intlayer configuration get
```

```bash packageManager="pnpm"
pnpm intlayer configuration get
```

```bash packageManager="bun"
bun x intlayer configuration get
```

## 别名：

- `npx intlayer config get`
- `npx intlayer conf get`

## 参数：

- **`--env`**：指定环境（例如，`development`，`production`）。
- **`--env-file`**：提供自定义环境文件以加载变量。
- **`--base-dir`**：指定项目的基础目录。
- **`--verbose`**：启用详细日志以进行调试。（默认通过 CLI 设置为 true）
- **`--no-cache`**：禁用缓存。
- **`--ci`**：在 monorepo 的每个 Intlayer 项目中执行该命令（在项目目录内运行时仅处理当前项目）。可通过 `INTLAYER_PROJECT_CREDENTIALS`（将项目路径映射到 `{ "clientId", "clientSecret" }` 的 JSON 对象）为每个项目注入凭据。

## 推送配置

`configuration push` 命令将您的配置上传到 Intlayer CMS 和编辑器。此步骤对于启用 Intlayer 可视化编辑器中远程词典的使用是必要的。

```bash packageManager="npm"
npx intlayer configuration push
```

```bash packageManager="yarn"
yarn intlayer configuration push
```

```bash packageManager="pnpm"
pnpm intlayer configuration push
```

```bash packageManager="bun"
bun x intlayer configuration push
```

## 别名：

- `npx intlayer config push`
- `npx intlayer conf push`

## 参数：

- **`--env`**：指定环境（例如，`development`，`production`）。
- **`--env-file`**：提供自定义环境文件以加载变量。
- **`--base-dir`**：指定项目的基础目录。
- **`--verbose`**：启用详细日志以便调试。（CLI 默认启用）
- **`--no-cache`**：禁用缓存。
- **`--ci`**：在 monorepo 的每个 Intlayer 项目中执行该命令（在项目目录内运行时仅处理当前项目）。可通过 `INTLAYER_PROJECT_CREDENTIALS`（将项目路径映射到 `{ "clientId", "clientSecret" }` 的 JSON 对象）为每个项目注入凭据。

通过推送配置，您的项目将完全集成到 Intlayer CMS 中，实现团队间无缝的词典管理。

## 迁移配置

`configuration migrate` 命令会将配置文件中的 v9 键移动到它们在 v10 中的位置：从 `editor` 移到 `auth`、`cms` 和 `liveSync`。它会就地编辑文件，并按原样保留每个值，包括 `process.env` 引用。`npx intlayer upgrade` 会为你运行它。

```bash packageManager="npm"
npx intlayer configuration migrate
```

```bash packageManager="yarn"
yarn intlayer configuration migrate
```

```bash packageManager="pnpm"
pnpm intlayer configuration migrate
```

```bash packageManager="bun"
bun x intlayer configuration migrate
```

## 别名：

- `npx intlayer config migrate`
- `npx intlayer conf migrate`

## 参数：

- **`--file`**: 要迁移的配置文件，相对于基础目录，例如 preset（默认：`intlayer.config.*`）。
- **`--dry-run`**: 列出要移动的键，但不写入文件。
- **`--base-dir`**：指定项目的基础目录。
