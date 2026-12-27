---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: 2027年におけるNext.jsの最適なi18nソリューション - ベンチマークレポート
description: next-intl、next-i18next、IntlayerなどのNext.js国際化（i18n）ライブラリを比較。バンドルサイズ、リーク、反応性に関する詳細なパフォーマンスレポート。
keywords:
  - benchmark
  - i18n
  - intl
  - nextjs
  - パフォーマンス
  - intlayer
slugs:
  - doc
  - benchmark
  - nextjs
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n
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

# Next.js i18nライブラリ - 2027年ベンチマークレポート

同じNext.jsアプリ（10ページ、10言語）を各i18nライブラリで作り、ブラウザが何をダウンロードするかを計測しました。

## 目次

<Toc/>

## インタラクティブベンチマーク

<I18nBenchmark framework="nextjs" vertical/>

## 結果のリファレンス:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md"
width="100%"
height="600px"
style="border:none;"
/>

- [完全なベンチマークデータを見る](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md)（2026年12月5日）
- [ベンチマークのリポジトリ全体を見る](https://github.com/intlayer-org/benchmark-i18n)

## はじめに

国際化ライブラリはアプリケーションに大きな影響を与えます。主なリスクは、ユーザーが1ページしか閲覧しないにもかかわらず、すべてのページとすべての言語のコンテンツをロードしてしまうことです。

最悪のケースでは、国際化によってページサイズが2倍近くに膨れ上がることがあります。

また、i18nライブラリのもう一つの影響として、開発の遅延が挙げられます。コンポーネントを多言語対応に作り変える作業は時間がかかります。

この問題の解決は難しいため、DX（開発体験）にフォーカスしたもの、パフォーマンスやスケーラビリティにフォーカスしたものなど、さまざまなソリューションが存在します。Intlayerは、これらの各側面において最適化を試みています。

> これらのライブラリがどのように生まれたのかを知るには、JavaScript i18n の歴史をご覧ください。

- [JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)

## TL;DR

- **最も軽いページ**: `next-intlayer`と`next-translate`。i18nなしのアプリに対する増加は1〜2 KBです。
- **最もトレンディ**: `next-intl`。重く（`next-intlayer`の約2.6倍）、大規模なアプリでの最適化は複雑です。
- **人気があり、プラグインが豊富**: `next-i18next`。こちらもライブラリが重めです（`next-intlayer`の約4.1倍）。
- **避けるべき**: `gt-next`と`lingo.dev`。深刻なパフォーマンスの問題、ベンダーロックイン、ビルドを壊すバグがあります。

![Next.jsの13種類のi18n構成（staticとscoped dynamic）で1ページあたりにダウンロードされるJavaScript。next-intlayerの145.2 KBからtolgeeの281.4 KBまで。i18nなしは144.3 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## アプリをテストする

無料の[i18n SEOスキャナー](https://intlayer.org/i18n-seo-scanner)で、自分のページにこれらの問題がないか確認できます。

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## 問題点

多言語アプリがバンドルサイズに与える影響を制限するには、主に2つの方法があります。

- JSON（またはコンテンツ）をファイル、変数、ネームスペースごとに分割し、特定のページで使用されないコンテンツをバンドラーがツリーシェイキングできるようにする。
- ページのコンテンツをユーザーの使用言語のみ動的にロードする。

これらのアプローチの技術的な制限：

**動的ロード**

`[locale]/page.tsx`と`generateStaticParams`を使っても、Next.jsはビルド時に`locale`を定数として扱いません。そのため、WebpackやTurbopackは全言語を各ページに含めてしまう可能性があります。これを抑える主な方法は動的インポートです（例: `import(`./locales/${locale}.json`)`）。

するとNext.jsは言語ごとに1つのJSファイルを出力し、ブラウザは追加のHTTPリクエストでそれを取得します。

> `Tolgee`（`/public`内のJSONファイルを`fetch()`）と`next-translate`（`getStaticProps`）でも、追加リクエストが1回発生します。

**コンテンツの分割**

`t('my-object.my-key')`の場合、ライブラリがキーを見つけるには通常JSON全体が必要なので、未使用のコンテンツも配信されます。

これを軽減するために、一部のライブラリ（`next-i18next`、`next-intl`、`lingui`、`next-translate`、`next-international`など）では、ページごとにロードするネームスペースを宣言する必要があります。

対照的に、`Paraglide`はビルド前にJSONを`const en_my_var = () => 'my value'`のようなフラットなシンボルに変換するステップを追加します。理論的には、これによりページ上の未使用コンテンツをツリーシェイキングできるようになります。しかし、後述するように、この方法にもトレードオフがあります。

最終的に、`Intlayer`はビルド時の最適化を適用し、`useIntlayer('my-key')`が対応するコンテンツに直接置き換えられるようにします。

## 調査方法

このベンチマークでは、以下のライブラリを比較しました。

- `Base App`（i18nライブラリなし）
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/next-intlayer/exports.md) (v9.5.10)
- [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/next-intl.md) (v9.5.10)
- [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/next-i18next.md) (v9.5.10)
- [`next-i18next`](https://github.com/i18next/next-i18next) (v16.3.0)
- [`next-intl`](https://github.com/amannn/next-intl) (v4.14.2)
- [`@lingui/core`](https://github.com/lingui/js-lingui) (v6.6.0)
- [`next-translate`](https://github.com/aralroca/next-translate) (v3.2.0)
- [`next-international`](https://github.com/QuiiBz/next-international) (v1.3.1)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.15.1)
- [`@tolgee/react`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`@lingo.dev/compiler`](https://github.com/lingodotdev/lingo.dev) (v0.4.12)
- [`wuchale`](https://github.com/wuchalejs/wuchale) (v0.26.6)
- [`gt-next`](https://github.com/generaltranslation/gt) (v11.1.24)

これらは私がレビューしたバージョンです。12月のレポートでは、より新しいバージョンを計測しています。

アプリはNext.js `16.5.0`とApp Routerで動作します。

**10ページ**と**10言語**を持つ多言語アプリを作成しました。

**4つのロード戦略**を比較しました。

| 戦略           | ネームスペースなし（グローバル）                | ネームスペースあり（スコープ指定）                                   |
| :------------- | :---------------------------------------------- | :------------------------------------------------------------------- |
| **静的ロード** | **Static**: 起動時にすべてをメモリ上に。        | **Scoped static**: ネームスペースで分割。起動時にすべてロード。      |
| **動的ロード** | **Dynamic**: ロケールごとのオンデマンドロード。 | **Scoped dynamic**: ネームスペースとロケールごとのきめ細かなロード。 |

![10ページ・10言語での理論上のコンテンツ漏れ。スコープ化と動的ロードの両方で30 KB、どちらか一方だけで300 KB、どちらもなしで3000 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

## 戦略の構成

- **Static**: シンプル。初回ロード後のネットワーク遅延がない。短所：バンドルサイズが大きい。
- **Dynamic**: 初回の重さを軽減（遅延ロード）。ロケールが多い場合に理想的。
- **Scoped static**: 複雑な追加ネットワークリクエストなしで、コードを整理（論理的な分離）できる。
- **Scoped dynamic**: コード分割とパフォーマンスにおいて最良のアプローチ。現在のビューとアクティブなロケールが必要なものだけをロードすることで、メモリ使用量を最小限に抑える。

### 測定対象:

各ページを実際のブラウザで開き、サイズはgzipで計測しました。

- **国際化ライブラリのサイズ**: バンドル、ツリーシェイキング、および圧縮後のi18nライブラリのサイズです。中身が空のコンポーネントにおけるプロバイダー（例：`NextIntlClientProvider`）とフック（例：`useTranslations`）のコードのサイズを指します。これには翻訳ファイルのロードは含まれません。
- **ページごとのJavaScript量**: 各ベンチマークルートにおいて、ブラウザがその訪問で引き込むスクリプトの量です。スイート内のページ全体（およびレポートで集計されている場合はロケール全体）の平均値です。
- **他のロケールからのリーク**: 同じページの他の言語のコンテンツが、誤って対象ページにロードされてしまうことです。このコンテンツは不要であり、回避されるべきです（例：`/en/about`ページのバンドルに含まれる`/fr/about`ページのコンテンツ）。
- **他のルートからのリーク**: アプリ内の**他の画面**についても同様です。1ページしか開いていないのに、他のページのコピーが紛れ込んでいないかを測定します（例：`/en/contact`ページのバンドルに含まれる`/en/about`ページのコンテンツ）。スコアが高い場合は、分割が不十分であるか、バンドルが広範囲すぎることを示しています。
- **コンポーネントの平均バンドルサイズ**: 一般的なUIパーツをアプリ全体の巨大な数値に隠すのではなく、**一つずつ**測定します。これにより、国際化が日常的なコンポーネントをひっそりと膨らませていないかを確認できます。たとえば、コンポーネントが再レンダリングされると、それらすべてのデータをメモリからロードすることになります。
- **言語切り替えの反応性**: アプリ自身のコントロールを使用して言語を切り替え、ページが明確に切り替わるまでにかかる時間を測定します。ラボ内での微細なステップではなく、訪問者が気づく時間を対象としています。
- **言語変更後のレンダリング作業**: 切り替えが進行し始めてから、新しい言語でのインターフェースの再描画にかかった労力の追跡調査です。「体感」時間とフレームワークのコストが乖離している場合に有用です。
- **初回ページロード時間**: ナビゲーションから、テストシナリオにおいてブラウザがページを完全にロードしたと判断するまでの時間です。
- **ハイドレーション時間**: アプリが表示している場合、クライアントがサーバーのHTMLを実際にクリックできるものに変換するのにかかる時間です。表内のダッシュ（-）は、その実装がこのベンチマークで信頼できるハイドレーション数値を提供しなかったことを意味します。

## GitHubのスター

GitHubのスターは、プロジェクトの普及度、コミュニティの信頼、および長期的な関連性を示す強力な指標です。技術的な品質を直接測定するものではありませんが、どれだけの開発者がプロジェクトを有用だと感じ、その進捗をフォローし、採用する可能性があるかを反映しています。

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

## コミット数

スター数は人気を示し、コミット数はプロジェクトに注がれた作業量を示します。執筆時点で Intlayer のコミット数は約 8,700 件で、ここで比較している多くのライブラリを上回り、`next-intl` や `next-i18next` の約 5 倍です。

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

> Intlayer はモノレポのため、この数には各フレームワーク向けパッケージ、CLI、ドキュメントがすべて含まれます。コミット数は品質ではなく活動量の指標として捉えてください。

## npm ダウンロード数

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

ダウンロード数は古いライブラリに有利です。何年も前に採用したすべてのプロジェクトと、すべてのCI実行が今もインストールし続けるからです。

AIアシスタントもこれを後押しします。学習時に最も多く目にした`next-intl`や`i18next`をデフォルトで提案するためです。ダウンロード数ではなく、ベンチマークで比較してください。

## 結果の詳細

### 1 - 避けるべきソリューション

`gt-next`や`lingo.dev`のようなソリューションは、明らかに避けるのが賢明です。これらはベンダーロックインを伴い、コードベースを汚染します。実装に何時間も費やしたにもかかわらず、TanStack StartでもNext.jsでも、正しく動作させることはできませんでした。

遭遇した問題：

<Tabs>

<Tab label="gt-next" value="gt-next">

**(General Translation)** (`gt-next@11.1.24`):

- 144 KBのページに約55 KBを追加します。
- General Translationを使用した最初のビルドで「Quota Exceeded, please upgrade your plan（クォータ超過、プランをアップグレードしてください）」と表示されました。
- 翻訳がレンダリングされません：`Error: <T> used on the client-side outside of <GTProvider>`。ライブラリのバグのようです。
- `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`でアプリが壊れました。[私の報告](https://github.com/generaltranslation/gt/issues/1210#event-24510646961)から24時間以内にメンテナーが修正しました。
- Next.jsページの静的レンダリングをブロックします。

</Tab>
<Tab label="lingo.dev" value="lingo.dev">

**(Lingo.dev)** (`@lingo.dev/compiler@0.4.12`):

- AIのクォータを超えるとビルドがブロックされるため、支払わない限り本番環境にリリースできません。
- コンパイラーがコンテンツの約40%を見落としていました。すべての`.map`をフラットなコンポーネントブロックに書き直す必要がありました。
- CLIにバグがあり、理由もなく設定ファイルをリセットすることがありました。
- コンテンツを追加すると、ビルド時に生成済みのJSONファイルが消えました。数個の新しいキーのために、既存の300個以上のキーが消えることもありました。

</Tab>
</Tabs>

### 2 - 実験的なソリューション

<Tabs>

<Tab label="wuchale" value="wuchale">

**(Wuchale)** (`wuchale@0.26.6`):

アイデアは面白いものの、まだ実用的ではありません。リアクティビティの問題が起き、プロバイダーを強制的に再レンダリングする必要がありました。ドキュメントもかなり分かりにくく、導入を難しくしています。レポートには、このライブラリのNext.jsの数値はありません。

</Tab>
<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.15.1`):

革新的でよく考えられたアプローチですが、宣伝されているツリーシェイキングは私のNext.jsとTanStack Startの構成では機能しませんでした。ワークフローも他の選択肢より複雑で、Next.jsよりもViteに重点を置いているように見えます。

pushのたびにJSファイルを再生成しなければならない点が好きではありません。常にマージコンフリクトのリスクがあります。

全言語がバンドルに残り、遅延ロードする方法がないため、言語を追加するたびにページが大きくなります。

現在のロケールを保持するストア（Reactコンテキストなど）がありません。各ノードがcookieやlocalStorageからロケールを読み取り、この不要な処理がコンポーネントのリアクティビティを損ないます。

> ライブラリサイズがほぼゼロなのは、使用するロジックだけを含むコードがコードベース内に生成されるためです。Intlayerは、ビルド時に注入する環境変数で同様の結果を得ています。結果として、どちらも`next-intl`や`next-i18next`より2.6〜9倍軽量です。

</Tab>
</Tabs>

### 3 - 許容できるソリューション

<Tabs>

<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/react@7.2.0`):

上記の問題の多くを解決しますが、似たツールより導入が難しいと感じました。型安全性がなく、欠落したキーを検出するために関数をラップする必要がありました。ライブラリは比較的重めです（14.3 KB、`next-intlayer`の約2.8倍）。

</Tab>
<Tab label="next-intl" value="next-intl">

**(Next Intl)** (`next-intl@4.14.2`):

最もトレンディで、AIエージェントが最も推す選択肢ですが、私の見解ではそれは間違いです。導入は簡単でも、漏れを抑えるのは複雑です。動的ロード、ネームスペース、TypeScriptの型を組み合わせると、開発スピードが大きく落ちます。`NextIntlClientProvider`と`useTranslations`の重さは13.2 KBです（`next-intlayer`の約2.6倍）。かつては静的レンダリングをブロックしていました。`setRequestLocale()`ヘルパーにより、`en.json`のような集中管理ファイルでは解決したようですが、`en/shared.json`のようなネームスペースに分割すると、静的レンダリングは今でも壊れます。

</Tab>
<Tab label="next-i18next" value="next-i18next">

**(Next I18next)** (`next-i18next@16.3.0`):

最初期のライブラリの一つなので、おそらく最も人気のある選択肢で、コミュニティプラグインも豊富です。主な欠点は`next-intl`と同じで、`I18nProvider`と`useTranslation`の重さは21.3 KBです（`next-intlayer`の約4.1倍）。

メッセージ形式も異なります。`next-intl`はICU MessageFormatを使用しますが、`i18next`は独自の形式を使用します。

</Tab>
<Tab label="next-international" value="next-international">

**(Next International)** (`next-international@1.3.1`):

`next-intl`や`next-i18next`と大きな違いはありません。1つのネームスペースの翻訳を扱う`scopedT()`関数は、バンドルサイズに実質的な影響を与えません。

</Tab>
<Tab label="lingui" value="lingui">

**(Lingui)** (`@lingui/core@6.6.0`):

よく称賛されるライブラリです。`lingui extract` / `lingui compile`のワークフローは他の選択肢より複雑で、明確な利点は感じませんでした。一貫性のない構文（`t()`、`t''`、`i18n.t()`、`<Trans>`）はAIも混乱させます。

</Tab>
</Tabs>

### 4 - 推奨事項

<Tabs>

<Tab label="next-translate" value="next-translate">

**(Next Translate)** (`next-translate@3.2.0`):

`t()`スタイルのAPIが好きなら私の一番のおすすめで、最も軽いライブラリの一つです（3.2 KB）。`next-translate-plugin`が`getStaticProps`を通じてネームスペースをロードします。設定でページごとに宣言する方式は、`next-intl`や`next-i18next`よりも保守が簡単です。バージョン`3.1.2`では静的レンダリングが機能せず、Next.jsは動的レンダリングにフォールバックしていました。

</Tab>
<Tab label="next-intlayer" value="next-intlayer">

**(Intlayer)** (`next-intlayer@9.5.10`):

私自身のソリューションなので、レビューは控えます。

</Tab>
</Tabs>

### 個人的なメモ

このメモは個人的なものであり、ベンチマークの結果には影響しません。ほとんどのi18nライブラリは`const t = useTranslation('xx')`と`<>{t('xx.xx')}</>`で一致しています。

Reactで関数を`ReactNode`として注入するのは、私の考えではアンチパターンです。避けられる複雑さと、ほとんど気づかない程度とはいえJavaScriptの実行が増えます。

## よくある質問

<FAQ>

<Question title="Next.js App Router に最適な i18n ライブラリは何ですか？">

何を最適化するかによります。2026 年 12 月のレポートでは、`next-intlayer` と `next-translate` が最も軽いページを生成し、i18n なしの同じアプリへの追加は 1〜2 KB です。`t()` 形式の API には `next-translate` が適しています。`next-intl` と `next-i18next` は人気がありますが、ライブラリの重さは `next-intlayer` の約 2.6 倍と 4.1 倍です。なお、私は Intlayer の作者です。

</Question>

<Question title="next-intl と next-i18next の違いは何ですか？">

どちらも `t()` 関数を提供し、未使用のコンテンツを抑えるためにページごとに宣言する namespace に依存します。主な違いはメッセージ形式と重さです。`next-intl` は ICU MessageFormat を使い、`next-i18next` は i18next 形式を使います。このベンチマークでは、provider と hook の重さは `next-intl` が 13.2 KB、`next-i18next` が 21.3 KB です。

</Question>

<Question title="Next.js のページがすべての言語の翻訳を読み込むのはなぜですか？">

Next.js は、`[locale]/page.tsx` と `generateStaticParams` を使っていても `locale` をビルド時定数として扱わないため、Webpack や Turbopack がすべての言語をすべてのページにバンドルすることがあります。現在のロケールのメッセージを dynamic import で読み込んでください。リクエストが 1 つ増えます。Intlayer では `dictionary.importMode` を `'dynamic'` に設定し、`@intlayer/swc` をインストールします。[バンドル最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)を参照してください。

</Question>

</FAQ>
