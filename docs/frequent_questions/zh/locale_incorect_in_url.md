---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: 从 URL 获取的语言环境不正确
description: "修复 Next.js 中从 URL 读取到错误语言的问题（例如得到「about」而不是「en」），使用 Intlayer 预期的 [locale] 目录结构。"
keywords:
  - locale
  - url
  - intlayer
  - next.js
  - vite
  - framework
  - middleware
  - configuration
  - prefixDefault
  - noPrefix
slugs:
  - frequent-questions
  - locale-incorect-in-url
author: aymericzip
---

# 从 URL 获取的语言环境不正确

## 问题描述

当尝试从 URL 访问语言环境参数时，可能会遇到语言环境值不正确的问题：

```js
const { locale } = await params;
console.log(locale); // 返回 "about" 而不是预期的语言环境
```

## 解决方案

### 1. 验证文件结构

确保你的 Next.js 应用路由路径遵循以下结构：

```bash
src/app/[locale]/about/page.tsx
```

### 2. 检查中间件配置

该问题通常发生在中间件不存在或未被触发时。中间件文件应位于：

```bash
src/proxy.ts      # Next.js 16+
src/middleware.ts # Next.js 15 and below
```

在默认的 `prefix-no-default` 模式下，该中间件重写不带前缀的路由。例如，它会在内部把 `/about` 重写为 `/en/about`。

### 3. 基于配置的 URL 模式

#### 默认配置（`routing.mode: 'prefix-no-default'`）

- 英文: `/about`
- 法文: `/fr/about`
- 西班牙文: `/es/about`

#### 使用 `routing.mode: 'prefix-all'`

- 英文: `/en/about`
- 法文: `/fr/about`
- 西班牙文: `/es/about`

#### 使用 `routing.mode: 'no-prefix'`

- 英文: `/about`
- 法文: `/about`
- 西班牙文: `/about`

有关这些配置选项的更多详细信息，请参阅[配置文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)。
