---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "JavaScript アプリ向けのオープンソースな Crowdin 代替"
description: "Crowdin より安い代替を探していますか？Intlayer はオープンソースで、無料でセルフホストでき、自分の AI キーで翻訳します。料金、制約、移行方法。"
keywords:
  - crowdin 代替
  - crowdin 代替ツール
  - オープンソース crowdin 代替
  - crowdin 料金
  - crowdin vs lokalise
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - crowdin
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: 初期バージョン
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# JavaScript アプリ向けのオープンソースな Crowdin 代替

Crowdin は成熟した翻訳管理システム（TMS）です。ほぼすべてのファイル形式を読み込め、大きな翻訳者コミュニティを抱え、公開のオープンソースプロジェクトには無料で提供されています。モバイルアプリ、PHP のバックエンド、ヘルプセンターを一か所でローカライズしているなら、置き換えるのは簡単ではありません。

このページが扱うのはもっと限定的なケースです。JavaScript や TypeScript のアプリで、翻訳の大半をすでに AI モデルが作り、開発者がそれをレビューしている場合です。この場合、ホスト型の TMS は同期のステップ、単語単位の請求、そしてコードの隣にもう一つのコンテンツのコピーを増やします。

## 目次

<TOC/>

## 結論

Crowdin を使い続けるべきなのは次の場合です。

- JavaScript 以外のコンテンツも翻訳している：Android の XML、iOS の strings、PHP、Office ドキュメントなど
- ボランティアや翻訳会社の翻訳者が毎日 Crowdin のエディターで作業している
- プロジェクトが公開のオープンソースで、Free プランでまかなえる

Intlayer を検討すべきなのは次の場合です。

- アプリが React、Next.js、Vue、Nuxt、Svelte、Angular、Solid などの JavaScript フレームワークで動いている
- 翻訳の大半を AI が担っていて、単語単位のプラットフォームよりモデル提供元に直接払いたい
- セルフホストが必要、またはコンテンツを型付きでコードベース内でレビューしたい

## Crowdin の料金

Crowdin は hosted words で課金します。ソースファイルの単語数に、ターゲット言語の数を掛けたものです。ターゲット言語が 10 のプロジェクトに 500 語のファイルを置くと、5,000 hosted words を消費します。

2026 年 12 月 10 日時点の Crowdin 料金ページに掲載されたプラン：

| プラン   | 価格（年払い）  | Hosted words                                            |
| :------- | :-------------- | :------------------------------------------------------ |
| Free     | 0 ドル          | 40,000、プライベートプロジェクト 1 つ、公開プロジェクト |
| Pro      | 月 75 ドルから  | 80,000                                                  |
| Team     | 月 450 ドルから | 500,000                                                 |
| Business | 要問い合わせ    | 個別                                                    |

ソース 8,000 語を 10 言語に翻訳するアプリなら、すでに Pro プランの上限に達します。ロケールを 1 つ追加するたびに、ソース全体がもう一度加算されます。

## Crowdin と i18n ライブラリ

Crowdin は JavaScript の i18n エコシステムのかなりの部分に資金を出しています。

- `next-intl` はバージョン 4.15 まで README に Crowdin をパートナーとして掲載していました
- Lingui の README には Crowdin のパートナーロゴがあり、2 番目にアクティブなコミッターは Crowdin のエンジニアリングリードです
- Crowdin は GitHub で `vue-i18n` のメンテナーをスポンサーしています

Crowdin はこれらのプロジェクトを買収したわけではなく、どれも MIT ライセンスのままです。資金はプロジェクトの存続を支えていますが、同時にロードマップの方向性にも影響します。Crowdin の収益源は自社プラットフォームに保存・処理される単語です。あなたのリポジトリ内で、あなた自身のモデルを使い、無料でアプリを翻訳するライブラリは、Crowdin の主力製品と競合してしまいます。

Intlayer は単語単位では何も販売していません。`fill` コマンドはあなた自身のキーでモデルを呼び出し、セルフホスト版の CMS はクラウド版と同じコードで、制限もありません。

## Intlayer の違い

<iframe title="Web アプリのためのビジュアルエディター + CMS：Intlayer 解説" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer は i18n ライブラリとして始まり、その周りに CMS が育ちました。TMS の代わりになる部分は次のとおりです。

- 各コンポーネントは、隣に置いた `.content.ts` または JSON ファイルでコンテンツを宣言します。型はそのコンテンツから生成されるので、ロケールが欠けていればビルドが失敗します。同期すべきリモートプロジェクトもありません。
- `npx intlayer fill` は、新規または変更されたフィールドを、OpenAI、Anthropic、Mistral、Gemini の自分のキー、または Ollama や LM Studio 経由のローカルモデルで翻訳します。費用はプロバイダーに直接支払います。
- CMS とビジュアルエディターは Docker イメージとして提供されます。オールインワンのコンテナ 1 つか、Compose スタックのどちらかです。すべて Apache-2.0 + Commons Clause で、シート数、単語数、プロジェクト数の制限はありません。
- ビジュアルエディターでは、実行中のアプリのテキストをクリックしてそのまま編集します。変更は正しいコンテンツファイルに書き戻され、普段のレビューを通ります。
- CI では、`intlayer test` が不足している翻訳を一覧にし、`intlayer scan` がデプロイ済みのページを監査します。`hreflang`、canonical リンク、`<html lang>`、そして JavaScript に他ロケールのコンテンツがどれだけ含まれているかです。
- 互換アダプターは `next-intl`、`vue-i18n`、Lingui、`react-i18next`、`react-intl` の API をそのまま使えるようにし、JSON や PO ファイルも今の場所に残せます。

- [セルフホストガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)
- [ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [scan コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/scan.md)
- [互換アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)

## 比較表

|                      | Crowdin                                          | Intlayer                                     |
| :------------------- | :----------------------------------------------- | :------------------------------------------- |
| ライセンス           | プロプライエタリ、CLI と SDK はオープンソース    | Apache-2.0 (CMS: Commons Clause)             |
| ホスティング         | Crowdin クラウド                                 | 無料でセルフホスト、または Intlayer クラウド |
| 課金                 | Hosted words、プランごと                         | セルフホストなら無料、モデルの利用料のみ     |
| AI 翻訳              | 組み込み、Crowdin のプランに含む                 | 自分のキーまたはローカルモデル               |
| 信頼できる情報源     | Crowdin プロジェクト（リポジトリと同期）         | リポジトリ、必要に応じて CMS                 |
| 型安全性             | 使っている i18n ライブラリ次第                   | コンテンツから生成                           |
| インコンテキスト編集 | あり                                             | あり、コンテンツファイルに書き戻す           |
| ファイル形式         | 数十種類：JSON、XLIFF、PO、Android、iOS、Office… | JSON、PO、`.content.ts`、Markdown            |
| プラットフォーム     | すべて                                           | JavaScript フレームワークのみ                |
| 人間の翻訳者         | ベンダーマーケットプレイスとコミュニティ         | 自社のレビュアー                             |
| i18n と SEO の監査   | なし                                             | `intlayer scan`、Chrome 拡張機能             |

## Intlayer の弱点

- 対応しているのは JavaScript フレームワークだけです。PHP、Ruby、Python、Java、.NET、ネイティブ iOS、ネイティブ Android には対応していません。React Native と Expo には対応しています。
- 翻訳メモリ、用語集の管理機能、ベンダーマーケットプレイスはありません。用語やトーンは AI 設定の `applicationContext` プロンプトに書きます。
- セルフホストにライセンス費用はかかりませんが、バックアップ、アップグレード、メールサーバー、モデルの利用料は自分で負担します。
- エコシステムは小さめです。Crowdin にはデザインツール、ヘルプセンター、翻訳会社との長年の連携があります。

## Crowdin からの移行

<Steps>
<Step number={1} title="最後に一度だけ翻訳をダウンロードする">

`crowdin download` を実行し、リポジトリに全ロケールの最新版をそろえます。

</Step>
<Step number={2} title="今のライブラリはそのまま使う">

使っているライブラリの互換アダプター、または JSON・PO 同期プラグインをインストールします。コンポーネントやメッセージファイルはそのままです。

- [JSON 同期プラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md)
- [PO 同期プラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-po.md)

</Step>
<Step number={3} title="まずローカルで、次に CI で翻訳する">

`intlayer.config.ts` に AI プロバイダーを追加し、`npx intlayer fill` を実行して差分をレビューします。その後、同じコマンドを pull request ごとに CI で実行します。

- [CI/CD ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/CI_CD.md)

</Step>
<Step number={4} title="必要なら開発者以外にもエディターを用意する">

開発者が管理するコンテンツにはビジュアルエディターを、マーケティングチームが管理するコンテンツにはセルフホストの CMS を使います。

</Step>
</Steps>

<iframe title="Intlayerを使ってnext-intlのJSON翻訳を自動化する方法" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## よくある質問

<FAQ>

<Question title="Crowdin はオープンソースですか？">

いいえ。プラットフォーム自体はプロプライエタリです。CLI といくつかの SDK は GitHub でオープンソースとして公開されており、公開のオープンソースプロジェクトはプラットフォームを無料で使えます。

</Question>

<Question title="Crowdin の無料の代替はありますか？">

JavaScript アプリなら、セルフホストの Intlayer は無料で利用制限もなく、支払うのは AI プロバイダーへの料金だけです。あらゆるファイル形式を扱いたいなら、Weblate は GPL の完全なオープンソース TMS で、Crowdin の仕組みに近いです。Tolgee はオープンコアで、コードの大半は Apache-2.0 ですが、エンタープライズ機能にはライセンスキーが必要です。

</Question>

<Question title="人間の翻訳者ではなく AI を使う、Crowdin より安い代替はありますか？">

あります。Intlayer では、AI の呼び出しはあなたのマシンや CI からプロバイダーへ直接送られます。翻訳のコストはモデルがトークンに対して請求する金額だけで、単語単位の上乗せはありません。

</Question>

<Question title="Crowdin と Lokalise のどちらがいいですか？">

どちらも単語数で課金するホスト型 TMS ですが、数え方が違います。Crowdin は hosted words、つまり保存されている単語数 × ターゲット言語数を数えます。Lokalise は processed words、つまり作成・更新されたすべての単語を、AI や機械翻訳によるものも含めて数えます。内容が安定しているなら Lokalise の方式が、更新が多いなら Crowdin の方式が有利です。[Lokalise の代替](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/l10n_platform_alternative/Lokalise.md)も参照してください。

- [Lokalise の代替](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/l10n_platform_alternative/Lokalise.md)

</Question>

<Question title="next-intl、Lingui、vue-i18n をそのまま使えますか？">

はい。互換アダプターがそれぞれの API を保つので、まず CLI、エディター、CMS を導入し、コンポーネントは必要になってから移行できます。

</Question>

</FAQ>

## さらに詳しく

- [Phrase の代替](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/l10n_platform_alternative/phrase.md)
- [Lokalise の代替](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/l10n_platform_alternative/Lokalise.md)
- [CI/CD での翻訳の自動化](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)
- [React に最適な i18n ライブラリ](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/how_to_pick_react_i18n_library.md)
