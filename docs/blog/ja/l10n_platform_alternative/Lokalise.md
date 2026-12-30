---
createdAt: 2025-12-18
updatedAt: 2026-12-10
priority: 8
title: "JavaScript アプリ向けのオープンソースな Lokalise 代替"
description: "Lokalise は AI 翻訳も含めて処理単語数で課金するようになりました。Intlayer は JS アプリ向けのオープンソース代替：セルフホスト、自分の AI キー、型付きコンテンツ。"
keywords:
  - lokalise 代替
  - lokalise 競合
  - lokalise 料金
  - オープンソース lokalise 代替
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - lokalise
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: 初期バージョン
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# JavaScript アプリ向けのオープンソースな Lokalise 代替

Lokalise は、開発者が嫌がらずに使える翻訳管理システム（TMS）として名を上げました。すっきりしたエディター、しっかりした API、Figma プラグイン、モバイルアプリ向けの over-the-air 更新です。1 つのキーセットから Web、iOS、Android をリリースするプロダクトチームにとっては、今でもよくできた道具です。

現在の Lokalise は processed words で課金しており、AI 翻訳もそこに数えられます。翻訳の大半を AI が作っているなら、モデル提供元ではずっと安く済む作業に、プランの単語単価を払うことになります。

## 目次

<TOC/>

## 結論

Lokalise を使い続けるべきなのは次の場合です。

- ネイティブの iOS・Android アプリをリリースしていて、文字列の over-the-air 更新に頼っている
- 開発者がコードを書く前に、デザイナーが Figma で文言を作っている
- インフラを運用しなくて済むホスト型のプラットフォームがほしい

Intlayer を検討すべきなのは次の場合です。

- プロダクトが React、Next.js、Vue、Nuxt、Svelte、Angular などの JavaScript フレームワークで作られた Web アプリである
- 翻訳の大半を AI が担っていて、実質的に processed words の枠に払っている
- コンテンツをコードベースで型付きにしたい、またはセルフホストが必要

## Lokalise の現在の課金方法

Lokalise のプランは、キー数やシート数ではなく processed words に基づいています。ヘルプセンターによると、手作業、インポート、AI、機械翻訳のいずれであっても、ベース言語またはターゲット言語のコンテンツを作成・更新する操作があれば単語がカウントされます。削除したキーを再インポートすると、もう一度カウントされます。

2026 年 12 月 10 日時点の Lokalise 料金ページに掲載されたプラン：

| プラン     | 価格          |
| :--------- | :------------ |
| Explorer   | 月 149 ドル   |
| Growth     | 月 379 ドル   |
| Advanced   | 月 1,049 ドル |
| Enterprise | 要問い合わせ  |

AI ファーストのチームでは、ソースを編集して AI を再実行するたびに単語が再カウントされ、AI 翻訳の価格はモデルの実費ではなくプランで決まります。

## Intlayer で同じ流れを回す

<iframe title="Web アプリのためのビジュアルエディター + CMS：Intlayer 解説" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer は、この流れをリポジトリと CI の中に収めます。

- 各コンポーネントは、全ロケールを含む `.content.ts` または JSON ファイルを持ちます。型が生成されるので、キーの欠落は `tsc` が、ロケールの欠落はビルドが検出します。
- `npx intlayer fill` は、新規または変更されたフィールドだけを、プロバイダー（OpenAI、Anthropic、Mistral、Gemini）か、Ollama や LM Studio 経由のローカルモデルに送ります。翻訳済みの内容はジャーナルファイルに記録されるので、変わっていないテキストが 2 度送られることはありません。
- 開発者以外の人は、アプリの上で動くビジュアルエディターでテキストを編集し、変更はコンテンツファイルに書き戻されます。デプロイなしで変える必要があるコンテンツは CMS が扱います。
- Intlayer クラウドを使うことも、CMS とエディターを Docker でセルフホストすることもできます。セルフホスト版は Apache-2.0 + Commons Clause で、シート数、単語数、プロジェクト数の制限はありません。
- `intlayer scan` は、デプロイ済みのページについて `hreflang`、canonical リンク、`<html lang>`、そして他ロケールのコンテンツが JavaScript バンドルに漏れていないかを監査します。TMS はここまで確認しません。

- [fill コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/fill.md)
- [ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [セルフホストガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)
- [scan コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/scan.md)

## 比較表

|                    | Lokalise                                  | Intlayer                                     |
| :----------------- | :---------------------------------------- | :------------------------------------------- |
| ライセンス         | プロプライエタリ                          | MIT (Studio: Apache 2.0 + Commons Clause)    |
| ホスティング       | Lokalise クラウド                         | 無料でセルフホスト、または Intlayer クラウド |
| 課金               | Processed words、プランごと               | セルフホストなら無料、モデルの利用料のみ     |
| AI 翻訳            | 組み込み、processed words として計上      | 自分のキーまたはローカルモデル               |
| 信頼できる情報源   | Lokalise プロジェクト（リポジトリと同期） | リポジトリ、必要に応じて CMS                 |
| 型安全性           | 使っている i18n ライブラリ次第            | コンテンツから生成                           |
| デザインツール     | Figma プラグイン                          | なし                                         |
| モバイル           | iOS・Android SDK、over-the-air            | React Native と Expo のみ                    |
| プラットフォーム   | すべて                                    | JavaScript フレームワークのみ                |
| i18n と SEO の監査 | なし                                      | `intlayer scan`、Chrome 拡張機能             |

## Intlayer の弱点

- 対応しているのは JavaScript フレームワークだけです。ネイティブの iOS・Android、PHP、Ruby、Python、Java、.NET には対応していません。
- デザインツールとの連携がないので、Figma で書いた文言は手で移す必要があります。
- 翻訳メモリも用語集の管理機能もありません。用語やトーンは `applicationContext` プロンプトに書きます。
- セルフホストには運用の手間がかかります。何も運用したくないなら、クラウド版を使うか、ホスト型の TMS を使い続けてください。

## よくある質問

<FAQ>

<Question title="開発者主導のチームには、オープンソースの i18n ライブラリと TMS のどちらが向いていますか？">

開発者が文言を書いてレビューするチームなら、CLI に AI 翻訳を備えたライブラリがたいてい有利です。信頼できる情報源が 1 つで、同期が不要で、すべてのキーに型が付きます。開発者以外の人がコンテンツの大半を翻訳する場合や、ライブラリが対応していないプラットフォームにまたがる製品なら、TMS を使う意味があります。

</Question>

<Question title="Lokalise の主な競合は？">

ホスト型の TMS では Crowdin、Phrase、Transifex、Smartling。オープンソースでは GPL の Weblate と、オープンコアの Tolgee があります。AI で翻訳する JavaScript アプリなら、Intlayer がライブラリ、CLI、セルフホスト可能な CMS で TMS を置き換えます。

</Question>

<Question title="運用担当のいないスタートアップに向く翻訳プラットフォームは？">

ホスト型です。Intlayer ならクラウド版か、CLI だけを使う方法があります。`fill` と `test` はサーバーなしで既存の CI 上で動きます。セルフホストは無料ですが、バックアップとアップグレードは自分の責任になります。

</Question>

<Question title="コンポーネントを書き直さずに Lokalise から移行できますか？">

できます。Lokalise からファイルをダウンロードし、使っているライブラリの互換アダプター（`react-i18next`、`next-intl`、`vue-i18n`、`react-intl`、Lingui）か JSON 同期プラグインを使ってください。コンポーネントは今の API のまま動きます。

- [互換アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)
- [JSON 同期プラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md)

</Question>

</FAQ>

## さらに詳しく

- [Crowdin の代替](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/l10n_platform_alternative/crowdin.md)
- [Phrase の代替](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/l10n_platform_alternative/phrase.md)
- [CI/CD での翻訳の自動化](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/i18n_in_ci_cd_pipelines.md)
- [不足している翻訳の検出](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/detecting_missing_translations.md)
