---
createdAt: 2024-08-11
updatedAt: 2026-12-19
priority: 5
title: "intlayer configuration：設定の取得とプッシュ"
description: "Intlayer CLI で解決済みの設定を表示し、Intlayer CMS にプッシュして、ダッシュボードとプロジェクトを同期させます。"
keywords:
  - 設定
  - コンフィグ
  - CLI
  - Intlayer
  - CMS
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`configuration migrate` コマンドを追加"
author: aymericzip
---

# 設定の管理

## 設定の取得

`configuration get` コマンドは、Intlayerの現在の設定、特にロケール設定を取得します。これはセットアップの確認に役立ちます。

```bash packageManager="npm"
npx intlayer configuration get
```

```bash packageManager="yarn"
yarn intlayer configuration get
```

```bash packageManager="pnpm"
pnpm intlayer configuration get
```

```bash packageManager="bun"
bun x intlayer configuration get
```

## エイリアス:

- `npx intlayer config get`
- `npx intlayer conf get`

## 引数:

- **`--env`**: 環境を指定します（例：`development`、`production`）。
- **`--env-file`**: 変数を読み込むためのカスタム環境ファイルを指定します。
- **`--base-dir`**: プロジェクトのベースディレクトリを指定します。
- **`--verbose`**: デバッグのために詳細なログ出力を有効にします。（CLIではデフォルトでtrue）
- **`--no-cache`**: キャッシュを無効にします。
- **`--ci`**: モノレポ内のすべての Intlayer プロジェクトでコマンドを実行します（プロジェクトディレクトリ内から実行した場合はそのプロジェクトのみ）。プロジェクトごとの資格情報は、プロジェクトパスを `{ "clientId", "clientSecret" }` に対応付ける JSON オブジェクト `INTLAYER_PROJECT_CREDENTIALS` から挿入できます。

## 設定のプッシュ

`configuration push` コマンドは、設定をIntlayer CMSおよびエディターにアップロードします。このステップは、Intlayer Visual Editorで遠隔辞書を使用可能にするために必要です。

```bash packageManager="npm"
npx intlayer configuration push
```

```bash packageManager="yarn"
yarn intlayer configuration push
```

```bash packageManager="pnpm"
pnpm intlayer configuration push
```

```bash packageManager="bun"
bun x intlayer configuration push
```

## エイリアス:

- `npx intlayer config push`
- `npx intlayer conf push`

## 引数:

- **`--env`**: 環境を指定します（例：`development`、`production`）。
- **`--env-file`**: 変数を読み込むためのカスタム環境ファイルを指定します。
- **`--base-dir`**: プロジェクトのベースディレクトリを指定します。
- **`--verbose`**: デバッグのために詳細なログ出力を有効にします。（CLIではデフォルトでtrue）
- **`--no-cache`**: キャッシュを無効にします。
- **`--ci`**: モノレポ内のすべての Intlayer プロジェクトでコマンドを実行します（プロジェクトディレクトリ内から実行した場合はそのプロジェクトのみ）。プロジェクトごとの資格情報は、プロジェクトパスを `{ "clientId", "clientSecret" }` に対応付ける JSON オブジェクト `INTLAYER_PROJECT_CREDENTIALS` から挿入できます。

設定をプッシュすることで、プロジェクトはIntlayer CMSと完全に統合され、チーム間での辞書管理がシームレスに行えるようになります。

## 設定の移行

`configuration migrate` コマンドは、設定ファイル内の v9 のキーを v10 の場所に移動します: `editor` から `auth`、`cms`、`liveSync` へ。ファイルをその場で編集し、`process.env` の参照も含めて各値を書かれたまま保持します。`npx intlayer upgrade` はこのコマンドを自動で実行します。

```bash packageManager="npm"
npx intlayer configuration migrate
```

```bash packageManager="yarn"
yarn intlayer configuration migrate
```

```bash packageManager="pnpm"
pnpm intlayer configuration migrate
```

```bash packageManager="bun"
bun x intlayer configuration migrate
```

## エイリアス:

- `npx intlayer config migrate`
- `npx intlayer conf migrate`

## 引数:

- **`--file`**: 移行する設定ファイル。ベースディレクトリからの相対パスで、preset などを指定します (デフォルト: `intlayer.config.*`)。
- **`--dry-run`**: ファイルを書き込まずに、移動するキーを一覧表示します。
- **`--base-dir`**: プロジェクトのベースディレクトリを指定します。
