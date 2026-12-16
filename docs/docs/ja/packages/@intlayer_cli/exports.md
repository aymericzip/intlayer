---
createdAt: 2026-01-21
updatedAt: 2026-12-16
priority: 5
title: "@intlayer/cli パッケージドキュメント"
description: Intlayer 用の CLI ツール。辞書のビルドや監査用コマンドを提供します。
keywords:
  - "@intlayer/cli"
  - cli
  - tools
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - "@intlayer/cli"
  - exports
history:
  - version: 10.0.0
    date: 2026-12-16
    changes: "`intlayer-cli` を削除、CLI は `@intlayer/cli` で提供"
  - version: 8.0.0
    date: 2026-01-21
    changes: "すべてのエクスポートに関するドキュメントを統一"
author: aymericzip
---

# @intlayer/cli パッケージ

`@intlayer/cli` パッケージは、Intlayer の辞書と設定を管理するための一連のコマンドを提供します。

## インストール

```bash packageManager="npm"
npm install @intlayer/cli
```

```bash packageManager="yarn"
yarn add @intlayer/cli
```

```bash packageManager="pnpm"
pnpm add @intlayer/cli
```

```bash packageManager="bun"
bun add @intlayer/cli
```

> `intlayer` パッケージがすでにインストールされている場合、CLIは自動的にインストールされます。このステップはスキップできます。

## エクスポート

### CLI コマンド（関数）

このパッケージは CLI コマンドを実装する関数をエクスポートしており、Intlayer の操作をプログラムからトリガーできます。

インポート:

```tsx
import { build } from "@intlayer/cli";
```

| 関数                      | 説明                                       |
| ------------------------- | ------------------------------------------ |
| `build`                   | Intlayer の辞書をビルドします。            |
| `liveSync`                | 辞書をリアルタイムで同期します。           |
| `pull`                    | リモートソースから辞書を取得します。       |
| `push`                    | リモートソースへ辞書を送信します。         |
| `testMissingTranslations` | 辞書に対してテストを実行します。           |
| `fill`                    | AI を使って辞書の欠落翻訳を補完します。    |
| `reviewDoc`               | 国際化向けのドキュメントをレビューします。 |
| `translateDoc`            | AIを使用してドキュメントを翻訳します。     |
