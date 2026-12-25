---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer configuration：設定の取得とプッシュ"
description: "Intlayer CLI で解決済みの設定を表示し、Intlayer Studio にプッシュして、ダッシュボードとプロジェクトを同期させます。"
keywords:
  - 設定
  - コンフィグ
  - CLI
  - Intlayer
  - Studio
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "`system` のフォルダを置き換える `system.dir` を記載。`configuration migrate` で `codeDir` と `excludedPath` をコンテンツルールの `code` と `exclude` に変換。`configuration migrate` で `content`、`compiler`、`dictionary.fill`、sync プラグインをコンテンツルールに変換し、`configuration explain` を追加。`configuration migrate` コマンドを追加"
author: aymericzip
---

# 設定の管理

## 設定の取得

`configuration get` コマンドは、ロケール設定を含む解決済みの Intlayer 設定を表示します。セットアップの確認に使います。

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

`configuration push` コマンドは、設定を Intlayer Studio とエディターにアップロードします。feature flags とデータベーステーブルがあれば、それらも送信します。Intlayer Visual Editor でリモート辞書を使うには、このコマンドが必要です。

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

- **`--env`**: 環境を指定します（例：`development`、`production`）。`--env staging` を指定すると、設定は `staging` [環境](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/projects.md#use-environments)にのみ保存されます。デフォルトではプロジェクト自体が更新されます。
- **`--env-file`**: 変数を読み込むためのカスタム環境ファイルを指定します。
- **`--base-dir`**: プロジェクトのベースディレクトリを指定します。
- **`--verbose`**: デバッグのために詳細なログ出力を有効にします。（CLIではデフォルトでtrue）
- **`--no-cache`**: キャッシュを無効にします。
- **`--ci`**: モノレポ内のすべての Intlayer プロジェクトでコマンドを実行します（プロジェクトディレクトリ内から実行した場合はそのプロジェクトのみ）。プロジェクトごとの資格情報は、プロジェクトパスを `{ "clientId", "clientSecret" }` に対応付ける JSON オブジェクト `INTLAYER_PROJECT_CREDENTIALS` から挿入できます。
- **`--dry-run`**: データベーステーブルの変更を適用せずに報告します。設定と feature flags はプッシュされません。
- **`--force`**: 互換性のないテーブル変更を適用します。新しいスキーマを満たさないレコードは無効としてマークされます。

プッシュするとプロジェクトが Intlayer Studio に接続され、チームで辞書を管理できます。

## 設定の移行

`configuration migrate` コマンドは、設定ファイルの v9 のキーを v10 の場所に移動します。ファイルをその場で編集し、`process.env` の参照やコメントも含めて各値を書かれたとおりに保ちます。TypeScript、JavaScript、JSON（`.json`、`.jsonc`、`.json5`、`.intlayerrc`）のファイルを読み込み、プロジェクト配下の workspace のファイルも移行します。

v9 からの場合は、代わりに `npx intlayer@latest upgrade` を実行してください：パッケージを更新してから、この移行を実行します。

- マイグレーションは `cms` を `studio` に、`liveSync` を `liveContent` に名前変更します。両方のセクションがある場合は、手動でマージできるようそのまま残します。
- `build.outputFormat` は `system` に移動します。`content`、`build`、`system` にある `codeDir` と `excludedPath` は、コンテンツルールの `code` と `exclude` になります：プロジェクト外のコードのディレクトリだけがルールになり、それ以外はプロジェクトが常に読み込まれるため削除されます。
- `system` のフォルダ（`dictionariesDir`、`mainDir`、`cacheDir`…）は、同じ親を共有する場合は `system.dir` になり、デフォルト値のままなら削除されます。
- `editor` のキーは `auth`、`studio`、`liveContent` に移動します。
- `content.contentDir`、`compiler.output`、`compiler.dictionaryKeyPrefix`、`dictionary.fill` は[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)になります。`watch` と `formatCommand` は `build` に移動します。
- `syncJSON`、`syncPO`、`loadJSON`、`loadPO` プラグインはコンテンツルールになり、その import は削除され、アンインストールすべきパッケージが一覧表示されます。`format: 'icu'` は、`next-intl`、`react-intl`、`lingui` のうち 1 つだけがインストールされている場合、それに置き換わります。
- 実行時に計算される `contentDir` など、変換できないものはそのまま残され、理由とともに報告されます。

`content` のない設定には何も追加されません：デフォルトですべての `.content.*` ファイルが読み込まれます。コマンドを再実行しても何も変わりません。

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

- **`--file`**：移行する設定ファイル。ベースディレクトリからの相対パスで、たとえば preset（デフォルト：プロジェクトとその workspace の設定ファイル）。
- **`--dry-run`**：ファイルを書き込まずに変更内容を一覧表示します。
- **`--base-dir`**: プロジェクトのベースディレクトリを指定します。

## ファイルを説明する

`configuration explain` コマンドは、コンポーネントやコンテンツファイルにどの[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)が適用されるか、除外されたルールとその理由、コンテンツの書き込み先を表示します。ルールは順序ではなく精度で選ばれます：2 つのルールが重なるときに使ってください。

```bash packageManager="npm"
npx intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="yarn"
yarn intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="pnpm"
pnpm intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="bun"
bun x intlayer configuration explain src/pages/home/Hero.tsx
```

```text
src/pages/home/Hero.tsx (component)
Rules:
  ✓ content[1]: src/pages/home/**/*.tsx
  - content[0]: src/**/*.tsx (less precise)
  - fallback rule: **/* (the fallback rule applies last)
Dictionary key: hero
Content written to:
  locales/en/home.json (en)
  locales/fr/home.json (fr)
```

メッセージファイルの場合は、そのルール、メッセージの構文、各トップレベルキーが辞書かどうかを表示します。

## 引数:

- **`<file>`**：コンポーネントまたはコンテンツファイル。ベースディレクトリからの相対パス。
- **`--base-dir`**: プロジェクトのベースディレクトリを指定します。
