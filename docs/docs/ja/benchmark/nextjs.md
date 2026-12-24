---
createdAt: 2026-04-20
updatedAt: 2026-12-23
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

## TL;DR

- **最も軽いページ**: `next-intlayer`と`next-translate`。i18nなしのアプリに対する増加は1〜2 KBです。
- **最もトレンディ**: `next-intl`。重く（`next-intlayer`の約2.6倍）、大規模なアプリでの最適化は複雑です。
- **人気があり、プラグインが豊富**: `next-i18next`。こちらもライブラリが重めです（`next-intlayer`の約4.1倍）。
- **避けるべき**: `gt-next`と`lingo.dev`。深刻なパフォーマンスの問題、ベンダーロックイン、ビルドを壊すバグがあります。

![Next.jsの13種類のi18n構成（staticとscoped dynamic）で1ページあたりにダウンロードされるJavaScript。next-intlayerの145.2 KBからtolgeeの281.4 KBまで。i18nなしは144.3 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## 目次

<Toc/>

## インタラクティブベンチマーク

<I18nBenchmark framework="nextjs" vertical/>

数値は2026年12月5日のレポートによるものです：[全データ](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md)、[ソースコード](https://github.com/intlayer-org/benchmark-i18n)。

## i18nがページを重くする理由

ページに必要なのは、訪問者の言語で書かれた自分自身のテキストだけです。しかし、次の2種類のテキストもバンドルに漏れ込みがちです。

- **他の言語**: `/en/about`を開いたときの`/fr/about`のコンテンツ。
- **他のページ**: `/en/about`を開いたときの`/en/contact`のコンテンツ。

最悪の場合、ページは2倍近くの大きさになります。どれだけ漏れるかはロード戦略で決まります。

| 戦略               | ダウンロードされるコンテンツ | トレードオフ                                 |
| :----------------- | :--------------------------- | :------------------------------------------- |
| **Static**         | 全ページ、全言語             | シンプル、追加リクエストなし、バンドルは最大 |
| **Dynamic**        | 全ページ、現在の言語         | 追加リクエスト1回、言語数が多い場合に向く    |
| **Scoped static**  | 現在のページ、全言語         | ネームスペースごとに分割、追加リクエストなし |
| **Scoped dynamic** | 現在のページ、現在の言語     | ダウンロードは最小、追加リクエスト1回        |

![10ページ・10言語での理論上のコンテンツ漏れ。スコープ化と動的ロードの両方で30 KB、どちらか一方だけで300 KB、どちらもなしで3000 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

### 言語ごとに分割する

`[locale]/page.tsx`と`generateStaticParams`を使っても、Next.jsはビルド時に`locale`を定数として扱いません。そのため、WebpackやTurbopackは全言語を各ページに含めてしまう可能性があります。動的インポートで回避できます。

```ts
const messages = await import(`./locales/${locale}.json`);
```

するとNext.jsは言語ごとに1つのJSファイルを出力し、ブラウザは追加のHTTPリクエストでそれを取得します。`Tolgee`（`/public`内のJSONファイルを`fetch()`）と`next-translate`（`getStaticProps`）でも、追加リクエストが1回発生します。

### ページごとに分割する

`t('my-object.my-key')`の場合、ライブラリがキーを見つけるには通常JSON全体が必要なので、未使用のコンテンツも配信されます。ライブラリの解決策は3通りです。

| アプローチ                                                                     | ライブラリ                                                                    |
| :----------------------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| 各ページがロードするネームスペースを自分で宣言する                             | `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international` |
| ビルド前に各キーを関数に変換し、未使用のものをバンドラーが削除できるようにする | `Paraglide`                                                                   |
| ビルドが`useIntlayer('my-key')`をそのコンテンツに置き換える                    | `Intlayer`                                                                    |

## 各ライブラリのレビュー

見出しに記載したバージョンを実際に組み込んだうえでの、私個人の意見です。サイズは最新のレポートによるものです。

### 避けるべきソリューション

どちらもベンダーロックインに加えて、コードベースを汚染します。何時間もかけましたが、Next.jsでもTanStack Startでも動作させることはできませんでした。

#### gt-next (11.1.24)

- 144 KBのページに約55 KBを追加します。
- 最初のビルドでいきなり`Quota Exceeded, please upgrade your plan`。
- 翻訳がレンダリングされません：`Error: <T> used on the client-side outside of <GTProvider>`。ライブラリのバグのようです。
- `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`でアプリが壊れました。[私の報告](https://github.com/generaltranslation/gt/issues/1210#event-24510646961)から24時間以内にメンテナーが修正しました。
- Next.jsページの静的レンダリングをブロックします。

#### @lingo.dev/compiler (0.4.12)

- AIのクォータを超えるとビルドがブロックされるため、支払わない限り本番環境にリリースできません。
- コンパイラーがコンテンツの約40%を見落としていました。すべての`.map`をフラットなコンポーネントブロックに書き直す必要がありました。
- CLIにバグがあり、理由もなく設定ファイルをリセットすることがありました。
- コンテンツを追加すると、ビルド時に生成済みのJSONファイルが消えました。数個の新しいキーのために、既存の300個以上のキーが消えることもありました。

### 実験的なソリューション

#### wuchale (0.26.6)

アイデアは面白いものの、まだ実用的ではありません。リアクティビティの問題が起き、プロバイダーを強制的に再レンダリングする必要がありました。ドキュメントもかなり分かりにくく、導入を難しくしています。

#### @inlang/paraglide-js (2.15.1)

革新的でよく考えられたアプローチですが、宣伝されているツリーシェイキングは私のNext.jsとTanStack Startの構成では機能しませんでした。ワークフローも他の選択肢より複雑で、Next.jsよりもViteに重点を置いているように見えます。

- 全言語がバンドルに残り、遅延ロードする方法がないため、言語を追加するたびにページが大きくなります。
- 現在のロケールを保持するストア（Reactコンテキストなど）がありません。各ノードがcookieやlocalStorageからロケールを読み取り、この不要な処理がコンポーネントのリアクティビティを損ないます。
- pushのたびにJSファイルを再生成しなければならない点が好きではありません。常にマージコンフリクトのリスクがあります。

ライブラリサイズがほぼゼロなのは、使用するロジックだけを含むコードがコードベース内に生成されるためです。Intlayerは、ビルド時に注入する環境変数で同様の結果を得ています。結果として、どちらも`next-intl`や`next-i18next`より2.6〜9倍軽量です。詳しくは[IntlayerはParaglideより軽い？](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/is_intlayer_lighter_than_paraglide.md)をご覧ください。

### 許容できるソリューション

#### @tolgee/react (7.2.0)

上記の問題の多くを解決しますが、似たツールより導入が難しいと感じました。型安全性がなく、欠落したキーを検出するために関数をラップする必要がありました。ライブラリは比較的重めです（14.3 KB、`next-intlayer`の約2.8倍）。

#### next-intl (4.14.2)

最もトレンディで、AIエージェントが最も推す選択肢ですが、私の見解ではそれは間違いです。導入は簡単でも、漏れを抑えるのは複雑です。動的ロード、ネームスペース、TypeScriptの型を組み合わせると、開発スピードが大きく落ちます。`NextIntlClientProvider`と`useTranslations`の重さは13.2 KBです（`next-intlayer`の約2.6倍）。

かつては静的レンダリングをブロックしていました。`setRequestLocale()`ヘルパーにより、`en.json`のような集中管理ファイルでは解決したようですが、`en/shared.json`のようなネームスペースに分割すると、静的レンダリングは今でも壊れます。

#### next-i18next (16.3.0)

最初期のライブラリの一つなので、おそらく最も人気のある選択肢で、コミュニティプラグインも豊富です。主な欠点は`next-intl`と同じで、`I18nProvider`と`useTranslation`の重さは21.3 KBです（`next-intlayer`の約4.1倍）。`next-intl`がICU MessageFormatを使うのに対し、独自のメッセージ形式を使います。

#### next-international (1.3.1)

`next-intl`や`next-i18next`と大きな違いはありません。1つのネームスペースの翻訳を扱う`scopedT()`関数は、バンドルサイズに実質的な影響を与えません。

#### @lingui/core (6.6.0)

よく称賛されるライブラリです。`lingui extract` / `lingui compile`のワークフローは他の選択肢より複雑で、明確な利点は感じませんでした。一貫性のない構文（`t()`、`t''`、`i18n.t()`、`<Trans>`）はAIも混乱させます。

### 推奨

#### next-translate (3.2.0)

`t()`スタイルのAPIが好きなら私の一番のおすすめで、最も軽いライブラリの一つです（3.2 KB）。`next-translate-plugin`が`getStaticProps`を通じてネームスペースをロードします。設定でページごとに宣言する方式は、`next-intl`や`next-i18next`よりも保守が簡単です。

バージョン`3.1.2`では静的レンダリングが機能せず、Next.jsは動的レンダリングにフォールバックしていました。

#### next-intlayer (9.5.10)

私自身のソリューションなので、レビューは控えます。

### t()についての個人的な見解

ほとんどのi18nライブラリは`const t = useTranslation('xx')`と`<>{t('xx.xx')}</>`で一致しています。Reactで関数を`ReactNode`として注入するのは、私の考えではアンチパターンです。避けられる複雑さと、ほとんど気づかない程度とはいえJavaScriptの実行が増えます。

## 人気と活動状況

### GitHubスター

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

### コミット

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

Intlayerはモノレポなので、コミット数には全フレームワークのパッケージ、CLI、ドキュメントが含まれます。

### npmダウンロード数

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

ダウンロード数は古いライブラリに有利です。何年も前に採用したすべてのプロジェクトと、すべてのCI実行が今もインストールし続けるからです。AIアシスタントもこれを後押しします。学習時に最も多く目にした`next-intl`や`i18next`をデフォルトで提案するためです。ダウンロード数ではなく、ベンチマークで比較してください。

## 調査方法

アプリはNext.js `16.5.0`とApp Routerで動作します。各ページを実際のブラウザで開き、サイズはgzipで計測しました。ライブラリサイズは、翻訳を含まない空のコンポーネントにおけるプロバイダーとフックのコストです。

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

`wuchale`は上でレビューしていますが、レポートにNext.jsの数値はありません。ハイドレーション時間がない場合は、そのライブラリから信頼できる値が得られなかったことを意味します。

## アプリをテストする

無料の[i18n SEOスキャナー](https://intlayer.org/i18n-seo-scanner)で、自分のページにこれらの問題がないか確認できます。

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

その他のベンチマーク：[TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/tanstack.md)、[Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/vue.md)、[Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/solid.md)、[Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/svelte.md)。これらのライブラリの成り立ちについては、[JavaScript i18nの歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)をご覧ください。
