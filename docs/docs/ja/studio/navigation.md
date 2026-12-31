---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 8
title: "Intlayer Studio ナビゲーション：各ページと設定の場所"
description: "作業ごとの Intlayer Studio の URL を確認できます。アクセスキーの作成、メンバーの追加、辞書の管理、環境の切り替え、プランの変更、アカウントの削除など。"
keywords:
  - Intlayer Studio
  - ナビゲーション
  - ダッシュボード
  - アクセスキー
  - メンバー
  - 辞書
  - アカウント設定
  - CMS
slugs:
  - doc
  - concept
  - studio
  - navigation
author: aymericzip
---

# Intlayer Studio ナビゲーション

[Intlayer Studio](https://studio.intlayer.org) の作業ごとの直接 URL です。

セルフホストの場合は、`https://studio.intlayer.org` を自分の URL に置き換えてください。パスは同じです。

## 目次

<TOC/>

## はじめに：組織、プロジェクト、環境

Studio には 3 つの階層があります。

- **組織** は、メンバー、プラン、プロジェクトを保持します。
- **プロジェクト** は、1 つのアプリケーションのコンテンツ、アクセスキー、設定を保持します。
- **環境**（`production`、`staging` など）は、プロジェクトのコンテンツの独自バージョンを持ちます。

Studio の URL にはプロジェクト名が含まれません。**各ページには、トップバーで選択した組織、プロジェクト、環境が表示されます**。リンク先の内容が違う場合は、まずそれらを確認してください。

<StudioView page="overview" highlight="projects" />

## 作業からページを探す

### アカウント

| やりたいこと                     | 移動先                                                                          |
| -------------------------------- | ------------------------------------------------------------------------------- |
| ログインする                     | [/auth/login](https://studio.intlayer.org/auth/login)                           |
| アカウントを作成する             | [/auth/register](https://studio.intlayer.org/auth/register)                     |
| 忘れたパスワードをリセットする   | [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) |
| 名前、アバター、パスワードを変更 | [/profile](https://studio.intlayer.org/profile)                                 |
| 2FA の有効化やパスキーの追加     | [/profile](https://studio.intlayer.org/profile)                                 |
| GitHub、GitLab、Google を接続    | [/profile](https://studio.intlayer.org/profile)、**連携アカウント**             |
| アカウントを削除する             | [/profile](https://studio.intlayer.org/profile)、下部の **アカウントを削除**    |

[アカウントを管理する](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/account.md)を参照してください。

### プロジェクト

| やりたいこと                               | 移動先                                                                        |
| ------------------------------------------ | ----------------------------------------------------------------------------- |
| プロジェクトの作成、表示、名前変更         | [/projects](https://studio.intlayer.org/projects)                             |
| アクセスキーの作成、更新、削除             | [/projects#access-keys](https://studio.intlayer.org/projects#access-keys)     |
| プロジェクトへのメンバー追加、アクセス制限 | [/projects#members](https://studio.intlayer.org/projects#members)             |
| 言語やアプリケーション URL の変更          | [/projects#configuration](https://studio.intlayer.org/projects#configuration) |
| 環境の作成、移行、削除                     | [/projects#general](https://studio.intlayer.org/projects#general)             |
| 自分の AI key の使用、自動補完の有効化     | [/projects#ai](https://studio.intlayer.org/projects#ai)                       |
| Git リポジトリ、CI、webhooks の接続        | [/projects#repository](https://studio.intlayer.org/projects#repository)       |
| 日ごとの AI 利用状況とストレージの確認     | [/projects#usage](https://studio.intlayer.org/projects#usage)                 |
| プロジェクトを削除する                     | [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone)     |

[プロジェクトを管理する](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/projects.md)と[アクセスキー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/access_keys.md)を参照してください。

### 組織

| やりたいこと                       | 移動先                                                                            |
| ---------------------------------- | --------------------------------------------------------------------------------- |
| 組織の名前を変更する               | [/organization#general](https://studio.intlayer.org/organization#general)         |
| メンバーの招待や削除、ロールの変更 | [/organization#members](https://studio.intlayer.org/organization#members)         |
| プランの変更、請求書の確認         | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| AI クレジットとストレージの確認    | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| SSO を設定する                     | [/organization#security](https://studio.intlayer.org/organization#security)       |
| 独自のプロバイダーからメールを送る | [/organization#email](https://studio.intlayer.org/organization#email)             |
| 組織を削除する                     | [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone) |

[メンバーとロール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/members.md)と[組織を管理する](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/organization.md)を参照してください。

### コンテンツ

| やりたいこと                                     | 移動先                                                        |
| ------------------------------------------------ | ------------------------------------------------------------- |
| 翻訳の進捗を確認する                             | [/](https://studio.intlayer.org)、**概要** ページ             |
| 辞書の作成、編集、削除                           | [/dictionary](https://studio.intlayer.org/dictionary)         |
| 1 つの辞書を開く                                 | `/dictionary/<dictionary-key>`                                |
| 複数の辞書を並べて翻訳する                       | [/translate](https://studio.intlayer.org/translate)           |
| サイト上でコンテンツを直接編集する               | [/editor](https://studio.intlayer.org/editor)                 |
| コレクションを管理する                           | [/collection](https://studio.intlayer.org/collection)         |
| バリアントを管理する                             | [/variants](https://studio.intlayer.org/variants)             |
| タグで AI に指示する                             | [/tags](https://studio.intlayer.org/tags)                     |
| AI が従う用語集の設定                            | [/glossary](https://studio.intlayer.org/glossary)             |
| 画像をアップロードする                           | [/assets](https://studio.intlayer.org/assets)                 |
| テーブルとレコードを閲覧する                     | [/database](https://studio.intlayer.org/database)             |
| レコードのインポートやエクスポート               | `/database/<table>`                                           |
| その他のリストを JSON でインポート・エクスポート | ツールバーの **JSON をインポート** と **JSON をエクスポート** |
| テーブルのスキーマを確認する                     | `/database/<table>/schema`                                    |
| テーブルを空にする、または削除する               | `/database/<table>/settings`                                  |

[コンテンツを管理する](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/content.md)と [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_database.md) を参照してください。

### リリースと計測

| やりたいこと                      | 移動先                                                                      | ガイド                                                                                                           |
| --------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| フィーチャーフラグを切り替える    | [/flags](https://studio.intlayer.org/flags)                                 | [フィーチャーフラグ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/feature_flags.md)             |
| A/B テストを確認、開始する        | [/experiments](https://studio.intlayer.org/experiments)                     | [A/B テスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/ab_testing.md)                        |
| A/B テストを作成する              | [/experiments/new](https://studio.intlayer.org/experiments/new)             | [A/B テスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/ab_testing.md)                        |
| 訪問者、ページ、言語を確認        | [/analytics](https://studio.intlayer.org/analytics)                         | [アナリティクス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/analytics.md)                     |
| `track()` で送ったゴールを確認    | [/analytics#signals](https://studio.intlayer.org/analytics#signals)         | [アナリティクス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/analytics.md)                     |
| コンバージョンファネルの作成      | [/analytics#funnels](https://studio.intlayer.org/analytics#funnels)         | [アナリティクス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/analytics.md#ファネル)            |
| 分析データの削除                  | [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone) | [アナリティクス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/analytics.md#データを削除する)    |
| A/B テスト結果のリセット          | `/experiments/<experiment-key>/setup`                                       | [A/B テスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/ab_testing.md#実行中の実験を変更する) |
| サイトの i18n SEO 問題を検査      | [/scanner](https://studio.intlayer.org/scanner)                             |                                                                                                                  |
| GitHub リポジトリをオンライン編集 | [/ide](https://studio.intlayer.org/ide)                                     |                                                                                                                  |

## インターフェースの操作

### トップバー

- **組織、プロジェクト、環境のメニュー**：切り替えや、組織やプロジェクトの作成ができます。環境メニューは、プロジェクトに複数の環境がある場合にのみ開きます。
- **アプリケーションメニュー**: `auth.applicationURL` に複数の URL があると表示されます。ビジュアルエディタ、スキャナー、サイトへのリンクが開く URL を選択します。Analytics には独自のドメインフィルターがあります。
- **検索**（`Ctrl + K` または `⌘ K`）：任意のページ、辞書、データベーステーブル、タグを開いたり、テーマを変更したりできます。
- **使用量リング**：残りの AI クレジットとストレージ。
- **AIアシスタント**：プロジェクトに関する質問に答え、変更も行えます。変更は事前に承認します。

ページタイトルの横にある情報アイコン（**このページについて**）をクリックすると、ページの用途を確認し、ガイドを開けます。

Studio の言語とテーマはページの下部にあります。

<StudioView page="assistant" />

### サイドバー

サイドバーはページを **コンテンツ**、**開発**、**インサイト**、**設定** に分類します。

- **すべてのプロジェクトに戻る** をクリックすると、現在のプロジェクトを離れて一覧を表示します。そこから **すべての組織に戻る** で組織の一覧を表示します。
- 下部のメールアドレスをクリックすると、プロフィールを開く、別のアカウントを追加する、ログアウトするといった操作ができます。
- 辞書、タグ、テーブル、エディターのページにカーソルを合わせて **その他の操作** を開くと、ピン留めや名前変更ができます。項目はドラッグして並べ替えられます。
- 辞書、タグ、テーブル、データベースのレコードを開いてピンアイコン（**サイドバーにピン留め**）をクリックすると、サイドバーに残せます。
- `Alt + ←` でサイドバーを折りたたみます。

<StudioView page="dictionary" />

### 非表示のセクションを表示する

デフォルトで非表示のもの：

| セクション                                               | 表示方法                                                                                                                                                                   |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| データベース、バリアント、フィーチャーフラグ、A/B テスト | push した設定で宣言されると表示されます。先に表示するには、設定アイコン（**表示するセクション**）をクリックします。                                                        |
| コレクション、タグ                                       | 辞書が使用すると表示されます。先に表示するには **表示するセクション** を使います。                                                                                         |
| 用語集                                                   | 最初は常に非表示です。表示するには **表示するセクション** を使います。                                                                                                     |
| エディタ                                                 | push した設定で `editor.enabled` が `true` になると表示されます。先に表示するには **表示するセクション** を使います。                                                      |
| IDE                                                      | [/projects#repository](https://studio.intlayer.org/projects#repository) で GitHub リポジトリを接続すると表示されます。先に表示するには **表示するセクション** を使います。 |
| アセット                                                 | プロジェクトにアセットがあると表示されます。最初のアセットをアップロードするには **表示するセクション** を使います。                                                       |
| スキャナー                                               | プロジェクトのアプリケーション URL が公開されていると表示されます。`localhost` の URL はスキャンできません。                                                               |
| 分析                                                     | push した設定で `@intlayer/analytics` が有効になるか、訪問データが収集されると表示されます。先に表示するには **表示するセクション** を使います。                           |

**辞書** と **翻訳** はデフォルトで表示されます。非表示にするには、**表示するセクション** でチェックを外します。

`npx intlayer config push` を実行すると、`intlayer.config.ts` をもとにこれらのデフォルトが更新されます。その後も **表示するセクション** でどのセクションも表示・非表示を切り替えられます。選択内容は、push でデフォルトが変わるまでブラウザに保存されます。

ロールによってセクションが非表示になることもあります。データベース、フィーチャーフラグ、A/B テストには、対応する読み取り権限が必要です。

## よくある質問

<FAQ>

<Question title="/projects を開くと一覧ではなく 1 つのプロジェクトの設定が表示されるのはなぜですか？">

プロジェクトが選択されています。サイドバー上部の **すべてのプロジェクトに戻る** をクリックすると一覧が表示されます。

</Question>
<Question title="リンクを開くとプロジェクトや組織のページに移動するのはなぜですか？">

そのページにはプロジェクトが必要ですが、何も選択されていません。組織、次にプロジェクトを選択してから、もう一度リンクを開いてください。

</Question>
<Question title="ボタンが無効だったり、セクションがなかったりするのはなぜですか？">

ロールがその操作を許可していません。たとえば、プロジェクトの削除はプロジェクトの管理者にのみ表示されます。[メンバーとロール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/members.md)を参照してください。

</Question>

</FAQ>
