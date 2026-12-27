---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: 2027年 Solid向けの最高のi18nソリューション - ベンチマークレポート
description: solid-primitives、solid-i18next、Tolgee、IntlayerなどのSolid国際化（i18n）ライブラリを比較します。バンドルサイズ、リーク、反応性に関する詳細なパフォーマンスレポート。
keywords:
  - benchmark
  - i18n
  - intl
  - solid
  - パフォーマンス
  - intlayer
slugs:
  - doc
  - benchmark
  - solid
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n-solid-template
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "ベンチマーク結果を更新"
  - version: 9.5.7
    date: 2026-09-23
    changes: "ベンチマーク結果を更新"
  - version: 9.5.1
    date: 2026-09-11
    changes: "ベンチマーク結果を更新"
  - version: 8.9.8
    date: 2026-05-18
    changes: "GitHub スター比較を追加"
  - version: 8.7.12
    date: 2026-01-06
    changes: "ベンチマークの初期化"
---

# Solid i18nライブラリ - 2027年ベンチマークレポート

同じSolidアプリ（10ページ、10言語）を各i18nライブラリで作り、ブラウザが何をダウンロードするかを計測しました。

## 目次

<Toc/>

## インタラクティブベンチマーク

<I18nBenchmark framework="vite-solid" vertical/>

## 結果のリファレンス:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_solid.md"
width="100%"
height="600px"
style="border:none;"
/>

- [完全なベンチマークデータを見る](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_solid.md)
- [ベンチマークのリポジトリ全体を見る](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## はじめに

国際化ソリューションは、Solidアプリにおいて最も重い依存関係の一つです。主なリスクは、不必要なコンテンツ（単一のルートのバンドルに含まれる他のページや他のロケールの翻訳）を送信してしまうことです。

アプリが成長するにつれて、この問題はクライアントに送信されるJavaScriptを急速に増大させ、ナビゲーションを遅くする可能性があります。

実際、最適化が不十分な実装では、国際化されたページがi18nなしのバージョンよりも数倍重くなることがあります。

もう一つの影響は、開発者エクスペリエンス（DX）です。コンテンツの宣言方法、型、名前空間の構成、動的ロード、ロケール変更時の反応性などが含まれます。

> これらのライブラリがどのように生まれたのかを知るには、JavaScript i18n の歴史をご覧ください。

- [JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)

## TL;DR

- **Intlayer**: 高度な機能と最適化を必要とするプロフェッショナルなSolidアプリケーションに推奨される選択肢（v9.5.6）。
- **@solid-primitives/i18n**: シンプルなプロジェクトには優れた軽量な代替案ですが、遅延ロードなどの高度な機能に欠けます。
- **solid-i18next**: 標準的ですが重い選択肢（Intlayerの約3.9倍）で、React i18nextと同じ欠点があります。
- **Tolgee**: 機能豊富な翻訳プラットフォームですが、やや重く（約12.6kb、Intlayerの約2.8倍）、ネイティブなSolidプリミティブがなく（@tolgee/webに依存）、静的構成ではページ間で大きな翻訳リークが発生します（90%のページリーク）。
- **Paraglide**: 革新的なアプローチですが、一部のセットアップではDXが複雑で、ツリーシェイキングの問題があります。

![5 つの Solid 向け i18n ライブラリでページごとにダウンロードされる JavaScript（static と scoped dynamic）: solid-intlayer の 30.4 KB から solid-i18next の 96.5 KB まで。i18n なしは 21.2 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_solid.svg?raw=true)

## アプリをテストする

無料の[i18n SEOスキャナー](https://intlayer.org/i18n-seo-scanner)で、自分のページにこれらの問題がないか確認できます。

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## 問題点

多言語アプリのコストを抑えるためには、2つのレバーが不可欠です。

- ページ/名前空間ごとにコンテンツを分割し、不要な時に辞書全体をロードしないようにする。
- 必要な時にだけ、適切なロケールを動的にロードする。

これらのアプローチの技術的限界を理解する：

**動的ロード**

動的ロードがない場合、ほとんどのソリューションは最初のレンダリングからメッセージをメモリに保持するため、ルートやロケールが多いアプリでは大きなオーバーヘッドとなります。

動的ロードを使用する場合、トレードオフを受け入れることになります。初期JSは減りますが、言語切り替え時などに追加のリクエストが発生することがあります。

**コンテンツの分割**

`t('a.b.c')` を中心に構築された構文は非常に便利ですが、実行時に大きなJSONオブジェクトを保持することを助長しがちです。このモデルでは、ライブラリがページごとの分割戦略を提供していない限り、ツリーシェイキングが難しくなります。

## 研究方法

このベンチマークでは、以下のライブラリを比較しました。

- `Base App` (i18nライブラリなし)
- [`solid-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/solid-intlayer/exports.md) (v9.5.10)
- [`@solid-primitives/i18n`](https://github.com/solidjs-community/solid-primitives/tree/main/packages/i18n) (v2.2.1)
- [`i18next`](https://github.com/i18next/i18next) (v26.0.8) + [`@mbarzda/solid-i18next`](https://github.com/mbarzda/solid-i18next) (v1.4.1)
- [`@tolgee/web`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.25.1)

これらは私がレビューしたバージョンです。12月のレポートでは、より新しいバージョンを計測しています。以下のサイズは同レポートの値です。

フレームワークは `Solid` で、**10ページ**と**10言語**を持つ多言語アプリを使用しました。

**4つのロード戦略**を比較しました。

| 戦略           | 名前空間なし（グローバル）                      | 名前空間あり（スコープ）                                   |
| :------------- | :---------------------------------------------- | :--------------------------------------------------------- |
| **静的ロード** | **Static**: 起動時にすべてをメモリに保持。      | **Scoped static**: 名前空間で分割。起動時にすべてロード。  |
| **動的ロード** | **Dynamic**: ロケールごとのオンデマンドロード。 | **Scoped dynamic**: 名前空間とロケールごとの詳細なロード。 |

## 戦略のまとめ

- **静的（Static）**: シンプル。初期ロード後のネットワーク遅延なし。欠点：バンドルサイズが大きい。
- **動的（Dynamic）**: 初期重量を削減（遅延ロード）。ロケールが多い場合に理想的。
- **名前空間付き静的（Scoped static）**: 複雑な追加リクエストなしで、コードを整理（論理的分離）した状態に保つ。
- **名前空間付き動的（Scoped dynamic）**: コード分割とパフォーマンスのための最善のアプローチ。現在のビューとアクティブなロケールに必要なものだけをロードし、メモリ使用量を最小限に抑える。

### 測定内容:

各ページを実際のブラウザで開き、サイズはgzipで計測しました。

- **国際化ライブラリサイズ**: バンドリング、ツリーシェイキング、およびミニフィケーション後、i18nライブラリのサイズは、空のコンポーネント内のプロバイダー + フック/プリミティブコードのサイズです。翻訳ファイルの読み込みは含まれていません。

- **ページごとのJavaScript**: 各ベンチマークルートについて、そのアクセス時にブラウザが引き込むスクリプトの量。スイート内のページ間で平均化されます（レポートがロールアップする場合はロケール間でも）。

- **他のロケールからのリーク**: 監査対象ページで誤って読み込まれるはずの、別の言語の同じページのコンテンツです。このコンテンツは不要であり、回避すべきです。（例: `/en/about`ページバンドル内の`/fr/about`ページコンテンツ）

- **他のルートからのリーク**: **他の画面**についても同じ考え方です。1つのページを開いたときに、その他のページのコピーが一緒に読み込まれるかどうかです。（例: `/en/contact`ページバンドル内の`/en/about`ページコンテンツ）。スコアが高いことは、弱い分割またはバンドルが過度に広いことを示唆しています。

- **平均コンポーネントバンドルサイズ**: 一般的なUIピースは、1つの巨大なアプリ番号の内部に隠れるのではなく、**1つずつ**測定されます。国際化が日常的なコンポーネントを静かに膨張させているかどうかを示します。例えば、コンポーネントが再レンダリングされる場合、メモリからすべてのデータを読み込みます。巨大なJSONを任意のコンポーネントに添付することは、コンポーネントのパフォーマンスを低下させる大量の未使用データを接続するようなものです。

- **言語切り替えの応答性**: アプリ自身のコントロールを使って言語を切り替え、ページが明確に切り替わるまでにかかる時間を測定します。これは実験室のマイクロステップではなく、訪問者が気付くものです。

- **言語変更後のレンダリング作業**: より狭いフォローアップです。切り替えが実行されている間に、新しい言語のために、インターフェイスの再描画にどのくらいの労力がかかったかです。「感じられた」時間とフレームワークのコストが異なる場合に役立ちます。

- **初期ページ読み込み時間**: ナビゲーションからブラウザがテストしたシナリオのページが完全に読み込まれたと判断するまで。コールドスタートの比較に適しています。

- **ハイドレーション時間**: アプリがそれを公開する場合、クライアントがサーバーHTMLを実際にクリック可能な状態に変えるのにかかる時間です。表の中のダッシュは、その実装がこのベンチマークで信頼できるハイドレーション数値を提供しなかったことを意味します。

## GitHubのスター

GitHubのスターは、プロジェクトの普及度、コミュニティの信頼、および長期的な関連性を示す強力な指標です。技術的な品質を直接測定するものではありませんが、どれだけの開発者がプロジェクトを有用だと感じ、その進捗をフォローし、採用する可能性があるかを反映しています。

<GithubStars repositories="solidjs-community/solid-primitives,mbarzda/solid-i18next,opral/paraglide-js,tolgee/tolgee-js,aymericzip/intlayer" />

## コミット数

スター数は人気を示し、コミット数はプロジェクトに注がれた作業量を示します。執筆時点で Intlayer のコミット数は約 8,700 件で、ここで比較している多くのライブラリを上回り、`next-intl` や `next-i18next` の約 5 倍です。

<GithubCommits repositories="solidjs-community/solid-primitives,mbarzda/solid-i18next,opral/paraglide-js,tolgee/tolgee-js,aymericzip/intlayer" />

> Intlayer はモノレポのため、この数には各フレームワーク向けパッケージ、CLI、ドキュメントがすべて含まれます。コミット数は品質ではなく活動量の指標として捉えてください。

## npm ダウンロード数

<NpmDownloads packages="@solid-primitives/i18n,@mbarzda/solid-i18next,@inlang/paraglide-js,@tolgee/web,solid-intlayer" period="last-6-months" />

ダウンロード数が評価するのは最良のソリューションではなく、最も古いソリューションです。何年も前に公開されたライブラリは、当時それを選んだすべてのプロジェクト、すべての CI 実行、それに依存するすべてのパッケージによって今もインストールされ続けます。この数値は新たな選択よりも惰性を表しています。

AI アシスタントはこの効果をさらに強めます。`next-intl`、`i18next`、`vue-i18n` は学習元のコードに大量に含まれているため、AI は代替手段を比較することなく、それらをデフォルトで提案します。提案のたびにダウンロード数が増え、それが次の提案を後押しします。ダウンロード数ではなく、ベンチマークで比較してください。

## 結果の詳細

### 1 - 避けるべきソリューション

> Solidエコシステムにおいて、明確に避けるべきソリューションはありません。

### 2 - 許容できるソリューション

<Tabs>

<Tab label="solid-i18next" value="solid-i18next">

**(solid-i18next)** (`i18next@26.0.8`):

`solid-i18next` は、JavaScriptアプリのi18nニーズに応えた最初のソリューションの一つであったため、おそらく最も人気のあるオプションです。また、特定の問題を解決するためのコミュニティプラグインも幅広く揃っています。

パッケージは重いです（~17.5kb。これは `solid-intlayer` の約3.9倍です）。

それでも、`t('a.b.c')` 上に構築されたスタックと同じ主要な欠点を共有しています。最適化は可能ですが非常に時間がかかり、大規模なプロジェクトでは悪い習慣（名前空間 + 動的ロード + 型）に陥るリスクがあります。

</Tab>
<Tab label="@solid-primitives/i18n" value="@solid-primitives/i18n">

**(@solid-primitives/i18n)** (`@solid-primitives/i18n@2.2.1`):

Solid primitive は非常に軽量で効率的です。小規模なプロジェクトにはこのソリューションを推奨しますが、クッキー管理、プロキシリダイレクト、フォーマッタなどを含むプロフェッショナルなソリューションには機能が不足しがちです。
また、ページサイズの最適化のための遅延ロードや名前空間のスコーピングも欠けています。

12 月のレポートでは、それでもページは 80.8 KB あり、ページリークは 90% です。

</Tab>
<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/web@7.2.0`):

`Tolgee` は、インコンテキスト編集機能を備えた包括的な翻訳管理プラットフォームを提供します。

Solid向けには、現在公式のネイティブアダプター（`@tolgee/solid` など）が存在しないため、開発者はカスタムシグナルを使用して `@tolgee/web` 経由で統合する必要があります。

パッケージは比較的重いです（約12.6kb、これは `solid-intlayer` の約2.8倍です）。

Solidにおけるページごとのきめ細かい分割メカニズムがないため、静的設定では起動時にすべての翻訳がメモリに読み込まれます。これにより大幅なバンドルリークが発生し（ロケールリーク50.0%、ページリーク90.0%）、平均ページバンドルサイズは約92.3kbになります（Intlayerの約36.4kbと比較）。

言語切り替えの反応性は非常に高速（0.6ms）であり、Solidのきめ細かいリアクティビティとよく調和していますが、ハイドレーションのオーバーヘッドはやや高くなります（Intlayerの約3.4msに対して約5.6ms）。

</Tab>
<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.25.1`):

`Paraglide` は革新的でよく考えられたアプローチを提供しています。それでも、このベンチマークでは、彼らが宣伝しているツリーシェイキングは私の実装では機能しませんでした。ワークフローとDXも他のオプションより複雑です。
個人的には、プッシュする前に毎回JSファイルを再生成しなければならないのが好きではありません。
最後に、他のソリューションと比較して、Paraglide はコンテンツをレンダリングするための現在のロケールを取得するためにストア（例：Solid signal）を使用しません。パースされる各ノードに対して、localStorage / cookie などからロケールを要求します。これにより、コンポーネントの反応性に影響を与える不要なロジックの実行が発生します。

</Tab>
</Tabs>

### 3 - 推奨事項

<Tabs>

<Tab label="solid-intlayer" value="solid-intlayer">

**(Intlayer)** (`solid-intlayer@9.5.10`):

客観性を保つため、`solid-intlayer` については私自身のソリューションであるため、個人的な評価は控えます。

</Tab>
</Tabs>

### 個人メモ

このメモは個人的なものであり、ベンチマーク結果には影響しません。それでも、i18nの世界では翻訳されたコンテンツに対して `const t = useTranslation('xx')` + `<>{t('xx.xx')}</>` のようなパターンが一般的です。

Solidアプリにおいて、関数を `JSX.Element` として注入することは、私の考えではアンチパターンです。また、回避可能な複雑さとJavaScriptの実行オーバーヘッド（たとえほとんど目立たなくても）を追加することになります。

## よくある質問

<FAQ>

<Question title="SolidJS に最適な i18n ライブラリは何ですか？">

2026 年 12 月のレポートでは、コンテンツをページと言語ごとに分割した場合、ページの重さは `solid-intlayer` が 30.4 KB、Tolgee が 38.1 KB、`solid-i18next` が 40.3 KB、Paraglide が 41.1 KB で、i18n なしは 21.2 KB です。`@solid-primitives/i18n` はコンテンツを分割しないため 80.8 KB のままです。`solid-intlayer` は私自身のライブラリです。

</Question>

<Question title="本番の SolidJS アプリには @solid-primitives/i18n で十分ですか？">

非常に軽量なライブラリで翻訳の検索ができればよい小規模プロジェクトには十分です。大きなアプリでは、cookie 管理、proxy リダイレクト、フォーマッター、lazy loading、namespace のスコープが必要になることが多く、自分で実装する必要があります。2026 年 12 月のレポートでは、ページの重さは 80.8 KB、ページリークは 90% で、他のページのコンテンツはアプリとともに増えていきます。

</Question>

<Question title="SolidJS のページに他のページの翻訳が含まれるのはなぜですか？">

共有のメッセージオブジェクトはすべてのキーをメモリに保持し、`t('a.b.c')` による検索では bundler が未使用のキーを削除しにくくなります。コンテンツをページまたはコンポーネントごとに分割し、現在のロケールだけを読み込んでください。`solid-intlayer` ではコンテンツをコンポーネントごとに宣言し、`dictionary.importMode: 'dynamic'` でロケールごとに読み込みます。[バンドル最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)を参照してください。

</Question>

</FAQ>
