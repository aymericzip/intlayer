---
createdAt: 2024-08-11
updatedAt: 2026-12-20
priority: 5
title: "intlayer push：辞書を Studio にプッシュ"
description: "ローカルの Intlayer 辞書をビジュアルエディターと Studio にアップロードし、翻訳者やコンテンツ担当者が編集できるようにします。"
keywords:
  - プッシュ
  - 辞書
  - CLI
  - Intlayer
  - エディター
  - Studio
slugs:
  - doc
  - concept
  - cli
  - push
author: aymericzip
---

# 辞書のプッシュ

```bash packageManager="npm"
npx intlayer dictionary push
```

```bash packageManager="yarn"
yarn intlayer dictionary push
```

```bash packageManager="pnpm"
pnpm intlayer dictionary push
```

```bash packageManager="bun"
bun x intlayer dictionary push
```

[intlayer editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)がインストールされている場合、辞書をエディターにプッシュすることもできます。このコマンドにより、辞書を[エディター](https://studio.intlayer.org/)で利用可能にします。これにより、チームと辞書を共有し、アプリケーションのコードを編集せずにコンテンツを編集できます。

- [intlayer editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)

## エイリアス:

- `npx intlayer dictionaries push`
- `npx intlayer dictionary push`
- `npx intlayer dic push`

## 引数:

**辞書オプション:**

- **`-d`, `--dictionaries`**: プルする辞書のID。指定しない場合はすべての辞書がプッシュされます。

  > 例: `npx intlayer dictionary push -d my-dictionary-id my-other-dictionary-id`

- **`--dictionary`**: プルする辞書のID（--dictionariesのエイリアス）。

  > 例: `npx intlayer dictionary push --dictionary my-dictionary-id my-other-dictionary-id`

**設定オプション:**

- **`--base-dir`**: プロジェクトのベースディレクトリを指定します。intlayerの設定を取得するために、コマンドはベースディレクトリ内の `intlayer.config.{ts,js,json,cjs,mjs}` ファイルを探します。

  > 例: `npx intlayer dictionary push --env-file .env.production.local`

- **`--no-cache`**: キャッシュを無効にします。

  > 例: `npx intlayer build --no-cache`

- **`--ci`**: モノレポ内のすべての Intlayer プロジェクトでコマンドを実行します（プロジェクトディレクトリ内から実行した場合はそのプロジェクトのみ）。プロジェクトごとの資格情報は、プロジェクトパスを `{ "clientId", "clientSecret" }` に対応付ける JSON オブジェクト `INTLAYER_PROJECT_CREDENTIALS` から挿入できます。

  > 例: `npx intlayer push --ci`

**環境変数オプション:**

- **`--env`**: 環境を指定します（例: `development`、`production`）。intlayerの設定ファイルで環境変数を使用している場合に便利です。
- **`--env-file`**: 変数を読み込むためのカスタム環境ファイルを指定します。intlayerの設定ファイルで環境変数を使用している場合に便利です。

  > 例: `npx intlayer dictionary push --env-file .env.production.local`

  > 例: `npx intlayer dictionary push --env production`

**出力オプション:**

- **`-r`, `--delete-locale-dictionary`**: 辞書がプッシュされた後にロケールディレクトリを削除するかどうかの質問をスキップし、ディレクトリを削除します。デフォルトでは、辞書がローカルに定義されている場合、遠隔の辞書内容を上書きします。

  > 例: `npx intlayer dictionary push -r`

  > 例: `npx intlayer dictionary push --delete-locale-dictionary`

- **`-k`, `--keep-locale-dictionary`**: 辞書がプッシュされた後にロケールディレクトリを削除するかどうかの質問をスキップし、ディレクトリを保持します。デフォルトでは、辞書がローカルに定義されている場合、遠隔の辞書内容を上書きします。

  > 例: `npx intlayer dictionary push -k`

  > 例: `npx intlayer dictionary push --keep-locale-dictionary`

**ログオプション:**

- **`--verbose`**: デバッグのために詳細なログを有効にします。（CLIではデフォルトでtrue）

**ログオプション:**

- **`--verbose`**: デバッグのために詳細なログ出力を有効にします。（CLIではデフォルトでtrue）

**Gitオプション:**

- **`--git-diff`**: ベース（デフォルトは `origin/main`）から現在のブランチ（デフォルトは `HEAD`）への変更を含む辞書のみを対象に実行します。
- **`--git-diff-base`**: git diffのベース参照を指定します（デフォルトは `origin/main`）。
- **`--git-diff-current`**: git diffの現在の参照を指定します（デフォルトは `HEAD`）。
- **`--uncommitted`**: コミットされていない変更を含めます。
- **`--unpushed`**: プッシュされていない変更を含めます。
- **`--untracked`**: トラッキングされていないファイルを含めます。

  > 例: `npx intlayer dictionary push --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > 例: `npx intlayer dictionary push --uncommitted --unpushed --untracked`
