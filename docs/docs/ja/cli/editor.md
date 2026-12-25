---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer editor：ビジュアルエディターのコマンド"
description: "CLI から Intlayer ビジュアルエディターを起動・設定し、実行中のアプリケーション上でコンテンツをその場で編集します。"
keywords:
  - エディター
  - ビジュアルエディター
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - editor
author: aymericzip
---

# エディターコマンド

`editor` コマンドは `intlayer-editor` コマンドをラップします。

> インストール済みの `intlayer-editor` パッケージを実行します。未インストールの場合は、CLI が自身と同じバージョンを `bun x` または `npx` で実行します。（詳細は [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md) を参照）

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)

```json fileName="package.json"
"scripts": {
  "intlayer:editor:start": "npx intlayer editor start --with 'next dev --turbopack'"
}
```
