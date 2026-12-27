---
createdAt: 2026-01-30
updatedAt: 2026-12-25
priority: 5
title: intlayer AdonisJS ミドルウェアドキュメント | adonis-intlayer
description: "AdonisJS 向け intlayer ミドルウェアは、ユーザーのロケールを検出し、リクエストコンテキストを通じて翻訳関数を提供します。"
keywords:
  - intlayer
  - adonisjs
  - middleware
  - Intlayer
  - 国際化
  - ドキュメント
slugs:
  - doc
  - packages
  - adonis-intlayer
  - intlayer
history:
  - version: 8.0.0
    date: 2026-01-30
    changes: "初期ドキュメント"
author: aymericzip
---

# intlayer AdonisJS ミドルウェアドキュメント

AdonisJS 用の `intlayer` ミドルウェアは、ユーザーのロケールを検出し、リクエストコンテキストを通じて翻訳機能を提供します。また、リクエストフロー内でのグローバルな翻訳関数の使用を可能にします。

## 使用方法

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

## 説明

ミドルウェアは以下のタスクを実行します：

1. **ロケール検出**: リクエスト（ヘッダー、クッキーなど）を分析して、ユーザーの優先ロケールを決定します。
2. **コンテキスト設定**: リクエストコンテキストにロケール情報を設定します。

> 注: ミドルウェアは `ctx.request.cookie()` と `ctx.request.plainCookie()` でクッキーを読み取るため、追加のパッケージは不要です。
