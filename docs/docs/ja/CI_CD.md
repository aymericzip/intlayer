---
createdAt: 2025-05-20
updatedAt: 2026-12-27
priority: 8
title: "翻訳のための Intlayer CI/CD 連携"
description: Intlayer を CI/CD パイプラインに統合して、自動化されたコンテンツ管理とデプロイメントを実現する方法を学びます。
keywords:
  - CI/CD
  - 継続的インテグレーション
  - 継続的デプロイメント
  - 自動化
  - 国際化
  - ドキュメンテーション
  - Intlayer
slugs:
  - doc
  - concept
  - ci-cd
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "履歴の初期化"
author: aymericzip
---

# CI/CD パイプラインでの翻訳の自動生成

Intlayer は、コンテンツ宣言ファイルの翻訳を自動生成することを可能にします。ワークフローに応じて、これを実現する複数の方法があります。

## 目次

<TOC/>

## Studioを使用する

Intlayerを使用すると、単一のロケールのみをローカルで宣言し、すべての翻訳をStudioを介してリモートで管理するワークフローを採用できます。これにより、コンテンツと翻訳をコードベースから完全に分離でき、コンテンツエディターに対しより高い柔軟性を提供し、Live Content（アプリケーションを再構築することなく変更を適用）を有効にします。

<StudioView page="translate" />

### 設定例

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // 任意のロケールはリモートで管理されます
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    // Studio を使う場合の認証情報
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  ai: {
    applicationContext: "This is a test application", // 一貫した翻訳の生成に役立ちます
  },
};

export default config;
```

Studioの詳細については、[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)を参照してください。

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

## Huskyの使用

[Husky](https://typicode.github.io/husky/)を使用して、ローカルのGitワークフローに翻訳生成を統合できます。

### 設定例

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // 任意のロケールはリモートで管理されます
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  ai: {
    provider: "openai",
    apiKey: process.env.OPENAI_API_KEY, // Use your own API key

    applicationContext: "This is a test application", // 一貫した翻訳の生成に役立ちます
  },
};

export default config;
```

```bash fileName=".husky/pre-push"
npx intlayer build                          # 辞書を最新の状態にするため
npx intlayer fill --unpushed --mode complete    # 不足分のみを補完し、既存の内容は更新しません
```

> Intlayer CLIコマンドとその使用方法の詳細については、[CLIドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)を参照してください。

- [CLIドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)

> リポジトリ内に複数のアプリがあり、それぞれ別のintlayerインスタンスを使用している場合は、次のように`--base-dir`引数を使用できます。

```bash fileName=".husky/pre-push"
# App 1
npx intlayer build --base-dir ./app1
npx intlayer fill --base-dir ./app1 --unpushed --mode complete

# App 2
npx intlayer build --base-dir ./app2
npx intlayer fill --base-dir ./app2 --unpushed --mode complete
```

## CI パイプラインで使う

`intlayer init ci` は、すべての pull request / merge request で実行される 2 つのジョブを生成します。

- **fill** は pull request の不足しているコンテンツを AI で翻訳し、ブランチにコミットします。
- **test** は必須ロケールの翻訳が欠けていると失敗します。

```bash packageManager="npm"
npx intlayer init ci
```

```bash packageManager="pnpm"
pnpm intlayer init ci
```

```bash packageManager="yarn"
yarn intlayer init ci
```

```bash packageManager="bun"
bunx intlayer init ci
```

GitHub では、[Intlayer GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/github_app.md) がこれらのファイルをプルリクエストで提案することもできます。

プロバイダーは `origin` リモートから判定されます。`--provider <github|gitlab|bitbucket|codeberg>` で指定することもできます。

| プロバイダー                  | ファイル                                                                       |
| ----------------------------- | ------------------------------------------------------------------------------ |
| GitHub Actions                | `.github/workflows/intlayer-fill.yml`, `.github/workflows/intlayer-test.yml`   |
| GitLab CI（セルフホスト含む） | `.gitlab/intlayer.gitlab-ci.yml`, 読み込み元: `.gitlab-ci.yml`                 |
| Bitbucket Pipelines           | `bitbucket-pipelines.yml`                                                      |
| Codeberg (Forgejo Actions)    | `.forgejo/workflows/intlayer-fill.yml`, `.forgejo/workflows/intlayer-test.yml` |

既存の `.gitlab-ci.yml` や `bitbucket-pipelines.yml` は変更されません。コマンドは追加すべき行を出力します。

### パイプラインに AI へのアクセスを与える

次のいずれかをリポジトリのシークレットまたは変数に追加します。

- `AI_API_KEY`: ご自身の AI プロバイダーのキー。モデルは `AI_PROVIDER` と `AI_MODEL` で選択します。
- `INTLAYER_CLIENT_ID` と `INTLAYER_CLIENT_SECRET`: [Studio のアクセスキー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/access_keys.md)。GitHub と Codeberg では、ワークフロー内の該当行のコメントも外してください。

追加する場所:

- **GitHub**: Settings → Secrets and variables → Actions
- **GitLab**: Settings → CI/CD → Variables. 「Protect variable」はチェックしないでください。
- **Bitbucket**: Repository settings → Repository variables
- **Codeberg**: Settings → Actions → Secrets

### GitLab が翻訳を push できるようにする

GitLab ジョブには push 権限が必要です。Settings → CI/CD → Job token permissions で Git push リクエストを許可するか、`write_repository` スコープを持つプロジェクトアクセストークンを `INTLAYER_GIT_TOKEN` 変数に追加します。

### コンポーネントのコードをコンテキストにする

ジョブはコードのチェックアウト上で実行されるため、`intlayer fill` はローカルと同じく、[コンパイラ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)が抽出したコンポーネントのソースを AI に送ります。コンポーネントを編集するだけで、その辞書が対象になります。無効にするにはコマンドに `--no-component-context` を追加します。

> モノレポでは、`--ci` がリポジトリ内のすべての Intlayer プロジェクトで各コマンドを実行します。

> `--git-diff` はターゲットブランチ以降に変更されたコンテンツだけを選びます。ブランチは `--git-diff-base` で指定します（デフォルトは `origin/main`）。

- [CLIドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)

## よくある質問

<FAQ>

<Question title="fill ジョブが翻訳をコミットしたのに、Intlayer のテストチェックが失敗したままなのはなぜですか？">

GitHub Actions では、fill と test のワークフローがプルリクエストで同時に開始されるため、test ジョブは翻訳が追加される前のコミットをチェックします。ボットのコミットメッセージには `[skip ci]` が含まれているので、新しい実行は開始されません。fill の push 後に test ジョブを再実行するか、ブランチにもう一度コミットを push してください。

</Question>

<Question title="フォークからのプルリクエストで Intlayer の fill ワークフローが実行されないのはなぜですか？">

生成される GitHub ワークフローは、意図的にフォークをスキップします。フォークからのプルリクエストはリポジトリのシークレットにアクセスできず、ジョブからの push も受け付けられません。test ワークフローには AI キーは不要です。コントリビューターのコンテンツを翻訳するには、メインリポジトリのブランチで自分で `intlayer fill` を実行してください。

</Question>

<Question title="CI ジョブはプルリクエストのたびにプロジェクト全体を翻訳しますか？">

いいえ。生成されるコマンドは `intlayer fill --git-diff --mode complete` で、ターゲットブランチと比較します。プルリクエストで変更されたコンテンツを対象にし、既存の翻訳は書き換えずに不足している翻訳だけを追加します。その他のフィルターについては [fill コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/fill.md)を参照してください。

</Question>

</FAQ>
