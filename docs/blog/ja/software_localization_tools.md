---
createdAt: 2026-12-10
updatedAt: 2026-12-29
priority: 8
title: "JavaScript アプリ向けソフトウェアローカライズツール（2027年版）"
description: "JavaScript アプリに必要なローカライズツール：i18n ライブラリ、文字列の抽出、AI 翻訳と機械翻訳、TMS または CMS、CI チェック、SEO 監査。"
keywords:
  - ローカライズ ソフトウェア
  - ローカライズ ツール
  - ソフトウェア ローカライズ ツール
  - ローカライズ プラットフォーム
  - アプリ ローカライズ
  - i18n ツール
slugs:
  - blog
  - software-localization-tools
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# ソフトウェアローカライズツール：JavaScript アプリのためのスタック

「ローカライズソフトウェア」が指すものはさまざまです。React ライブラリ、文字列を抽出するコマンド、翻訳プラットフォーム、機械翻訳 API、CI のチェックなど。ローカライズツールの一覧はたいていこれらを混ぜているため、比較が難しくなります。

このガイドでは作業を6つのレイヤーに分け、それぞれの代表的なツールを挙げ、JavaScript アプリで使える3つのスタックを紹介します。ネイティブモバイル、ゲーム、ドキュメントはツールが異なるため扱いません。

## 目次

<TOC/>

## 6つのレイヤー

| レイヤー           | 役割                                                 | 代表的なツール                                                                       |
| :----------------- | :--------------------------------------------------- | :----------------------------------------------------------------------------------- |
| 1. i18n ライブラリ | 正しいテキスト、複数形、日付、数値を表示する         | `react-i18next`、`next-intl`、`vue-i18n`、`react-intl`、Lingui、Intlayer             |
| 2. 抽出            | ハードコードされた文字列をコンポーネントから取り出す | `i18next-cli`、`formatjs extract`、`lingui extract`、`intlayer extract`              |
| 3. 翻訳            | 他のロケールを作る                                   | 翻訳者、DeepL、Google 翻訳、LLM（OpenAI、Anthropic、Mistral）                        |
| 4. 管理            | 人が翻訳を編集・レビューできるようにする             | TMS（Crowdin、Lokalise、Phrase、Tolgee、Weblate、Locize）、CMS、ビジュアルエディター |
| 5. 品質チェック    | リリース前に欠けた翻訳や壊れた翻訳を見つける         | 型、キー欠落のテスト、疑似ロケール、ICU の検証                                       |
| 6. 配信と SEO      | ユーザーとクローラーに正しいロケールを届ける         | ロケールのルーティング、`hreflang`、ローカライズされたサイトマップ、バンドル監査     |

最も注目されるのはレイヤー4です。営業チームが付いているのがこのレイヤーだからです。私の経験では、本番のバグはレイヤー1、5、6から生まれます。

## 1. i18n ライブラリ

ライブラリは、コンテンツをどこに置き、そのうちどれだけがブラウザに届くかを決めます。[TanStack Start のベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/tanstack.md)では、namespace を手作業で分割するまで、ほとんどのライブラリが他のすべてのページのコンテンツ（バンドル内の翻訳コンテンツの約90%）を送っていました。ダウンロード数ではなく、この点で選んでください。[React ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/how_to_pick_react_i18n_library.md)で選び方を説明しています。

- [TanStack Start のベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/tanstack.md)
- [React ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/how_to_pick_react_i18n_library.md)

## 2. 抽出

<iframe title="i18nのすべて：Web国際化の完全ガイド" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

抽出ツールには3つのレベルがあります。キー抽出ツール（`formatjs extract`、`i18next-cli extract`）は、すでに関数で囲んだキーを集めてカタログに書き出します。メッセージ抽出ツール（`lingui extract`）は原文をキーとして使うため、キーを考える代わりにテキストをマクロで囲みます。コード書き換えツールはハードコードされたテキストを自分で見つけます。`i18next-cli localize` はそれを `t()` で囲んでプロジェクトを Locize に接続し、Intlayer のコンパイラーはそれをリポジトリ内の各コンポーネントの隣にあるコンテンツファイルへ移します。

- [Intlayer コンパイラー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)
- [コンパイラーと宣言的 i18n の比較](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/compiler_vs_declarative_i18n.md)

## 3. 翻訳

3つの手段があり、組み合わせて使われることもよくあります。

- 社内または翻訳会社の人間の翻訳者は、マーケティングや法務の文章に最も向いていますが、最も遅く高価な選択肢です。
- 機械翻訳（DeepL、Google 翻訳）は速くて安いものの、1文ずつ処理し、プロダクトについて何も知りません。
- 大規模言語モデルはコンテキストを受け取れます。コンポーネント、トーン、そのまま残す用語などです。そのため、多くのチームが UI の翻訳を LLM の下訳から始めるようになりました。

モデルをどこで呼び出すかは請求額に影響します。TMS の中では、AI 翻訳はプラットフォームの条件で課金されます。自分の CLI からなら、モデルのプロバイダーに直接支払います。

## 4. 管理

「ローカライズプラットフォーム」と呼ばれるのはこのレイヤーです。2つのモデルがあります。

- TMS はすべての文字列のコピーを持ち、リポジトリと同期します。翻訳者や翻訳会社が作業の大半を担う場合に適しています。[翻訳管理システムの役割](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/translation_management_system.md)を参照してください。
- リポジトリを信頼できる唯一の情報源とし、その上にコードを書かない人のためのビジュアルエディターや CMS を置きます。開発者と AI が作業の大半を担う場合に適しています。

- [翻訳管理システムの役割](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/translation_management_system.md)

## 5. 品質チェック

翻訳のバグが本番に届くのは、誰もチェックしていないからです。次の4つのチェックで大半を防げます。

- キーに型を付け、`t("checkout.totl")` で build が失敗するようにする。
- CI で翻訳欠落のテストを行い、半分しか翻訳されていないロケールが出荷されないようにする。
- プレースホルダーと複数形を検証し、`{count}` が `{件数}` に翻訳されないようにする。
- 疑似ロケールで、ハードコードされた文字列や長いテキストで崩れるレイアウトを見つける。

- [欠けている翻訳を検出する](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/detecting_missing_translations.md)
- [翻訳をテストする](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/i18n_testing_strategies.md)

## 6. 配信と SEO

検索エンジンに見つけてもらえない翻訳ページや、JavaScript に他の9言語を抱えている翻訳ページは、半分しか完成していません。URL のロケール、`<html lang>`、互いにリンクし合う `hreflang` の alternate、ローカライズされたサイトマップ、そして他のロケールのコンテンツがバンドルにどれだけ入っているかを確認してください。[i18n SEO スキャナー](https://intlayer.org/i18n-seo-scanner)は任意の公開 URL でこれらをチェックし、`npx intlayer scan` は CI から同じチェックを実行します。

- [i18n SEO スキャナー](https://intlayer.org/i18n-seo-scanner)
- [scan コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/scan.md)
- [hreflang ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/hreflang_guide_multilingual_seo.md)

## 実際に機能する3つのスタック

<Tabs defaultTab="classic">
  <Tab label="TMS 中心" value="classic">

翻訳者や翻訳会社がいて、複数のプラットフォームを持つプロダクト向け。

- ライブラリ：`react-i18next`、`next-intl`、`vue-i18n`
- 抽出：ライブラリ自身の抽出ツール
- 翻訳：TMS 上の翻訳者、下訳として機械翻訳
- 管理：Crowdin、Lokalise、Phrase を GitHub 連携で同期
- チェック：CI でのキー欠落スクリプト

実績があり、ドキュメントも充実したスタックです。単語単位またはシート単位で支払い、同期の合間にリポジトリとプラットフォームの内容がずれることがあります。

  </Tab>
  <Tab label="リポジトリ中心" value="repo">

開発者が文言を管理し、AI が下訳を書く JavaScript アプリ向け。

- ライブラリと抽出：Intlayer（コンパイラーまたは `.content.ts` ファイル）
- 翻訳：自分の AI キーかローカルモデルで `intlayer fill`
- 管理：pull request、さらにビジュアルエディターまたはセルフホストの CMS
- チェック：生成された型、CI での `intlayer test` と `intlayer scan`

信頼できる情報源が1つになり、単語単位の請求もありませんが、JavaScript フレームワークに限られ、翻訳メモリはありません。

  </Tab>
  <Tab label="ハイブリッド" value="hybrid">

既存のライブラリと、マーケティングが使う TMS があるチーム向け。

- ライブラリ：Intlayer の互換アダプターか JSON 同期プラグインで、今のものを使い続ける
- 翻訳：アプリには `intlayer fill`、マーケティングページには TMS
- 管理：翻訳者には TMS、開発者にはビジュアルエディター
- チェック：CI での `intlayer test`

書き直しなしで、アプリの文字列にかかる単語単位の請求を減らせます。

- [互換アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)
- [コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)

  </Tab>

</Tabs>

## よくある質問

<FAQ>

<Question title="ローカライズソフトウェアとは何ですか？">

プロダクトを他の言語や地域に合わせるためのソフトウェアです。アプリの場合は、コード内の i18n ライブラリに加えて、テキストを抽出、翻訳、レビュー、テスト、配信するためのツールを指します。翻訳管理システムはそのツールの1つであり、スタック全体ではありません。

</Question>

<Question title="無料のローカライズソフトウェアはありますか？">

あります。i18n ライブラリはオープンソースです。翻訳管理では、Weblate と Intlayer はセルフホストなら無料で、Intlayer の CLI は自分の AI キーで翻訳します。ホスト型の TMS には通常、小規模な無料プランがあります。

</Question>

<Question title="AI はローカライズツールを置き換えられますか？">

AI が置き換えるのは翻訳ステップの大部分で、それ以外ではありません。テキストを表示するライブラリ、モデルの見落としを捕まえるチェック、そして人がレビューして修正する手段は引き続き必要です。

</Question>

</FAQ>

## さらに詳しく

- [翻訳管理システムとは](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/translation_management_system.md)
- [アプリを複数の言語に翻訳する方法](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/how_to_translate_an_app.md)
- [Crowdin の代替](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/l10n_platform_alternative/crowdin.md)
- [Lokalise の代替](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/l10n_platform_alternative/Lokalise.md)
- [Phrase の代替](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/l10n_platform_alternative/phrase.md)
- [i18n ライブラリのベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md)
