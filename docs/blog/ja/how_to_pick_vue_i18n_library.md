---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "2027年のベストVue i18n・Nuxt i18nライブラリ"
description: "Vue 3とNuxt向けにvue-i18n、@nuxtjs/i18n、fluent-vue、Tolgee、Paraglide、Intlayerを比較：バンドルサイズ、キーの型、SSRをベンチマークデータで解説。"
keywords:
  - vue i18n ライブラリ おすすめ
  - vue i18n
  - nuxt i18n
  - vue 3 i18n
  - vue 国際化
  - vue-i18n
  - "@nuxtjs/i18n"
  - fluent-vue
  - Tolgee
  - Paraglide
  - Intlayer
  - vue i18n ライブラリ比較
slugs:
  - blog
  - how-to-pick-vue-i18n-library
author: aymericzip
---

# Vue i18nとNuxt i18nの最適なライブラリ：2027年の選び方

「Vue i18n」は一般的な用語であると同時に、ほぼ誰もがインストールするライブラリの名前でもあります。`vue-i18n`は優れたデフォルトですが、唯一の選択肢ではありません。そして本来選択を左右すべき問い（SSRを使うか、ページ数はいくつか、誰が翻訳を書くか）が、`npm install`の前に問われることはめったにありません。

このガイドではVite + Vue 3とNuxtを扱います。数値は2026年12月5日に実施した[Vueベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/vue.md)のもので、10ページの同じVite + Vueアプリを各ライブラリで構築しています。

- [Vueベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/vue.md)

## 結論から

ほとんどのVueとNuxtのプロジェクトは、次の基準でカバーできます。

- **ロケールが少ないVite + Vue 3アプリ**：Composition APIモードの`vue-i18n`に、ランタイム専用ビルドのための`@intlify/unplugin-vue-i18n`を組み合わせます。エコシステムが最も大きく、この規模なら`import()`で各ロケールを遅延読み込みすれば十分です。
- **ローカライズされたルート、`hreflang`、SEOタグが必要なNuxtアプリ**：`@nuxtjs/i18n`。`vue-i18n`をラップし、ルーティング、言語検出、headタグをコードなしで処理します。
- **翻訳がTMSや翻訳会社からICU形式で届く**：TolgeeはICUをネイティブに読み取ります。`vue-i18n`は独自の複数形構文を使い、ICUにはカスタムのメッセージコンパイラが必要です。
- **スキーマをメンテナンスせずに型付きキーがほしい**：ParaglideかIntlayer。どちらもコンテンツから型を生成します。
- **コンテンツがUIラベルにとどまらない（markdown、文中のリンク）、またはAIで翻訳する**：Intlayer。コンテンツノードはmarkdownとHTMLを受け付け、`intlayer fill`は自分のAPIキーで足りないロケールを翻訳します。

## 目次

<TOC/>

## ライブラリを比較する前に答えるべき6つの質問

1. **Vite + Vue 3のSPAか、Nuxtか？** SPAではカタログのコストはJSバンドルの問題です。Nuxtでは、メッセージがSSRの状態にシリアライズされてハイドレートされるため、HTMLペイロードの問題にもなります。「vue-i18nが遅い」という報告の大半は、この理由でNuxtアプリから来ています。
2. **誰が翻訳を書くのか？** 開発者、TMS、ICU形式の文字列を納品する翻訳会社、あるいはAIパイプライン。`vue-i18n`はICUではなく、パイプ区切りの独自の複数形構文を使います。文字列が外部から来る場合、これは重要です。
3. **ロケール数とページ数は？** 2ロケール・5ページなら、すべてをまとめて配信できます。10ロケール・40ルートではそうはいかず、読み込み戦略が最大のコストになります。
4. **キーに型が必要か？** `vue-i18n`では、メッセージスキーマのジェネリクスを渡さない限り`t("cart.totl")`はコンパイルが通ってしまいます。しかもそのスキーマは、遅延読み込みされるカタログと相性がよくありません。
5. **コンテンツには何が含まれるか？** UIラベルだけか、それともmarkdown、文中のリンク、ロケールごとのブロックか。リッチなコンテンツでは、文字列を返す`t()`は扱いにくくなります。
6. **CSPは制約になるか？** `vue-i18n`のデフォルトのビルドは、ブラウザで`new Function`を使ってメッセージをコンパイルします。ランタイム専用ビルドでは、ビルド時にプリコンパイルするための`@intlify/unplugin-vue-i18n`が必要です。

答えを書き出しておきましょう。以下の内容はすべてこれらの答えを前提にしています。

## 1枚の図で見る全体像

VueのエコシステムはReactよりi18nライブラリが少なく、それぞれ異なるアーキテクチャの世代から生まれています。

![JavaScript i18nライブラリの歴史](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="ランタイム辞書（2015〜2019年）：vue-i18n、@nuxt/i18n">

`vue-i18n`は2015年に登場し、それ以来デフォルトであり続けています。`@nuxt/i18n`はそれをラップし、ロケールルーティング、SEOタグ、ロケールごとの遅延読み込みを加えます。メッセージはレンダー関数にコンパイルされます。unpluginを追加すればビルド時に、そうでなければブラウザで行われます。

</Accordion>
<Accordion header="代替フォーマット（2020年）：fluent-vue">

Mozilla Fluentの`.ftl`ファイルは、文法に応じたバリアントを持つ、より扱いやすいメッセージ構文をもたらしました。キーの型はなく、Viteプラグインはすべてのロケールをすべてのページに読み込みます。

</Accordion>
<Accordion header="コンパイラとコロケーションされたコンテンツ（2024〜2026年）：Paraglide、Intlayer">

Paraglideはメッセージごとに1つの関数を生成し、残りはバンドラーのtree-shakingに任せます。Intlayerはコンポーネントごとに`.content.ts`ファイルでコンテンツを宣言し、そこから型を生成します。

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

`vue-i18n`は動的の軸に対応しています。`import()`のあとに`setLocaleMessage`を使えば、誰も読まない9つのロケールを配信せずに済みます。ただし、ページの軸は提供されません。ロケールのカタログは1つのオブジェクトなので、それを読み込むとすべてのページの文言が読み込まれます。SPAでは誰も気づきません。Nuxtで`@nuxtjs/i18n`を使い、ページが10を超えると、すべてのルートが他のすべてのルートの文字列を2回運ぶことになります。JSチャンクとSSRペイロードの両方でです。

[Vueベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/vue.md)は、これを「他ルートからの漏れ」と「他ロケールからの漏れ」として計測しています。質問3の答えが「ページが多い」なら、このセクションはAPIの好みよりも重要です。[コンポーネント単位 vs 集中管理のi18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/per-component_vs_centralized_i18n.md)の記事では、同じトレードオフをメンテナンスの面から取り上げています。

- [Vueベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/vue.md)
- [コンポーネント単位 vs 集中管理のi18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/per-component_vs_centralized_i18n.md)

## 候補

![Vue i18nライブラリのエコシステム](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| ライブラリ     | コンテンツモデル                                                  | キーの型                             | メッセージフォーマット                  | ライブラリサイズ（gzip） |
| :------------- | :---------------------------------------------------------------- | :----------------------------------- | :-------------------------------------- | :----------------------- |
| Paraglide      | 生成されたメッセージ関数                                          | 生成                                 | 独自                                    | 59.2 KB                  |
| `fluent-vue`   | `.ftl`ファイル（Mozilla Fluent）                                  | なし                                 | Fluent                                  | 29.5 KB                  |
| `vue-i18n`     | ロケールごとの集中管理カタログ、オプションでSFCの`<i18n>`ブロック | オプトイン（スキーマのジェネリクス） | 独自（パイプ区切りの複数形）            | 27.3 KB                  |
| `@nuxtjs/i18n` | `vue-i18n`と同じ、加えてルーティングとSEOタグ                     | `vue-i18n`と同じ                     | `vue-i18n`と同じ                        | `vue-i18n`＋モジュール   |
| `@tolgee/vue`  | 集中管理、インコンテキスト編集                                    | なし                                 | ICU                                     | 13.7 KB                  |
| `vue-intlayer` | コンポーネントごとの`.content.ts`                                 | 生成、デフォルトで有効               | Intlayer（`format`経由でICU、vue-i18n） | 5.3 KB                   |

ライブラリサイズは、空のコンポーネント内のプラグインとcomposableを、バンドルとminify後に計測したものです。Paraglideの数値は注意して読んでください。コードがリポジトリ内に生成されるため、ライブラリとコンテンツの境界が他とは異なります。

バージョン：`vue-i18n` 11.4.25、`fluent-vue` 3.8.3、`@tolgee/vue` 7.4.0、Paraglide 3.5.0、`vue-intlayer` 9.10.0。`@nuxtjs/i18n`はベンチマークに含まれていません。

### ページが実際に配信するもの

ライブラリサイズ単体ではあまり意味がありません。ユーザーがダウンロードするのは、ライブラリとページのコンテンツの合計です。同じ計測で、i18nなしのアプリはページあたり43.4 KBのJavaScript（gzip）を読み込みます。

- **`vue-i18n`**：ルートごとの名前空間と動的読み込みでページあたり65.3 KB、他ページ・他ロケールのコンテンツは0%。名前空間なしでは、ページのバンドル内の翻訳コンテンツの90%が他のページのものです。
- **`@tolgee/vue`**：動的読み込みで60.8 KB。他ロケールは0%に下がりますが、他ページは90%のままです。
- **`fluent-vue`**：デフォルトの構成で174.0 KB。すべてのロケールとすべてのページが各バンドルに含まれ、今回の計測で最も重いページでした。
- **Intlayer**：dynamicビルドの計測値はstaticビルドと同じで、すべてのページとロケールがバンドルされた141.4 KBでした。9月以降にテストした4つのリリースすべてで同じ結果です。ベンチマークではVueでのルートごとの分割はまだ確認されていないので、自分のアプリで計測してください。
- **Paraglide**：計測が不完全で、ページ単位の数値はありません。

いくつかのVueアプリは部分的にしか実行されておらず、[生の結果](https://github.com/intlayer-org/benchmark-i18n/tree/main)ではそれを指標ごとに示しています。

- [生の結果](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## コミット数

コミット数は、各プロジェクトにどれだけの作業が注がれているかを示します。モノレポは配布するすべてのパッケージをカウントするので、品質ではなく開発の活発さの目安として読んでください。

<GithubCommits repositories="intlify/vue-i18n,nuxt-modules/i18n,fluent-vue/fluent-vue,opral/paraglide-js,aymericzip/intlayer" />

## npm ダウンロード数

<NpmDownloads packages="vue-i18n,@nuxtjs/i18n,fluent-vue,@inlang/paraglide-js,vue-intlayer" period="last-6-months" />

ダウンロード数が報いるのは最も古いソリューションであって、最良のものではありません。何年も前にリリースされたライブラリは、当時それを選んだすべてのプロジェクト、すべてのCIの実行、それに依存するすべてのパッケージによって今もインストールされています。この数字は、新たな選択よりも惰性を測っています。AIアシスタントもこれを押し上げます。学習したコードに溢れているため、デフォルトで`vue-i18n`を提案するからです。

## 答えに合ったライブラリを選ぶ

<AccordionGroup>
<Accordion header="Vite SPA、小規模なチーム、少ないロケール">

Compositionモード（`legacy: false`）の`vue-i18n`に、ランタイム専用ビルドのための`@intlify/unplugin-vue-i18n`と、`import()`によるロケールの遅延読み込みを組み合わせます。SFCの`<i18n>`ブロックを使うとメッセージをコンポーネントと同じ場所に置けますが、その周辺の抽出ツールやTMSツールはJSONカタログに比べて手薄なので、チームでどちらを使うかを早めに決めましょう。

</Accordion>
<Accordion header="翻訳がTMSや翻訳会社からICU形式で届く">

`vue-i18n`の複数形構文（`"no item | one item | {count} items"`）はICUではなく、移植性もありません。TMSのエクスポートではこの形式は生成されず、翻訳者にも説明が必要です。`vue-i18n`はカスタムのメッセージコンパイラを使えばICUを読み取れます。Tolgeeはネイティブに読み取り、Intlayerは`format`オプションでICUや`vue-i18n`の文字列を読み取ります。最初のカタログができる前に、フォーマットを決めておきましょう。

</Accordion>
<Accordion header="大規模なアプリ、多数のルート、バンドルやSSRペイロードの予算がある">

スコープ化されたコンテンツと動的読み込みを、最初から計画しましょう。ベンチマークで`vue-i18n`は漏れ0%を達成しましたが、それは手作業で設定したルートごとの名前空間があってこそで、それを強制する仕組みはありません。グローバルな名前空間をimportする共有コンポーネントが1つあるだけで、分割は気づかないうちに崩れます。Intlayerはコンポーネントごとにコンテンツを宣言するので、ルートは使う辞書だけをimportします。ただしVueベンチマークではまだ確認されていません。Paraglideは生成された関数のtree-shakingに頼っており、ロケールごとの読み込みはありません。

</Accordion>
<Accordion header="型安全性は譲れない">

`vue-i18n`は、`createI18n`にスキーマのジェネリクスを渡せば型を付けられます。これは機能しますが、カタログを遅延読み込みした途端に破綻します。スキーマが、まだ存在しないかもしれないメッセージを記述しているからです。それをメンテナンスしたくないなら、コンテンツから型が生成されるライブラリ、ParaglideかIntlayerを選びましょう。[翻訳漏れの検出](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/detecting_missing_translations.md)の記事では、それぞれがビルド時に何を検出するかを比較しています。

- [翻訳漏れの検出](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/detecting_missing_translations.md)

</Accordion>
<Accordion header="コンテンツがUIラベルにとどまらない">

markdownのページ、途中に`<RouterLink>`を含む文、ロケールごとのコンポーネント。`vue-i18n`にはコンポーネント補間用の`<i18n-t>`があり、機能はしますが冗長です。Intlayerのコンテンツノードはmarkdown、HTML、ネストされたオブジェクトを直接受け付けるので、コンテンツの多いアプリに向いています。

</Accordion>
<Accordion header="翻訳はAIで作成する">

その場合、集中管理されたJSONを正当化する利用者はもういません。コロケーションされたコンテンツと、足りないロケールを埋めるCLIの組み合わせのほうが近道です。Intlayerの`fill`コマンドは自分のAPIキー（OpenAI、Anthropic、Mistral、Gemini）で動作し、変更された部分だけを再翻訳します。

</Accordion>
</AccordionGroup>

## Nuxt i18n：@nuxtjs/i18nが追加するもの

`@nuxtjs/i18n`は、`vue-i18n`にNuxtサイトが必要とするものを加えたものです：

- ローカライズされたルート：ルーティング戦略（`prefix`、`prefix_except_default`、`prefix_and_default`、`no_prefix`）と、`useLocalePath`、`useSwitchLocalePath`、`<NuxtLinkLocale>`などのヘルパー。
- ブラウザからの言語検出と、cookieへの保存。
- SEOタグ：`useLocaleHead`が`hreflang`リンク、`og:locale`、`<html lang>`を出力します。
- 起動時にすべてを読み込むのではなく、ロケールごとに読み込まれるロケールファイル。

ページ数が少ないコンテンツサイトなら、これだけでモジュールを使う理由になります。ただし`vue-i18n`と同じ限界があります。カタログはロケール全体をカバーするので、ページが10を超えたあたりから、SSRペイロードにすべてのルートの文言が含まれるようになります。これを分割するには、ルートごとのメッセージを手作業で組み込むか、スコープ化されたコンテンツに移行する必要があります。

`@nuxtjs/i18n`のAPIを維持したままIntlayerでコンテンツを提供したい場合は、[`@intlayer/nuxt-i18n` compatアダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/nuxtjs-i18n.md)がそのルーティング用composableを再現します。新規のセットアップは[Nuxtガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nuxt.md)で扱っています。

- [`@intlayer/nuxt-i18n` compatアダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/nuxtjs-i18n.md)
- [Nuxtガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nuxt.md)

## 各ライブラリの弱点

- **`vue-i18n`**：重いランタイム、独自の複数形フォーマット、オプトインで遅延読み込みに弱い型、デフォルトではルートごとのスコープなし、使われないキーが静かに溜まっていくこと。Vue 3アプリで`legacy: true`のままにしておくと、Vue 2の互換レイヤーが残り、`useI18n()`の型付けが失われます。
- **`fluent-vue`**：メッセージ構文は優れていますが、キーの型がなく、デフォルトのVite構成ではすべての言語がすべてのページにバンドルされます。
- **`@tolgee/vue`**：キーの型がなく、選ぶ主な理由はインコンテキスト編集です。
- **Paraglide**：リポジトリにコミットされる生成ファイル、pushのたびの再生成、そしてロケールがリアクティブなストアから読まれるのではなく、メッセージを呼び出すたびに解決されること。プロジェクトは2026年11月にGeneral Translationに参加しました。
- **Intlayer**：ビルドプラグインが必須、エコシステムが小さい、ネイティブの構文はICUではない（ICUは`format`オプションかcompatアダプター経由）、Vueベンチマークではルートごとの分割がまだ確認されていない、そして設計上コンテンツがcodebase全体に分散するため、翻訳者に1つのJSONをエクスポートするにはツールが必要です。

## 各選択肢のコード例

同じコンポーネント（タイトルと複数形を持つカートの概要）を、各候補で書いたものです。注目すべきはテンプレートではなく、コンテンツがどこに置かれ、`vue-tsc`がそれについて何を把握しているかです。

<Tabs defaultTab="vue-i18n">
  <Tab label="vue-i18n" value="vue-i18n">

  <Tabs group="locale">
  <Tab value="en" label="英語">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "no item | one item | {count} items"
  }
}
```

  </Tab>
  <Tab value="fr" label="フランス語">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "aucun article | un article | {count} articles"
  }
}
```

  </Tab>
  <Tab value="es" label="スペイン語">

```json fileName="src/locales/es.json"
{
  "cart": {
    "title": "Tu carrito",
    "items": "ningún artículo | un artículo | {count} artículos"
  }
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ count: number }>();
const { t } = useI18n();
</script>

<template>
  <section>
    <h2>{{ t("cart.title") }}</h2>
    <p>{{ t("cart.items", { count: props.count }, props.count) }}</p>
  </section>
</template>
```

パイプ区切りの複数形はICUではなくvue-i18n独自のフォーマットで、`{count}`は名前付きの補間です。テンプレートからはグローバルな`$t`も呼び出せます。`createI18n`にメッセージスキーマのジェネリクスを渡さない限り、`t`はどんな文字列でも受け付けます。

  </Tab>
  <Tab label="fluent-vue" value="fluent-vue">

  <Tabs group="locale">
  <Tab value="en" label="英語">

```ftl fileName="src/locales/en.ftl"
cart-title = Your cart
cart-items = { $count ->
    [one] { $count } item
   *[other] { $count } items
}
```

  </Tab>
  <Tab value="fr" label="フランス語">

```ftl fileName="src/locales/fr.ftl"
cart-title = Votre panier
cart-items = { $count ->
    [one] { $count } article
   *[other] { $count } articles
}
```

  </Tab>
  <Tab value="es" label="スペイン語">

```ftl fileName="src/locales/es.ftl"
cart-title = Tu carrito
cart-items = { $count ->
    [one] { $count } artículo
   *[other] { $count } artículos
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useFluent } from "fluent-vue";

const props = defineProps<{ count: number }>();
const { $t } = useFluent();
</script>

<template>
  <section>
    <h2>{{ $t("cart-title") }}</h2>
    <p>{{ $t("cart-items", { count: props.count }) }}</p>
  </section>
</template>
```

Fluentの構文は、複数形や文法上のバリアントをうまく扱えます。メッセージIDは型のない文字列で、Viteプラグインはすべてのロケールをすべてのページにバンドルします。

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
  <Tab value="es" label="スペイン語">

```json fileName="messages/es.json"
{
  "cart_title": "Tu carrito",
  "cart_items": "{count} artículos"
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { m } from "../paraglide/messages.js";

const props = defineProps<{ count: number }>();
</script>

<template>
  <section>
    <h2>{{ m.cart_title() }}</h2>
    <p>{{ m.cart_items({ count: props.count }) }}</p>
  </section>
</template>
```

すべてのメッセージは生成された型付きの関数なので、キーがなければimportエラーになります。`paraglide/`フォルダはリポジトリ内に生成され、変更のたびに再生成されます。

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({
      ja: "ショッピングカート",
      en: "Your cart",
      fr: "Votre panier",
      es: "Tu carrito",
    }),
    items: t({
      ja: plural({
        one: "{{count}}個のアイテム",
        other: "{{count}}個のアイテム",
      }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
      es: plural({ one: "{{count}} artículo", other: "{{count}} artículos" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const props = defineProps<{ count: number }>();
const { title, items } = useIntlayer("cart-summary");
</script>

<template>
  <section>
    <h2><title /></h2>
    <p>{{ items(props.count) }}</p>
  </section>
</template>
```

すべてのロケールがコンポーネントの隣の1つのファイルにまとまっています。型はビルド時に生成されるので、`title`は自動補完され、タイプミスは`vue-tsc`でエラーになります。`<title />`はビジュアルエディターが対象にできるノードをレンダリングし、`{{ items(props.count) }}`はプレーンな文字列を返します。

  </Tab>
</Tabs>

すでに`vue-i18n`を使っていますか？[`@intlayer/vue-i18n` compatアダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/vue-i18n.md)はバンドラーのレベルでパッケージをエイリアスするので、`useI18n()`、`$t`、パイプ区切りの複数形、`v-t`はそのまま動作し、コンテンツはIntlayerが提供します。その後アダプターから移行する方法は[移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_vue-i18n_to_intlayer.md)で扱っており、[Nuxt向けのガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_nuxtjs_i18n_to_intlayer.md)もあります。

- [`@intlayer/vue-i18n` compatアダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/vue-i18n.md)
- [移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_vue-i18n_to_intlayer.md)
- [Nuxt向けのガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_nuxtjs_i18n_to_intlayer.md)

## 採用を決める前に

機能比較表からわかるのは、ライブラリが今日何をするかです。以下のポイントからは、それと付き合っていくのがどういうことかがわかります。

**リポジトリの開発状況を確認する。**

コミット、issueへの応答時間、そして直近のマイナーリリースが今年かどうか。設計が堅実でもメンテナーがいなければ、いずれ移行が待っています。

![JavaScript i18nライブラリのティアリスト](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**誰がメンテナーにお金を払い、何を売っているのかを確認する。**

Vueのi18nライブラリのいくつかは、翻訳管理を販売する企業と結びついています：

- `vue-i18n`：CrowdinがメンテナーのGitHubスポンサーです。
- `@tolgee/vue`：ライブラリはTolgee自身のプラットフォームへの入り口です。
- Paraglide：2026年11月16日にGeneral Translationに参加し、READMEは現在、メッセージファイルの翻訳にGTを推奨しています。

メンテナーには資金が必要で、スポンサーシップはほとんどのオープンソースが生き残る手段です。それでもロードマップには影響します。ホスティングした単語数や処理した単語数で課金する企業には、ツールチェーン内での翻訳を無料にする理由がほとんどありません。Intlayerは単語単位で課金しません。`intlayer fill`は自分のキーでモデルを呼び出し、[セルフホストのCMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)にはシート数、単語数、プロジェクト数の制限がありません。

- [セルフホストのCMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)

**AIエージェントに対応しているか？**

エージェントはいまだにi18nが苦手です。ロケールを忘れ、キーを捏造し、メッセージの構文を混在させます。そのライブラリは、エージェントがコンテンツを一覧・補完・テストできるように、[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)や[MCPサーバー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)を提供していますか？また、コンテンツの読み込みはデフォルトで最適化されていますか、それとも四半期ごとに誰かが名前空間と遅延importを見直す必要がありますか？

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)
- [MCPサーバー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)

**未使用コンテンツの検出。**

カタログは増える一方です。Intlayerのビルドは未使用のフィールドを削除してログに出力します（`build.purge`）。Paraglideはアーキテクチャによってそれを実現しており、呼び出されないメッセージ関数はtree-shakingで取り除かれます。それ以外のライブラリでは、掃除は自分で行うことになります。

**開発者体験。**

ホバーで翻訳を表示する[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)や[VS Code拡張機能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)、コンテンツを補完・テストする[CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)、ハードコードされた文字列を抽出する[コンパイラ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)、そして開発者以外がpull requestなしでコンテンツを編集できる手段（[ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)や[CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)）があるかを確認しましょう。

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)
- [VS Code拡張機能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)
- [コンパイラ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)
- [ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

## よくある質問

<FAQ>

<Question title="2027年でもvue-i18nはデフォルトの選択肢として適切ですか？">

ほとんどのVueアプリでは、適切です。エコシステムは最も大きく、ドキュメントは充実しており、コストも予測できます。重いランタイム、独自の複数形フォーマット、そして自分で構築して守り続けなければならないルートごとのスコープです。

</Question>

<Question title="Vue 3で動作するvue-i18nのバージョンは？">

バージョン9以降がVue 3向けで、バージョン8はVue 2向けです。Vue 3では、Composition API（`legacy: false`）と`<script setup>`内の`useI18n()`を使ってください。

</Question>

<Question title="Nuxtでは@nuxtjs/i18nを使うべきですか、それともvue-i18nを手動で組み込むべきですか？">

ルーティングが特殊な場合やページ数が少ない場合を除き、モジュールを使いましょう。手動で組み込むと、ロケールルート、ミドルウェア、`hreflang`、sitemapを自分で作り直すことになり、それらは見た目以上に手間がかかります。

</Question>

<Question title="コンパイラベースのライブラリは必要ですか？">

バンドルサイズ、SSRペイロード、生成された型、ビルド時のキー欠落チェックが実際の要件である場合に限ります。[コンパイラ vs 宣言的i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/compiler_vs_declarative_i18n.md)の記事では、コンパイラが何をもたらし、どこで誤りうるかを説明しています。

- [コンパイラ vs 宣言的i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/compiler_vs_declarative_i18n.md)

</Question>

<Question title="ライブラリの選択はSEOに影響しますか？">

間接的に影響します。クローラーが気にするのは、ルーティング、`hreflang`、`<html lang>`、そしてテキストがサーバーでレンダリングされたHTMLに含まれているかどうかです。[hreflangガイド](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/hreflang_guide_multilingual_seo.md)を参照してください。

- [hreflangガイド](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## さらに詳しく

- [Vue i18nベンチマーク：バンドルサイズ、漏れ、ロケール切り替えの所要時間](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/vue.md)
- [vue-i18n vs Intlayer：機能ごとの比較](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/vue-i18n_vs_intlayer.md)
- [vue-i18nは時代遅れか？](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/is_vue-i18n_outdated.md)
- [JavaScript i18nの歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)
- [コンパイラ vs 宣言的i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/compiler_vs_declarative_i18n.md)
- [コンポーネント単位 vs 集中管理のi18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/per-component_vs_centralized_i18n.md)
- [Vite + Vueアプリでi18nをセットアップする](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+vue.md)
- [Nuxtアプリ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nuxt.md)

同じガイドの別フレームワーク版

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/how_to_pick_react_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/how_to_pick_solid_i18n_library.md)
