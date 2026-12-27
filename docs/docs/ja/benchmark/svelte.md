---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: 2027年 Svelte向けの最高のi18nソリューション - ベンチマークレポート
description: svelte-i18n、Paraglide、Tolgee、IntlayerなどのSvelte国際化（i18n）ライブラリを比較します。バンドルサイズ、リーク、反応性に関する詳細なパフォーマンスレポート。
keywords:
  - benchmark
  - i18n
  - intl
  - svelte
  - パフォーマンス
  - intlayer
slugs:
  - doc
  - benchmark
  - svelte
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n-svelte-template
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "ベンチマーク結果を更新"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Update benchmark results"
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

# Svelte i18nライブラリ - 2027年ベンチマークレポート

同じSvelteアプリ（10ページ、10言語）を各i18nライブラリで作り、ブラウザが何をダウンロードするかを計測しました。

## 目次

<Toc/>

## インタラクティブベンチマーク

<I18nBenchmark framework="vite-svelte" vertical/>

## 結果のリファレンス:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_svelte.md"
width="100%"
height="600px"
style="border:none;"
/>

- [完全なベンチマークデータを見る](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_svelte.md)
- [ベンチマークのリポジトリ全体を見る](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## はじめに

国際化ソリューションは、Svelteアプリにおいて最も重い依存関係の一つです。主なリスクは、不必要なコンテンツ（単一のルートのバンドルに含まれる他のページや他のロケールの翻訳）を送信してしまうことです。

アプリが成長するにつれて、この問題はクライアントに送信されるJavaScriptを急速に増大させ、ナビゲーションを遅くする可能性があります。

実際、最適化が不十分な実装では、国際化されたページがi18nなしのバージョンよりも数倍重くなることがあります。

もう一つの影響は、開発者エクスペリエンス（DX）です。コンテンツの宣言方法、型、名前空間の構成、動的ロード、ロケール変更時の反応性などが含まれます。

> これらのライブラリがどのように生まれたのかを知るには、JavaScript i18n の歴史をご覧ください。

- [JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)

## TL;DR

- **Intlayer**: 最もパフォーマンス効率が高く、ページが最も小さい選択肢（v9.5.10）。動的読み込みで 42.7 KB です。
- **Paraglide**: ツリーシェイキング（tree-shaking）の強力な候補ですが、開発者エクスペリエンスがより複雑で、反応性のオーバーヘッドがあります。
- **Tolgee**: インコンテキスト編集機能を備えた高機能な翻訳プラットフォームですが、やや重く（約13.0kb、Intlayerの約3.4倍）、静的構成ではページ間で大きな翻訳リークが発生します（90%のページリーク）。
- **svelte-i18n**: Svelte向けの標準的で機能が充実したソリューションですが、バンドル重量が非常に大きくなります（Intlayerの約4.4倍）。

![4 つの Svelte 向け i18n ライブラリでページごとにダウンロードされる JavaScript（static と scoped dynamic）: svelte-intlayer の 42.7 KB から svelte-i18n の 106.3 KB まで。i18n なしは 31.5 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_svelte.svg?raw=true)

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
- [`svelte-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/svelte-intlayer/exports.md) (v9.5.10)
- [`svelte-i18n`](https://github.com/kaisermann/svelte-i18n) (v4.0.1)
- [`@tolgee/svelte`](https://github.com/tolgee/tolgee-js) (v7.2.1)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.25.1)

これらは私がレビューしたバージョンです。12月のレポートでは、より新しいバージョンを計測しています。以下のサイズは同レポートの値です。

フレームワークは `Svelte` で、**10ページ**と**10言語**を持つ多言語アプリを使用しました。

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

### 測定内容：

各ページを実際のブラウザで開き、サイズはgzipで計測しました。

- **国際化ライブラリのサイズ**: バンドリング、ツリーシェイキング、ミニフィケーション後の i18n ライブラリのサイズは、空のコンポーネント内のプロバイダー + ストアコードのサイズです。翻訳ファイルの読み込みは含まれていません。

- **ページごとの JavaScript**: 各ベンチマークルートについて、そのアクセス時にブラウザが取得するスクリプトの量。スイート内のページとロケール全体で平均化されています（レポートにまとめられている場合）。

- **他のロケールからのリーク**: 監査対象ページに誤って読み込まれる、別の言語での同じページのコンテンツです。このコンテンツは不要であり、避けるべきです。（例：`/en/about` ページバンドル内の `/fr/about` ページコンテンツ）

- **他のルートからのリーク**: **他の画面**についても同じ考え方です。1 つのページを開いただけなのに、そのコピーが一緒に読み込まれるかどうかです。（例：`/en/contact` ページバンドル内の `/en/about` ページコンテンツ）。高いスコアは分割が弱いか、バンドルが広すぎることを示唆しています。

- **コンポーネントバンドルサイズの平均**: 一般的な UI パーツは 1 つずつ測定され、1 つの巨大なアプリ数に隠れていません。これは国際化がいかに日常的なコンポーネントを静かに膨張させるかを示しています。例えば、コンポーネントが再レンダリングされる場合、メモリからそのすべてのデータを読み込みます。巨大な JSON をコンポーネントに接続することは、コンポーネントのパフォーマンスを低下させる大量の未使用データストアに接続するようなものです。

- **言語切り替えの応答性**: アプリの独自のコントロールを使用して言語を切り替え、ページが明らかに切り替わるまでにかかる時間を計測します。これは訪問者が気付く、ラボのマイクロステップではありません。

- **言語変更後のレンダリング作業**: より狭い範囲のフォローアップです。スイッチが実行中になった後、新しい言語に対して再描画するためにインターフェースがどれだけの労力を費やしたかです。「体感」時間とフレームワークのコストが異なる場合に役立ちます。

- **初期ページ読み込み時間**: ナビゲーションからブラウザがテストシナリオのページが完全に読み込まれたと判断するまで。コールドスタートを比較するのに最適です。

- **ハイドレーション時間**: アプリが公開している場合、クライアントがサーバー HTML を実際にクリックできるものに変える際にかかる時間です。テーブル内のダッシュは、その実装がこのベンチマークで信頼できるハイドレーション数値を提供しなかったことを意味します。

## GitHubのスター

GitHubのスターは、プロジェクトの普及度、コミュニティの信頼、および長期的な関連性を示す強力な指標です。技術的な品質を直接測定するものではありませんが、どれだけの開発者がプロジェクトを有用だと感じ、その進捗をフォローし、採用する可能性があるかを反映しています。

<GithubStars repositories="kaisermann/svelte-i18n,opral/paraglide-js,tolgee/tolgee-js,aymericzip/intlayer" />

## コミット数

スター数は人気を示し、コミット数はプロジェクトに注がれた作業量を示します。執筆時点で Intlayer のコミット数は約 8,700 件で、ここで比較している多くのライブラリを上回り、`next-intl` や `next-i18next` の約 5 倍です。

<GithubCommits repositories="kaisermann/svelte-i18n,opral/paraglide-js,tolgee/tolgee-js,aymericzip/intlayer" />

> Intlayer はモノレポのため、この数には各フレームワーク向けパッケージ、CLI、ドキュメントがすべて含まれます。コミット数は品質ではなく活動量の指標として捉えてください。

## npm ダウンロード数

<NpmDownloads packages="svelte-i18n,@inlang/paraglide-js,@tolgee/svelte,svelte-intlayer" period="last-6-months" />

ダウンロード数が評価するのは最良のソリューションではなく、最も古いソリューションです。何年も前に公開されたライブラリは、当時それを選んだすべてのプロジェクト、すべての CI 実行、それに依存するすべてのパッケージによって今もインストールされ続けます。この数値は新たな選択よりも惰性を表しています。

AI アシスタントはこの効果をさらに強めます。`next-intl`、`i18next`、`vue-i18n` は学習元のコードに大量に含まれているため、AI は代替手段を比較することなく、それらをデフォルトで提案します。提案のたびにダウンロード数が増え、それが次の提案を後押しします。ダウンロード数ではなく、ベンチマークで比較してください。

## 結果の詳細

### 1 - 避けるべきソリューション

> Svelteエコシステムにおいて、明確に避けるべきソリューションはありません。

### 2 - 許容できるソリューション

<Tabs>

<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.25.1`):

`Paraglide` は革新的でよく考えられたアプローチを提供しています。Vite + Svelte アプリの文脈では、彼らが宣伝しているツリーシェイキングは期待通りに機能しており、素晴らしいことです。
しかし、React + TanStack Start の場合、ツリーシェイキングは期待通りに機能せず、Next.jsでも同様でした。とはいえ、Svelte および TanStack Start プロジェクトにおける Paraglide の使用は再確認する価値があるでしょう。
ワークフローとDXも他のオプションより複雑です。
個人的には、プッシュする前に毎回JSファイルを再生成しなければならないのが好きではありません。これはPRを通じた開発者間の絶え間ないマージコンフリクトのリスクを生みます。また、このツールはNext.jsよりもViteに重点を置いているようです。
最後に、他のソリューションと比較して、Paraglide はコンテンツをレンダリングするための現在のロケールを取得するためにストア（例：Svelte store）を使用しません。パースされる各ノードに対して、localStorage / cookie などからロケールを要求します。これにより、コンポーネントの反応性に影響を与える不要なロジックの実行が発生します。

> paraglideに関する注意：このソリューションはインポートのためにコードベースにコードを注入するため、ベンチマークレポートの「ライブラリサイズ（lib size）」メトリックはほぼ0になります。コード生成は、使用される関数に必要なロジック（接頭辞あり vs 接頭辞なし、クッキー vs ストレージなど）のみが含まれるため、良いことです。比較すると、Intlayer はビルド時に環境変数を注入することでこのフィルタリングを行い、ロジックに応じてコンテンツをツリーシェイクするようにバンドラーに強制します。このおかげで、paraglide と intlayer は i18next や next-intl よりも 6〜10倍軽量なソリューションとなります。

</Tab>
<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/svelte@7.2.1`):

`Tolgee` は、インコンテキスト編集機能と `@tolgee/svelte` による公式 Svelte 統合を備えたオールインワンのローカリゼーションプラットフォームを提供します。

パッケージは比較的重いです（約13.0kb、これは `svelte-intlayer` の約3.4倍です）。

Svelteにおけるページごとのきめ細かい分割がないため、静的設定では起動時にすべての翻訳がメモリに読み込まれます。これにより大幅なバンドルリークが発生し（ロケールリーク50.0%、ページリーク90.0%）、平均ページバンドルサイズは約104.1kbになります（Intlayerの約62.2kbと比較）。

言語切り替えの反応性は非常に高速（0.5ms）であり、Svelteのリアクティブストアの恩恵を受けていますが、ハイドレーションのオーバーヘッドはやや高くなります（Intlayerの約5.2msに対して約6.2ms）。

</Tab>
<Tab label="svelte-i18n" value="svelte-i18n">

**(svelte-i18n)** (`svelte-i18n@4.0.1`):

このソリューションは、Svelteプロジェクトにおけるi18nのすべてのニーズに応えます。しかし、i18nextや他の主要なi18nソリューションと同様に、少し重いです（~16.6kb。これは `svelte-intlayer` の約4.4倍です）。

</Tab>
</Tabs>

### 3 - 推奨事項

<Tabs>

<Tab label="svelte-intlayer" value="svelte-intlayer">

**(Intlayer)** (`svelte-intlayer@9.5.10`):

客観性を保つため、`svelte-intlayer` については私自身のソリューションであるため、個人的な評価は控えます。

</Tab>
</Tabs>

### 個人メモ

このメモは個人的なものであり、ベンチマーク結果には影響しません。それでも、i18nの世界では翻訳されたコンテンツに対して `const t = useTranslation('xx')` + `<>{t('xx.xx')}</>` のようなパターンが一般的です。

Svelteアプリにおいて、関数を `Slot` として注入することは、私の考えではアンチパターンです。また、回避可能な複雑さとJavaScriptの実行オーバーヘッド（たとえほとんど目立たなくても）を追加することになります。

## よくある質問

<FAQ>

<Question title="Svelte に最適な i18n ライブラリは何ですか？">

2026 年 12 月のレポートでは、コンテンツをページと言語ごとに分割した場合、ページの重さは `svelte-intlayer` が 42.7 KB、Tolgee が 49.0 KB、`svelte-i18n` が 55.9 KB、Paraglide が 60.9 KB で、i18n なしは 31.5 KB です。`svelte-i18n` は定番の選択肢で、Tolgee はインコンテキスト編集を追加します。`svelte-intlayer` は私自身のライブラリです。

</Question>

<Question title="Paraglide は svelte-i18n より小さいですか？">

コンテンツの読み込み方によります。Paraglide はプロジェクト内にコードを生成するため、ライブラリサイズはほぼゼロで、Vite と Svelte のアプリでは tree-shaking が機能します。静的読み込みでは、ページの重さは 60.9 KB で、`svelte-i18n` は 106.3 KB です。`svelte-i18n` のコンテンツを分割して動的に読み込むと、55.9 KB になります。

</Question>

<Question title="Svelte アプリで翻訳を lazy loading するとどれくらい削減できますか？">

このベンチマークでは、コンテンツをページと言語ごとに分割すると、`svelte-intlayer` のページは静的読み込みの 62.2 KB から 42.7 KB に減ります。`svelte-i18n` は 106.3 KB から 55.9 KB に減ります。削減量はページ数とロケール数に応じて大きくなります。Intlayer では `dictionary.importMode: 'dynamic'` で有効にできます。[バンドル最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)を参照してください。

</Question>

</FAQ>
