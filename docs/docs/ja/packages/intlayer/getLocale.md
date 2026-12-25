---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: getLocale 関数ドキュメント | intlayer
description: "getLocale でリクエストの cookie やヘッダーからロケールを検出し、見つからなければデフォルトロケールにフォールバックします。"
keywords:
  - getLocale
  - 翻訳
  - Intlayer
  - intlayer
  - 国際化
  - ドキュメント
slugs:
  - doc
  - packages
  - intlayer
  - getLocale
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "初版作成"
author: aymericzip
---

# getLocale 関数ドキュメント

`getLocale` 関数はリクエストのロケールを検出します。保存されたロケール（cookie またはヘッダー）、次に `Accept-Language` を読み、最後にデフォルトロケールにフォールバックします。URL やパスからロケールを読むには [`getLocaleFromPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/intlayer/exports.md) を使用します。

## 使用例

```ts
import { getLocale } from "intlayer";

const locale = await getLocale({
  getHeader: (name) => request.headers.get(name),
});

// Output: 'fr'
```

## パラメータ

| パラメータ  | 型                                              | 説明                                                     |
| ----------- | ----------------------------------------------- | -------------------------------------------------------- |
| `getHeader` | `(name: string) => string \| null \| undefined` | 名前を指定してリクエストヘッダーを読み取ります。任意。   |
| `getCookie` | `(name: string) => string \| null \| undefined` | 名前を指定してリクエストの cookie を読み取ります。任意。 |

## 戻り値

検出されたロケール、またはデフォルトロケールに解決される `Promise`。
