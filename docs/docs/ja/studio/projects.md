---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Intlayer Studio のプロジェクト管理：環境、Git、設定"
description: "Intlayer Studio のプロジェクトを作成し、言語とアプリケーション URL の変更、環境の追加、Git リポジトリの接続、AI の設定、プロジェクトの削除を行います。"
keywords:
  - プロジェクト
  - 環境
  - Git リポジトリ
  - 設定
  - Webhooks
  - 自動補完
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - projects
author: aymericzip
---

# Intlayer Studio でプロジェクトを管理する

プロジェクトは、1 つのアプリケーションのコンテンツ、アクセスキー、設定を保持します。

アプリケーションごとにプロジェクトを分けると、アナリティクス、フィーチャーフラグ、アクセスキーが分離されます。プロジェクト間で[辞書を共有](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md#projectids-string)できます。

**場所：** [https://studio.intlayer.org/projects](https://studio.intlayer.org/projects)。選択中のプロジェクトの設定が表示され、各セクションはサイドバーにあります。何も選択していない場合はプロジェクト一覧が表示されます。一覧に戻るには、サイドバーの **すべてのプロジェクトに戻る** をクリックします。

## 目次

<TOC/>

## プロジェクトを探す

一覧を名前で検索し、プロジェクトをクリックして開きます。別のページから切り替えるには、トップバーのプロジェクトメニューを開きます。

名前の横のロゴは、プロジェクトのフレームワークです。TanStack Start の場合は UI ライブラリ（React または Solid）です。Studio は、アプリケーション URL を設定または変更したときに、フレームワークを検出してスクリーンショットを撮影します。[`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/configuration.md) は代わりに `package.json` から読み取ります。それまで Studio には名前の頭文字が表示されます。

## プロジェクトを作成する

一覧で **プロジェクトを作成** をクリックするか、トップバーのプロジェクトメニューで **新しいプロジェクトを作成** をクリックします。次のいずれかを選びます。

- **Git リポジトリをインポート**：Studio が `intlayer.config` を見つけ、そこからプロジェクトを作成します。
- **空のプロジェクトから始める**：名前を入力します。

リポジトリ形式の名前は読みやすい名前になります。`intlayer-vite-react-template` は **Intlayer Vite React Template** になります。名前を変更するには、[/projects#general](https://studio.intlayer.org/projects#general) を開きます。

プロジェクト数は[プラン](https://studio.intlayer.org/pricing)によって異なります。次に、[アクセスキーを作成](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/access_keys.md)してアプリケーションを接続します。

## 設定を変更する

**場所：** [/projects#configuration](https://studio.intlayer.org/projects#configuration)

このセクションには、プロジェクトの言語、アプリケーション URL、AI 設定があります。更新方法は次のとおりです。

- [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/configuration.md) でコードから push する。
- プロジェクトの管理者は、セクションのボタン **設定を編集**、**設定ファイルをアップロード**、**リポジトリからインポート** を使う。これらはプロジェクトに設定ができると表示されます。

<StudioView page="projects#configuration" highlight="locales" />

[ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/content.md#サイト上でコンテンツを編集する)にはアプリケーション URL が必要です。

## 環境を使う

**場所：** [/projects#general](https://studio.intlayer.org/projects#general) の **環境**

環境ごとに独自のコンテンツがあります。`production` は常に存在し、削除できません。環境の作成、移行、削除ができるのはプロジェクトの管理者だけです。

- **作成**：**環境を追加** をクリックし、`staging` などの名前を入力して **作成** をクリックします。
- **切り替え**：一覧で選択するか、トップバーの環境メニューを使います。
- **URL の設定**：鉛筆アイコンをクリックし、`https://my-app-staging.vercel.app` のようにアプリの実行先を入力します。アナリティクス、ビジュアルエディター、公開キーを使うブラウザリクエストがそのドメインで動作するようになります。URL がない場合は、プロジェクトの URL が使われます。
- **コンテンツのコピー**：**移行** をクリックし、コピー元とコピー先、次にコピーする内容を選びます。**不足分のみ補完** はコピー先の既存コンテンツを保持し、**すべて上書き** は置き換えます。
- **削除**：ゴミ箱アイコンをクリックし、ボタンを長押しして確定します。環境のコンテンツと設定は失われます。

CLI では、`--env staging` で `.env.staging` が読み込まれます。

```bash
npx intlayer dictionary push --env staging
```

`npx intlayer config push --env staging` は、`auth.applicationURL` を含む設定をその環境に保存します。プロジェクトの設定は変わりません。

<StudioView page="projects#general" highlight="environments" />

## AI と自動補完を設定する

**場所：** [/projects#ai](https://studio.intlayer.org/projects#ai)

- **OpenRouter を使用**：自分の OpenRouter key とモデルで AI 機能を実行します。プランの AI クレジットは使われなくなります。
- **プッシュ時に自動補完**：辞書が変更されると、不足しているコンテンツを自動で翻訳します。

<StudioView page="projects#ai" highlight="auto-fill" />

コードベースから翻訳する場合は、[Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/autoFill.md) を参照してください。

## Git リポジトリを接続する

**場所：** [/projects#repository](https://studio.intlayer.org/projects#repository)

Studio は GitHub、GitLab（セルフホストを含む）、Bitbucket、Codeberg、Gitee に対応しています。プロバイダーをクリックすると、アカウントが未接続の場合はすぐに認可ページが開きます。次にリポジトリを選択します。Intlayer の設定ファイルが 1 つだけなら、Studio は確認せずにそれを使います。

接続後、プロジェクトにアクセスキーがない場合は、[アクセスキー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/access_keys.md)の作成を提案するダイアログが表示されます。

次の操作もできます。

- **ブランチを変更する**：接続済みリポジトリの **ブランチ** を編集して **保存** をクリックします。ブランチには設定ファイルが必要です。
- **Studio の編集をリポジトリにコミット**：location が `hybrid` の辞書を Studio で編集すると、その `.content` ファイルが更新されてコミットされます。
- **コンポーネントのコードを翻訳コンテキストとして使用**：Studio が[コンパイラ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)で抽出された辞書を翻訳するとき、AI はリポジトリのコンポーネントのソースを受け取り、各テキストの表示場所を把握します。CSS クラスは削除され、検出された secret は伏せ字になります。デフォルトでオンです。
- **CIを設定**：リポジトリに CI ワークフローがあるかを確認し、コンテンツ変更時にアプリケーションをビルドするワークフローを追加します。
- **Webhookを追加**：コンテンツが変更されたときに Vercel、Netlify、独自のパイプラインを呼び出します。

<StudioView page="projects#repository" highlight="provider" />

[CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/CI_CD.md) を参照してください。

## プロジェクトの使用状況を確認する

**場所：** [/projects#usage](https://studio.intlayer.org/projects#usage)

- **AI使用量**：直近 7 日、30 日、90 日のクレジット、トークン、リクエストを日別に表示します。自分の AI key での呼び出しはトークンには含まれますが、クレジットには含まれません。
- **機能**、**モデル**、**アクセスキー** で内訳を確認できます。メンバーには自分が作成したアクセスキーだけが表示されます。
- **メンバー** はメンバーごとの使用量で、管理者にのみ表示されます。
- **ストレージ**：プロジェクトのデータベーステーブルとアセットのサイズ、および組織のプランの残量です。セルフホストのインスタンスにはストレージ制限がないため、非表示になります。

組織の管理者は **プロジェクト** から **組織** に切り替えて、すべてのプロジェクトをまとめて確認できます。

<StudioView page="projects#usage" />

## プロジェクトを削除する

> [!WARNING]
> この操作は元に戻せません。すべての環境で、プロジェクト内のすべてが削除されます。辞書、タグ、アセットとそのファイル、データベーステーブル、フィーチャーフラグ、実験、アナリティクス、アクセスキー、設定が対象です。

このセクションはプロジェクトの管理者にのみ表示されます。

1. [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone) を開き、**プロジェクトを削除** をクリックします。
2. プロジェクトと一緒に削除されるものの一覧を確認します。
3. プロジェクト名を入力するか、ボタンでコピーして貼り付けます。
4. **削除** を長押しして確定します。

他のプロジェクトと共有している辞書は保持され、このプロジェクトから外されるだけです。プロジェクトメンバーのアカウントも保持されます。

<StudioView page="projects#danger-zone" highlight="delete" />

## 関連リンク

- [Studio の各機能の場所](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/navigation.md)
- [アクセスキー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/access_keys.md)
- [メンバーとロール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/members.md)
- [設定リファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)
