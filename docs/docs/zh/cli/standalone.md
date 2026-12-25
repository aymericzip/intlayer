---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer standalone：为任意页面打包 Intlayer"
description: "将 Intlayer 及所需包打包为单个 JavaScript 文件，用于没有包管理器或打包工具的页面。"
keywords:
  - Standalone
  - Bundle
  - CLI
  - Intlayer
  - Editor
  - Studio
slugs:
  - doc
  - concept
  - cli
  - standalone
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "添加 `--ci` 标志"
  - version: 8.6.4
    date: 2026-03-31
    changes: "初始化 standalone 命令文档"
author: aymericzip
---

# 独立 Bundle (Standalone Bundle)

`standalone` 命令将 Intlayer 和你指定的包打包成一个 JavaScript 文件，用于没有包管理器或打包工具的页面（纯 HTML/JS）。

它使用 [esbuild](https://esbuild.github.io/) 合并这些包及其依赖项。

## 用法

```bash packageManager="npm"
npx intlayer standalone --packages [包名...] [选项]
```

```bash packageManager="yarn"
yarn intlayer standalone --packages [包名...] [选项]
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages [包名...] [选项]
```

```bash packageManager="bun"
bun x intlayer standalone --packages [包名...] [选项]
```

## 选项

- `-o, --outfile [outfile]` - 可选。输出文件名。默认值：`intlayer-bundle.js`。
- `--packages [包名...]` - 可选。要包含的包 (`intlayer`, `vanilla-intlayer`)。默认包含所有 Intlayer 包。
- `--version [version]` - 可选。要打包的包版本。如果未指定，默认使用 Intlayer CLI 的版本。
- `--minify` - 可选。是否压缩输出。默认值：`true`。
- `--platform [platform]` - 可选。bundle 的目标平台（例如：`browser`、`node`）。默认值：`browser`。
- `--format [format]` - 可选。bundle 的输出格式（例如：`esm`、`cjs`、`iife`）。默认值：`esm`。

## 通用选项

- `--env-file [envFile]` - 环境文件。
- `-e, --env [env]` - 环境。
- `--base-dir [baseDir]` - 基础目录。
- `--no-cache` - 禁用缓存。
- `--ci` - 在 monorepo 的每个 Intlayer 项目中执行该命令（在项目目录内运行时仅处理当前项目）。可通过 `INTLAYER_PROJECT_CREDENTIALS`（将项目路径映射到 `{ "clientId", "clientSecret" }` 的 JSON 对象）为每个项目注入凭据。
- `--verbose` - 详细输出。

## 示例：

### 为 Vanilla JS 创建 bundle：

```bash packageManager="npm"
npx intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="yarn"
yarn intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="bun"
bun x intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

这会生成包含 `intlayer` 和 `vanilla-intlayer` 的 `intlayer.js`，已压缩、ESM 格式，可直接用于 `<script>` 标签。

### 打包特定版本：

```bash packageManager="npm"
npx intlayer standalone --packages intlayer --version 8.6.4
```

```bash packageManager="yarn"
yarn intlayer standalone --packages intlayer --version 8.6.4
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages intlayer --version 8.6.4
```

```bash packageManager="bun"
bun x intlayer standalone --packages intlayer --version 8.6.4
```

### 以不同格式打包：

```bash packageManager="npm"
npx intlayer standalone --packages intlayer --format iife
```

```bash packageManager="yarn"
yarn intlayer standalone --packages intlayer --format iife
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages intlayer --format iife
```

```bash packageManager="bun"
bun x intlayer standalone --packages intlayer --format iife
```

## 工作原理：

1. **创建临时环境** - 设置一个临时目录来管理依赖项。
2. **安装包** - 使用 `npm` 或 `bun`（如果可用）安装请求的包及其依赖项。
3. **生成入口点** - 创建一个临时入口点文件，导出所有请求的包，并在浏览器中运行时将其暴露为全局变量。
4. **使用 esbuild 打包** - 使用 esbuild 将所有内容合并为一个文件，并按要求应用压缩和格式化。
5. **生成文件** - 将生成的 bundle 写入指定的输出路径。

## 全局变量

在浏览器中，每个包以根据包名生成的名称挂载到 `window` 上（`intlayer` 变为 `Intlayer`，`vanilla-intlayer` 变为 `VanillaIntlayer`）。

```javascript
// 从 bundle 访问 Intlayer
const { getLocaleName } = window.Intlayer;
const { installIntlayer, useIntlayer } = window.VanillaIntlayer;
```
