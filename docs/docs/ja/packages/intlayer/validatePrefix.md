---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: validatePrefix 関数のドキュメント | intlayer
description: "validatePrefix で URL セグメントが Intlayer の設定上有効なロケールプレフィックスかを確認します。"
keywords:
  - validatePrefix
  - 翻訳
  - Intlayer
  - intlayer
  - 国際化
  - ドキュメント
slugs:
  - doc
  - packages
  - intlayer
  - validatePrefix
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Init doc"
author: aymericzip
---

# validatePrefix 関数のドキュメント

`validatePrefix` 関数は、URL セグメントが設定上有効なロケールプレフィックスかを確認します。

## 使用例

```ts
import { validatePrefix } from "intlayer";

validatePrefix("fr");
// 出力: { isValid: true, localePrefix: "fr" }

validatePrefix("de");
// 出力: { isValid: false, localePrefix: undefined }
```

## パラメータ

| パラメーター | 型       | 説明                                                                                                                  |
| ------------ | -------- | --------------------------------------------------------------------------------------------------------------------- |
| `locale`     | `string` | 確認するセグメント（スラッシュなし、`'fr'`）。任意の第 2 引数で `locales`、`defaultLocale`、`mode` を上書きできます。 |

## 戻り値

オブジェクト `{ isValid, localePrefix }`。`no-prefix` と `search-params` モード、およびロケールコードの形式でないセグメントでは、`isValid` は常に `true` です。
