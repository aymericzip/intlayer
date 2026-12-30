---
createdAt: 2026-12-10
updatedAt: 2026-12-20
priority: 8
title: "翻訳管理システム（TMS）とは？2027年版ガイド"
description: "翻訳管理システムの役割、TMS の料金体系、オープンソースの TMS、そして AI で翻訳する開発チームが TMS なしで済むのはどんなときかを解説します。"
keywords:
  - 翻訳管理システム
  - TMS
  - TMS とは
  - オープンソース 翻訳管理システム
  - 翻訳管理ソフトウェア
  - 無料 翻訳管理システム
slugs:
  - blog
  - translation-management-system
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=69s
---

# 翻訳管理システムとは何か、そして今も必要か

翻訳管理システム（TMS、translation management system）は、プロダクトのテキストをすべての言語で保存し、翻訳者や機械翻訳に送り、翻訳済みのファイルをプロダクトに戻すソフトウェアです。文字列が使われるコードと、それを翻訳する人のあいだに位置します。

20年間、この中間層は必要でした。翻訳者は Git リポジトリで作業できず、翻訳は専用のワークフローが要るほど遅く高価だったからです。その後、大規模言語モデルによって翻訳は速く安くなり、このワークフローが存在する理由の多くがなくなりました。以下では、今日の TMS の役割、料金の仕組み、オープンソースの選択肢、そして開発チームが TMS を省ける場合を説明します。

## 目次

<TOC/>

## TMS の役割

ほとんどの TMS は同じ仕事をカバーしています。

- コードとの同期：CLI や Git 連携がソースの文字列をプラットフォームに送り、翻訳をファイルや pull request として取り込みます。
- 翻訳者向けエディター：1文字列ずつ、原文、コメント、スクリーンショット、ページのライブプレビューと一緒に表示します。
- 翻訳メモリと用語集：翻訳済みの文を再利用し、合意した用語を強制します。
- 機械翻訳と AI 翻訳：DeepL、Google、または大規模言語モデルによる下訳。
- ワークフロー：言語の割り当て、レビュー、承認、ロケールごとの進捗管理。
- 品質チェック：プレースホルダーの欠落、文字数制限、用語の不統一。
- 配信：リポジトリへのファイル、またはモバイルアプリ向けに CDN 経由の over-the-air 更新。

## TMS の料金の仕組み

3つの課金単位があり、組み合わされることもよくあります。

| 課金単位        | カウント対象                                            | 例                                                         |
| :-------------- | :------------------------------------------------------ | :--------------------------------------------------------- |
| Hosted words    | 保存されている間の、ソースの単語数 × 対象言語数         | Crowdin：500語を10言語にすると 5,000 hosted words          |
| Processed words | 人、インポート、AI によって作成・更新されたすべての単語 | Lokalise：変更したテキストへの AI 処理は再びカウントされる |
| シート          | アクセスできる人数。役割ごとの場合もある                | 開発者、翻訳者、レビュアーのシートで価格が異なる           |

プラットフォームとは別に、人による翻訳を単語単位で販売するベンダーもあります。Phrase はプロの翻訳を1単語 0.06 米ドルからとしています。

価格を比較するときは、自社の成長に当てはめて試算してください。hosted words はロケールを追加するたびに、processed words は編集のたび（AI による編集を含む）に、シートはチームの拡大に合わせて増えます。

## TMS の全体像

価格は2026年12月10日時点の各ベンダーの料金ページによるものです。

| TMS      | ライセンス                                | セルフホスト     | 課金の基準                                            |
| :------- | :---------------------------------------- | :--------------- | :---------------------------------------------------- |
| Crowdin  | プロプライエタリ                          | 不可             | Hosted words、Pro は月75ドルから（年払い）            |
| Lokalise | プロプライエタリ                          | 不可             | Processed words、月149ドルから                        |
| Phrase   | プロプライエタリ                          | 不可             | プラットフォームプラン＋単語単位の翻訳                |
| Locize   | プロプライエタリ、i18next チームが開発    | 不可             | 単語数と言語数、無料プランの後は月7ドルから           |
| Tolgee   | オープンコア：Apache-2.0＋EE ライセンス   | 可               | クラウドは月59ユーロから（年払い）、EE ライセンスキー |
| Weblate  | GPL-3.0                                   | 可               | セルフホストは無料、ホスティングは有料                |
| Intlayer | MIT (Studio: Apache 2.0 + Commons Clause) | 可、利用制限なし | セルフホストは無料、クラウドプラン                    |

TMS ベンダーの中には i18n ライブラリに資金を出しているところもあります。i18next の README は Locize を作者たちの公式サービスとして紹介しています。Crowdin は `next-intl`、Lingui、`vue-i18n` をスポンサーしてきました。Paraglide は2026年11月に General Translation に加わりました。単語単位で課金するプラットフォームから資金を受けるライブラリには、リポジトリ内の翻訳を無料にする理由がほとんどありません。

## オープンソースの TMS

プラットフォームを自分で所有する必要があるなら、次の3つを検討してください。

- Weblate は GPL の完全なオープンソースで、ほとんどのファイル形式を読み込めます。翻訳メモリを含め、従来型のホスト型 TMS に最も近いオープンソースの選択肢です。
- Tolgee はオープンコアです。コードの大部分は Apache-2.0 ですが、公式バイナリには別ライセンスのエンタープライズモジュールが含まれ、キーで有効化されます。
- Intlayer はライブラリ、CLI、ビジュアルエディター、CMS のバックエンド、ダッシュボードまですべて MIT (Studio: Apache 2.0 + Commons Clause) です。セルフホストではバックエンドにシート数、単語数、プロジェクト数の制限がなく、AI は自分のプロバイダーで動きます。対象は JavaScript フレームワークのみで、翻訳メモリはありません。

- [Intlayer セルフホストガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)

## TMS は今も必要か

<iframe title="i18nのすべて：Web国際化の完全ガイド" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=69&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

TMS は、ロケールごとに中央のカタログが1つあり、Git を使わない人がコードの外で編集することを前提にしています。それが当てはまるなら、TMS は適切なツールです。

次の場合はおそらく必要です。

- 翻訳者や翻訳会社が作業の大半を担い、翻訳メモリや用語集が必要な場合。
- プロダクトが複数のプラットフォームにまたがる場合：Web、ネイティブの iOS と Android、バックエンドのメール、ドキュメント。
- リリース前に法務やブランドの審査ですべての文字列を承認する必要がある場合。

次の場合はおそらく不要です。

- 開発者が文言を書き、pull request で翻訳をレビューしている場合。
- AI モデルが各ロケールの下訳を作っている場合。
- アプリが1つの JavaScript フレームワークで作られている場合。

後者の場合、TMS の仕事はリポジトリの中に移ります。コンテンツはコンポーネントの隣に置かれ、CLI が自分の AI キーで不足しているロケールを埋め、翻訳が欠けていれば CI が失敗し、コードを書かない人にはビジュアルエディターや CMS が対応します。[Intlayer TMS](https://intlayer.org/tms) はこの構成を前提に作られています。

- [Intlayer TMS](https://intlayer.org/tms)
- [CI/CD で翻訳を自動化する](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/i18n_in_ci_cd_pipelines.md)
- [コンポーネント単位の i18n と集中管理の i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/per-component_vs_centralized_i18n.md)

## よくある質問

<FAQ>

<Question title="TMS と CAT ツールの違いは？">

CAT（コンピューター支援翻訳）ツールは、翻訳者が作業するエディターで、翻訳メモリや用語の候補を備えています。TMS はその周りの流れ全体、つまりプロジェクト、ファイル、人、締め切り、配信を管理します。最近の TMS の多くは CAT エディターを内蔵しています。

</Question>

<Question title="TMS と CMS の違いは？">

CMS はページ、記事、商品データなどのコンテンツを管理し、通常はまず1つの言語で作成します。TMS は別の場所にあるコンテンツの翻訳を管理します。Intlayer Studio のようにローカライズ機能を内蔵したヘッドレス CMS では、アプリのコンテンツについてこの境界があいまいになります。

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

</Question>

<Question title="無料の翻訳管理システムはありますか？">

Weblate と Intlayer はセルフホストなら無料で、利用制限もありません。Tolgee のセルフホスト版は Apache-2.0 の部分が無料です。Crowdin は公開されたオープンソースプロジェクトなら無料で、いくつかのホスト型 TMS には小規模な無料プランがあります。

</Question>

<Question title="開発者に最適な TMS は？">

誰が翻訳するかによります。翻訳者なら、自分のスタックに最も合う Git 連携と、リリースのペースに合った課金単位を持つ TMS を選んでください。開発者と AI が翻訳するなら、CLI に AI 翻訳を備えたライブラリで同期の手順そのものがなくなります。[代替サービスの比較ページ](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/l10n_platform_alternative/crowdin.md)で主な選択肢を比較しています。

- [代替サービスの比較ページ](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/l10n_platform_alternative/crowdin.md)

</Question>

</FAQ>

## さらに詳しく

- [Crowdin の代替](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/l10n_platform_alternative/crowdin.md)
- [Lokalise の代替](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/l10n_platform_alternative/Lokalise.md)
- [Phrase の代替](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/l10n_platform_alternative/phrase.md)
- [JavaScript アプリ向けソフトウェアローカライズツール](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/software_localization_tools.md)
- [国際化とは](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/what_is_internationalization.md)
