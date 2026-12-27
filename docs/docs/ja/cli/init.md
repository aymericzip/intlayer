---
createdAt: 2025-12-30
updatedAt: 2026-12-27
priority: 5
title: "intlayer init：プロジェクトに Intlayer を導入"
description: "intlayer init を実行して既存のプロジェクトに Intlayer を追加します。フレームワークや現在の i18n ライブラリを検出し、パッケージをインストールし、設定を書き込み、バンドラーを接続します。"
keywords:
  - 初期化
  - CLI
  - Intlayer
  - AI
slugs:
  - doc
  - concept
  - cli
  - init
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "init ci が GitLab CI、Bitbucket Pipelines、Codeberg のパイプラインを生成"
  - version: 10.0.0
    date: 2026-12-19
    changes: "`compiler.output` と sync プラグインの代わりにコンテンツルールを書き込む"
  - version: 9.12.1
    date: 2026-12-18
    changes: "init editor を追加。init database を追加。init analytics を追加"
  - version: 9.11.0
    date: 2026-12-09
    changes: "フレームワークのセットアップ、i18n ライブラリの検出、対話式の質問、init repository を記載"
  - version: 9.8.1
    date: 2026-11-13
    changes: "init が lint / Prettier プラグインも登録するように; init ai を追加; TanStack のルートで .content ファイルを無視"
  - version: 9.5.13
    date: 2026-09-29
    changes: "init はパッケージのインストールとフレームワークの設定のみを行う。各ステップ専用のサブコマンドを追加。ターミナルがない場合 --interactive は失敗する"
  - version: 9.5.6
    date: 2026-09-21
    changes: "init infra サブコマンドの追加"
  - version: 8.6.4
    date: 2026-03-31
    changes: "--no-gitignore オプションの追加"
  - version: 7.5.9
    date: 2025-12-30
    changes: "init コマンドの追加"
author: aymericzip
---

# Intlayerの初期化

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

`intlayer init` は既存のプロジェクトに Intlayer を追加します。フレームワーク、パッケージマネージャー、すでに使っている i18n ライブラリを検出し、パッケージのインストールとセットアップを自動で行います。完了したら、フレームワークのガイドに沿ってコンテンツを宣言してください。

それ以外（AI 翻訳、CI ワークフロー、エージェント用 skills、MCP サーバー、エディターツール、Studio、ビジュアルエディター、アナリティクス、データベース、インフラ）はオプションです。[`--interactive` のチェックリスト](#インタラクティブモード)で選ぶか、[専用のサブコマンド](#手順ごとのセットアップ)を実行してください。

## 目次

<TOC/>

## 実行内容

プロジェクトのルートで実行すると、`intlayer init` は次の処理を行います。

1. スタックに合った**パッケージをインストール**し（例: `intlayer`、`react-intlayer`、`vite-intlayer`）、古い Intlayer パッケージを更新します。
2. **設定ファイルを作成**します: `intlayer.config.ts`、JavaScript プロジェクトでは `intlayer.config.mjs`。既存の設定ファイルが上書きされることはありません。
3. **TypeScript を設定**します: Intlayer の型（`.intlayer/**/*.ts`）を各 `tsconfig.json` に追加します。
4. **`.gitignore` を更新**します: 既存のファイルに、生成される `.intlayer` フォルダーを追加します（`--no-gitignore` でスキップ）。
5. **フレームワークを接続**します。[下の表](#フレームワークのセットアップ)を参照してください。
6. **lint とフォーマットのプラグインを登録**します: プロジェクトが ESLint (9+) や oxlint で lint している、または Prettier でフォーマットしている場合、`eslint-plugin-intlayer` / `prettier-plugin-intlayer` をインストールして設定に追加します。安全に編集できない設定については、貼り付ける snippet を表示します。

生成される設定で宣言されるのは、英語のみ、または検出した JSON メッセージファイルのロケールです。必要なロケールは `internationalization.locales` に追加してください（[設定リファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)）。

### フレームワークのセットアップ

| フレームワーク                                                                      | `init` が変更する内容                                                                                                                                                                                |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js App Router                                                                  | `next.config.ts` を `withIntlayer()` でラップし、`proxy.ts`（Next.js 16 より前は `middleware.ts`）を作成し、ページを `app/[locale]` に移動して、ルートレイアウトを `IntlayerProvider` でラップします |
| Next.js Pages Router                                                                | `next.config.ts` を `withIntlayer()` でラップします                                                                                                                                                  |
| TanStack Start (React)                                                              | `vite.config.ts` に `intlayer()` を追加し、`routes/` 内の `.content` ファイルを無視し、ルートを `{-$locale}` に移動して、ルートドキュメントを `IntlayerProvider` でラップします                      |
| Vite アプリ（React、Vue、Svelte、Solid、Preact、Lit、React Router、SvelteKit など） | `vite.config.ts` に `intlayer()` プラグインを追加し、TanStack Router では `routes/` 内の `.content` ファイルを無視します                                                                             |
| Nuxt                                                                                | `nuxt.config.ts` に `nuxt-intlayer` モジュールを追加します                                                                                                                                           |
| Astro                                                                               | `astro.config.mjs` に `intlayer()` インテグレーションを追加します                                                                                                                                    |
| React Native / Expo                                                                 | `metro.config.js` に Intlayer の Metro プラグインを追加するか、ファイルを作成します                                                                                                                  |
| Express, Fastify, Hono, Elysia, NestJS （Express 上）                               | サーバーのエントリーファイルに Intlayer のミドルウェアを登録します                                                                                                                                   |

- ページとルートがロケールセグメントの下に移動するのは、ロケールが URL に含まれる場合だけです（[ルーティング](#オプション) `prefix-no-default` または `prefix-all`）。
- 安全に変換できないコードはそのまま残し、手動で追加する内容を表示します。
- `--no-framework-setup` はプロジェクトのセットアップ（設定ファイル、`tsconfig.json`、`.gitignore`、フレームワークのファイル）をスキップします。

### ほかの i18n ライブラリからの移行

プロジェクトがすでに i18n ライブラリ（i18next、react-i18next、next-intl、next-i18next、vue-i18n、`@nuxtjs/i18n`、react-intl、Lingui、svelte-i18n、ngx-translate など）を使っている場合、`init` は代わりにその背後に Intlayer を接続します。

- 対応する `@intlayer/*` 互換アダプターをインストールする
- アダプターが bundle 内で元のライブラリの代わりになるため、元のライブラリを `devDependencies` に移動します
- 見つかったロケールと、メッセージファイルを指す[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)（`{ format: 'next-intl' }` など）を含む `intlayer.config.ts` を作成する
- アダプターのプラグインを `vite.config.ts`、`astro.config.mjs`、`next.config.ts`、`nuxt.config.ts` のいずれかに追加します
- ルート、プロバイダー、レイアウトには手を加えません

翻訳の呼び出しはそのまま動き続けます。各ライブラリの[移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration.md)を参照してください。

## インタラクティブモード

```bash
npx intlayer init --interactive
```

`--interactive`（`-i`）を使うと、セットアップする項目を選べます。

1. **セットアップ手順のチェックリスト**。GitHub App、Chrome 拡張機能、ビジュアルエディター、アナリティクス、データベース、インフラを除き、すべて事前に選択されています（lint と Prettier は、プロジェクトがすでに使っている場合のみ）。
   - **Codebase**: パッケージ、プロジェクトのセットアップ、AI 翻訳、CI パイプライン、GitHub App
   - **DevTools**: VS Code 拡張機能、lint ルール、Prettier プラグイン、Chrome 拡張機能
   - **コーディングアシスタント**: AI skills、MCP サーバー、エディター LSP
   - **Studio**: Studio へのログイン、ローカルのビジュアルエディター、アナリティクス、データベース、git リポジトリ、インフラ（デスクトップアプリまたはセルフホスティング）
2. Web アプリの**ロケールルーティング**（`--routing` と同じ）。
3. **コンテンツの宣言方法**（`--content` と同じ）: レイアウト、その形式、JSON カタログの場合はメッセージ構文。

既存の i18n ライブラリが検出された場合、ルーティングとコンテンツに関する質問はスキップされます。そのライブラリが独自のルーティングとカタログを維持するためです。

`--interactive` にはターミナルが必要です。ターミナルがない環境（AI エージェント、CI ジョブ）ではコマンドが失敗し、代わりに実行する[サブコマンド](#手順ごとのセットアップ)を一覧表示します。

## オプション

- `--project-root [projectRoot]`: プロジェクトのルート。デフォルトは、作業ディレクトリから探して最も近い `package.json` を含むフォルダーです。
- `-i, --interactive`: チェックリストからセットアップ手順を選びます。[インタラクティブモード](#インタラクティブモード)を参照してください。
- `--routing <routing>`: URL にロケールをどう表示するか:
  - `prefix-no-default` (デフォルト): `/about`, `/fr/about`
  - `prefix-all`: `/en/about`, `/fr/about`
  - `no-prefix`: `/about`、ロケールは cookie またはヘッダーから取得
  - `search-params`: `/about?locale=fr`
  - `none`: proxy もロケールセグメントもなし、ロケールは自分で管理
- `--content <layout>`: コンテンツの宣言方法:
  - `multilingual`：コンポーネントの隣に `{fileName}.content.{ts,json}`、すべてのロケールを 1 ファイルに（`ts` ではデフォルト、`json` ではコンテンツルール）
  - `per-locale`：コンポーネントの隣に `{fileName}.{locale}.content.{ts,json}`（コンテンツルールを追加）
  - `centralized`：ロケールごとに 1 つの `/locales/{locale}.{json,po}` ファイル（コンテンツルールを追加）
  - `namespaces`：`/locales/{locale}/{namespace}.{json,po}` ファイル（コンテンツルールを追加）
- `--content-format <format>`: `--content` と併用。`multilingual` / `per-locale` では `ts` または `json`、`centralized` / `namespaces` では `json` または `po`。デフォルトは前者です。
- `--message-format <format>`：JSON で `--content centralized` または `namespaces` と併用。ファイルのメッセージ構文で、ルールの `format` に書き込まれます：`icu`（デフォルト）、`i18next`、`vue-i18n`、`intlayer`。
- `--no-gitignore`: `.intlayer` を `.gitignore` に追加しません。
- `--no-framework-setup`: プロジェクトのセットアップをスキップします。
- `--no-eslint`: Intlayer の lint ルールを有効にしません。
- `--no-prettier`: Intlayer の Prettier プラグインを追加しません。
- `--no-github-actions`: `--interactive` と併用した場合、選択されていても CI パイプラインを生成しません。

## 手順ごとのセットアップ

`--interactive` のチェックリストの各手順には専用のサブコマンドがあります。値をフラグで渡すと質問をしないため、AI エージェントや CI ジョブから実行できます（`studio` と `repository` はブラウザーでの操作を待ちます）。

| コマンド                                                                       | セットアップ内容                                                                                                                                                                                  |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayer init packages`                                                       | 不足している Intlayer パッケージをインストールし、古いパッケージを更新します                                                                                                                      |
| `intlayer init project [--routing <routing>] [--content <layout>]`             | 設定ファイル、TypeScript、`.gitignore`、[フレームワークのセットアップ](#フレームワークのセットアップ)                                                                                             |
| `intlayer init ai [--provider <provider>] [--model <model>] [--api-key <key>]` | AI プロバイダーの SDK をインストールし、モデルを一覧表示して、API キーを `.env` に保存します                                                                                                      |
| `intlayer init ci [--provider <provider>]`                                     | `github`、`gitlab`、`bitbucket`、`codeberg` 向けの `fill` と `test` のパイプライン。デフォルトは `origin` リモートのホストです                                                                    |
| `intlayer init github-app`                                                     | [GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/github_app.md) のインストールページを開きます。同じパイプラインをプルリクエストで追加します。GitHub リポジトリのみ対応 |
| `intlayer init vscode-extension`                                               | `.vscode/extensions.json` で Intlayer 拡張機能を推奨します                                                                                                                                        |
| `intlayer init lsp`                                                            | `.vscode/settings.json` に Intlayer の言語サーバー                                                                                                                                                |
| `intlayer init eslint`                                                         | Intlayer の lint ルール（ESLint / oxlint）、プロジェクトがすでに lint している場合                                                                                                                |
| `intlayer init prettier`                                                       | Intlayer の Prettier プラグイン、プロジェクトがすでに Prettier でフォーマットしている場合                                                                                                         |
| `intlayer init skills [--platform <platform>] [--skills <skills…>]`            | AI エージェント用 skills としての Intlayer ドキュメント                                                                                                                                           |
| `intlayer init mcp [--platform <platform>] [--transport <stdio/sse>]`          | Intlayer の MCP サーバー                                                                                                                                                                          |
| `intlayer init extension [--browser <chrome/firefox>]`                         | Intlayer ブラウザー拡張機能のストアページを開きます                                                                                                                                               |
| `intlayer init studio`                                                         | ブラウザー経由で Intlayer Studio にログインし、認証情報を `.env` に保存します                                                                                                                     |
| `intlayer init editor`                                                         | `intlayer-editor` を開発依存関係としてインストールし、設定でエディターを有効にします                                                                                                              |
| `intlayer init analytics`                                                      | `@intlayer/analytics` をインストールし、表示されたコンテンツの計測と A/B テストを可能にします                                                                                                     |
| `intlayer init database`                                                       | `@intlayer/db` と `zod` をインストールし、アプリのデータを多言語テーブルに保存できるようにします                                                                                                  |
| `intlayer init repository`                                                     | ブラウザー経由で git リポジトリを Studio プロジェクトに接続し、ビルド設定を行います                                                                                                               |
| `intlayer init infra --mode <desktop/docker/compose>`                          | デスクトップアプリまたはセルフホストのスタック                                                                                                                                                    |

### AI エージェントや CI ジョブから実行する

AI エージェントのシェルにはターミナルがないため、プロンプトに答えられません。デフォルトのコマンドを実行してから、必要なサブコマンドを実行してください。

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

ターミナルがない場合:

- `init skills` は、`--skills` が指定されていなければスタックに合った skills をインストールします（例: `--skills Usage Content React`）。
- `init skills` と `init mcp` は、`--platform` が指定されていなければ検出した AI プラットフォーム（Claude Code、Cursor、VS Code、Windsurf など）を使い、検出できない場合はプラットフォームの一覧とともに失敗します。
- `init mcp` は、`--transport` が指定されていなければ `stdio` トランスポートを使います。
- `init infra` には `--mode` が必要です。`init extension` は、`--browser` が指定されていなければストアのリンクを表示するだけです。

MCP サーバーは常にプロジェクト内に設定されます（Claude Code の場合は `.mcp.json`）。

## 例

```bash
# すべての URL にロケールのプレフィックスを付ける
npx intlayer init --routing prefix-all

# コンポーネントごとに 1 つの .content.ts ファイル、全ロケール入り
npx intlayer init --content multilingual --content-format ts

# i18next 構文で書かれた集中管理の JSON カタログ
npx intlayer init --content centralized --message-format i18next

# モノレポ内のパッケージ
npx intlayer init --project-root ./apps/web

# .gitignore を変更しない
npx intlayer init --no-gitignore
```

### インフラのセットアップ（デスクトップアプリまたはセルフホスティング）

```bash
npx intlayer init infra
```

Intlayer の実行方法を尋ねてから、ホストされたインストーラー（`https://intlayer.org/install.sh`、Windows では `install.ps1`）をダウンロードして実行します。

- **デスクトップアプリ**: Intlayer Cloud に接続されたネイティブのダッシュボードをマシンにインストールします。
- **オールインワン Docker**: ダッシュボード + API + MongoDB + Redis + MinIO を 1 つのコンテナーで。
- **Docker Compose**: サービスごとに 1 コンテナー、スケール可能なセルフホスティング向け。

`--mode` でメニューをスキップできます。

```bash
npx intlayer init infra --mode compose
```

インストーラーの設定は [`init infra` リファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/infra.md)を、各モードでセットアップされる内容は[セルフホスティングガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)を参照してください。

## 出力例

Vite + React プロジェクトの場合:

```bash
npx intlayer init
Checking Intlayer configuration...
Installing missing Intlayer dependencies...
✓ Installed: intlayer, react-intlayer, vite-intlayer
✓ Added .intlayer to .gitignore
✓ Updated tsconfig.json to include intlayer types
✓ Created intlayer.config.ts
✓ Updated vite.config.ts to include Intlayer plugin
✓ Intlayer init setup complete.
Next → Follow the instructions in the documentation to complete the setup:
https://intlayer.org/doc/environment/vite-and-react
```

## よくある質問

<FAQ>

<Question title="既存の Next.js、Vite、Nuxt プロジェクトに i18n を追加するにはどうすればよいですか？">

プロジェクトのルートで `npx intlayer init` を実行します。フレームワークとパッケージマネージャーを検出し、パッケージをインストールし、`intlayer.config.ts` を作成し、`tsconfig.json` と `.gitignore` を更新して、bundler やモジュールを組み込みます。その後、`internationalization.locales` に言語を追加し、コンテンツを宣言してください。安全に変更できないコードはそのまま残し、手順を表示します。

</Question>

<Question title="intlayer init を 2 回実行しても安全ですか？">

はい。このコマンドは冪等です。2 回目の実行では設定済みの項目をスキップし、既存の設定ファイルは決して上書きしません。古い Intlayer パッケージはアップグレードします。設定ファイル、`tsconfig.json`、`.gitignore`、フレームワークのファイルを変更せずにパッケージのインストールだけを行うには、`--no-framework-setup` を指定してください。

</Question>

<Question title="CI や AI エージェントで intlayer init --interactive が失敗するのはなぜですか？">

`--interactive` のチェックリストは回答を読み取るためのターミナルが必要で、CI ジョブやエージェントのシェルにはターミナルがありません。フラグなしで `npx intlayer init` を実行してから、`intlayer init ci` や `intlayer init mcp --platform Claude` などのサブコマンドで必要な手順を追加してください。フラグで渡した値は入力を求められません。

</Question>

</FAQ>

## 注意事項

- このコマンドはべき等です。再実行しても安全で、セットアップ済みの項目はスキップされます。
- 既存の設定ファイルが上書きされることはありません。
- `include` 配列のない `tsconfig.json` ファイル（references を使う solution 形式の設定）はスキップされます。
- プロジェクトのルートに `package.json` が見つからない場合、コマンドはエラーで終了します。
