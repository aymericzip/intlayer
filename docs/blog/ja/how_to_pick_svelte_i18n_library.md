---
createdAt: 2026-09-16
updatedAt: 2026-12-10
priority: 8
title: "SvelteとSvelteKitのi18n：2027年のベストライブラリ"
description: "Svelte 5とSvelteKit向けにsvelte-i18n、Paraglide、Tolgee、wuchale、Intlayerを比較：バンドルサイズ、漏れ、キーの型、SSRをベンチマークデータで解説。"
keywords:
  - svelte i18n ライブラリ おすすめ
  - svelte i18n
  - sveltekit i18n
  - svelte 国際化
  - svelte 多言語対応
  - svelte-i18n
  - Paraglide
  - Tolgee
  - typesafe-i18n
  - wuchale
  - Intlayer
  - svelte i18n ライブラリ比較
slugs:
  - blog
  - how-to-pick-svelte-i18n-library
author: aymericzip
---

# SvelteKitとVite向けの最適なSvelte i18nライブラリ：2027年の選び方

Svelteにはi18nの機能が何も付属していません。`$t`も、ロケールのプリミティブも、メッセージフォーマットもありません。どの選択肢もサードパーティ製で、しかもSvelteのエコシステムはコンパイル時i18nが最も進んだ領域なので、候補同士の違いはReactやVueよりも大きくなります。

このガイドではVite + SvelteとSvelteKitを扱います。数値は2026年12月5日に実施した[Svelteベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/svelte.md)のもので、10ページ・10ロケールの同じVite + Svelteアプリを各ライブラリで構築しています。

- [Svelteベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/svelte.md)

## 結論から

ほとんどのプロジェクトは、次の基準でカバーできます。

- **Vite SPAで`svelte-i18n`を使っていて、問題なく動いている**：そのまま使い続けましょう。最もドキュメントが充実しており、ICUを読み取れます。ただし、各ロケールのカタログは丸ごと配信されます。ベンチマークでは、ページ上の翻訳テキストの90%が他のページのものでした。
- **SvelteKitを使っている**：ロケールをモジュールレベルのストアではなく、リクエストごとに保持するライブラリを選びましょう。ParaglideとIntlayerはこれに対応しています。`svelte-i18n`では自分で組み込む必要があります（下のSvelteKitのセクションを参照）。
- **翻訳がTMSや翻訳会社からICU形式で届く**：`svelte-i18n`、またはインコンテキスト編集がほしいならTolgee。どちらもICUをネイティブに読み取ります。
- **最小のランタイムがほしく、リポジトリ内の生成ファイルを許容できる**：Paraglide。ライブラリは1.8 KBですが、メッセージのすべてのロケールがページと一緒に配信されます。
- **型付きキーとページあたり最小のJavaScriptがほしく、リポジトリに生成ファイルを置きたくない**：Intlayer。dynamicモードでは、i18nなしのアプリに対してページあたり11.2 KBの追加で、候補の中で最小でした。

## 目次

<TOC/>

## ライブラリを比較する前に答えるべき6つの質問

1. **Vite SPAか、SvelteKitか？** SPAならモジュールレベルのストアで問題ありません。SvelteKitではそれがサーバー上のリクエスト間で共有されるため、候補が変わります（SvelteKitのセクションを参照）。
2. **誰が翻訳を書くのか？** 開発者、TMS、ICU形式の文字列を納品する翻訳会社、あるいはAIパイプライン。`svelte-i18n`とTolgeeはICUを扱えます。Paraglideと`typesafe-i18n`は独自の構文を使います。翻訳の提供元に合わせましょう。
3. **ロケール数とページ数は？** 2ロケール・5ページなら、すべてをまとめて配信できます。10ロケール・40ルートではそうはいかず、ランタイムカタログとコンパイル済みメッセージの違いが最大のコストになります。
4. **キーに型が必要か？** `svelte-i18n`では`$_("cart.totl")`は実行時の不具合になります。コンパイル時ライブラリでは、仕組み上これが型エラーになります。
5. **Svelte 4のストアか、Svelte 5のrunesか？** runesはロケール状態の書き方を変えるだけで、共有の問題は変わりません。ただし`.ts`ファイル内の`$state`は単なる変数にコンパイルされるため、Svelte 5を使うなら、ライブラリのランタイムがrunesに対応している必要があります。
6. **リポジトリ内の生成ファイルを許容できるか？** Paraglideと`typesafe-i18n`はどちらも、ソースツリーにJavaScriptまたはTypeScriptを生成します。問題ないチームもあれば、並行するブランチのたびにmergeのコンフリクトが起きるチームもあります。

答えを書き出しておきましょう。以下の内容はすべてこれらの答えを前提にしています。

## 1枚の図で見る全体像

Svelteのi18nはReactやVueより遅れて登場し、一気にコンパイル時の世代へと進みました。

![JavaScript i18nライブラリの歴史](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="ランタイム辞書（2019〜2020年）：svelte-i18n、sveltekit-i18n">

JSONカタログ、`intl-messageformat`によるブラウザ上でのICUの解析、モジュールレベルのストア（`$locale`、`$_`）に置かれたロケール。最も普及していて、ドキュメントも充実していますが、SSRの組み込みは自分で行います。

</Accordion>
<Accordion header="型の生成（2020〜2022年）：typesafe-i18n">

ジェネレーターがカタログを監視し、型付きのアクセサー（`$LL.cart.total()`）を出力します。モデルは堅実ですが、生成ファイルがリポジトリに置かれ、リポジトリは最近あまり動いていません。

</Accordion>
<Accordion header="コンパイラとコロケーションされたコンテンツ（2022〜2026年）：Paraglide、wuchale、Intlayer">

Paraglideは各メッセージをexportされた関数にコンパイルするため、ルートが一度も呼び出さないものはバンドラーがtree-shakingで取り除きます。`wuchale`はビルド時にマークアップから文字列を抽出します。Intlayerはコンポーネントごとにコンテンツを宣言し、型とコンポーネントごとの辞書を生成します。

</Accordion>
</AccordionGroup>

[JavaScript i18nの歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)では、各世代を詳しく取り上げています。

- [JavaScript i18nの歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)

## 最も重要な判断：コンテンツをどこに置き、いつ読み込むか

構成間のバンドルの差の大部分は、2つの構造上の選択で説明できます：

- **集中管理か、スコープ化か。** アプリ全体で1つの`locales/en.json`か、コンポーネントごとに1つの宣言か。
- **静的importか、動的importか。** 起動時にすべてを読み込むか、アクティブなロケール（理想的にはアクティブなルートも）を必要に応じて取得するか。

このグラフは、1〜10ページ、1〜10ロケールに翻訳され、1ページあたり約30 KBのテキストを持つ理論上のアプリのペイロードを見積もったものです。

![アーキテクチャ別の理論上のコンテンツ漏れ](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

`svelte-i18n`はデフォルトでは左上に位置します。`register("fr", () => import("./fr.json"))`でロケールごとの動的読み込みはできますが、ロケールのカタログは1つのオブジェクトなので、それを読み込むとすべてのページの文言が読み込まれます。Paraglideは逆の道を取ります。すべてのメッセージが個別のexportなので、tree-shakingでページの軸は取り除けますが、ロケールごとの読み込みはありません。Intlayerは、ページの軸をコンポーネントごとの宣言で、ロケールの軸を動的importで処理します。

質問3の答えが「ページが多い」なら、APIの好みよりもこのセクションを重視してください。[コンポーネント単位 vs 集中管理のi18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/per-component_vs_centralized_i18n.md)の記事では、同じトレードオフをメンテナンスの面から取り上げています。

- [コンポーネント単位 vs 集中管理のi18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/per-component_vs_centralized_i18n.md)

## 候補

![Svelte i18nライブラリのエコシステム](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| ライブラリ        | コンテンツモデル                  | キーの型                   | メッセージフォーマット          | ライブラリサイズ（gzip） |
| :---------------- | :-------------------------------- | :------------------------- | :------------------------------ | :----------------------- |
| `svelte-i18n`     | ロケールごとのJSONカタログ        | なし（手書きのユニオン型） | ICU                             | 16.6 KB                  |
| `@tolgee/svelte`  | 集中管理、インコンテキスト編集    | なし                       | ICU                             | 13.0 KB                  |
| `svelte-intlayer` | コンポーネントの隣に`.content.ts` | 生成、デフォルトで有効     | Intlayer（アダプター経由でICU） | 3.8 KB                   |
| Paraglide         | 生成されたメッセージ関数          | 生成                       | 独自                            | 1.8 KB                   |
| `wuchale`         | ビルド時にマークアップから抽出    | 不要（キーなし）           | 独自                            | 未計測                   |
| `typesafe-i18n`   | 生成されたTSモジュール            | 生成                       | 独自                            | ベンチマーク対象外       |

ライブラリサイズは、空のコンポーネント内のストアとアクセサーを、バンドルとminify後に計測したものです。これ単体ではあまり意味がありません。Paraglideのランタイムが小さいのは、コードがリポジトリ内に生成されるからです。ユーザーがダウンロードするのはライブラリとページのコンテンツの合計で、それを次の表で計測しています。

### ページが実際に配信するもの

同じアプリをページごとに計測しています。i18nなしのアプリは31.5 KBのJavaScript（gzip）です。「追加のJS」は、4つの読み込み戦略のうち各ライブラリが達成した最良の結果です。漏れの列は、名前空間なしの動的読み込み、またはライブラリが対応している唯一のモードの値です。

| ライブラリ       | ページあたりの追加のJS（最良の戦略） | 他ページのコンテンツ | 他ロケールのコンテンツ     |
| :--------------- | :----------------------------------- | :------------------- | :------------------------- |
| Intlayer         | +11.2 KB                             | 58.7%                | 19.3%                      |
| `@tolgee/svelte` | +17.5 KB                             | 90.0%                | 0%                         |
| `svelte-i18n`    | +24.4 KB                             | 90.0%                | 23.1%                      |
| Paraglide        | +29.4 KB                             | 63.1%                | 50.0%（dynamicモードなし） |
| `wuchale`        | +46.8 KB                             | 89.8%                | 未計測                     |

バージョン：`svelte-i18n` 4.0.1、`@tolgee/svelte` 7.4.0、Paraglide 3.5.0、`wuchale` 0.26.7、`svelte-intlayer` 9.10.0。Tolgee、`svelte-i18n`、`wuchale`は一部のモードで結果が部分的です。[生の結果](https://github.com/intlayer-org/benchmark-i18n/tree/main)には、すべてのページとロケールが含まれています。

- [生の結果](https://github.com/intlayer-org/benchmark-i18n/tree/main)

他ページの列は、下限値と照らし合わせて読んでください。このVite SPAはすべてのページのマークアップを一緒にバンドルするため、i18nなしのアプリでもすでに61.6%になります。IntlayerとParaglideはこの下限付近にとどまっており、他のページからはほとんど何も追加していません。カタログベースのライブラリは90%に達します。ロケールの軸では、0%だったのはTolgeeだけで、Paraglideは各メッセージのすべてのロケールを配信します。

表にはワークフローのコストが含まれていません。Paraglideはリポジトリにコードを生成するため、コミットのたびに再生成の手順が必要になり、生成ファイルでmergeのコンフリクトが起きます。Intlayerはバンドラーのプラグイン（`vite-intlayer`）が必要なので、ビルドなしの構成では動作しません。

## SvelteKitのi18n：リクエストごとに1つのロケール

Vite SPAでは、モジュールレベルのストアで正しく動作します。1つのタブ、1人のユーザー、1つのロケールだからです。SvelteKitでは同じモジュールがすべての訪問者のためにサーバー上で実行されるため、あるリクエスト中に設定したロケールを次のリクエストが読み取り、リクエストBがリクエストAの言語でレンダリングされてしまいます。このバグは同時アクセスがあるときにしか現れないので、本番環境まで残りがちです。

各候補の対処：

- **`svelte-i18n`**：ストアはモジュールレベルです。`hooks.server.ts`でロケールを読み取り、`locals`と`load`を通して渡し、自分で`setContext`します。
- **Paraglide**：ルーティングを処理するSvelteKit連携を備えており、共有ストアからではなく、メッセージを呼び出すたびにロケールを読み取ります。
- **Intlayer**：オプションの`[[locale=locale]]`ルートセグメント、`hooks.server.ts`でのヘッダーとcookieからのロケール検出、そしてルートレイアウトでの`setupIntlayer(data.locale)`によってロケールをコンテキストに置きます。[SvelteKitガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_svelte_kit.md)で各ファイルを順に説明しています。

- [SvelteKitガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_svelte_kit.md)

ライブラリを選ぶ前に、ルーティングに関する2つの問いを決めておきましょう。デフォルトロケールにプレフィックスを付けるか（`/en/about`か`/about`か）、そして最初のリクエストがどこからロケールを読み取るか（URL、cookie、`Accept-Language`）です。SEOにとっては、どちらもライブラリそのものより重要です。

## コミット数

コミット数は、各プロジェクトにどれだけの作業が注がれているかを示します。モノレポは配布するすべてのパッケージをカウントするので、品質ではなく開発の活発さの目安として読んでください。

<GithubCommits repositories="kaisermann/svelte-i18n,tolgee/tolgee-js,codingcommons/typesafe-i18n,opral/paraglide-js,wuchalejs/wuchale,aymericzip/intlayer" />

## npm ダウンロード数

<NpmDownloads packages="svelte-i18n,@tolgee/svelte,typesafe-i18n,@inlang/paraglide-js,wuchale,svelte-intlayer" period="last-6-months" />

ダウンロード数が測るのは惰性です。何年も前にリリースされたライブラリは、当時それを選んだすべてのプロジェクトとすべてのCIの実行で今もインストールされています。さらにAIアシスタントは学習データで最もよく見たライブラリを提案するので、ダウンロード数はさらに増えます。

## 答えに合ったライブラリを選ぶ

<AccordionGroup>
<Accordion header="Vite SPA、小規模なチーム、少ないロケール">

`svelte-i18n`。最もドキュメントが充実しており、`$_`はマークアップの中で自然に読めます。`register`と`waitLocale()`でロケールごとの遅延読み込みもカバーできます。最初の描画は`isLoading`で待たないと、生のキーが一瞬表示されます。あとでサーバーを導入する可能性があるなら、モジュールのストアに頼らず、最初からロケールをSvelteのコンテキストに置きましょう。今は何のコストもかからず、本番環境でしか起きないバグを将来防げます。

</Accordion>
<Accordion header="翻訳がTMSや翻訳会社からICU形式で届く">

`svelte-i18n`は`intl-messageformat`を通じてICUにネイティブ対応しているので、ほとんどの提供元にそのまま接続できます。TolgeeもICUを読み取れます。Paraglideと`typesafe-i18n`は独自の構文を使うため、変換が必要です。Intlayerは`svelte-i18n`アダプターを通じてICUを読み取り、カタログはそのまま使えます。Intlayer独自の`.content.ts`フォーマットは独自の複数形構文を使うため、ICUのパイプラインはアダプター経由にしましょう。

</Accordion>
<Accordion header="型安全性は譲れない">

素の`svelte-i18n`の構成以外なら何でもかまいません。素の構成では、型は手書きのユニオン型しかなく、それはすぐにJSONとずれていきます。`typesafe-i18n`、Paraglide、Intlayerはいずれもコンテンツから型を生成します。codebaseを`typesafe-i18n`に委ねる前に、リポジトリの開発状況を確認してください。[翻訳漏れの検出](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/detecting_missing_translations.md)の記事では、それぞれがビルド時に何を検出するかを比較しています。

- [翻訳漏れの検出](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/detecting_missing_translations.md)

</Accordion>
<Accordion header="リポジトリに生成ファイルを置きたくない">

その場合、Paraglideと`typesafe-i18n`は候補から外れます。`svelte-i18n`とIntlayerは出力を`node_modules`かビルドディレクトリに置きます。Intlayerでは、`.content.ts`ファイルは手書きのソースで、コンパイル済みの辞書と型は`.intlayer/`に置かれ、無視されます。

</Accordion>
<Accordion header="翻訳はAIで作成する">

その場合、集中管理されたJSONを正当化する利用者はもういません。コロケーションされたコンテンツと、足りないロケールを埋めるCLIの組み合わせのほうが近道です。Intlayerの`fill`コマンドは、自分のAPIキー（OpenAI、Anthropic、Mistral、Gemini）かローカルモデルで動作し、変更された部分だけを翻訳します。TolgeeはホスティングされたAI翻訳を販売しており、ParaglideのREADMEは現在、同じ用途にGeneral Translationを案内しています。

</Accordion>
</AccordionGroup>

## 各ライブラリの弱点

- **`svelte-i18n`**：候補の中で最も重いランタイム、キーの型なし、ページごとの分割なし、そして自分でコンテキストを組み込まない限りSvelteKitでリクエスト間に漏れるモジュールレベルのストア。
- **Tolgee**：キーの型なし、ページごとの分割なし（他ページのコンテンツ90%）。売りはインコンテキスト編集です。
- **`typesafe-i18n`**：watcherプロセス、リポジトリ内の生成ファイル、そして最近あまり動いていないリポジトリ。
- **Paraglide**：リポジトリにコミットされ、pushのたびに再生成される生成ファイル、並行ブランチでのmergeのコンフリクト、メッセージのすべてのロケールが一緒に配信されること、そしてロケールがストアから読まれるのではなく呼び出しのたびに解決されること。2026年11月から、プロジェクトはGeneral Translationの傘下にあります。
- **`wuchale`**：抽出というアイデアは興味深いものの、まだ初期段階です。Svelteベンチマークでは部分的な結果のみ、Reactベンチマークではリアクティビティの問題があり、ドキュメントも少なめです。
- **Intlayer**：ビルドプラグインが必須、エコシステムが小さい、ICUはアダプター経由のみ、そして設計上コンテンツがcodebase全体に分散するため、翻訳者に1つのJSONをエクスポートするにはツールが必要です。dynamicモードでも、ベンチマークではページ上に他ロケールのコンテンツが19.3%見つかりました。

## 各選択肢のコード例

同じコンポーネント（タイトルと複数形を持つカートの概要）を、各候補で書いたものです。コンテンツがどこに置かれるか、ロケールがどう保持されるか、型チェッカーが何を把握しているかを比べてみてください。

<Tabs defaultTab="svelte-i18n">
  <Tab label="svelte-i18n" value="svelte-i18n">

  <Tabs group="locale">
  <Tab value="en" label="英語">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="フランス語">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { _ } from "svelte-i18n";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$_("cart.title")}</h2>
  <p>{$_("cart.items", { values: { count } })}</p>
</section>
```

`intl-messageformat`によるICU、モジュールレベルのストアに置かれたロケール。`$_`はどんな文字列でも受け付けます。型は手書きのユニオン型だけです。

  </Tab>
  <Tab label="Paraglide" value="paraglide">

  <Tabs group="locale">
  <Tab value="en" label="英語">

```json fileName="messages/en.json"
{
  "cart_title": "Your cart",
  "cart_items": "{count} items"
}
```

  </Tab>
  <Tab value="fr" label="フランス語">

```json fileName="messages/fr.json"
{
  "cart_title": "Votre panier",
  "cart_items": "{count} articles"
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { m } from "$lib/paraglide/messages.js";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{m.cart_title()}</h2>
  <p>{m.cart_items({ count })}</p>
</section>
```

すべてのメッセージは生成された型付きの関数で、一度も呼び出されなければtree-shakingで取り除かれます。`paraglide/`フォルダはリポジトリ内に生成され、ロケールはストアからではなく呼び出しごとに読み取られます。

  </Tab>
  <Tab label="typesafe-i18n" value="typesafe-i18n">

  <Tabs group="locale">
  <Tab value="en" label="英語">

```ts fileName="src/i18n/en/index.ts"
import type { BaseTranslation } from "../i18n-types";

const en = {
  cart: {
    title: "Your cart",
    items: "{count} item{{s}}",
  },
} satisfies BaseTranslation;

export default en;
```

  </Tab>
  <Tab value="fr" label="フランス語">

```ts fileName="src/i18n/fr/index.ts"
import type { Translation } from "../i18n-types";

const fr = {
  cart: {
    title: "Votre panier",
    items: "{count} article{{s}}",
  },
} satisfies Translation;

export default fr;
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import LL from "$i18n/i18n-svelte";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$LL.cart.title()}</h2>
  <p>{$LL.cart.items({ count })}</p>
</section>
```

watcherプロセスが生成する型付きのアクセサー。モデルは堅実ですが、生成ファイルはリポジトリに置かれ、プロジェクトは最近静かです。

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/lib/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({ ja: "ショッピングカート", en: "Your cart", fr: "Votre panier" }),
    items: t({
      ja: plural({
        one: "{{count}}個のアイテム",
        other: "{{count}}個のアイテム",
      }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  let { count }: { count: number } = $props();
  const content = useIntlayer("cart-summary");
</script>

<section>
  <h2>{$content.title}</h2>
  <p>{$content.items(count)}</p>
</section>
```

すべてのロケールがコンポーネントの隣の1つのファイルにまとまっています。`useIntlayer`はreadableストアを返すので、`$content`はおなじみの自動購読です。ロケールはモジュールのシングルトンではなく、コンテキストに保持されます（SSRでも安全）。

  </Tab>
</Tabs>

すでに`svelte-i18n`を使っていますか？[`@intlayer/svelte-i18n` compatアダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/svelte-i18n.md)はバンドラーのレベルでパッケージをエイリアスするので、`$_`、`$date`、`$number`とフラットなキーはそのまま動作し、コンテンツはIntlayerが提供します。

- [`@intlayer/svelte-i18n` compatアダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/svelte-i18n.md)

## 採用を決める前に

**リポジトリの開発状況を確認する。**

コミット、issueへの応答時間、そして直近のマイナーリリースが今年かどうか。設計が堅実でもメンテナーがいなければ、いずれ移行が待っています。

**npmのダウンロード数で選ばない。**

最もインストールされているライブラリは、最初にリリースされたものであって、2027年のSvelteのcodebaseに合うものではありません。ダウンロード数が測るのは歴史であり、適合性ではありません。

![JavaScript i18nライブラリのティアリスト](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**誰がメンテナーにお金を払い、何を売っているのかを確認する。**

Svelteの候補のうち2つは、翻訳を販売する企業につながっています：

- Paraglide：2026年11月16日にGeneral Translationに参加し、READMEは現在、メッセージファイルの翻訳にGTを推奨しています。
- Tolgee：ライブラリはTolgee自身のプラットフォームへの入り口です。

メンテナーには資金が必要で、スポンサーシップはほとんどのオープンソースが生き残る手段です。それでもロードマップには影響します。ホスティングした単語数や処理した単語数で課金する企業には、ツールチェーン内での翻訳を無料にする理由がほとんどありません。Intlayerは単語単位で課金しません。`intlayer fill`は自分のキーでモデルを呼び出し、[セルフホストのCMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)にはシート数、単語数、プロジェクト数の制限がありません。

- [セルフホストのCMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)

**AIエージェントに対応しているか？**

エージェントはいまだにi18nが苦手です。ロケールを忘れ、キーを捏造し、メッセージの構文を混在させます。そのライブラリは、エージェントがコンテンツを一覧・補完・テストできるように、[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)や[MCPサーバー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)を提供していますか？また、コンテンツの読み込みはデフォルトで最適化されていますか、それとも四半期ごとに誰かが名前空間と遅延importを見直す必要がありますか？

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)
- [MCPサーバー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)

**未使用コンテンツの検出。**

カタログは増える一方です。Intlayerのビルドは未使用のフィールドを削除してログに出力します（`build.purge`）。Paraglideはアーキテクチャによってそれを実現しており、呼び出されないメッセージ関数はtree-shakingで取り除かれます。それ以外のライブラリでは、掃除は自分で行うことになります。

**開発者体験。**

最初の翻訳済み文字列までにかかる時間、エディターのサポート（ホバーと定義へのジャンプに対応した[VS Code拡張機能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)）、コンポーネントからハードコードされた文字列を抜き出す[コンパイラ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)、そして開発者以外がpull requestなしでコンテンツを編集できる手段（[ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)）。

- [VS Code拡張機能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)
- [コンパイラ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)
- [ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)

## よくある質問

<FAQ>

<Question title="2027年でもsvelte-i18nはデフォルトの選択肢として適切ですか？">

カタログが小さいVite SPAなら、適切です。最もドキュメントが充実しており、ICU互換性は多くのチームにとって重要です。SvelteKitや数十ページを超える規模になると、そのコスト（型なし、スコープなし、共有ストア）が積み重なり始めます。

</Question>

<Question title="SvelteKitのSSRで安全に使えるSvelte i18nライブラリは？">

ロケールをリクエストごとに保持するものです。Paraglideは呼び出しのたびにロケールを解決し、IntlayerはSvelteのコンテキストに保持します。`svelte-i18n`も、`locals`、`load`、`setContext`を通して自分でロケールを渡せば動作します。

</Question>

<Question title="Paraglideのtree-shakingは本当に機能しますか？">

ページについては機能します。ベンチマークでは、Paraglideは他のページからほとんど何も追加しませんでした。ただしロケールでは分割しないため、メッセージのすべてのロケールがページと一緒に配信されます。両方を自分のスタックで確認してください。

</Question>

<Question title="ライブラリの選択はSEOに影響しますか？">

間接的に影響します。クローラーが気にするのは、ルーティング、`hreflang`、`<html lang>`、そしてテキストがサーバーでレンダリングされたHTMLに含まれているかどうかです。[hreflangガイド](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/hreflang_guide_multilingual_seo.md)を参照してください。

- [hreflangガイド](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## さらに詳しく

- [Svelte i18nベンチマーク：バンドルサイズ、漏れ、ロケール切り替えの所要時間](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/svelte.md)
- [そのまま置き換えられる`svelte-i18n` compatアダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/svelte-i18n.md)
- [JavaScript i18nの歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)
- [コンパイラ vs 宣言的i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/compiler_vs_declarative_i18n.md)
- [コンポーネント単位 vs 集中管理のi18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/per-component_vs_centralized_i18n.md)
- [ビルド時のバンドル最適化の仕組み](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)
- [Vite + Svelteアプリでi18nをセットアップする](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+svelte.md)
- [SvelteKitアプリ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_svelte_kit.md)

同じガイドの別フレームワーク版

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/how_to_pick_react_i18n_library.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/how_to_pick_vue_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/how_to_pick_solid_i18n_library.md)
