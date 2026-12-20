---
createdAt: 2024-08-11
updatedAt: 2026-12-19
priority: 5
title: "intlayer extract：从组件中提取文本"
description: 了解如何将组件中的字符串提取到靠近组件的 .content 文件中。
keywords:
  - 提取
  - 组件
  - 迁移
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - extract
author: aymericzip
---

# 提取字符串

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

此命令会分析你的代码文件，将组件中的字符串提取到靠近组件的 .content 文件中。它支持交互式文件选择或指定文件目标。

## 别名：

- `npx intlayer ext`

## 参数：

**文件选择选项：**

- **`-f, --file [files...]`**：要提取的特定文件列表。如果未提供，CLI 将扫描匹配的文件（`**/*.{tsx,jsx,vue,svelte,ts,js}`）并提示您选择要提取的文件。

  > 示例：`npx intlayer extract -f src/components/MyComponent.tsx`

- **`--code-only`**：仅提取组件代码（不写入内容声明）。

  > 示例：`npx intlayer extract --code-only`

- **`--declaration-only`**：仅生成内容声明（不重写组件）。

  > 示例：`npx intlayer extract --declaration-only`

- **`--check`**：不写入任何内容；当文本在其字典中缺失，或在 `compiler.saveComponents` 下仍留在组件中时，以退出码 1 结束。适用于 CI。

  > 示例：`npx intlayer extract --check`

**配置选项：**

- **`--base-dir`**：指定项目的基目录。
- **`--env`**：指定环境。
- **`--env-file`**：提供自定义的环境文件。
- **`--verbose`**：启用详细日志。
- **`--ci`**：在 monorepo 的每个 Intlayer 项目中执行该命令（在项目目录内运行时仅处理当前项目）。可通过 `INTLAYER_PROJECT_CREDENTIALS`（将项目路径映射到 `{ "clientId", "clientSecret" }` 的 JSON 对象）为每个项目注入凭据。
