---
createdAt: 2025-03-17
updatedAt: 2026-12-26
priority: 6
title: 公式 VS Code 拡張機能
description: VS Code で Intlayer 拡張機能を使用して開発ワークフローを強化する方法を学びます。ローカライズされたコンテンツ間を素早く移動し、辞書を効率的に管理できます。
keywords:
  - VS Code 拡張機能
  - Intlayer
  - ローカリゼーション
  - 開発ツール
  - React
  - Next.js
  - JavaScript
  - TypeScript
slugs:
  - doc
  - vs-code-extension
history:
  - version: 10.0.0
    date: 2026-12-25
    changes: "互換性のある i18n ライブラリとキー名変更コマンドを追加"
  - version: 10.0.0
    date: 2026-12-25
    changes: "Intlayer タブに不足している翻訳を表示し、テキスト検索に対応"
  - version: 10.0.0
    date: 2026-12-23
    changes: "インストール済みの Intlayer のバージョンが拡張機能と互換性がない場合に警告を表示"
  - version: 7.3.0
    date: 2025-11-25
    changes: "コンテンツ抽出コマンドを追加"
  - version: 6.1.5
    date: 2025-09-30
    changes: "デモGIFを追加"
  - version: 6.1.0
    date: 2025-09-24
    changes: "環境選択セクションを追加"
  - version: 6.0.0
    date: 2025-09-22
    changes: "Intlayerタブ / Fill & Testコマンド追加"
  - version: 5.5.10
    date: 2025-06-29
    changes: "履歴を初期化"
author: aymericzip
---

# 公式 VS Code 拡張機能

## 概要

[**Intlayer**](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) は、プロジェクト内のローカライズされたコンテンツを扱う際の開発者体験を向上させるために設計された、**Intlayer** の公式 Visual Studio Code 拡張機能です。

- [拡張機能リンク](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)

![Intlayer VS Code 拡張機能](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vs_code_extension_demo.webp?raw=true)

## 機能

### コンテンツを抽出

React / Vue / Svelte / Angular コンポーネントからコンテンツを抽出します。一括でも、各行末の `Extract · Ignore` ヒントからテキストごとでも抽出できます。

![コンテンツを抽出](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_extract_content.webp?raw=true)

### 辞書の埋め込み

コンテンツファイルに不足している言語を AI で翻訳します。

![辞書を埋める](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_fill_active_dictionary.webp?raw=true)

### インスタントナビゲーション

キーにカーソルを合わせると翻訳を確認でき、クリックするとコンテンツファイルに移動します。

![コンポーネントとコンテンツファイル間の移動](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_navigation.webp?raw=true)

### キーの名前変更

辞書キーの上で `F2` を押すと、コンテンツファイルと、そのキーを使用しているすべてのコンポーネントで名前が変更されます。

![辞書キーの名前変更](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_rename_key.webp?raw=true)

### コンテンツ宣言ジェネレーター

さまざまな形式（TypeScript、ESM、CommonJS、JSON、JSONC、JSON5、Markdown、YAML）で辞書コンテンツファイルを作成します。

![コンテンツファイル作成](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_create_content_file.webp?raw=true)

### 辞書のテスト

翻訳漏れがないか辞書をテストします。

![辞書のテスト](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_test_missing_dictionary.webp?raw=true)

### 辞書を最新の状態に保つ

プロジェクトの最新コンテンツで辞書を常に最新の状態に保ちます。

![辞書の再構築](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_rebuild_dictionary.webp?raw=true)

### プロジェクトのスキャン

テキストがまだハードコードされているコンポーネントと、コードで一度も使われていない辞書を一覧表示します。

![未抽出のコンポーネントと未使用のコンテンツ](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_not_extracted.webp?raw=true)

## 互換性のある i18n ライブラリ

拡張機能を使うためにコードを書き直す必要はありません。Intlayer は以下の各ライブラリ向けにアダプターを提供しています。import と翻訳の呼び出しはそのままで、コンテンツは Intlayer が提供します。

![react-i18next のキーでのホバーと定義への移動](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_compat.webp?raw=true)

これらの呼び出しでは、行末のテキスト表示、ホバープレビュー、定義への移動、**Active File** の一覧、未使用コンテンツの検出が利用できます。

| ライブラリ                                                                                                  | アダプター                | 拡張機能が対応する呼び出し                                                                            |
| ----------------------------------------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------- |
| [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/i18next.md)                  | `@intlayer/i18next`       | `i18next.t('key')`, `i18next.getFixedT(lng, 'ns')`                                                    |
| [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/react-i18next.md)      | `@intlayer/react-i18next` | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/next-i18next.md)        | `@intlayer/next-i18next`  | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/next-intl.md)              | `@intlayer/next-intl`     | `useTranslations('ns')`, `await getTranslations('ns')`, `t('key')`                                    |
| [use-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/next-intl.md)               | `@intlayer/use-intl`      | `useTranslations('ns')`, `createTranslator({ namespace })`, `t('key')`                                |
| [react-intl (FormatJS)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/react-intl.md) | `@intlayer/react-intl`    | `intl.formatMessage({ id })`, `<FormattedMessage id="key" />`                                         |
| [vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/vue-i18n.md)                | `@intlayer/vue-i18n`      | `useI18n()`, `t('key')`, `$t('key')`, テンプレート内でも可                                            |
| [@nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/nuxtjs-i18n.md)         | `@intlayer/nuxtjs-i18n`   | `useI18n()`, `t('key')`                                                                               |
| [svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/svelte-i18n.md)          | `@intlayer/svelte-i18n`   | `$_('key')`, `$t('key')`, `$_({ id: 'key' })`                                                         |
| [ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/ngx-translate.md)      | `@intlayer/ngx-translate` | `translate.instant('key')`, `translate.get('key')`, `{{ 'key' \| translate }}`, `[translate]="'key'"` |
| [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/lingui.md)                    | `@intlayer/lingui`        | `useLingui()`, `` t`…` ``, `i18n._('id')`, `<Trans id="key" />`                                       |

これらのライブラリを Intlayer なしで使用しているプロジェクトを開くと、拡張機能がアダプターのセットアップを提案します。**Set up Intlayer** を選択すると `intlayer init` が実行されます。

## 使い方

### クイックナビゲーション

1. Intlayer または[互換性のある i18n ライブラリ](#互換性のある-i18n-ライブラリ)を使用しているプロジェクトを開きます。
2. 次のような `useIntlayer()` の呼び出しを見つけます。

   ```tsx
   const content = useIntlayer("app");
   ```

3. キー（例: `"app"`）を **Command-click**（macOSでは `⌘+Click`）、または **Ctrl+Click**（Windows/Linuxの場合）します。
4. VS Code は対応する辞書ファイル（例: `src/app.content.ts`）を自動的に開きます。

### Intlayer タブ（アクティビティバー）

翻訳が不足している辞書の確認と補完、キーやテキストによるコンテンツの検索を、専用のサイドタブで行えます。

![Intlayer タブ（アクティビティバー）](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_search_dictionary.webp?raw=true)

サイドタブを使って辞書を閲覧・管理します：

- アクティビティバーの Intlayer アイコンを開きます。バッジには、翻訳が不足している辞書の数が表示されます。
- **Actions** の先頭には Studio アカウントがあり、クリックするとログイン、Studio の表示、ログアウトができます。その下からは、すべての Intlayer コマンドを実行できます。コンテンツ（Fill、Review、Test、Build、Extract）、Studio（Pull、Push）、ツール、セットアップ（AI プロバイダー、MCP サーバー、agent skills、言語サーバー、lint ルール、CI など）があります。
- **Active File** には、開いているファイルが使用または宣言している辞書と、各フィールドのテキストが表示されます。フィールドをクリックすると宣言が開きます。ハードコードされたテキストがある場合は、ここから抽出できます。
- **Missing Translations** には、不完全な辞書と不足している言語が表示されます。不足している言語は警告として、`requiredLocales` に含まれる場合はエラーとして表示されます。
- **All Dictionaries** には、すべての辞書とその状態が表示されます。行にカーソルを合わせると翻訳のプレビューが表示され、クリックするとコンテンツファイルが開きます。エディターで開いているコンテンツファイルは選択状態になります。
- **Not Extracted** には、テキストがまだハードコードされているコンポーネントが表示されます。セクションを展開するとプロジェクトがスキャンされ、各行からコンポーネントを抽出できます。
- **Unused Content** には、コードで一度も使われていない辞書が表示されます。セクションを展開するとプロジェクトがスキャンされます。
- **All Dictionaries** の虫眼鏡（**Intlayer: Search Dictionaries**）を使うと、辞書をキーで、フィールドをアプリに表示されるテキストで検索できます。
- 行の杖アイコンをクリックすると、不足している翻訳が補完されます。行を右クリックすると、プルまたはプッシュできます。

### コマンドへのアクセス

コンテンツ辞書のビルド、プッシュ、プル、埋め込み、テストを簡単に行えます。

![コマンド一覧](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_list_commands.webp?raw=true)

コマンドは **コマンドパレット** からアクセスできます。

```sh
Cmd + Shift + P (macOS) / Ctrl + Shift + P (Windows/Linux)
```

- **辞書をビルド**
- **辞書をプッシュ**
- **辞書をプル**
- **辞書を埋める**
- **辞書をテスト**
- **辞書ファイルを作成**

### バージョンの互換性

拡張機能は Intlayer のメジャーバージョンに対応しています。プロジェクトが古いメジャーバージョンを使用している場合（例: v10 の拡張機能と Intlayer v9）、コンテンツファイルの形式、設定、言語サーバーが異なるため、拡張機能は 2 つのアクションを含む警告を表示します。

- **Run intlayer upgrade**：新しいバージョンの [`upgrade` コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/upgrade.md)をターミナルで実行します。パッケージをアップグレードした後、設定とコンテンツファイルを移行します。
- **Migration guide**：移行の際に経由する各メジャーバージョンのリリースノートを開きます。

このコマンドが移行するのは、1 つ前のメジャーバージョンのファイルのみです。v6 などのより古いバージョンからは、移行ガイドに順番に従ってください。アップグレードが完了しなかった場合も、拡張機能がガイドを案内します。

### 環境変数の読み込み

AI の API キーと、Intlayer のクライアント ID およびシークレットは環境変数に保存してください。

`intlayer.config` が `process.env` を読み込む場合、拡張機能はプロジェクト内で最初に見つかった env ファイルを読み込んで Intlayer コマンドを実行します。

- **読み込み順（優先度順）**: `.env.<env>.local` → `.env.<env>` → `.env.local` → `.env`
- **非破壊的**: 既存の `process.env` の値は上書きされません。
- **スコープ**: ファイルは Intlayer プロジェクトのディレクトリから読み込まれます。モノレポでは、各プロジェクトがそれぞれのファイルを使用します。

#### アクティブ環境の選択

コマンドパレットを開いて `Intlayer: Select Environment` を実行し、環境（例: `development`、`staging`、`production`）を選択します。デフォルトは `development` です。

## よくある質問

<FAQ>

<Question title="VS Code で不足している翻訳を見つけるにはどうすればよいですか？">

Activity Bar の Intlayer アイコンを開きます。バッジは不完全な辞書の数を示し、**Missing Translations** には各辞書と不足しているロケールが一覧表示されます。`requiredLocales` に指定されたロケールはエラー、その他は警告として表示されます。行の杖アイコンは AI で不足分を補います。

</Question>

<Question title="VS Code でハードコードされた文字列を翻訳ファイルに抽出するにはどうすればよいですか？">

React、Vue、Svelte、Angular のコンポーネントを開き、行末の `Extract · Ignore` ヒントで 1 つのテキストを処理するか、抽出アクションを実行してすべてを一度にコンテンツファイルへ移します。まだ処理していないコンポーネントを探すには、Intlayer タブの **Not Extracted** を展開してください。

</Question>

<Question title="VS Code 拡張機能とは別に Intlayer LSP をインストールする必要がありますか？">

いいえ。[language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md) は拡張機能にバンドルされていて自動的に起動するため、定義へのジャンプ、ホバープレビュー、キー補完は追加の設定なしで動作します。`@intlayer/lsp` を自分でインストールするのは、Neovim、Helix、Claude Code など、他のエディタやエージェント向けの場合だけです。

</Question>

</FAQ>
