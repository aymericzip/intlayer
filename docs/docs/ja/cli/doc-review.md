---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc review：翻訳済みドキュメントのレビュー"
description: 異なるロケール間での品質、一貫性、完全性を確認するためのドキュメントファイルのレビュー方法を学びます。
keywords:
  - レビュー
  - ドキュメント
  - ドキュメンテーション
  - AI
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-review
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "`--ci` フラグを追加"
  - version: 9.0.0
    date: 2026-06-17
    changes: "--log オプションを追加"
author: aymericzip
---

# ドキュメントのレビュー

`doc review` コマンドは、異なるロケール間でのドキュメントファイルの品質、一貫性、完全性を分析します。

## 重要なポイント：

- 大きな markdown ファイルを、AI モデルのコンテキストウィンドウに収まるチャンクに分割します。
- 翻訳済みで変更のないチャンクはスキップします。
- ファイルとロケールをキューで並列処理します。

```bash packageManager="npm"
npx intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`、`--base-locale`、`--locales` は必須です。以下の例では、オプションを1つずつ示すためにこれらを省略しています。

翻訳済みファイルが正しいかを確認するために使います。ほとんどの場合：

- 翻訳ファイルがまだ存在しない場合は `doc translate` を使います。
- すでに存在する場合は `doc review` を使います。

> ファイル全体のレビューは翻訳より多くの入力トークンを消費しますが、`doc review` は変更のない部分をスキップします。

## 引数:

**ファイルリストオプション:**

- **`--doc-pattern [docPattern...]`**: レビュー対象ファイルの glob パターン。

  > 例: `npx intlayer doc review --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: 除外するファイルの glob パターン。

  > 例: `npx intlayer doc review --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: 指定した日時より前に変更されたファイルをスキップします。
  - "2025-12-05" のような絶対時刻（文字列または Date）
  - `1 * 60 * 60 * 1000`（1時間）のようなミリ秒単位の相対時間
  - `fs.stat` でファイルの更新時刻を読み取るため、Git などファイルを変更するツールの影響を受けることがあります。

  > 例: `npx intlayer doc review --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: 指定した日時以内に変更されたファイルをスキップします。
  - "2025-12-05" のような絶対時刻（文字列または Date）
  - `1 * 60 * 60 * 1000`（1時間）のようなミリ秒単位の相対時間
  - `fs.stat` でファイルの更新時刻を読み取るため、Git などファイルを変更するツールの影響を受けることがあります。

  > 例: `npx intlayer doc review --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: 既にファイルが存在する場合、そのファイルをスキップします。

  > 例: `npx intlayer doc review --skip-if-exists`

**レビューモードオプション:**

- **`--mode [mode]`**: レビューの実行方法。デフォルトは `apply` です。

  - `apply`: 差分のあるブロックを AI で翻訳し、ファイルを書き込みます。
  - `report`: AI を呼び出しません。別のエージェントが翻訳を書けるように、対応が必要なブロック（行番号と内容、ベースロケールと対象ロケール）をログに出力します。
  - `synthesis`: AI を呼び出さず、ブロックごとの出力もありません。最終的なまとめのみをログに出力します。

  > 例: `npx intlayer doc review --mode report`

  > 例: `npx intlayer doc review --mode synthesis`

どのモードも最後にサマリーを出力します。ベースドキュメントと一致しているドキュメントと、編集が必要なブロックが残っているドキュメントです。

**エントリー出力オプション:**

- **`--locales [locales...]`**: レビュー対象のロケール。

  > 例: `npx intlayer doc review --locales fr es de`

- **`--base-locale [baseLocale]`**: 比較元のソースロケール（ベースドキュメント）。

  > 例: `npx intlayer doc review --base-locale en`

**ファイル処理オプション:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: 同時に実行するレビュー数（1ロケールの1ファイル）。デフォルト：3、最大：10。

  > 例: `npx intlayer doc review --nb-simultaneous-file-processed 5`

**AIオプション:**

- **`--model [model]`**: AI モデル（例：`gpt-3.5-turbo`）。
- **`--provider [provider]`**: AI プロバイダー。
- **`--temperature [temperature]`**: AI モデルの temperature。
- **`--api-key [apiKey]`**: AI サービス用の独自の API キー。
- **`--application-context [applicationContext]`**: AI への追加コンテキスト。
- **`--data-serialization [dataSerialization]`**: AI 機能のデータ形式：`json`（標準、信頼性が高い）、`toon`（トークンが少ないが一貫性は低い）。
- **`--custom-prompt [prompt]`**: ベースのレビュープロンプトをカスタマイズします。ほとんどの場合は `--custom-instructions` を推奨します。

  > 例: `npx intlayer doc review --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "My application is a cat store"`

**環境変数オプション:**

- **`--env`**: 環境を指定します（例：`development`、`production`）。
- **`--env-file [envFile]`**: 変数を読み込むためのカスタム環境ファイルを指定します。
- **`--base-dir`**: プロジェクトのベースディレクトリを指定します。
- **`--no-cache`**: キャッシュを無効にします。

  > 例: `npx intlayer doc review --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: モノレポ内のすべての Intlayer プロジェクトでコマンドを実行します（プロジェクトディレクトリ内から実行した場合はそのプロジェクトのみ）。プロジェクトごとの資格情報は、プロジェクトパスを `{ "clientId", "clientSecret" }` に対応付ける JSON オブジェクト `INTLAYER_PROJECT_CREDENTIALS` から挿入できます。

  > 例: `npx intlayer doc review --ci`

**ログオプション:**

- **`--verbose`**: デバッグのために詳細なログを有効にします。（CLIではデフォルトでtrue）

  > 例: `npx intlayer doc review --verbose`

**カスタム指示オプション:**

- **`--custom-instructions [customInstructions]`**: フォーマットや URL 翻訳のルールなど、プロンプトに追加する指示。

  > 例: `npx intlayer doc review --custom-instructions "URLの翻訳を避け、マークダウン形式を維持する"`

  > 例: `npx intlayer doc review --custom-instructions "$(cat ./instructions.md)"`

**Gitオプション:**

- **`--git-diff`**: ベース（デフォルト `origin/main`）と現在のブランチ（デフォルト `HEAD`）の間で変更されたファイルのみを対象にします。
- **`--git-diff-base`**: git diffのベース参照を指定します（デフォルトは `origin/main`）。
- **`--git-diff-current`**: git diffの現在の参照を指定します（デフォルトは `HEAD`）。
- **`--uncommitted`**: ココミットされていない変更を含めます。
- **`--unpushed`**: プッシュされていない変更を含めます。
- **`--untracked`**: トラッキングされていないファイルを含めます。

  > 例: `npx intlayer doc review --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > 例: `npx intlayer doc review --uncommitted --unpushed --untracked`

> 出力ファイルのパスは、次のパターンを置き換えて作成されます：
>
> - `/{{baseLocale}}/` を `/{{locale}}/` に置換（Unix）
> - `\{{baseLocale}}\` を `\{{locale}}\` に置換（Windows）
> - `_{{baseLocale}}.` を `_{{locale}}.` に置換
> - `{{baseLocale}}_` を `{{locale}}_` に置換
> - `.{{baseLocale}}.` を `.{{locale}}.` に置換
>
> どのパターンにも一致しない場合は、ファイル拡張子の前に `.{{locale}}` が追加されます。フランス語の場合、`./my/file.md` は `./my/file.fr.md` になります。
