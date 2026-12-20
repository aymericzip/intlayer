---
createdAt: 2024-08-11
updatedAt: 2026-12-19
priority: 5
title: "intlayer extract：コンポーネントから文字列を抽出"
description: コンポーネントの近くに .content ファイルを作成して、コンポーネントから文字列を抽出する方法を学びます。
keywords:
  - 抽出
  - コンポーネント
  - 移行
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - extract
author: aymericzip
---

# 文字列の抽出

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

このコマンドはコードファイルを解析し、コンポーネントから文字列を抽出してコンポーネント近くの .content ファイルに保存します。対話式のファイル選択または特定ファイルの指定をサポートします。

## エイリアス:

- `npx intlayer ext`

## 引数:

**ファイル選択オプション:**

- **`-f, --file [files...]`**: 抽出する特定のファイルのリスト。指定しない場合、CLIは一致するファイル（`**/*.{tsx,jsx,vue,svelte,ts,js}`）をスキャンし、抽出するファイルを選択するようプロンプトを表示します。

  > 例: `npx intlayer extract -f src/components/MyComponent.tsx`

- **`--code-only`**: コンポーネントのコードのみを抽出する（コンテンツ宣言は書き込まない）。

  > 例: `npx intlayer extract --code-only`

- **`--declaration-only`**: コンテンツ宣言のみを生成する（コンポーネントの書き換えは行わない）。

  > 例: `npx intlayer extract --declaration-only`

- **`--check`**: 何も書き込まず、テキストが辞書にない場合、または `compiler.saveComponents` でコンポーネントに残っている場合に終了コード 1 で終了します。CI 向けです。

  > 例: `npx intlayer extract --check`

**設定オプション:**

- **`--base-dir`**: プロジェクトのベースディレクトリを指定します。
- **`--env`**: 環境を指定します。
- **`--env-file`**: カスタムの環境ファイルを指定します。
- **`--verbose`**: 詳細なログ出力を有効にします。
- **`--ci`**: モノレポ内のすべての Intlayer プロジェクトでコマンドを実行します（プロジェクトディレクトリ内から実行した場合はそのプロジェクトのみ）。プロジェクトごとの資格情報は、プロジェクトパスを `{ "clientId", "clientSecret" }` に対応付ける JSON オブジェクト `INTLAYER_PROJECT_CREDENTIALS` から挿入できます。
