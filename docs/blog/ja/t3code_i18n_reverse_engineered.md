---
createdAt: 2026-11-27
updatedAt: 2026-12-01
title: "T3 Code の i18n:最初のピクセル表示前に 370 KB"
description: "T3 Code は、パフォーマンスだけは絶対に妥協しないと謳っています。ところが翻訳機能をリリースしました。本番バンドルを分解して調べた結果、フランス語ユーザーは最初のピクセルが表示される前に 370 KB の i18n を読み込み、カタログの 63% はまだ開いてもいない画面向けで、すべての文字列は二重に配信され、ライブラリ呼び出しは 18,000 回に上り、そして誰も触れていない投資家とのつながりも見つかりました。"
keywords:
  - T3 Code
  - General Translation
  - gt-react
  - gt-react-native
  - i18next
  - 国際化
  - i18n
  - バンドルサイズ
  - ブログ
slugs:
  - blog
  - t3code-i18n-reverse-engineered
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=F47ebkFwBKE
---

# T3 Code の i18n をリバースエンジニアリングした:品質はもはや約束ではない

1 週間も経たないうちに、誰もが T3 Code のテレメトリに注目しました([良いまとめはこちら](https://news.sulat.com/2026/11/25/t3-code-telemetry/))。T3 Code は Theo Browne によるコーディングエージェント向けのオープンソースアプリです。テレメトリの問題は、データがマシンの外へ出ていくことに関するものでした。そこで私もコードを掘ってみました。この記事は、データが入ってくる側についての話です。

11 月 12 日、T3 Code は [#31313](https://github.com/pingdotgg/t3code/pull/31313) と [#33169](https://github.com/pingdotgg/t3code/pull/33169) をマージし、Web、デスクトップ、モバイルで多言語対応になりました。2 週間後には 10 言語、10,298 文字列です。私は本番バンドルをビルドして分解しました。

<iframe title="T3 Code の i18n をリバースエンジニアリングした:品質はもはや約束ではない" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/F47ebkFwBKE?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

フランス語ユーザーが受け取るもの:

- 最初のピクセルが表示される前に **370 KB**(gzip 後)の i18n。内訳は 39 KB のランタイムと 331 KB のカタログ。
- そのうち **半分以上** は、まだ開いていない画面のためのもの。
- **すべての文字列が二重**:英語とフランス語の両方。
- **38 KB** の i18n ランタイム。react-i18next の 2 倍で、英語ユーザーも例外ではありません。
- レンダリング時に JSX を走査し、シリアライズし、ハッシュ化し、再構築する `<T>` コンポーネント。コストは通常の JSX の **約 29 倍**。さらに、他の呼び出しがレンダリングのたびに文字列を再ハッシュ・再パースしないようにするため、2 週間で **ライブラリのコンパイル済みコードに手書きのパッチが 3 つ** 当てられました。
- コードベース全体で **18,000 回** のライブラリ呼び出し。キーは、誰かがタイポを直すと壊れるハッシュです。
- モバイルでは、すべてのインストールに **9 言語すべて**(バイトコードで 3.6 MB)。劇的ではありませんが、それでも無駄な重りです。

Theo は、そのライブラリを作る会社の投資家の 1 人でもあります。後ほど触れます。

> 「多くのアプリは、悪い技術的判断と『スロップ』に足を取られてきました。私たちはそうではなく、T3 Code のパフォーマンスを誇りに思っています。」
>
> T3 Code の `AGENTS.md`、「Performance without compromise」より

[![T3 Code の AGENTS.md のハイライト:「the things we can never compromise on」、「2. Performance without compromise」、「We have not, and we're proud of the performance of T3 Code」、「Make sure all changes are considerate of performance impact」](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_performance.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L33)

リポジトリに書くには大胆な言葉です。パフォーマンスは、T3 Code が「絶対に妥協できない」もののリストに入っています。だから、その言葉どおりに受け取ってみました。

Theo は同じファイルにもう 1 つルールを残しています。

[![T3 Code の AGENTS.md にある Theo からのメモのハイライト:「measure twice, cut once」と「yagni」の両方を意識する](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_note_from_theo.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L15)

二度測って、一度で切る。では、測りましょう。

> **開示:** 私は競合する i18n ライブラリ [Intlayer](https://intlayer.org) を作っています。この記事は中立的なレビューではなく、競合の立場からのメモとしてお読みください。

<TOC/>

## T3 Code が選んだライブラリ:GT

T3 Code は [General Translation](https://github.com/generaltranslation/gt)(GT)を採用しました。Web とデスクトップでは `gt-react`、モバイルでは `gt-react-native` です。

GT はライブラリというより会社です。SDK は MIT ライセンスで無料です。収益源は AI 翻訳で、`gt translate` が文字列を GT のサーバーに送り、GT の CDN から配信し返します。SDK はその入り口です。

売り文句は「キー不要」で、英語のテキスト _そのもの_ がキーになります。JSX は `<T>`、文字列は `gt()`、定数は `msg()` で包みます。

```tsx
const gt = useGT();

<button title={gt("Discard draft")}>…</button>

<T>Clone <Var>{repo}</Var> and bring the local files git does not track.</T>
```

次に `gt generate` がすべての英語文字列をハッシュ化し、そのハッシュをキーとして言語ごとに 1 つの大きなカタログを書き出します。

```json
{
  "6c6e16b9488f8b91": "Faites défiler pour tout lire.",
  "4bcfa3b976a421cf": "Discussion annexe"
}
```

T3 Code は GT の翻訳サービスをまったく使っていません。自社の i18n ガイドにも _「GT クラウドは存在しない」_ とあります。チームは翻訳を JSON に直接書いています。ロックインの節で効いてくるので覚えておいてください。

## #1 ランタイム:38 KB、全員が支払う

ランタイムは、すべてのユーザーに、ページを読み込むたびに配信されます。i18n ライブラリは言語を検出し、適切な翻訳を読み込み、欠けている場合はフォールバックし、複数形・日付・数値をフォーマットします。主流のライブラリは **gzip 後 5〜20 KB** でこれをこなします。

GT は T3 Code の起動パスに 7 つのパッケージを載せています。**minify 後 117 KB、gzip 後で約 39 KB**。英語ユーザーも含めてです。

| パッケージ                       | Minify 後 |
| -------------------------------- | --------: |
| `@generaltranslation/react-core` |   23.4 KB |
| `gt-i18n`                        |   23.4 KB |
| `@generaltranslation/icu`        |   20.1 KB |
| `generaltranslation`             |   16.2 KB |
| `@generaltranslation/format`     |   15.9 KB |
| `@generaltranslation/api`        |   12.4 KB |
| `gt-react`                       |    5.7 KB |

`@generaltranslation/api` は、エンドポイントを含む GT のクラウド用クライアントです。T3 Code はこのクラウドを使っていませんが、クライアントは起動時に配信されています。

ベンチマークの中で最も重いランタイムで、react-i18next の 2 倍、Lingui の 10 倍以上です。

[![i18n ライブラリ単体のランタイムコスト(gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_library_size.webp?raw=true)](https://github.com/intlayer-org/benchmark-i18n)

### ライブラリよりテキストのほうが重い

大きいライブラリが機能も充実しているとは限りません。そもそも、重いのはライブラリではないことがほとんどです。

どんなアプリでも構いません。典型的な i18n ライブラリは約 20 KB。ページに表示されるテキストは約 30 KB。ここで、その同じテキストを言語ごとに積み重ねてみてください。英語で 30、フランス語で 30、スペイン語で 30、というように。重さを生むのはこの積み重ねです。

T3 Code では差はさらに開きます。ライブラリ 39 KB に対し、フランス語のテキストが 331 KB です。次のセクションのために覚えておいてください。

### チームは知っていた

チームは知っていました。最初の PR に数字が書かれています。

[![T3 Code PR #31313:「gt-react adds 35.7 kB gzip (109 kB raw) to the startup closure」](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_pr_31313_cost.webp?raw=true)](https://github.com/pingdotgg/t3code/pull/31313)

チームは計測し、受け入れました。ここまでは問題ありません。しかしカタログは別の話です。

## #2 カタログ:最初のピクセルの前に 331 KB

同じ PR はカタログも計測していました。_「ロケールごとに遅延 `import()` で読み込み(各 3.6 kB)」_。設定ページだけが翻訳されていた当時は、そのとおりでした。

2 週間と 10,000 文字列後、各ロケールは **705 KB〜1.16 MB** の 1 チャンクになっています。フランス語は **生で 842 KB、gzip 後で 331 KB**。バンドルアナライザーで見逃しようがありません。赤で囲まれた 10 個の巨大なブロックは機能ではなく、言語です。

![10 個の言語カタログを枠で囲んだ T3 Code Web ビルドのツリーマップ](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_gt_treemap.webp?raw=true)

そしてアプリは、カタログが届くまで何も描画しません。

```ts fileName="apps/web/src/main.tsx"
export const startup = Promise.all([
  managedAuthShellModule?.then((module) => module.default) ?? null,
  // Chained so settings have usually hydrated; English resolves without a chunk load.
  router.load().then(whenLocaleReady),
]);
```

意図は良いものです。英語が一瞬表示されるフラッシュは誰も望みません。しかし最初のフレームの前に、英語ユーザーは 39 KB の i18n をダウンロードします。フランス語ユーザーは **370 KB** です。

![初回描画前にダウンロードされる i18n の JavaScript、Web アプリ(gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_first_paint.webp?raw=true)

フランス語ユーザーにとっては、最初のフレームの前に **gzip 後の JavaScript が 18% 増える** ことになります。

デスクトップでは Electron がディスクから読むので、誰も気づきません。Web では誰もが気づきます。app.t3.codes、さらに Tailscale や T3 Connect トンネル経由で T3 サーバーに接続するすべてのブラウザがそうです。プロジェクト自身が「製品の中核」と呼ぶ使い方です。しかもネットワーク越しのスマートフォンからであることが多いのです。

### 63% は別の画面のためのもの

では、その 331 KB には何が入っているのでしょうか。10,298 件のフランス語エントリそれぞれを、英語の原文を含む JavaScript チャンクと突き合わせました。

![T3 Code のフランス語カタログの 10,298 文字列を必要としているのは誰か?](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_catalog_usage.webp?raw=true)

**起動時に使われるのは 35% だけです。63% は、まだ開いていない画面のためのもの**です。スレッドビュー(1,014 文字列)、パネルレイアウト操作(630)、接続設定(510)、「プロバイダーを追加」ダイアログ(392)…。そして 177 文字列は、クライアントからはまったく使われていません。

公平に言えば、多くのアプリフレームワークは、リンクにホバーした時点でページをプリロードします。T3 Code のルーター(`defaultPreload: "intent"` を指定した TanStack Router)はルートのチャンクに対してそれを行い、設定サイドバーも同じ方法で各セクションをプリロードします。つまりページごとのテキストにしても、一部はどのみちダウンロードすることになります。ただしそれは最初のフレームの後にバックグラウンドで、ポイントしたページに限ってです。ここでは、すべてが初回描画をブロックします。

これが言語ごとに 1 つのカタログを持つことの落とし穴です。あらゆるコンポーネントに接続された、巨大なグローバルストアです。すべての `<T>` と `gt()` が同じオブジェクトから読み取るため、自分のテキストだけを読み込めるページはありません。1 ページを表示するために、全ページ分を読み込むのです。

### 1 月の時点で警告されていた

1 月に Theo は、General Translation によって国際化が「f\*\*\* this」から「trivial」になったとツイートしました。私たちは、その魔法にはコストがある、すべてのページで読み込まれる巨大な JSON ファイルだ、と返信しました。

[![General Translation を称賛する Theo の 2026 年 1 月のスレッド、すべてのページで読み込まれる JSON についての私たちの返信、そして GT の回答](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_tweet_thread_jan_2026.webp?raw=true)](https://x.com/aymericzip/status/2008882180194492774)

GT の回答は _「実際、英語のページを訪れたときにはそんなことは起きません(JSON の読み込みはゼロです)。それに、翻訳済みページの最適化にも多くの労力を注いでいます!」_ でした。

英語ページでの JSON 読み込みはゼロ。そのとおりです。翻訳済みページの最適化に多くの労力?10 か月後も、フランス語ユーザーは最初のピクセルの前に 331 KB をダウンロードしています。

### すべての文字列が二重に

GT は実行時に英語をハッシュ化して翻訳を見つけます。そのため英語も一緒に配信しなければなりません。

```tsx
// What the component contains (English, inside the JS):
<button>{gt("Discard draft")}</button>

// What the runtime does: hash("Discard draft") → "4bcfa3b9…" → look it up in fr.json
<button>Abandonner le brouillon</button>
```

フランス語ユーザーはすべての文字列を二重にダウンロードします。コンポーネント内の英語と、カタログ内のフランス語です。

![コンテンツ vs ライブラリ vs ICU パーサー、Web 起動時(gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_icu_share.webp?raw=true)

起動時にはすべての人に **39 KB の英語**(生で 162 KB)。その上に **331 KB のフランス語**。それに比べれば、ライブラリの残り全部で 32 KB です。重さの大半はコンテンツです。

## #3 レンダリングのたびにパッチ

サイズだけがコストではありません。GT を採用して 12 日後、あるパフォーマンス PR([#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f)、「thread switches paint the timeline in their first frame」)は、GT のコンパイル済み `dist/` ファイルにパッチを当てる必要に迫られました。パッチのコメントに理由が書かれています。

`patches/gt-i18n@1.0.40.patch` では次のとおりです。

> `// T3 patch: msg() hashes its template on every render; the hash ignores variable values.`

> `// T3 patch: text without ICU syntax formats to itself, so skip parsing it on every render.`

`patches/@generaltranslation__format@0.1.9.patch` では次のとおりです。

> `// T3 patch: validity is a pure function of the locale and mapping, and useGT asks on every render.`

T3 Code がパッチを当てるまで、GT はレンダリングのたびにハッシュ化、パース、検証を行っていました。(4 つ目のパッチは [#38982](https://github.com/pingdotgg/t3code/pull/38982) によるもので、Android での `gt-react-native` のロケールセッターを修正します。)

パッチは正確なバージョンに固定されていますが、GT はリリースが速く、**2024 年 7 月以降 `gt-react` は 694 バージョン**、直近 1 か月で 20 バージョン、v12 はすでにプレリリース中です。アップグレードのたびに、誰かが手作業でやり直すことになります。

### `<T>` がレンダリング時に行うこと

`<T>Clone <Var>{repo}</Var> and bring the local files.</T>` をレンダリングするとき、コンポーネントは次の処理を行います。

<Steps spacing="xs">
<Step number={1} title="走査">

渡された JSX ツリーを 走査 する。

</Step>
<Step number={2} title="シリアライズ">

それを JSON に シリアライズ する(`["Clone ", { k: "repo" }, …]`)。

</Step>
<Step number={3} title="ハッシュ化">

その JSON を ハッシュ化 する(事前計算された `$_hash` が渡されていない場合)。

</Step>
<Step number={4} title="検索">

カタログでそのハッシュを 検索 する。

</Step>
<Step number={5} title="再構築">

`cloneElement` で、翻訳済みの要素のコピーを 再構築 する。

</Step>
</Steps>

子要素が変わるたびに毎回です。

ベンチマークを取りました。`react-dom/server` で 2,000 段落をレンダリングし、どちらの方法でもフランス語の出力は同じです。

![翻訳済み 2,000 段落のレンダリング:通常の JSX は 1.1 ms、T コンポーネントは 32 ms](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_t_render_cost.webp?raw=true)

**`<T>` 1 つあたり約 16 µs、通常の JSX のほぼ 30 倍**です。致命的ではありません。`<T>` はロケール、パラメータ、子要素でメモ化されますし、T3 Code は処理の一部をスキップする React Compiler でビルドされており、アプリは問題なく使えます。これは上限値です。初回レンダリング、または子要素が変わった再レンダリングの場合です。

Intlayer、Paraglide、i18next はこの作業を省きます。コンテンツを事前に宣言し、コンポーネントはツリーの走査もハッシュ化もせずにそれを読みます。

### ICU:標準だが重い

そもそもなぜパーサーが必要なのでしょうか?カタログはただの JSON で、テキストだけがあり、ロジックはありません。`{count, plural, one {# file} other {# files}}` のように書かれた複数形を SDK が実行できる形に変換しなければ、`t.myKey({ count: 2 })` が「2 files」を返すことはできません。それがパーサーの役割です。メッセージのフォーマットと SDK のロジックをつなぐ橋渡しです。

これらのメッセージの背後にあるパーサーは ICU MessageFormat です。確かに ICU は標準になりました。しかし重いのです。T3 Code のビルドでは `@generaltranslation/icu` は **gzip 後で約 7 KB**(minify 後 20 KB)あります。しかも ICU は Java と C(ICU4J、ICU4C)向けに設計されたもので、世界中のネットワークを通じてコードを配信する JavaScript アプリ向けではありません。重いうえに、効率的とも限りません。そのため、ほかのいくつかのライブラリ(i18next、vue-i18n、Paraglide、Intlayer)は独自のメッセージフォーマットを採用しています。詳しくは別の記事に書きました：

- [ICU がクライアントサイド JavaScript に向いていない理由](https://intlayer.org/blog/why-icu-is-not-made-for-js)

i18n ライブラリが CPU を食いつぶすのを止めるために、チームが 2 週間で 3 つのパッチを必要とするなら、問題はライブラリの設計にあります。

## モバイル:ポケットの中の 9 言語(そして、ほぼ問題なし)

モバイルでは、カタログは「必要に応じて require」されます。

```ts fileName="apps/mobile/src/i18n/I18nProvider.tsx"
// Required on demand: Metro runs every statically imported module at startup, and only one
// locale's catalog is ever used.
const CATALOGS = {
  es: () => require("./translations/es.json"),
  zh: () => require("./translations/zh.json"),
  // …7 more
};
```

遅延 `require()` はそれらが _実行される_ タイミングを遅らせますが、 _配信_ はされます。Metro はコード分割をしないので、9 つのカタログすべてがアプリに入っています。

![T3 Code の iOS バンドル内の翻訳カタログ](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_mobile_catalogs.webp?raw=true)

- **JavaScript バンドルの 21.7%**(22.4 MB のうち 4.86 MB)が翻訳です。
- Hermes バイトコードでは **+3.61 MB**(28.53 → 32.14 MB)。パッチの有無それぞれでビルドして確認しました。
- 英語ユーザーはそのどれも読みません。それ以外のユーザーは 9 分の 1 を読みます。

モバイルでは軽微な問題です。アプリは一度インストールされ、すべてがすでにデバイス上にあるため、最初のフレームをブロックするものはなく、言語の切り替えも一瞬です。ページごとの遅延読み込みにしても、Metro はどのみち 1 つのバンドルを出力するので、大して変わりません。

本当のコストはサイズだけです。インストールのたびに、そして Over-the-Air アップデート(`expo-updates`、`frequentUpdates: true`)のたびに 3.6 MB 増えます。厄介ですが、スキャンダルではありません。多くの多言語モバイルアプリが同じ問題を抱えています。

解決策の 1 つは、**ユーザーがアプリ内で自分の言語をダウンロードし、ローカルに保存する**方式です。

次に Hermes ですが、`Intl.Locale`、`Intl.DisplayNames`、`Intl.PluralRules` がありません。GT はこれらを必要とするので、FormatJS のポリフィルが入ります。ランタイムとポリフィルで **minify 後 609 KB、gzip 後 178 KB**。`@formatjs/intl-getcanonicallocales` だけで 162 KB です。

## #4 ロックイン:18,000 回の呼び出し

### 「キー不要」は「作業不要」ではない

`<T>` が翻訳するのは、[タグの間に直接書かれたテキストだけ](https://github.com/generaltranslation/gt)です。すべてのプレースホルダー、ラベル、トースト、エラーメッセージには、それぞれ個別の関数呼び出しが必要です。

```tsx
const gt = useGT();
<input placeholder={gt("Search threads")} />
<button aria-label={gt("Close panel")} />
toast(gt("Copied to clipboard"));
throw new Error(msg("Connection lost"));
<T>Clone <Var>{repo}</Var> locally</T>
```

数えました。**1,279 ファイルで GT への呼び出しが 18,087 回**。内訳は Web(11,576)、モバイル(4,934)、共有パッケージとデスクトップ(1,577)です。**`gt()` が 8,954、`msg()` が 6,888、`<T>` が 2,245** で、さらに、付け忘れを検出するためのカスタム lint ルールまであります。

### タイポを直すと 9 つの翻訳を失う

そしてメンテナンスです。T3 Code 自身の i18n ガイドには警告があります。

> 「ソース内の英語テキストは 1 文字たりとも変更してはならない。ハッシュがキーであり、テストもそれを前提にアサートしている。」

> 「ローカルモジュール経由の re-export は、その背後にあるすべての文字列を隠してしまい、次の `gt generate` でそれらのキーが削除される。」

英語がキーです。「recieve」を直せば、ハッシュが変わります。フランス語の翻訳は消え、他の 8 言語も一緒に消えます。エラーも警告もありません。アプリは英語にフォールバックします。

### デッドキー

それでもデッドキーは溜まっていきます。CLI はアプリのインポートを追わず、フォルダ全体をスキャンします。2 週間の時点で、**177 エントリ(1.7%)** が Web アプリが配信しないコードに属しています。たとえば「Enter a project path.」のようなものです。誰もがそれを、すべての言語でダウンロードしています。6 か月後にもう一度確認します。賭けてもいいですが、読み込まれるコンテンツの 5〜10% は孤立したものになっているはずです。

### 抜け出しにくい

思い出してください。T3 Code は GT のクラウドを使っていません。GT が売っている唯一のものを使っていないのです。残っているのは、最も必要としないもの、つまり比較した中で最も重いランタイムが、**18,000 か所の呼び出し箇所** に巻き付いている状態です。

そして、抜け出すのは安くありません。カタログは GT 独自のハッシュ関数をキーにしており、コードは `<T>`、`gt()`、`msg()` だらけです。

## 金の流れを追う

では、なぜ GT なのでしょうか。

2 月に、General Translation は Theo のチャンネルで[動画をスポンサー](https://www.youtube.com/watch?v=RYWrK2hsIB8)しました(「Never mind (OpenAI won again)」、2026 年 2 月 6 日:_「スポンサーしてくれた General Translation に感謝!」_)。

[![Theo の動画のスポンサー枠に映る General Translation のサイト](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/theo_gt_sponsored_video.webp?raw=true)](https://youtu.be/RYWrK2hsIB8?t=100)

11 月 10 日、GT は [2,700 万ドルの資金調達を発表](https://slator.com/general-translation-raises-27-million/)しました(シードとシリーズ A、A は a16z が主導)。その 6 日後、ブログで Paraglide JS が「now part of General Translation」になったと発表しました。Paraglide のユーザーも同じ方向へ誘導されています。GT は「GT 推論への新しい任意の道筋」を約束し、paraglidejs.com は現在、メッセージの翻訳に GT を推奨しています。

`gt-react` の週間ダウンロード数は、1 年前の 3,300 から先週は **443,000** になりました。

[![gt-react の npm 週間ダウンロード数](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_npm_downloads.webp?raw=true)](https://www.npmjs.com/package/gt-react)

ビジネスモデルは?AI 翻訳の販売です。そして CLI は GT のキー(`GT_API_KEY`)しか受け付けません。自分の OpenAI や Anthropic のキーを持ち込むことはできません。

しかし視野を広げてみましょう。過去 12 か月で、react-i18next は約 **7 億回** ダウンロードされました。`gt-react` は **340 万回**。200 分の 1 です。

![過去 12 か月の npm ダウンロード数](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/i18n_npm_downloads_yearly.webp?raw=true)

資金調達は翻訳サービスへの賭けです。SDK が実用に耐えるかどうかは、別の問題です。T3 Code は、今のところ最大の公開された答えです。

さて、予告した部分です。その同じ資金調達の発表は GT のエンジェル投資家に謝辞を述べており、そのリストに **Theo Browne** がいます。GT を T3 Code に持ち込んだ PR を書いたのは Theo ではなくチームメンバーですし、投稿は彼がいつ投資したかを述べていません。しかしこれは彼のアプリであり、彼のルール(「measure twice」)であり、GT に投じられた彼のお金です。

では、出荷する前に、誰かがフルスケールで測定したのでしょうか?

## General Translation は避けるべきか?

おそらく、そうです。キー名を省略できるのは魅力的ですが、T3 Code では次の代償がありました。

<AccordionGroup>
<Accordion header="最も重いランタイム">

私が計測した中で最も重いランタイム:gzip 後 38 KB、しかもアプリが使っていないクラウドクライアント付き。

</Accordion>
<Accordion header="レンダーごとの処理">

レンダリングのたびのハッシュ化とパース、2 週間以内に手作業でパッチ。

</Accordion>
<Accordion header="初回描画をブロックするカタログ">

初回描画をブロックする 331 KB のカタログ、その大半はまだ開いていない画面のため。

</Accordion>
<Accordion header="二重に配信される文字列">

英語以外のユーザーには すべての文字列が二重に配信 される。

</Accordion>
<Accordion header="18,000 回の手作業による呼び出し">

18,000 回の手作業による呼び出し。

</Accordion>
<Accordion header="タイプミスで消える翻訳">

タイポ 1 つで消える翻訳。

</Accordion>
<Accordion header="抜け出しにくい">

GT のハッシュに溶接された、抜け出しにくいコードベース。

</Accordion>
<Accordion header="モバイルでのコスト">

モバイルでは小さめのコスト:読まない言語のためにバイトコードが +3.6 MB、さらに Intl ポリフィル。

</Accordion>
</AccordionGroup>

GT が無用なわけではありません。キー名を省略すれば時間は節約できますし、ICU は本物の標準ですし、ホスト型の翻訳は購入するなら便利です。しかし GT は、キーを捨てて手作業を残しました。コンパイラならビルド時にそのテキストを抽出でき、各ページにそのページ自身のコンテンツだけを、そのページ自身の言語で配信できます。確かにビルド時間はかかります。それでも私は、すべてのユーザーのブラウザではなく、ビルドマシンで支払うほうを選びます。

ちなみに、原文をキーにするのは新しい発想ではありません。Lingui もそうしていますが、ハッシュ化とコンパイルをビルド時に行い、ランタイムは 3.4 KB です。GT はその作業をブラウザで、レンダリング時に行います。

3 つのアプローチを並べると:

|                                 | i18next (+ react-i18next)                   | GT (gt-react)                           | Intlayer (react-intlayer)                                                                                    |
| ------------------------------- | ------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| 文字列のマーキング              | 1 つずつ `t("key")` に置き換え、JSON を書く | 1 つずつ `<T>`、`gt()`、`msg()` で包む  | コンパイラ使用時は不要。コンパイラがビルド時にプレーンな JSX テキストを抽出する。または `useIntlayer("key")` |
| キー                            | 自分で選ぶ名前:`t("thread.scrollHint")`     | 英語テキストのハッシュ                  | コンパイラが最初の数語から生成。コンパイラがソースに書き戻せば編集可能                                       |
| カタログ構成                    | 名前空間。ルートごとに読み込める            | ロケールごとに 1 ファイル、CLI が生成   | コンポーネントごと・ロケールごとに 1 辞書。共有されるものは、それを使うページごとにまとめられる              |
| メッセージ形式                  | 独自の `{{var}}` 構文、ICU はプラグイン経由 | ICU MessageFormat、実行時にパース       | 型付きのコンテンツ関数(`insert`、`enu`、`cond`…)、ICU は任意                                                 |
| ランタイムコスト(gzip)          | 18.3 KB                                     | 38.0 KB                                 | 4.8 KB                                                                                                       |
| レンダリング時の処理            | キーを読む                                  | JSX を走査、シリアライズ、ハッシュ化    | キーを読む                                                                                                   |
| 自動翻訳                        | 組み込みなし:任意のツールや TMS を使う      | GT のサービス                           | 自分の AI プロバイダーのキーを使う CLI。ローカルまたは CI で実行                                             |
| 成熟度                          | 2012 年から                                 | 若い。翻訳ベンダーが支援                | 2024 年から                                                                                                  |
| コミット数(2026 年 11 月 30 日) | 2,804 + 2,085(2 リポジトリ)                 | 4,053(`generaltranslation/gt` モノレポ) | 8,040(`aymericzip/intlayer` モノレポ)                                                                        |

T3 Code は GT を計測しました。一度だけ、設定ページで、3.6 kB のカタログで。アプリ全体が翻訳された後には、誰も再計測しませんでした。その 2 回目の計測こそが「measure twice」の部分です。

## 今、誰がコードを書いているのか

T3 Code 自身のガイドには、今やほとんどの貢献は T3 Code 自身から来るとあります。

> 「注:T3 Code へのコントリビューションの大半は、T3 Code 自身から、しばしばリモートで操作されて行われる。」
>
> T3 Code の `AGENTS.md`、「A note from Theo」より

つまりコーディングエージェントです。チームは今も以前と同じようにコードに注意を払っているのか、それとも AI が生成したコードと VC の資金がソフトウェアを悪化させているのか。

2026 年、あなたは翻訳を VC 支援の企業に任せたいですか?

## 同じアプリを Intlayer で(最初の結果)

そこで、T3 Code の Web アプリを、同じコミットの上で Intlayer に移行しました:[`030974a`](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)。

計測は Intlayer 9.9.4 で、英語で行っています(他のロケールはまだ埋めていません)。要点は次のとおりです。

<AccordionGroup>
<Accordion header="ランタイムのサイズ">

ランタイムは Intlayer のほうが 6 倍軽い。

</Accordion>
<Accordion header="最初のフレーム前の i18n">

最初のフレームの前にダウンロードされる i18n は、英語ユーザーで Intlayer が 44 KB、GT が 78 KB。フランス語ユーザーでは、Intlayer は同じ 44 KB のままで、GT は 409 KB。

</Accordion>
<Accordion header="ページの重さとレンダー時間">

どのページも、ダウンロードする JavaScript は Intlayer のほうが少ない(2.2 MB に対して 2.0〜2.1 MB)。ただし英語では、描画は依然として GT のほうが先です。ホーム画面は GT が 578 ms、Intlayer が 948 ms で準備完了し、設定ページは GT のほうが 4〜17% 早く表示されます。私の推測では、Intlayer の起動時の辞書が 19 個の別ファイルなのに対し、GT の英語はコンポーネントの中に入っているためです。

</Accordion>
<Accordion header="ビルド時間">

ビルドは、Intlayer のコンパイラでは 33 秒、GT では 19 秒です。これが追加のステップです。ビルドのたびに、コンパイラが各コンポーネントをパースし、テキストを抽出し、`useIntlayer()` の呼び出しをメモリ上で注入します。(`compiler.saveComponents` オプションを使うと、その変換をソースファイルに書き戻せます。一度、あるいは新しいテキストが入ったときに時々実行すれば、コンポーネントは恒久的に変換され、追加のステップはなくなります。)

</Accordion>
</AccordionGroup>

<Columns>
  <Column className="flex flex-col justify-between">

[![初回描画前の i18n バイト数、Web アプリ(gzip):General Translation vs. Intlayer、英語ユーザーとフランス語ユーザー](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_first_paint_by_language.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_初回描画前の i18n バイト数、Web アプリ(gzip)_

  </Column>
  <Column className="flex flex-col justify-between">

[![起動時に読み込まれる辞書チャンクを枠で囲んだ、Intlayer 上の T3 Code Web ビルドのツリーマップ](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_intlayer_treemap.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_Intlayer：起動時に読み込まれる辞書チャンク_

  </Column>
</Columns>

> **注:** Intlayer のフランス語の数値は、英語の計測値を流用しています。Intlayer では英語も辞書の 1 つで、その上に翻訳レイヤーを重ねていないため、フランス語ユーザーは、英語ユーザーが英語の辞書を読み込むのとまったく同じ方法でフランス語の辞書を読み込みます。

## まとめ

Intlayer も完璧ではありません。この問題にエンジニアとして何年も向き合ってきましたが、2026 年 12 月の今、 Web の i18n に完璧な方法はないと確信しています。コストはどこかで必ず払います。ランタイムでの追加リクエストと処理か、すべてを後処理するための追加のビルド時間です。Intlayer は主にビルドマシンで払います。

それでも GT は、私がこれまで見た中で最悪の実装の一つです。[Lingo.dev](https://github.com/lingodotdev/lingo.dev) を思い出します。AI が生成した SDK を入り口にした、もう一つの翻訳ベンダーです。Lingo.dev はまだ修正をリリースしていますが、縮小に向かっているように見えます。`lingo.dev` package は実行のたびに、置き換えられることと、サポートが 2026 年末で終わることを警告するようになりました。

公平に言えば、GT はまだ若い会社です。新しい資金と、AI がもたらす変化によって、SDK は良くなるかもしれません。ビジネス面では 2,700 万ドルは見事で、ローカリゼーションツールの中でも最大級の調達です:

![ローカリゼーションツールの資金調達: Smartling 1 億 6,000 万ドル、Lokalise 5,000 万ドル、Weglot 4,500 万ユーロ、Smartcat 4,300 万ドル、General Translation 2,700 万ドル、Lingo.dev 420 万ドル](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/localization_funding_rounds.webp?raw=true)

GT は SDK よりお金を優先したのだと思います。それに、どの AI モデルでも文字列を翻訳できる今、翻訳を売るのは奇妙なビジネスモデルです(繰り返しますが、Intlayer の CLI はあなた自身の AI プロバイダーのキーで動きます)。

ええ、この記事の一部は、課題を誤解したライブラリに苛立った競合がかみついているものです。

もう一部は Theo に向けたもので、こちらのほうが書くのはつらいです。彼は何年も私にとっての手本でした。今は大事にしているものが違います。彼はますます多くの動画を出し、ますます多くの再生数と収益を追い、出荷するものの品質にはあまり注意を払わなくなっています。T3 Code の i18n は、私が見つけた中で最もわかりやすい例です。

**免責事項:** GT の翻訳管理用 Web アプリは使ったことがありません。外から見る限り、よくできているように見えます。

## 出典

- T3 Code の PR:[#31313](https://github.com/pingdotgg/t3code/pull/31313)(Web i18n)、[#33169](https://github.com/pingdotgg/t3code/pull/33169)(モバイル i18n)、[#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f)(GT パッチ)
- T3 Code のドキュメント:[`AGENTS.md`](https://github.com/pingdotgg/t3code/blob/09f27413eb7832f01aba8dfac8cbbf9ae611cfa1/AGENTS.md)、`docs/internals/14_i18n.md`、`docs/user/telemetry.md`
- テレメトリ:[Sulat によるまとめ](https://news.sulat.com/2026/11/25/t3-code-telemetry/)
- [General Translation SDK のソース](https://github.com/generaltranslation/gt)
- GT に関する Theo のスレッドと返信、2026 年 1 月 5〜7 日(X)
- スポンサー動画:["Never mind (OpenAI won again)"](https://youtu.be/RYWrK2hsIB8?si=yAXU1jjkDuHzuWuh&t=100)、Theo - t3.gg、2026-02-06
- GT の資金調達:GT ブログ「Raising $27m to localize the world's best companies」(2026-11-10)、[Slator](https://slator.com/general-translation-raises-27-million/)
- npm ダウンロード数:[api.npmjs.org](https://api.npmjs.org/downloads/range/2025-11-27:2026-11-26/gt-react)、[npm の gt-react](https://www.npmjs.com/package/gt-react)
- Lingo.dev: [lingodotdev/lingo.dev#2272](https://github.com/lingodotdev/lingo.dev/pull/2272) の置き換え通知
- [i18n ライブラリのベンチマーク](https://github.com/intlayer-org/benchmark-i18n)
- [T3 Code における Intlayer の計測](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)
