---
createdAt: 2025-12-30
updatedAt: 2026-12-25
priority: 5
title: "intlayer projects list：Intlayer プロジェクトを探す"
description: ディレクトリまたは git リポジトリ内のすべての Intlayer プロジェクトを一覧表示する方法を学びます。
keywords:
  - 一覧
  - プロジェクト
  - CLI
  - Intlayer
  - Git
slugs:
  - doc
  - concept
  - cli
  - list-projects
history:
  - version: 7.5.12
    date: 2026-01-06
    changes: "list projects コマンドに絶対パス出力オプションを追加"
author: aymericzip
---

# Intlayer プロジェクトを一覧表示

```bash packageManager="npm"
npx intlayer projects list
```

```bash packageManager="yarn"
yarn intlayer projects list
```

```bash packageManager="pnpm"
pnpm intlayer projects list
```

```bash packageManager="bun"
bun x intlayer projects list
```

モノレポ、ワークスペース、git リポジトリ内で、Intlayer の設定ファイルを含むすべてのディレクトリを一覧表示します。

## エイリアス:

- `npx intlayer projects-list`
- `npx intlayer pl`

## 引数:

- **`--base-dir [path]`**: 検索を開始する基準ディレクトリを指定します。デフォルトは現在の作業ディレクトリです。

  > 例: `npx intlayer projects list --base-dir /path/to/workspace`

- **`--git-root`**: ベースディレクトリではなく git ルートディレクトリから検索します。モノレポや git リポジトリ内のすべての Intlayer プロジェクトを見つけるのに便利です。

  > 例: `npx intlayer projects list --git-root`

- **`--json`**: 結果をフォーマットされたテキストではなくJSONとして出力します。スクリプト作成やプログラムからのアクセスに便利です。

  > 例: `npx intlayer projects list --json`

- **`--absolute`**: `--json` 使用時、相対パスではなく絶対パスを出力します。`projects-list` / `pl` でのみ使用できます。

  > 例: `npx intlayer projects-list --json --absolute`

## 動作方法:

コマンドは指定したディレクトリ（`--git-root` が使用された場合は git ルート）内で Intlayer の設定ファイルを検索します。次の設定ファイルパターンを探します:

- `intlayer.config.ts`
- `intlayer.config.js`
- `intlayer.config.json`
- `intlayer.config.json5`
- `intlayer.config.jsonc`
- `intlayer.config.cjs`
- `intlayer.config.mjs`
- `.intlayerrc`

これらのファイルのいずれかを含む各ディレクトリは Intlayer プロジェクトと見なされ、出力に一覧表示されます。

## 例:

### 現在のディレクトリ内のプロジェクトを一覧表示:

```bash packageManager="npm"
npx intlayer projects list
```

```bash packageManager="yarn"
yarn intlayer projects list
```

```bash packageManager="pnpm"
pnpm intlayer projects list
```

```bash packageManager="bun"
bun x intlayer projects list
```

### 特定ディレクトリ内のプロジェクトを一覧表示:

```bash packageManager="npm"
npx intlayer projects list --base-dir ./packages
```

```bash packageManager="yarn"
yarn intlayer projects list --base-dir ./packages
```

```bash packageManager="pnpm"
pnpm intlayer projects list --base-dir ./packages
```

```bash packageManager="bun"
bun x intlayer projects list --base-dir ./packages
```

### Git リポジトリ内のすべてのプロジェクトを一覧表示:

```bash packageManager="npm"
npx intlayer projects list --git-root
```

```bash packageManager="yarn"
yarn intlayer projects list --git-root
```

```bash packageManager="pnpm"
pnpm intlayer projects list --git-root
```

```bash packageManager="bun"
bun x intlayer projects list --git-root
```

### ショートカットエイリアスを使う:

```bash packageManager="npm"
npx intlayer pl --git-root
```

```bash packageManager="yarn"
yarn intlayer pl --git-root
```

```bash packageManager="pnpm"
pnpm intlayer pl --git-root
```

```bash packageManager="bun"
bun x intlayer pl --git-root
```

### JSONとして出力:

```bash packageManager="npm"
npx intlayer projects list --json
```

```bash packageManager="yarn"
yarn intlayer projects list --json
```

```bash packageManager="pnpm"
pnpm intlayer projects list --json
```

```bash packageManager="bun"
bun x intlayer projects list --json
```

## 出力例:

### フォーマットされた出力:

```bash
$ npx intlayer projects list --git-root

Found 3 Intlayer project(s):

  - /Users/user/workspace/packages/app
  - /Users/user/workspace/packages/admin
  - /Users/user/workspace/packages/shared
```

### JSON出力:

```bash
$ npx intlayer projects list --json

["packages/admin","packages/app","packages/shared"]
```

## ユースケース:

- **Monorepo management**: モノレポ構成内のすべての Intlayer プロジェクトを検出する
- **Project discovery**: ワークスペース内の Intlayer 対応プロジェクトを見つける
- **CI/CD**: 自動化ワークフロー内で Intlayer プロジェクトを検証する
- **ドキュメント**: Intlayer を使用しているすべてのプロジェクトを一覧表示するドキュメントを生成する

テキスト出力は絶対パスを表示します。`--json` は、`--absolute` を指定しない限り、検索ディレクトリからの相対パスを返します。
