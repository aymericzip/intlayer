---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: 我遇到了与子包 @intlayer/* 相关的错误
description: "修复 @intlayer/* 子包版本不一致导致的错误：将所有 Intlayer 包统一到同一版本并清除缓存。"
keywords:
  - @intlayer/*
  - 子包
  - intlayer
slugs:
  - frequent-questions
  - package-version-error
author: aymericzip 
---

# 我遇到了与子包 `@intlayer/*` 相关的错误

此问题通常发生在更新 Intlayer 包之后。

错误信息示例：

```bash
Error: Cannot find module '@intlayer/types'
```

```bash
TypeError: (0 , __intlayer_config_client.colorize) is not a function

at import { colorize } from '@intlayer/config';
```

```bash
✖ ERROR  No matching export in "node_modules/@intlayer/config/dist/esm/client.mjs" for import "clearModuleCache"

node_modules/@intlayer/unmerged-dictionaries-entry/dist/esm/index.mjs:3:9:
3 | import { clearModuleCache, configESMxCJSRequire } from "@intlayer/config";
  |          ~~~~~~~~~~~~~~~~

✖ 错误  在 "node_modules/@intlayer/config/dist/esm/client.mjs" 中没有匹配的导出用于导入 "configESMxCJSRequire"

node_modules/@intlayer/unmerged-dictionaries-entry/dist/esm/index.mjs:3:27:
3 | import { clearModuleCache, configESMxCJSRequire } from "@intlayer/config";
  |                            ~~~~~~~~~~~~~~~~~~~~
```

## 原因

基础包如 `intlayer`、`react-intlayer`、`react-native-intlayer`、`vue-intlayer` 复用了相同的子包，如 `@intlayer/config`、`@intlayer/core`、`@intlayer/types`，以避免代码重复。

在两个版本之间，子包的导出不保证是相同的。为限制此问题，intlayer 将子包的版本固定为主包的版本。

> 例如：`intlayer@1.0.0` 使用 `@intlayer/config@1.0.0`、`@intlayer/core@1.0.0`、`@intlayer/types@1.0.0`

> （除了 `@intlayer/swc`），`@intlayer/*` 子包不建议直接使用。因此我们建议不要直接安装它们。

## 解决方案

1. 确保主包和子包的版本一致。

```json5
{
  "dependencies": {
    "intlayer": "7.0.1",
    "react-intlayer": "7.0.0", // 版本错误，应该是 7.0.1
  },
  "devDependencies": {
    "intlayer-editor": "7.0.1",
  },
}
```

2. 尝试删除锁文件和 node_modules 文件夹并重新安装依赖。

有时，包管理器会在缓存的锁文件中保留子包的旧版本。为了解决这个问题，你可以尝试删除锁文件和 node_modules 文件夹，然后重新安装依赖。

```bash
rm -rf package-lock.json node_modules
npm install # or yarn install or pnpm install or bun install
```

3. 检查本地依赖版本

包管理器可能在缓存的锁文件中保留旧版本的子包。

示例 `intlayer@7.0.0` > `@intlayer/config@7.0.0` > `@intlayer/dictionary-entry@6.0.0`.

要检测本地依赖与子包之间的版本不一致，请运行：

```bash
npm list --depth=3 | grep intlayer
```

```bash
yarn list --depth=3 | grep intlayer
```

```bash
pnpm list --depth=3 | grep intlayer
```

```bash
bun pm ls --all | grep intlayer
```

> 在 Windows 上，将 `| grep intlayer` 替换为 `| findstr intlayer`，或在 PowerShell 中使用 `Select-String -Pattern "intlayer"`。

4. 检查全局安装

我们建议全局安装 `intlayer` 或 `@intlayer/cli` 以访问 CLI 命令。如果全局版本与本地版本不一致，包管理器可能会使用错误的版本。

**检查某个包是否已全局安装**

```bash
npm list -g --depth=3 | grep intlayer
```

```bash
yarn global list --depth=3 | grep intlayer
```

```bash
pnpm list -g --depth=3 | grep intlayer
```

```bash
bun pm ls -g | grep intlayer
```

> 在 Windows 上，将 `| grep intlayer` 替换为 `| findstr intlayer`，或在 PowerShell 中使用 `Select-String -Pattern "intlayer"`。

**修复潜在的全局依赖冲突**

```bash
npm uninstall -g intlayer @intlayer/cli
```

```bash
yarn global remove intlayer @intlayer/cli
```

```bash
pnpm remove -g intlayer @intlayer/cli
```

```bash
bun remove -g intlayer @intlayer/cli
```

5. 尝试清理缓存

在某些环境中，如 docker、GitHub Actions 或 Vercel 等网站托管平台，可能存在缓存。您可以尝试清理缓存并重新安装。

您也可以尝试使用以下命令清理包管理器的缓存：

```bash
npm cache clean --force
```

```bash
yarn cache clean
```

```bash
pnpm store prune
```

```bash
bun pm cache rm
```

6. 尝试删除 `.intlayer` 文件夹

Intlayer 会在 `.intlayer/cache` 文件夹中缓存其自身配置的打包版本。

如果安装的 Intlayer 版本与缓存版本不同，该缓存可能已损坏。

删除 `.intlayer` 文件夹后重新构建。

```bash
rm -rf .intlayer
```
