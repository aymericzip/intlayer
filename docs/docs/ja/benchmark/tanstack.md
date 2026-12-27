---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: "TanStack Start に最適な i18n：2027年ベンチマーク"
description: react-i18next、use-intl、IntlayerなどのTanStack Start国際化ライブラリを比較。バンドルサイズ、リーク、反応性に関する詳細なパフォーマンスレポート。
keywords:
  - benchmark
  - i18n
  - intl
  - tanstack
  - パフォーマンス
  - intlayer
slugs:
  - doc
  - benchmark
  - tanstack
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n-tanstack-start-template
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
  - version: 8.7.5
    date: 2026-01-06
    changes: "ベンチマーク初期化"
---

# TanStack Start i18nライブラリ - 2027年ベンチマークレポート

同じTanStack Startアプリ（10ページ、10言語）を各i18nライブラリで作り、ブラウザが何をダウンロードするかを計測しました。

## 目次

<Toc/>

## インタラクティブベンチマーク

<I18nBenchmark framework="tanstack" vertical/>

## 結果のリファレンス:

<ClickToOpenIframe
  src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-tanstack.md"
  width="100%"
  height="600px"
  style="border:none;"
/>

- [完全なベンチマークデータを見る](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-tanstack.md)
- [ベンチマークのリポジトリ全体を見る](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## はじめに

国際化ソリューションは、Reactアプリにおいて最も重い依存関係の一つです。TanStack Startにおいて主なリスクとなるのは、不必要なコンテンツ（単一ルートのバンドルに含まれる他のページや他のロケールの翻訳）を送出してしまうことです。

アプリが成長するにつれて、この問題はクライアントに送信されるJavaScriptを急速に肥大化させ、ナビゲーションを低下させる可能性があります。

最も最適化されていない構成では、多言語化したページはi18nなしの2倍以上の重さになります。

もう一つの影響は開発体験（DX）への影響です。コンテンツの宣言方法、型、ネームスペースの構成、動的ロード、およびロケール変更時の反応性などが挙げられます。

> これらのライブラリがどのように生まれたのかを知るには、JavaScript i18n の歴史をご覧ください。

- [JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)

## TL;DR

- **Intlayer** (v9.5.10): TanStack Startで最高のパフォーマンス。同等の機能を備えた構成の中で最も軽いページ（127.8 KB）で、他のページや他のロケールからのリークもありません。より軽い3つの構成は、機能が不足しているか、別の部分で代償を払っています。`lingo.dev`はコンテンツの約40%を取りこぼし、`wuchale`は他のページのコンテンツも配信し、`lingui`は言語の切り替えに42.1 msかかります（Intlayerは6.0 ms）。
- **react-i18next** & **use-intl**: 大規模なエコシステムを持つ成熟した代替案ですが、大幅に重く、最適化がより複雑です。
- **Paraglide**: 革新的なツリーシェイキングのアイデアですが、実際には機能しません。TanStack StartにおいてはDXが複雑で、反応性のオーバーヘッドがあります。
- **避けるべき**: **General Translation (GT)** と **Lingo.dev**。深刻なパフォーマンスの問題、AIクォータの制限、およびベンダーロックインのためです。

![TanStack Startの13種類のi18n構成（staticとscoped dynamic）で1ページあたりにダウンロードされるJavaScript。lingo.devの120.8 KBから@intlayer/use-intlの199.3 KBまで。i18nなしは117.3 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_tanstack.svg?raw=true)

## アプリをテストする

無料の[i18n SEOスキャナー](https://intlayer.org/i18n-seo-scanner)で、自分のページにこれらの問題がないか確認できます。

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## 問題点

多言語アプリのコストを制限するには、2つの手段が不可欠です。

- ページやネームスペースごとにコンテンツを分割し、不要なときに辞書全体をロードしないようにする
- 必要なときにのみ、適切なロケールを動的にロードする

これらのアプローチの技術的な制限を理解する：

**動的ロード**

動的ロードを行わない場合、ほとんどのソリューションは最初のレンダリングからメッセージをメモリ上に保持し続けます。これにより、多くのルートとロケールを持つアプリでは大きなオーバーヘッドが生じます。

動的ロードを採用する場合、トレードオフを受け入れることになります。初回のJS量は減りますが、言語の切り替え時に追加のリクエストが発生する場合があります。

**コンテンツの分割**

`const t = useTranslation()` + `t('a.b.c')`を中心に構築された構文は非常に便利ですが、実行時に大きなJSONオブジェクトを保持することを助長しがちです。ライブラリがページごとの本当の分割戦略を提供していない限り、このモデルではツリーシェイキングが困難になります。

## 調査方法

このベンチマークでは、以下のライブラリを比較しました。

- `Base App`（i18nライブラリなし）
- [`react-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/react-intlayer/exports.md) (v9.5.10)
- [`@intlayer/use-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/next-intl.md) (v9.5.10)
- [`@intlayer/lingui`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/lingui.md) (v9.5.10)
- [`@intlayer/react-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/react-i18next.md) (v9.5.10)
- [`react-i18next`](https://github.com/i18next/react-i18next) (v17.0.13)
- [`use-intl`](https://github.com/amannn/next-intl/tree/main/packages/use-intl) (v4.14.2)
- [`@lingui/core`](https://github.com/lingui/js-lingui) (v6.6.0)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.15.1)
- [`@tolgee/react`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`react-intl`](https://github.com/formatjs/formatjs) (v10.1.26)
- [`wuchale`](https://github.com/wuchalejs/wuchale) (v0.26.6)
- [`gt-react`](https://github.com/generaltranslation/gt) (v10.18.3)
- [`lingo.dev`](https://github.com/lingodotdev/lingo.dev) (v0.138.7)

これらは私がレビューしたバージョンです。12月のレポートでは、より新しいバージョンを計測しています。

フレームワークは`TanStack Start`で、**10ページ**と**10言語**を持つ多言語アプリを使用しました。

**4つのロード戦略**を比較しました。

| 戦略           | ネームスペースなし（グローバル）                | ネームスペースあり（スコープ指定）                                   |
| :------------- | :---------------------------------------------- | :------------------------------------------------------------------- |
| **静的ロード** | **Static**: 起動時にすべてをメモリ上に。        | **Scoped static**: ネームスペースで分割。起動時にすべてロード。      |
| **動的ロード** | **Dynamic**: ロケールごとのオンデマンドロード。 | **Scoped dynamic**: ネームスペースとロケールごとのきめ細かなロード。 |

## 戦略の構成

- **Static**: シンプル。初回ロード後のネットワーク遅延がない。短所：バンドルサイズが大きい。
- **Dynamic**: 初回の重さを軽減（遅延ロード）。ロケールが多い場合に理想的。
- **Scoped static**: 複雑な追加ネットワークリクエストなしで、コードを整理（論理的な分離）できる。
- **Scoped dynamic**: コード分割とパフォーマンスにおいて最良のアプローチ。現在のビューとアクティブなロケールが必要なものだけをロードすることで、メモリ使用量を最小限に抑える。

### 測定内容:

各ページを実際のブラウザで開き、サイズはgzipで計測しました。

- **国際化ライブラリのサイズ**: バンドル、ツリーシェイキング、および圧縮後のi18nライブラリのサイズです。中身が空のコンポーネントにおけるプロバイダー（例：`NextIntlClientProvider`）とフック（例：`useTranslations`）のコードのサイズを指します。これには翻訳ファイルのロードは含まれません。

- **ページごとのJavaScript量**: 各ベンチマークルートにおいて、ブラウザがその訪問で引き込むスクリプトの量です。スイート内のページ全体（およびレポートで集計されている場合はロケール全体）の平均値です。

- **他のロケールからのリーク**: 同じページであっても、別の言語であり、監査されたページに誤って読み込まれるコンテンツです。このコンテンツは不要であり、回避する必要があります。（例：`/en/about` ページバンドルの `/fr/about` ページコンテンツ）

- **他のルートからのリーク**: アプリ内の**他の画面**についても同じ考え方です。1 つのページのみを開いたときに、そのコピーが一緒に読み込まれるかどうかです。（例：`/en/contact` ページバンドルの `/en/about` ページコンテンツ）。スコアが高い場合は、分割が弱いか、バンドルが過度に広いことを示唆しています。

- **平均コンポーネントバンドルサイズ**: 一般的な UI コンポーネントは、1 つの巨大なアプリ番号内に隠れるのではなく、**1 つずつ**測定されます。国際化が日常的なコンポーネントを静かに膨張させているかどうかを示します。例えば、コンポーネントが再レンダリングされる場合、メモリからすべてのデータを読み込みます。巨大な JSON をコンポーネントに添付することは、コンポーネントのパフォーマンスを低下させる、使用されていない大量のデータストアに接続するようなものです。

- **言語切り替えレスポンシビティ**: アプリ独自の制御を使用して言語を切り替え、ページが明確に切り替わるまでにかかる時間を計測します。訪問者が気付くこと、ラボの微視的なステップではありません。

- **言語変更後のレンダリング作業**: より狭い追跡です。スイッチが実行中になった後、新しい言語のために、インターフェイスが再描画するのに要した努力がどの程度であるかです。「感じられた」時間とフレームワークコストが異なる場合に役立ちます。

- **初期ページロード時間**: ナビゲーションから、テストしたシナリオについてページが完全に読み込まれたと見なすブラウザまで。コールドスタートを比較するのに適しています。

- **ハイドレーション時間**: アプリが公開している場合、クライアントがサーバー HTML を実際にクリックできるものに変換するのにかかる時間です。テーブルのダッシュ記号は、その実装がこのベンチマークで信頼性の高いハイドレーション数値を提供しなかったことを意味します。

## GitHubのスター

GitHubのスターは、プロジェクトの普及度、コミュニティの信頼、および長期的な関連性を示す強力な指標です。技術的な品質を直接測定するものではありませんが、どれだけの開発者がプロジェクトを有用だと感じ、その進捗をフォローし、採用する可能性があるかを反映しています。

<GithubStars repositories="formatjs/formatjs,i18next/react-i18next,lingui/js-lingui,amannn/next-intl,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

## コミット数

スター数は人気を示し、コミット数はプロジェクトに注がれた作業量を示します。執筆時点で Intlayer のコミット数は約 8,700 件で、ここで比較している多くのライブラリを上回り、`next-intl` や `next-i18next` の約 5 倍です。

<GithubCommits repositories="formatjs/formatjs,i18next/react-i18next,lingui/js-lingui,amannn/next-intl,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

> Intlayer はモノレポのため、この数には各フレームワーク向けパッケージ、CLI、ドキュメントがすべて含まれます。コミット数は品質ではなく活動量の指標として捉えてください。

## npm ダウンロード数

<NpmDownloads packages="react-intl,react-i18next,@lingui/react,use-intl,@inlang/paraglide-js,@tolgee/react,gt-react,lingo.dev,wuchale,react-intlayer" period="last-6-months" />

ダウンロード数が評価するのは最良のソリューションではなく、最も古いソリューションです。何年も前に公開されたライブラリは、当時それを選んだすべてのプロジェクト、すべての CI 実行、それに依存するすべてのパッケージによって今もインストールされ続けます。この数値は新たな選択よりも惰性を表しています。

AI アシスタントはこの効果をさらに強めます。`next-intl`、`i18next`、`vue-i18n` は学習元のコードに大量に含まれているため、AI は代替手段を比較することなく、それらをデフォルトで提案します。提案のたびにダウンロード数が増え、それが次の提案を後押しします。ダウンロード数ではなく、ベンチマークで比較してください。

## 結果の詳細

### 1 - 避けるべきソリューション

`gt-react`や`lingo.dev`のようなソリューションは、明らかに避けるべきものです。これらはベンダーロックインを伴い、コードベースを汚染します。さらに悪いことに、実装に何時間も費やしたにもかかわらず、Next.jsと同様にTanStack Startでも正しく動作させることはできませんでした。

遭遇した問題：

<Tabs>

<Tab label="gt-react" value="gt-react">

**(General Translation)** (`gt-react@10.18.3`):

- 117 KBのページに約64 KBを追加します（静的ロード）。これは`react-intlayer`が追加する18 KBの約3.6倍です。開発者体験の面で深刻な品質の問題があります。
- General Translationを使用した最初のビルドで「Quota Exceeded, please upgrade your plan（クォータ超過、プランをアップグレードしてください）」と表示されました。
- 翻訳がレンダリングされません。`Error: <T> used on the client-side outside of <GTProvider>`というエラーが発生しましたが、これはライブラリのバグのようです。
- **gt-tanstack-start-react**を実装中、ライブラリの[問題](https://github.com/generaltranslation/gt/issues/1210#event-24510646961)にも遭遇しました。`does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`というエラーでアプリケーションが壊れました。この問題を報告した後、メンテナは24時間以内に修正しました。
- これらのライブラリは、`initializeGT()`関数を通じてアンチパターンを使用しており、バンドルがクリーンにツリーシェイキングされるのを妨げています。

</Tab>
<Tab label="lingo.dev" value="lingo.dev">

**(Lingo.dev)** (`lingo.dev@0.138.7`):

- AIのクォータを超過（またはサーバー依存関係のブロック）し、支払いをしない限りビルドやプロダクションへのデプロイがリスクとなります。
- コンパイラが翻訳コンテンツの約40%を認識していませんでした。動作させるために、すべての`.map`をフラットなコンポーネントブロックに書き換える必要がありました。
- CLIにバグがあり、理由もなく設定ファイルをリセットすることがありました。
- ビルド時に、新しいコンテンツが追加されると生成されたJSONを完全に消去してしまいました。結果として、数個のキーのために既存の何百ものキーが消失することがありました。
- TanStack Startでの反応性に問題がありました。ロケール変更時にプロバイダーの強制的な再レンダリングが必要でした。

</Tab>
</Tabs>

### 2 - 実験的なソリューション

<Tabs>

<Tab label="wuchale" value="wuchale">

**(Wuchale)** (`wuchale@0.26.6`):

`Wuchale`の背後にあるアイデアは興味深いものですが、まだ実用的ではありません。リアクティビティ（反応性）の低下に遭遇し、TanStack Startでアプリを動作させるためにプロバイダーの強制的な再レンダリングが必要でした。ドキュメントもかなり不明瞭で、導入のハードルが高いです。

</Tab>
</Tabs>

### 3 - 許容できるソリューション

<Tabs>

<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.15.1`):

`Paraglide`は革新的でよく考えられたアプローチを提供しています。それにもかかわらず、このベンチマークでは、Next.jsの実装やTanStack Startにおいて、彼らが宣伝していたツリーシェイキングは機能しませんでした。ワークフローとDXも他の選択肢より複雑です。個人的には、プッシュのたびにJSファイルを再生成しなければならないのが好きではありません。これはPRを通じて常にマージ競合のリスクを生み出します。
現在のロケールを保持するストア（Reactコンテキストなど）がありません。各ノードがcookieやlocalStorageからロケールを読み取り、この不要な処理がコンポーネントのリアクティビティを損ないます。

> paraglideに関する注意：このソリューションはインポートのためにコードベースにコードを注入するため、ベンチマークレポートの「lib size」メトリクスはほぼ0になります。コード生成は、使用される関数に必要なロジック（すべてのプレフィックス対プレフィックスなし、クッキー対ストレージなど）のみが含まれるため、良いことです。対照的に、Intlayerはビルド時に環境変数を注入してこのフィルタリングを行い、ロケールに応じたコンテンツをバンドラーにツリーシェイクさせます。このおかげで、paraglideとintlayerは、react-i18nextやuse-intlよりも2.7〜12倍軽量なソリューションとなります。

</Tab>
<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/react@7.2.0`):

`Tolgee`は前述の問題の多くに対処しています。しかし、同様のアプローチを持つ他のツールよりも導入が難しいと感じました。型安全性が提供されていないため、コンパイル時に紛失したキーを見つけることが非常に困難です。キーの不備を検出するために、TolgeeのAPIを自前のAPIでラップする必要がありました。

このパッケージはかなり重いです（~13.8kb、`react-intlayer` の約 2.9 倍）。

TanStack Startではリアクティビティ（反応性）の低下もありました。ロケール変更時にプロバイダーを強制的に再レンダリングし、ロケール変更イベントを購読して、別の言語でのロードが正しく動作するようにする必要がありました。

</Tab>
<Tab label="use-intl" value="use-intl">

**(use-intl)** (`use-intl@4.14.2`):

`use-intl`は、Reactエコシステムにおける最もファッショナブルな「intl」の一部であり（`next-intl`と同じファミリー）、AIエージェントによって頻繁に推奨されますが、パフォーマンス重視の設定においては間違いであるというのが私の見解です。導入は比較的簡単です。しかし実際には、リークを最適化し制限するプロセスは非常に複雑です。同様に、動的ロード、ネームスぺーシング、TypeScriptの型を組み合わせると、開発が著しく遅くなります。このパッケージもかなり重いです（~13.0kb、`react-intlayer` の約 2.7 倍）。

TanStack Startでは、Next.js特有の罠（`setRequestLocale`、静的レンダリング）は回避できますが、根本的な問題は同じです。厳格な規律がなければ、バンドルはすぐに大量のメッセージを抱え込み、ルートごとのネームスペースの維持は苦痛になります。

</Tab>
<Tab label="react-i18next" value="react-i18next">

**(react-i18next)** (`react-i18next@17.0.13`):

`react-i18next`は、JavaScriptアプリのi18nニーズに応えた初期のソリューションの一つであったため、おそらく最も人気のある選択肢です。特定の課題に対するコミュニティプラグインも豊富です。

それでも、`t('a.b.c')`上に構築されたスタックと同じ大きな欠点を共有しています。最適化は可能ですが非常に時間がかかり、大規模プロジェクトでは悪い習慣（ネームスペース、動的ロード、型）に陥るリスクがあります。

このパッケージは特に重い (~20.0kb、これは `react-intlayer` の約 4.2 倍)。

メッセージ形式も異なります。`use-intl`はICU MessageFormatを使用しますが、`i18next`は独自の形式を使用しており、これらを混ぜるとツールや移行が複雑になります。

</Tab>
<Tab label="lingui" value="lingui">

**(Lingui)** (`@lingui/core@6.6.0`):

`Lingui`はしばしば賞賛されます。個人的には、`lingui extract` / `lingui compile`を巡るワークフローが他のアプローチよりも複雑で、このTanStack Startベンチマークにおいて明確な利点が見出せませんでした。また、AIを混乱させる一貫性のない構文（例：`t()`、`t''`、`i18n.t()`、`<Trans>`）も見受けられました。

</Tab>
<Tab label="react-intl" value="react-intl">

**(react-intl)** (`react-intl@10.1.26`):

`react-intl`は、Format.jsチームによるパフォーマンス重視の実装です。DXは冗長なままです。`const intl = useIntl()` + `intl.formatMessage({ id: "xx.xx" })`は複雑さを増し、JavaScriptの余分な作業を増やし、グローバルなi18nインスタンスをReactツリーの多くのノードに結びつけます。

このパッケージは重い（~15.8kb で、`react-intlayer` の約 3.3 倍）です。

</Tab>
</Tabs>

### 4 - 推奨事項

このTanStack Startベンチマークには、`next-translate`（Next.jsプラグイン + `getStaticProps`）に直接相当するものはありません。成熟したエコシステムと`t()` APIを切望するチームにとって、`react-i18next`や`use-intl`は「妥当な」選択肢であり続けますが、リークを回避するための最適化には多くの時間を投資することを覚悟してください。

<Tabs>

<Tab label="react-intlayer" value="react-intlayer">

**(Intlayer)** (`react-intlayer@9.5.10`):

客観性を保つため、自分自身のソリューションである`react-intlayer`については個人的な判断を控えさせていただきます。

</Tab>
</Tabs>

### 個人的なメモ

このメモは個人的なものであり、ベンチマークの結果には影響しません。それでも、i18nの世界では、翻訳されたコンテンツに対して`const t = useTranslation('xx')` + `<>{t('xx.xx')}</>`のようなパターンが合意事項としてよく見られます。

Reactアプリにおいて、関数を`ReactNode`として注入することは、私の考えではアンチパターンです。また、避けられるはずの複雑さとJavaScriptの実行オーバーヘッド（たとえ微々たるものであっても）を付加することになります。

## よくある質問

<FAQ>

<Question title="TanStack Start ではどの i18n ライブラリを使うべきですか？">

2026 年 12 月のレポートでは、コンテンツをページと言語ごとに分割した場合、ページの重さは `react-intlayer` が 127.8 KB、`use-intl` が 130.5 KB、`react-i18next` が 137.0 KB で、i18n なしは 117.3 KB です。`react-i18next` と `use-intl` は大きなエコシステムを持つ成熟した選択肢ですが、最適化には手間がかかります。`react-intlayer` は私自身のライブラリなので、その点を考慮して私の推奨を判断してください。

</Question>

<Question title="TanStack Start における react-i18next と use-intl の違いは何ですか？">

`use-intl` は ICU MessageFormat を使い、`react-i18next` は i18next 形式を使います。両者の間で移行する場合、この違いは重要です。`use-intl` はより軽量で、ライブラリは約 13.0 KB、対して 20.0 KB です。どちらも `t()` 関数を使い、他のページやロケールをルートのバンドルに含めないためには、手作業で管理する namespace と動的読み込みが必要です。

</Question>

<Question title="TanStack Start で翻訳をロケールごとに lazy load するにはどうすればよいですか？">

Intlayer では、`intlayer.config.ts` で `dictionary.importMode` を `'dynamic'` に設定します。すると各辞書は現在のロケールだけが読み込まれます。`t()` 形式のライブラリでは、ロケールと namespace ごとに 1 ファイルにメッセージを分割し、ルートごとに dynamic import します。

```ts
dictionary: {
  importMode: "dynamic";
}
```

[バンドル最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)を参照してください。

</Question>

</FAQ>
