---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "JS アプリ向けのオープンソースな Phrase Strings 代替"
description: "JavaScript アプリで Phrase Strings と Intlayer を比較：料金モデル、開発者のワークフロー、自分のキーでの AI 翻訳、セルフホスト、制約。"
keywords:
  - phrase 代替
  - phrase strings 代替
  - memsource 代替
  - phrase tms
  - オープンソース tms
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - phrase
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: 初期バージョン
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
---

# JavaScript アプリ向けのオープンソースな Phrase Strings 代替

Phrase は 1 つのブランドに 2 つの製品が入っています。ドキュメント向けの翻訳管理システム（TMS）である Memsource が、2021 年 1 月に、ソフトウェアの文字列をキーで管理するツール Phrase を買収しました。2022 年 9 月にブランドが統合され、Memsource は Phrase TMS に、元の製品は Phrase Strings になりました。

この経緯を見ると、Phrase が誰向けかがわかります。翻訳を 1 つの部門として運営し、翻訳会社、翻訳メモリ、品質スコア、そしてドキュメント・アプリ・マーケティングコンテンツにまたがるワークフローを扱うローカライズチームです。実際には、まったく違う形のチームも多くあります。数人の開発者が JavaScript アプリをリリースし、その大半を AI で翻訳しているチームです。

## 目次

<TOC/>

## 結論

Phrase を使い続けるべきなのは次の場合です。

- ローカライズチームが翻訳会社やフリーランス翻訳者を管理し、翻訳メモリと品質スコアを使っている
- アプリ以外にも、ドキュメント、InDesign ファイル、字幕を翻訳している
- 調達部門が SSO、監査ログ、サポート契約を備えたエンタープライズベンダーを求めている

Intlayer を検討すべきなのは次の場合です。

- 翻訳の責任を開発者が持っていて、整備すべきローカライズ部門がない
- アプリが React、Next.js、Vue、Nuxt、Svelte、Angular などの JavaScript フレームワークで動いている
- AI 翻訳の費用をモデル提供元に直接払い、すべてをセルフホストできる選択肢がほしい

## Phrase の収益源

Phrase はプランを 3 つの系統で販売しています。ビジネス向け、開発者・デザイナー向け、フリーランス・LSP 向けです。料金ページでは、プラットフォーム経由のプロ翻訳も 1 語あたり 0.06 米ドルから販売しています（2026 年 12 月 10 日確認）。

これはまっとうなビジネスで、プラットフォームもそれを中心に作られています。AI による下訳、人間のレビューが必要なセグメントを示す品質スコア、ワンクリックで頼める翻訳ベンダーです。機能を書いた開発者が AI 翻訳をレビューするだけで足りるアプリなら、使わないパイプラインにお金を払うことになります。

## 開発者のワークフロー比較

Phrase Strings では、コードがキーを持ち、プラットフォームがテキストを持ちます。典型的な流れは次のとおりです。

1. 開発者が JSON や YAML ファイルにキーを追加し、Phrase CLI か GitHub 同期でプッシュする。
2. 翻訳者か AI が Phrase 上で他のロケールを埋める。
3. リリース前に、開発者が翻訳をプルして戻す。

Intlayer では、流れがリポジトリの中で完結します。

1. 開発者がコンポーネントとその `.content.ts` ファイルを書くか、`npx intlayer extract` にコンポーネントから文字列を抜き出させる。
2. `npx intlayer fill` が、足りないロケールを自分の AI キーで翻訳する。
3. ロケールがまだ欠けていれば、`npx intlayer test` が CI を失敗させる。

<iframe title="Intlayerを使ってnext-intlのJSON翻訳を自動化する方法" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

同期のステップがないので、リポジトリとプラットフォームの間で競合は起きず、誰もプルを実行していなかったせいでリリースが止まることもありません。開発者以外の人にも画面はあります。ビジュアルエディターは実行中のアプリを編集してコンテンツファイルに書き戻し、CMS はデプロイなしで変わるコンテンツを編集します。

- [extract コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)
- [fill コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/fill.md)
- [test コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/test.md)
- [ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)

## 比較表

|                    | Phrase Strings                               | Intlayer                                     |
| :----------------- | :------------------------------------------- | :------------------------------------------- |
| 対象               | ローカライズチーム、翻訳会社、大企業         | JavaScript アプリをリリースする開発者        |
| ライセンス         | プロプライエタリ                             | MIT (Studio: Apache 2.0 + Commons Clause)    |
| ホスティング       | Phrase クラウド                              | 無料でセルフホスト、または Intlayer クラウド |
| AI 翻訳            | 組み込み、Phrase のプランに含む              | 自分のキーまたはローカルモデル               |
| 人による翻訳       | プラットフォームで販売、1 語 0.06 米ドルから | 自社のレビュアー                             |
| 翻訳メモリ、QA     | あり                                         | なし                                         |
| 信頼できる情報源   | Phrase プロジェクト（リポジトリと同期）      | リポジトリ、必要に応じて CMS                 |
| 型安全性           | 使っている i18n ライブラリ次第               | コンテンツから生成                           |
| AI エージェント    | MCP サーバー                                 | MCP サーバー、Agent Skills、LSP              |
| ドキュメント       | あり、Phrase TMS 経由                        | Markdown のみ（`intlayer doc translate`）    |
| プラットフォーム   | すべて                                       | JavaScript フレームワークのみ                |
| i18n と SEO の監査 | なし                                         | `intlayer scan`、Chrome 拡張機能             |

## Intlayer の弱点

- ローカライズチームが頼りにする道具は 1 つもありません。翻訳メモリ、用語集の管理、品質スコア、ベンダー管理はありません。用語やトーンは `applicationContext` プロンプトに書きます。
- ドキュメント形式は Markdown だけです。Word、InDesign、字幕には対応していません。
- 対応しているのは JavaScript フレームワークだけで、PHP、Ruby、Python、Java、.NET、ネイティブ iOS、ネイティブ Android には対応していません。React Native と Expo には対応しています。
- セルフホストする場合、バックアップ、アップグレード、モデルの利用料は自分で負担します。

## 「無料」の範囲

Intlayer は最初から最後まで MIT (Studio: Apache 2.0 + Commons Clause) です。ライブラリ、CLI、ビジュアルエディター、CMS のバックエンド、ダッシュボードのすべてが対象です。セルフホストモードでは、バックエンドが課金を完全に無効にします。シート数、プロジェクト数、ストレージの制限はなく、AI は自分のプロバイダー設定で動きます。ホスト型の Intlayer クラウドには、サーバーを運用したくないチーム向けの有料プランがあります。

それでも支払うものが 2 つあります。動かすマシンと、モデルが消費するトークンです。

- [セルフホストガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)

## よくある質問

<FAQ>

<Question title="Phrase と Memsource は同じものですか？">

Memsource が 2021 年 1 月に Phrase を買収し、2022 年 9 月に 2 つのブランドが統合されました。Memsource TMS は Phrase TMS に、元の Phrase の製品は Phrase Strings になりました。

</Question>

<Question title="Phrase のオープンソースな代替はありますか？">

JavaScript アプリなら、Intlayer が Phrase Strings の代わりになり、Apache-2.0 + Commons Clause でセルフホストできます。ドキュメント翻訳や従来型の TMS ワークフローには、GPL の完全なオープンソースである Weblate があります。Tolgee はオープンコアで、コードの大半は Apache-2.0 ですが、エンタープライズ機能にはライセンスキーが必要です。

</Question>

<Question title="Intlayer は既存のスタックに組み込めますか？">

スタックが JavaScript なら組み込めます。互換アダプターが `next-intl`、`vue-i18n`、`react-i18next`、`react-intl`、Lingui の API を保ち、同期プラグインが JSON や PO ファイルをそのまま残します。

- [互換アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)

</Question>

<Question title="Phrase と Intlayer を併用できますか？">

できます。Intlayer はコンテンツを JSON や PO ファイルに書き出せて、Phrase Strings はそれを取り込めます。マーケティング資料には Phrase を残し、アプリは開発者が Intlayer で扱う、という分け方もできます。

</Question>

</FAQ>

## さらに詳しく

- [Crowdin の代替](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/l10n_platform_alternative/crowdin.md)
- [Lokalise の代替](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/l10n_platform_alternative/Lokalise.md)
- [CI/CD での翻訳の自動化](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)
