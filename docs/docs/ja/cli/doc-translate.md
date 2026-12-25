---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc translate：Markdown ドキュメントを翻訳"
description: AI翻訳サービスを使用してドキュメントファイルを自動的に翻訳する方法を学びます。
keywords:
  - 翻訳
  - ドキュメント
  - ドキュメンテーション
  - AI
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-translate
author: aymericzip
---

# ドキュメントの翻訳

`doc translate` コマンドは、AI翻訳サービスを使用して、ベースロケールからターゲットロケールへドキュメントファイルを自動的に翻訳します。

## 重要なポイント：

- 大きなマークダウンファイルを、AIモデルのコンテキストウィンドウに収まるチャンクに分割します。
- 出力形式が正しくない場合、そのチャンクを再試行します。
- 精度を高めるため、アプリケーションのコンテキストと前後のチャンクを送信します。
- 既存の翻訳は上書きされます。保持するには `--skip-if-exists` を指定してください。
- キューを使ってファイル、チャンク、ロケールを並列処理します。

```bash packageManager="npm"
npx intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`、`--base-locale`、`--locales` は必須です。以下の例では、オプションを1つずつ示すためにこれらを省略しています。

## 引数:

**ファイルリストオプション:**

- **`--doc-pattern [docPattern...]`**: 翻訳するドキュメントファイルにマッチするグロブパターン。

  > 例: `npx intlayer doc translate --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: 翻訳から除外するグロブパターン。

  > 例: `npx intlayer doc translate --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: 指定した日時より前に変更されたファイルをスキップします。
  - "2025-12-05" のような絶対日時（文字列またはDate型）
  - `1 * 60 * 60 * 1000`（1時間）のようなミリ秒単位の相対時間
  - 翻訳先ファイルの更新日時を `fs.stat` で読み取るため、Gitなどファイルを変更するツールの影響を受ける可能性があります。

  > 例: `npx intlayer doc translate --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: 指定した日時以内に変更されたファイルをスキップします。
  - "2025-12-05" のような絶対日時（文字列またはDate型）
  - `1 * 60 * 60 * 1000`（1時間）のようなミリ秒単位の相対時間
  - 翻訳先ファイルの更新日時を `fs.stat` で読み取るため、Gitなどファイルを変更するツールの影響を受ける可能性があります。

  > 例: `npx intlayer doc translate --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: 既にファイルが存在する場合、そのファイルをスキップします。

  > 例: `npx intlayer doc translate --skip-if-exists`

**エントリー出力オプション:**

- **`--locales [locales...]`**: ドキュメントを翻訳する対象のロケール。

  > 例: `npx intlayer doc translate --locales fr es de`

- **`--base-locale [baseLocale]`**: 翻訳元のソースロケール。

  > 例: `npx intlayer doc translate --base-locale en`

**ファイル処理オプション:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: すべてのファイルとロケールを通じて同時に翻訳するチャンク数。デフォルト: 20。

  > 例: `npx intlayer doc translate --nb-simultaneous-file-processed 5`

**AIオプション:**

- **`--model [model]`**: 翻訳に使用するAIモデル（例: `gpt-3.5-turbo`）。
- **`--provider [provider]`**: 翻訳に使用するAIプロバイダー。
- **`--temperature [temperature]`**: AIモデルの温度設定。
- **`--api-key [apiKey]`**: AIサービス用のAPIキーを提供。
- **`--application-context [applicationContext]`**: AI翻訳に追加のコンテキストを提供。
- **`--data-serialization [dataSerialization]`**: IntlayerのAI機能に使用するデータシリアライズ形式。オプション: `json` (標準的で信頼性が高い), `toon` (トークン消費が少ないが、一貫性が低い)。
- **`--custom-prompt [prompt]`**: 翻訳の基本プロンプトをカスタマイズします。ほとんどの場合は `--custom-instructions` を推奨します。

  > 例: `npx intlayer doc translate --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "My application is a cat store"`

**環境変数オプション:**

- **`--env`**: 環境を指定します（例：`development`、`production`）。
- **`--env-file [envFile]`**: 変数を読み込むためのカスタム環境ファイルを指定します。
- **`--base-dir`**: プロジェクトのベースディレクトリを指定します。
- **`--no-cache`**: キャッシュを無効にします。

  > 例: `npx intlayer doc translate --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: モノレポ内のすべての Intlayer プロジェクトでコマンドを実行します（プロジェクトディレクトリ内から実行した場合はそのプロジェクトのみ）。プロジェクトごとの資格情報は、プロジェクトパスを `{ "clientId", "clientSecret" }` に対応付ける JSON オブジェクト `INTLAYER_PROJECT_CREDENTIALS` から挿入できます。

  > 例: `npx intlayer doc translate --ci`

**ログオプション:**

- **`--verbose`**: デバッグのために詳細なログを有効にします。（CLIではデフォルトでtrue）

  > 例: `npx intlayer doc translate --verbose`

**カスタム指示オプション:**

- **`--custom-instructions [customInstructions]`**: フォーマットやURL翻訳のルールなど、プロンプトに追加する指示。

  > 例: `npx intlayer doc translate --custom-instructions "URLの翻訳を避け、マークダウン形式を維持する"`

  > 例: `npx intlayer doc translate --custom-instructions "$(cat ./instructions.md)"`

**Gitオプション:**

- **`--git-diff`**: ベース（デフォルトは `origin/main`）と現在のブランチ（デフォルトは `HEAD`）の間で変更されたファイルのみで実行します。
- **`--git-diff-base`**: git diffのベース参照を指定します（デフォルトは `origin/main`）。
- **`--git-diff-current`**: git diffの現在の参照を指定します（デフォルトは `HEAD`）。
- **`--uncommitted`**: コミットされていない変更を含めます。
- **`--unpushed`**: プッシュされていない変更を含めます。
- **`--untracked`**: トラッキングされていないファイルを含めます。

  > 例: `npx intlayer doc translate --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > 例: `npx intlayer doc translate --uncommitted --unpushed --untracked`

> 出力ファイルのパスは、次のパターンを置換して作られます。
>
> - `/{{baseLocale}}/` を `/{{locale}}/` に置換（Unix）
> - `\{{baseLocale}}\` を `\{{locale}}\` に置換（Windows）
> - `_{{baseLocale}}.` を `_{{locale}}.` に置換
> - `{{baseLocale}}_` を `{{locale}}_` に置換
> - `.{{baseLocale}}.` を `.{{locale}}.` に置換
>
> どのパターンにも一致しない場合、`.{{locale}}` がファイル拡張子の前に追加されます。フランス語では `./my/file.md` は `./my/file.fr.md` になります。
