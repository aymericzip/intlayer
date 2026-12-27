---
createdAt: 2026-01-30
updatedAt: 2026-12-25
priority: 5
title: intlayer AdonisJS 中间件文档 | adonis-intlayer
description: "AdonisJS 的 intlayer 中间件会检测用户语言，并通过请求上下文提供翻译函数。"
keywords:
  - intlayer
  - adonisjs
  - 中间件
  - Intlayer
  - 国际化
  - 文档
slugs:
  - doc
  - packages
  - adonis-intlayer
  - intlayer
history:
  - version: 8.0.0
    date: 2026-01-30
    changes: "初始文档"
author: aymericzip
---

# intlayer AdonisJS 中间件文档

用于 AdonisJS 的 `intlayer` 中间件检测用户的语言区域，并通过请求上下文提供翻译函数。它还允许在请求流中使用全局翻译函数。

## 用法

```ts fileName="start/kernel.ts"
router.use([() => import("adonis-intlayer/middleware")]);
```

```ts fileName="start/routes.ts"
import router from "@adonisjs/core/services/router";
import { t } from "adonis-intlayer";

router.get("/", async () => {
  return t({
    en: "Hello",
    fr: "Bonjour",
  });
});
```

## 描述

该中间件执行以下任务：

1. **语言区域检测**：它分析请求（标头、cookie 等）以确定用户的首选语言区域。
2. **上下文设置**：它使用语言区域信息填充请求上下文。

> 注意：中间件通过 `ctx.request.cookie()` 和 `ctx.request.plainCookie()` 读取 cookie，无需额外的包。
