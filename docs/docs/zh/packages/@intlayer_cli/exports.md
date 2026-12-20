---
createdAt: 2026-01-21
updatedAt: 2026-12-16
priority: 5
title: "@intlayer/cli 包文档"
description: Intlayer 的 CLI 工具，提供用于构建和审计字典的命令。
keywords:
  - "@intlayer/cli"
  - cli
  - tools
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - "@intlayer/cli"
  - exports
history:
  - version: 10.0.0
    date: 2026-12-16
    changes: "移除 `intlayer-cli`，CLI 由 `@intlayer/cli` 提供"
  - version: 8.0.0
    date: 2026-01-21
    changes: "统一了所有导出项的文档"
author: aymericzip
---

# @intlayer/cli 包

`@intlayer/cli` 包提供了一组命令，用于管理 Intlayer 字典和配置。

## 安装

```bash packageManager="npm"
npm install @intlayer/cli
```

```bash packageManager="yarn"
yarn add @intlayer/cli
```

```bash packageManager="pnpm"
pnpm add @intlayer/cli
```

```bash packageManager="bun"
bun add @intlayer/cli
```

> 如果已经安装了 `intlayer` 包，CLI 将自动安装。您可以跳过此步骤。

## 导出

### CLI 命令（函数）

该包导出驱动 CLI 命令的函数，允许你以编程方式触发 Intlayer 操作。

导入：

```tsx
import { build } from "@intlayer/cli";
```

| 函数                      | 描述                         |
| ------------------------- | ---------------------------- |
| `build`                   | 构建 Intlayer 字典。         |
| `liveContent`             | 实时同步字典。               |
| `pull`                    | 从远程源拉取字典。           |
| `push`                    | 将字典推送到远程源。         |
| `testMissingTranslations` | 对字典运行测试。             |
| `fill`                    | 使用 AI 为缺失翻译填充字典。 |
| `reviewDoc`               | 审查国际化文档。             |
| `translateDoc`            | 使用 AI 翻译文档。           |
