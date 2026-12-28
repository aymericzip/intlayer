---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: "intlayer fill：AI で辞書を翻訳する"
description: "CLI から、ローカルでも CI でも、不足している翻訳の補完、既存翻訳の監査、Intlayer 辞書の AI 翻訳を行います。"
keywords:
  - 補完
  - 監査
  - 翻訳
  - 辞書
  - CLI
  - Intlayer
  - AI
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - fill
author: aymericzip
---

# 辞書の補完 / 監査 / 翻訳

```bash packageManager="npm"
npx intlayer fill
```

```bash packageManager="yarn"
yarn intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer fill
```

```bash packageManager="bun"
bun x intlayer fill
```

`intlayer fill` はコンテンツ宣言ファイルの翻訳の欠落、構造の不整合、型の不一致を確認し、辞書を一貫性があり完全な状態に保つ更新を書き込みます。

<iframe title="i18nのJSONファイルをAIがチェックして補完" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## 主なポイント:

- 大規模なJSONファイルをチャンクに分割して、AIモデルのコンテキストウィンドウ制限内に収まるようにします。
- 出力形式が正しくない場合は翻訳を再試行します。
- アプリケーション固有とファイル固有のコンテキストを組み込んで、翻訳精度を向上させます。
- コンパイラが抽出したコンテンツでは、文字列と一緒にソースコンポーネントを送信し、各文字列がどこに表示されるか（ボタン、見出し、プレースホルダーなど）を踏まえて翻訳します。
- `complete` モードでは、既存の翻訳を上書きしません。
- キューシステムを使用してファイル、チャンク、ロケールを並列処理して、速度を向上させます。

## エイリアス:

- `fill` にエイリアスはありません。`intlayer dictionary`（`dictionaries`、`dic`）がまとめるのは `build`、`watch`、`pull`、`push` のみです。

## 出力例:

```bash
npx intlayer fill

Preparing Intlayer (v7.5.14)
Done 76ms
@intlayer/ai found - Run process locally
Provider: (default) - Model: (default) - API Key: ✓
Affected dictionary keys for processing: app, comp-test, hello-world, lang-switcher
 - [comp-test]      No locales to fill, Skipping comp-test.content.json
 - [app]            Processing app.content.tsx
 - [app]            Filling missing metadata for app.content.tsx
 - [hello-world]    Processing test.content.ts
 - [hello-world]   [French (fr)]      Preparing test.content.ts
 - [hello-world]   [Spanish (es)]     Preparing test.content.ts
 - [lang-switcher]  Processing langSwitcher.content.ts
 - [lang-switcher]  Filling missing metadata for langSwitcher.content.ts
 - [hello-world]    Translation completed successfully for test.content.ts
 - [lang-switcher] [Spanish (es)]     Preparing langSwitcher.content.ts
 - [app]           [French (fr)]      Preparing app.content.tsx
 - [app]           [Spanish (es)]     Preparing app.content.tsx
 - [hello-world]    Content declaration written to test.content.ts
 - [app]            Translation completed successfully for app.content.tsx
 - [app]            Content declaration written to app.content.tsx
 - [lang-switcher]  Translation completed successfully for langSwitcher.content.ts
 - [lang-switcher]  Content declaration written to langSwitcher.content.ts
```

## 引数:

**ファイルリストオプション:**

- **`-f, --file [files...]`**: 監査する特定のコンテンツ宣言ファイルのリスト。指定しない場合は、設定ファイルのセットアップに基づいて検出されたすべての `*.content.{ts,js,mjs,cjs,tsx,jsx,json,json5,jsonc,md,mdx,yaml,yml}` ファイルが監査されます。

  > 例: `npx intlayer fill -f src/home/app.content.ts`

- **`-k, --keys [keys...]`**: キーに基づいて辞書をフィルタリングします。指定しない場合は、すべての辞書が監査されます。

  > 例: `npx intlayer fill -k key1 key2`

- **`--key [keys...]`**: キーに基づいて辞書をフィルタリングします（--keys のエイリアス）。

  > 例: `npx intlayer fill --key key1 key2`

- **`--excluded-keys [excludedKeys...]`**: キーに基づいて辞書を除外します。指定しない場合は、すべての辞書が監査されます。

  > 例: `npx intlayer fill --excluded-keys key1 key2`

- **`--excluded-key [excludedKeys...]`**: キーに基づいて辞書を除外します（--excluded-keys のエイリアス）。

  > 例: `npx intlayer fill --excluded-key key1 key2`

- **`--path-filter [pathFilters...]`**: ファイルパスで辞書をフィルタリングします。パスはベースディレクトリからの相対パスで完全一致します。グロブパターンは展開されません。

  > 例: `npx intlayer fill --path-filter "src/home/app.content.ts"`

**エントリ出力オプション:**

- **`--source-locale [sourceLocale]`**: 翻訳元のソースロケール。指定しない場合は、設定ファイルのデフォルトロケールが使用されます。

- **`--output-locales [outputLocales...]`**: 翻訳対象のロケール。指定しない場合は、設定ファイルのすべてのロケールがソースロケールを除いて使用されます。

- **`--mode [mode]`**: 翻訳モード：`complete`、`review`。デフォルトは `complete`。`complete` はすべての不足している内容を埋め、`review` は不足している内容を埋めるとともに既存のキーをレビューします。

**Gitオプション:**

- **`--git-diff`**: ベース（デフォルトは `origin/main`）から現在のブランチ（デフォルトは `HEAD`）までの変更を含む辞書のみで実行します。
- **`--git-diff-base`**: git diff のベース参照を指定します（デフォルトは `origin/main`）。
- **`--git-diff-current`**: git diff の現在の参照を指定します（デフォルトは `HEAD`）。
- **`--uncommitted`**: コミットされていない変更を含めます。
- **`--unpushed`**: プッシュされていない変更を含めます。
- **`--untracked`**: トラッキングされていないファイルを含めます。

  > 例: `npx intlayer fill --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > 例: `npx intlayer fill --uncommitted --unpushed --untracked`

**AIオプション:**

- **`--model [model]`**: 翻訳に使用するAIモデル（デフォルト: `claude-haiku-5-5`）。自分のAPIキーを使う場合、または `ollama` / `lmstudio` の場合にのみ適用されます。
- **`--provider [provider]`**: 翻訳に使用するAIプロバイダー。デフォルトは設定の `ai.provider`、未設定なら `anthropic` です。
- **`--temperature [temperature]`**: AIモデルの温度設定。
- **`--api-key [apiKey]`**: AIサービス用の独自APIキーを提供。
- **`--custom-prompt [prompt]`**: 翻訳指示用のカスタムプロンプトを提供。
- **`--application-context [applicationContext]`**: AI翻訳に追加のコンテキストを提供。
- **`--data-serialization [dataSerialization]`**: IntlayerのAI機能に使用するデータシリアライズ形式。オプション: `json` (標準的で信頼性が高い), `toon` (トークン消費が少ないが、一貫性が低い)。

  > 例: `npx intlayer fill --model gpt-3.5-turbo --provider openai --temperature 0.5 --api-key sk-1234567890 --application-context "My application is a cat store"`

**環境変数オプション:**

- **`-e, --env`**: 環境を指定します（例: `development`、`production`）。
- **`--env-file [envFile]`**: 変数を読み込むためのカスタム環境ファイルを指定します。

  > 例: `npx intlayer fill --env-file .env.production.local`

  > 例: `npx intlayer fill --env production`

**設定オプション:**

- **`--base-dir`**: プロジェクトのベースディレクトリを指定します。

  > 例: `npx intlayer fill --base-dir ./src`

- **`--no-cache`**: キャッシュを無効にします。

  > 例: `npx intlayer fill --no-cache`

- **`--ci`**: モノレポ内のすべての Intlayer プロジェクトでコマンドを実行します（プロジェクトディレクトリ内から実行した場合はそのプロジェクトのみ）。プロジェクトごとの資格情報は、プロジェクトパスを `{ "clientId", "clientSecret" }` に対応付ける JSON オブジェクト `INTLAYER_PROJECT_CREDENTIALS` から挿入できます。

  > 例: `npx intlayer fill --ci`

**準備オプション:**

- **`--build`**: 補完の前に辞書のビルドを強制します。`--build false` はスキップします。フラグがない場合はビルドキャッシュを使用します。

- **`--skip-metadata`**: 辞書の不足しているメタデータ（説明、タイトル、タグ）の補完をスキップします。

- **`--no-component-context`**: コンパイラが抽出した辞書のソースコンポーネントをAIに送信しません。デフォルトでは、コンポーネントのコード（30,000文字に切り詰め）がコンテキストとして翻訳リクエストに添付されます。

**ログオプション:**

- **`--verbose`**: デバッグ用の詳細なログ出力を有効にします。（CLIではデフォルトでtrue）

## Claude Code、Codex、OpenCodeで翻訳する

コーディングエージェントにすでにサインインしている場合、`intlayer fill`はそのエージェントで翻訳できます。APIキーは不要です：

```bash
# claude-code | codex | opencode
npx intlayer fill --provider claude-code
```

デフォルトで使うには、設定でプロバイダーを指定します：

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

export default {
  ai: {
    provider: "claude-code",
  },
} satisfies IntlayerConfig;
```

- エージェントのCLIをインストールしてサインインし、プロジェクトに`@intlayer/ai`をインストールしてください。
- IntlayerはマシンでCLIを起動するだけで、認証情報を読み取ることはありません。使用量は自分のアカウントとその上限に計上されます。
- `claude-code`のデフォルトモデルは`haiku`です。`codex`と`opencode`はそれぞれのデフォルトを使います。変更するには`--model`を指定します。
- 環境変数`ANTHROPIC_API_KEY`が設定されている場合、Claude Codeはサブスクリプションではなくそのキーを使います。
- これらのプロバイダーはCLI専用で、Studioでは使えません。`--temperature`は効果がありません。

## 例:

```bash packageManager="npm"
npx intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="yarn"
yarn intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="pnpm"
pnpm intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="bun"
bun x intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

このコマンドは、`src/home/` ディレクトリ内のすべてのコンテンツ宣言ファイルに対して、Claude Haiku 5.5モデルを使用して英語からフランス語およびスペイン語にコンテンツを翻訳します。

## よくある質問

<FAQ>

<Question title="intlayer fill で翻訳するには Intlayer アカウントが必要ですか？">

いいえ。自分の AI プロバイダーキー（`--api-key` または設定の `ai.apiKey`）と `@intlayer/ai` パッケージがあれば、翻訳は自分のマシンで実行され、料金はプロバイダーに支払います。Ollama はキー不要です。ローカルのキーがない場合、コマンドは Intlayer のバックエンドを経由するため、Studio の認証情報（`npx intlayer login`）が必要です。

</Question>

<Question title="intlayer fill はどの AI プロバイダーに対応していますか？">

デフォルトは Anthropic です。`ai.provider` または `--provider` で、OpenAI、Mistral、DeepSeek、Gemini、OpenRouter、Groq、Amazon Bedrock、Google Vertex、Together AI、Ollama によるローカルモデルなども指定できます。指定できるすべての値は[設定リファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)に記載されています。モデルは `ai.model` または `--model` で選択します。

</Question>

<Question title="プルリクエストで変更されたコンテンツだけを翻訳するにはどうすればよいですか？">

`fill` に `--git-diff` を付けて実行します。基準の ref と現在の ref（デフォルトは `origin/main` と `HEAD`）の間で変更があった辞書に限定されます：

```bash
npx intlayer fill --git-diff --git-diff-base origin/main
```

CI では、ベースブランチを参照できるだけの git 履歴を取得してください。

</Question>

</FAQ>
