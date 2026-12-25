---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: 测试缺失的翻译
description: 学习如何测试并识别字典中缺失的翻译。
keywords:
  - 测试
  - 缺失的翻译
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - test
author: aymericzip
---

# 测试缺失的翻译

```bash packageManager="npm"
npx intlayer content test
```

```bash packageManager="yarn"
yarn intlayer content test
```

```bash packageManager="pnpm"
pnpm intlayer content test
```

```bash packageManager="bun"
bun x intlayer content test
```

## 别名：

- `npx intlayer test`

按字典键列出每个已配置语言环境中缺失的翻译。缺少必需语言环境时以代码 1 退出。

## 示例输出：

```bash
pnpm intlayer content test
Missing translations:
 - home-page                      - tr         - src/components/HomePage/homePage.content.ts
 - server-component               - es, tr     - src/components/ServerComponent/serverComponent.content.ts
 - client-component               - pl, tr     - src/components/ClientComponent/clientComponent.content.ts
Locales: en, ru, ja, fr, ko, zh, es, de, ar, it, en-GB, pt, hi, tr, pl
Required locales: en
Missing locales: pl, tr, es
Missing required locales: -
Total missing locales: 3
Total missing required locales: 0
```

## 参数：

**配置选项：**

- **`--env`**：指定环境（例如，`development`，`production`）。
- **`--env-file [envFile]`**：提供自定义环境文件以加载变量。
- **`--base-dir`**：指定项目的基础目录。

  > 示例：`npx intlayer content test --base-dir ./src --env-file .env.production.local`

- **`--no-cache`**：禁用缓存。

  > 示例：`npx intlayer test --no-cache`

- **`--ci`**：在 monorepo 的每个 Intlayer 项目中执行该命令（在项目目录内运行时仅处理当前项目）。可通过 `INTLAYER_PROJECT_CREDENTIALS`（将项目路径映射到 `{ "clientId", "clientSecret" }` 的 JSON 对象）为每个项目注入凭据。

  > 示例：`npx intlayer test --ci`

**准备选项：**

- **`--build`**：在测试之前构建字典以确保内容是最新的。设置为 true 将强制构建，false 将跳过构建，undefined 将允许使用构建缓存。

**日志选项：**

- **`--verbose`**：启用详细日志以便调试。（CLI 默认启用）

  > 示例：`npx intlayer content test --verbose`

## 示例：

```bash packageManager="npm"
npx intlayer content test --verbose
```

```bash packageManager="yarn"
yarn intlayer content test --verbose
```

```bash packageManager="pnpm"
pnpm intlayer content test --verbose
```

```bash packageManager="bun"
bun x intlayer content test --verbose
```
