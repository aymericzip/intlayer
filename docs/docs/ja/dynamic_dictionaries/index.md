---
createdAt: 2026-06-12
updatedAt: 2026-12-25
priority: 8
title: "動的辞書：コレクションとバリアント"
description: Intlayer の動的辞書機能（コレクションとバリアント）の概要。柔軟でランタイム駆動の i18n コンテンツを構築するために。
keywords:
  - 動的辞書
  - コレクション
  - バリアント
  - Intlayer
  - 国際化
slugs:
  - doc
  - concept
  - dynamic-dictionaries
history:
  - version: 9.10.0
    date: 2026-12-07
    changes: "ビルド最適化と読み込み時の動作を追加"
  - version: 9.1.0
    date: 2026-06-26
    changes: "動的レコードをバリアントに統合、`variant` が文字列またはオブジェクトを受け取るようになりました"
  - version: 9.0.0
    date: 2026-06-12
    changes: "動的辞書機能のリリース"
author: aymericzip
---

# 動的辞書

2 つのトップレベルのメタデータフィールドにより、1 つのキーが複数の静的辞書を持てます。ラッパー関数は不要で、コンテンツファイルに宣言します。

| 機能                                                                                                              | メタデータフィールド                        | `useIntlayer` のセレクター                          |
| ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------- | --------------------------------------------------- |
| [コレクション](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/collections.md) | `item: N`                                   | `{ item: N }`                                       |
| [バリアント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/variants.md)      | `variant: "name"` _または_ `variant: { … }` | `{ variant: "name" }` _または_ `{ variant: { … } }` |

どちらもロケール引数と併用でき、`importMode` による遅延読み込みに対応します。

## どちらをいつ使うか

- **コレクション**：別々のファイルで管理される順序付きの項目リスト（FAQ 項目、ブログ記事、商品）。
- **バリアント**：名前付きまたは構造化されたコンテンツの代替:
  - A/B テスト、季節バナー、フィーチャーフラグ向けの**文字列**バリアント。
  - Studio レコード、ユーザー固有のコピー、またはフィールドの集合でアドレス指定される任意のコンテンツ向けの**オブジェクト**バリアント（旧「動的レコード」）。

> レコードキー型コンテンツ用の以前の `meta` フィールドは `variant` に統合されました。`variant` に**オブジェクト**を渡します。

## セレクターの曖昧性解消

キーは両方を宣言できます (例: 各アイテムにバリアントがあるコレクション)。解決順序:

```
variant → item
```

したがって、variant × item キーでの `{ variant: "promo" }` はすべての promo 項目を配列として返し、`{ item: 2 }` を追加すると単一のエントリに絞り込まれます。
