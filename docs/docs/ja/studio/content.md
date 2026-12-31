---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 6
title: "Intlayer Studio でコンテンツを管理する：辞書と翻訳"
description: "Intlayer Studio で辞書を作成、編集、翻訳、マージ、削除し、サイト上でコンテンツを編集して、タグ、コレクション、バリアントで整理する方法を説明します。"
keywords:
  - 辞書
  - 翻訳
  - コンテンツ管理
  - ビジュアルエディター
  - タグ
  - コレクション
  - バリアント
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - content
author: aymericzip
---

# Intlayer Studio でコンテンツを管理する

コンテンツは辞書に格納されます。一覧から編集する、並べて翻訳する、またはサイト上で直接編集できます。

| ページ                                                | 用途                                 |
| ----------------------------------------------------- | ------------------------------------ |
| [/](https://studio.intlayer.org)                      | 翻訳の進捗と不足分を確認する         |
| [/dictionary](https://studio.intlayer.org/dictionary) | 辞書の検索、作成、編集、削除         |
| [/translate](https://studio.intlayer.org/translate)   | 複数の辞書を 1 ページで翻訳する      |
| [/editor](https://studio.intlayer.org/editor)         | 稼働中のサイトでコンテンツを編集する |

この 4 つはいずれもトップバーで選択した環境を使います。編集する前に確認してください。

> プロジェクトのメンバーは辞書を作成・編集できますが、削除できるのは管理者だけです。レビュアーは翻訳を編集できますが、ソース言語は編集できません。[メンバーとロール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/members.md#プロジェクトのロール)を参照してください。

## 目次

<TOC/>

## 辞書を追加する

- **コードから**：[`npx intlayer dictionary push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/push.md) を実行します。
- **Studio から**：[/dictionary](https://studio.intlayer.org/dictionary) を開き、**作成** をクリックしてキーを入力します。アプリケーションはこのキーで辞書を読み込みます。

<StudioView page="dictionary" highlight="create" />

## リストの列を並べ替える

列の見出しを左右にドラッグするか、リストに **列** メニューがある場合はその行をドラッグします。キーボードでは、見出しにフォーカスして `Alt + Shift + ←` または `→` を押します。並び順はリストごとにブラウザに保存されます。

## リストをインポート・エクスポートする

リストのツールバーで **JSON をエクスポート** をクリックすると、項目をダウンロードできます。ファイルに含める内容を選択します。

| 選択肢                 | エクスポートされる項目                                                   |
| ---------------------- | ------------------------------------------------------------------------ |
| **すべてのデータ**     | リストの全ページにあるすべての項目                                       |
| **ページのフィルター** | 検索とフィルターに一致する項目。どちらかを使用しているときに表示されます |
| **選択中**             | チェックした行。1 行以上チェックしているときに表示されます               |
| **項目数を制限する**   | 入力した数まで                                                           |

**JSON をインポート** は、同じページからエクスポートしたファイルを読み込みます。項目数を確認してから **インポート** をクリックします。既存の項目は更新され、それ以外は追加されます。削除されるものはありません。最後に、インポートできなかった項目がダイアログに表示されます。

| リスト                         | 更新の対象になる一致条件                   | インポートに必要な権限               |
| ------------------------------ | ------------------------------------------ | ------------------------------------ |
| 辞書、コレクション、バリアント | ID、またはキー・item・バリアント           | コンテンツの編集（ロケール制限なし） |
| タグ                           | キー                                       | タグの編集                           |
| 用語集                         | 用語。設定ファイルの用語はそのまま残ります | 用語集の編集                         |
| ファネル                       | 名前                                       | アナリティクスの編集                 |
| テーブルのレコード             | ID                                         | レコードの編集                       |

テーブル、アセット、feature flag、実験はエクスポートのみ可能で、インポートはできません。アセットのエクスポートに含まれるのは詳細情報で、画像ファイルは含まれません。

## 辞書を編集する

[一覧](https://studio.intlayer.org/dictionary)で辞書をクリックするか、`/dictionary/<dictionary-key>` を開きます。ページには次のタブがあります。

- **コンテンツ**：フィールドとその翻訳。
- **詳細**：タイトル、説明、タグ、場所、タイプ。
- **メタデータ**：slug や日付などの追加データ。

フィールドを編集して **変更を保存** をクリックします。ボタンにカーソルを合わせると、保存前に各変更を確認できます。**変更を破棄** で保存済みのバージョンに戻ります。

サイトには次回のビルドで新しいコンテンツが反映されます。[Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/live-sync.md) を使うとすぐに反映されます。

## コンテンツを翻訳する

- **1 つの辞書**：**コンテンツ** タブで **未入力** に絞り込み、翻訳を入力するか、AI ボタンで行や列を補完します。保存する前に AI の値を確認してください。
- **複数の辞書**：[/translate](https://studio.intlayer.org/translate) を開いて編集し、**すべて保存** をクリックします。
- **自動**：[自動補完](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/projects.md#ai-と自動補完を設定する)を有効にします。するとトップバーに **翻訳ステータス** ボタンが表示され、実行中のジョブを確認できます。

AI 翻訳は、プロジェクトに独自の AI key がない限り、組織の [AI クレジット](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/organization.md#ai-クレジットとストレージを確認する)を使用します。

<StudioView page="translate" />

## 用語集を設定する

[/glossary](https://studio.intlayer.org/glossary) を開くと、製品名や重要な用語を AI がどう翻訳するかを指定できます。このページは、**表示するセクション** で **用語集** にチェックを入れるまでサイドバーに表示されません。

**用語を追加** をクリックし、各言語の翻訳を入力します。ブランド名などそのまま残す用語には **翻訳しない** にチェックを入れます。単語に複数の意味がある場合は、**意味** が AI の助けになります。

| ソース     | 編集する場所                                                                                                                                                                                                          |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Studio** | このページ                                                                                                                                                                                                            |
| **設定**   | `intlayer.config.ts` の [`ai.glossary`](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md#ai-設定-(ai)>) を編集し、`npx intlayer config push` を実行します。Studio では読み取り専用です |

両方で同じ用語を宣言している場合は、設定ファイルが優先されます。

- **管理者**は用語の追加、編集、削除ができます。
- **メンバー**は用語の追加と編集ができます。一部のロケールに制限されたメンバーは、そのロケールでレビュアーと同じ権限を持ちます。
- **レビュアー**は、ソース言語を除く担当言語の翻訳を編集できます。担当言語の用語を追加することもできます。

> Studio で追加した用語は、Intlayer が行う翻訳（auto-fill と、Intlayer アカウントでの `intlayer fill`）に適用されます。`@intlayer/ai` と自分のキーで `fill` を実行する場合は、設定ファイルの用語集だけが適用されます。

新しい用語を追加しても、既存の翻訳は変わりません。

## サイト上でコンテンツを編集する

[/editor](https://studio.intlayer.org/editor) を開きます。Studio にアプリケーションが表示されます。テキストを長押しするか、`Ctrl`/`⌘` + クリックすると、その辞書を編集できます。

このページを使うには、[プロジェクト設定](https://studio.intlayer.org/projects#configuration)にアプリケーション URL を設定し、アプリケーションに `@intlayer/editor` パッケージを導入する必要があります。[セットアップガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md#エディターとアナリティクスのパッケージをインストールする)を参照してください。

<StudioView page="editor" />

## 辞書を削除する

- **1 件**：辞書を開いて **辞書を削除** をクリックし、ボタンを長押しして確定します。
- **複数**：[一覧](https://studio.intlayer.org/dictionary)でチェックを入れて **削除** をクリックし、ボタンを長押しして確定します。

Studio で辞書を削除しても、コード内の `.content` ファイルは削除されません。

## 重複をマージする

2 つの辞書が同じキーを持つ場合、[一覧](https://studio.intlayer.org/dictionary)の上に **マージ** ボタンが表示されます。残す方を選びます。選んだ辞書の値が優先され、もう一方は削除されます。

## タグ、コレクション、バリアントで整理する

| ページ                                                | 用途                                                                                                                                                                  |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [/tags](https://studio.intlayer.org/tags)             | 辞書をグループ化し、トーンなどの指示を AI に与える                                                                                                                    |
| [/collection](https://studio.intlayer.org/collection) | 1 つのキーを共有するアイテムの一覧を管理する。[コレクション](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/collections.md)を参照 |
| [/variants](https://studio.intlayer.org/variants)     | 同じコンテンツの複数バージョンを管理する。[バリアント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/variants.md)を参照          |

これらのページはサイドバーで非表示になっていることがあります。[非表示のセクションを表示する](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/navigation.md#非表示のセクションを表示する)を参照してください。

## 画像をアップロードする

[/assets](https://studio.intlayer.org/assets) を開き、**画像をアップロード** をクリックしてから **URLをコピー** すると、コンテンツで画像を使えます。

検索バーで画像を名前から探せます。**表示モード** でグリッドと一覧を切り替えられます。

### 言語ごとに異なる画像を表示する

多言語プロジェクトでは、アップロードのたびに **言語** が開きます。既存の画像の場合は、カードの **言語** アイコンをクリックします。言語の横の **画像を追加** をクリックすると、その言語の画像を設定できます。

画像の **拡大表示** をクリックすると各バージョンを閲覧できます。最初にデフォルト画像、続いて各言語の画像が表示され、そこから置き換えや削除ができます。

コンテンツで使う URL は変わりません。画像は次の順で選ばれます。

1. `locale` 検索パラメーター：`https://…/image.png?locale=fr`
2. 訪問者の `INTLAYER_LOCALE` cookie
3. デフォルト画像

`fr-CA` に画像がない場合は、`fr` の画像が使われます。言語を追加する前から URL が使われていた場合、キャッシュが最大 1 時間、以前の画像を返すことがあります。

> ブラウザは cookie を、設定されたドメインにしか送信しません。サイトと Intlayer API が異なるドメインにある場合（ホスト版では常にそうです）は、URL に `?locale=` を追加してください。

## よくある質問

<FAQ>

<Question title="辞書が一覧に表示されないのはなぜですか？">

トップバーのプロジェクトと環境、次に一覧のフィルターを確認してください。辞書がコードにしか存在しない場合は、先に push してください。

</Question>
<Question title="辞書を編集や保存できないのはなぜですか？">

辞書の作成と編集には、プロジェクトの **管理者** または **メンバー** ロールが必要です。レビュアーは翻訳のみ編集でき、ソース言語は編集できません。一部の言語に制限されたメンバーは、その言語だけを編集できます。また、コードから取り込まれた一部のフィールドは読み取り専用です。

</Question>
<Question title="辞書とデータベーステーブルのどちらを使うべきですか？">

インターフェースのテキストには辞書を、製品や記事などのデータには[テーブル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_database.md#辞書とテーブルのどちらを使う？)を使います。

</Question>

</FAQ>

## 関連リンク

- [Studio の各機能の場所](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/studio/navigation.md)
- [Intlayer Studio のセットアップ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)
- [フィーチャーフラグ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/feature_flags.md)
