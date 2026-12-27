---
createdAt: 2026-12-27
updatedAt: 2026-12-27
priority: 6
title: "Intlayer GitHub App：プルリクエストの翻訳を自動化"
description: "Intlayer GitHub App をインストールすると、プルリクエストの不足しているコンテンツを翻訳し、必須ロケールを確認し、Intlayer Studio の編集をリポジトリにコミットできます。"
keywords:
  - GitHub App
  - GitHub Actions
  - Pull Request
  - 自動翻訳
  - CI/CD
  - Intlayer
  - ローカライゼーション
  - 開発ツール
slugs:
  - doc
  - github-app
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "初期履歴"
author: aymericzip
---

# GitHub App：プルリクエストの翻訳を自動化

[Intlayer GitHub App](https://github.com/apps/intlayer-i18n) は、リポジトリを Intlayer に接続します。インストールすると、次のことを行います。

- コンテンツを翻訳して確認する workflow を含むプルリクエストを開きます。
- 選択したリポジトリに [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md) がコミットできるようにします。チームメンバーの GitHub アカウントには依存しません。

コードのビルドは Intlayer のサーバーではなく、お使いの GitHub Actions で実行されます。

## アプリを設定する

<Steps>

<Step number={1} title="リポジトリを準備する">

デフォルトブランチに `intlayer.config` ファイルが必要です。まだない場合は、次を実行します。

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

先にアプリをインストールすることもできます。このファイルがデフォルトブランチに入ると、アプリがプルリクエストを開きます。

</Step>

<Step number={2} title="アプリをインストールする">

アプリは GitHub 上の専用ページからインストールします。このページは Intlayer のソースコードのリポジトリではありません。お使いのコンピューターや依存関係には何も追加されません。

1. [Intlayer アプリのページ](https://github.com/apps/intlayer-i18n)を開き、**Install** をクリックします。
2. アカウントまたは組織を選びます。
3. **Only select repositories** を選択し、Intlayer を使うリポジトリを選びます。
4. **Install** をクリックします。

GitHub は、選択したリポジトリへのアクセスだけをアプリに許可します。その後、アプリは `intlayer.config` ファイルがある各リポジトリでプルリクエストを開きます。

組織では、オーナーによるインストールの承認が必要な場合があります。

</Step>

<Step number={3} title="AI キーを追加する">

翻訳の workflow には AI へのアクセスが必要です。リポジトリで **Settings → Secrets and variables → Actions** を開き、次のいずれかを追加します。

- `AI_API_KEY`： AI プロバイダーのキー。デフォルトは OpenAI です。別のプロバイダーを使うには、`intlayer-fill.yml` の `AI_PROVIDER` と `AI_MODEL` を変更します。
- `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET`： [Studio のアクセスキー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/access_keys.md)。`intlayer-fill.yml` の該当する行のコメントも解除します。

キーがない場合、翻訳のステップはスキップされ、workflow は成功のままです。

</Step>

<Step number={4} title="プルリクエストをマージする">

アプリは **ci: add Intlayer workflows** という名前のプルリクエストを開きます。内容を確認してマージしてください。次のファイルが追加されます。

| ファイル                              | プルリクエストごとの動作                                                                                                       |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `.github/workflows/intlayer-fill.yml` | 不足しているコンテンツを翻訳し、ブランチにコミットします                                                                       |
| `.github/workflows/intlayer-test.yml` | [必須ロケール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)の翻訳が不足していると失敗します |

コマンドは、お使いのパッケージマネージャーと、monorepo の場合はその構成に合わせて生成されます。既存のファイルは変更されません。

</Step>

<Step number={5} title="リポジトリを Studio に接続する" isOptional={true}>

Studio の編集をリポジトリにコミットする場合や、コンテンツの変更時にパイプラインを実行する場合は、この手順を行います。

1. [/projects#repository](https://studio.intlayer.org/projects#repository) を開き、**GitHub** をクリックします。
2. リポジトリを選択します。GitHub アカウントに書き込み権限が必要です。
3. **Studio の編集をリポジトリにコミット** など、必要なオプションを有効にします。

<StudioView page="projects#repository" highlight="provider" />

アプリをインストールする前に接続したリポジトリは、一度切断してから再接続してください。以降、Studio は GitHub アカウントの代わりにアプリを使います。

</Step>

</Steps>

## 動作を確認する

デフォルト言語だけにテキストを追加するプルリクエストを開きます。**Intlayer Fill** が不足している翻訳をブランチにコミットします。

## 権限

| 権限              | アクセス           | 用途                                                                                 |
| ----------------- | ------------------ | ------------------------------------------------------------------------------------ |
| **Contents**      | 読み取りと書き込み | 設定ファイルを見つけ、コンテンツをコミットする                                       |
| **Pull requests** | 読み取りと書き込み | 設定用のプルリクエストを開き、ブランチが保護されている場合は Studio の編集を提案する |
| **Workflows**     | 読み取りと書き込み | workflow ファイルを追加する                                                          |
| **Metadata**      | 読み取り専用       | すべてのアプリで GitHub が必須としている                                             |

選択したリポジトリの変更やアプリのアンインストールは、GitHub の **Settings → Applications → Installed GitHub Apps** で行います。組織の場合は、組織の **Settings → GitHub Apps** を開きます。

## よくある質問

<FAQ>

<Question title="アプリがプルリクエストを開かないのはなぜですか？">

次の場合、アプリは何もしません。

- デフォルトブランチに `intlayer.config` ファイルがない。
- 2 つの workflow ファイルがすでに存在する。
- このプルリクエストを以前に開いたことがある（閉じた場合も含む）。

最後の場合は、`npx intlayer init ci` で workflow を自分で追加してください。

</Question>

<Question title="GitHub Actions で Intlayer を使うにはアプリが必要ですか？">

いいえ。`npx intlayer init ci` で同じ workflow を作成できます。[CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/CI_CD.md) を参照してください。

</Question>

<Question title="GitLab、Bitbucket、Codeberg でも使えますか？">

アプリは GitHub 専用です。ほかのプロバイダーでは `npx intlayer init ci --provider <gitlab|bitbucket|codeberg>` を使ってください。

</Question>

<Question title="翻訳の後、プルリクエストがチェック待ちのままになるのはなぜですか？">

**Intlayer Fill** のコミットは workflow を再実行しません。ブランチでチェックが必須の場合は、プルリクエストに別のコミットをプッシュして実行してください。

</Question>

</FAQ>

## 関連ドキュメント

- [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/CI_CD.md)
- [Studio のプロジェクト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/projects.md)
- [CLI で翻訳を補完する](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/fill.md)
