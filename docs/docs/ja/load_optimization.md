---
createdAt: 2026-12-03
updatedAt: 2026-12-23
priority: 8
title: "読み込みの最適化 - 動的翻訳を待たずに表示"
description: "Intlayer が動的辞書を先行読み込みし、初回表示、クライアント遷移、ロケール切り替え時にローディング表示なしでテキストを表示する仕組みを解説します。"
keywords:
  - 読み込みの最適化
  - 動的辞書
  - Suspense
  - ハイドレーション
  - プリロード
  - Intlayer
  - Next.js
  - TanStack Start
  - React Router
  - Nuxt
  - SolidStart
  - Vite
  - React
slugs:
  - doc
  - concept
  - load-optimization
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Svelte、Lit、vanilla、Solid のページはハイドレーション前に辞書を待機し、コレクションとバリアントもプリロード"
  - version: 9.10.0
    date: 2026-12-03
    changes: "TanStack Start、React Router、Nuxt、SolidStart 向けに、サーバーが通知するチャンクのプリロードを追加。初版：チャンクのグループ化、先行プリロード、遷移時の待機、Next.js のサーバーからクライアントへの転送"
author: aymericzip
---

# 読み込みの最適化：動的翻訳を待たずに表示

[バンドルの最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)は、ユーザーが**何を**ダウンロードするかを決めます。対象は現在のページ、現在のロケールの内容だけです。読み込みの最適化は、それが**いつ**届くかを制御し、ページの待ち時間をなくします。

- [バンドルの最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)

**設定は不要です。** 本ページの機能はすべて本番ビルドで自動適用されます。同じ import から同じ `useIntlayer` を呼び出すだけで、ページに必要な辞書を列挙する必要はありません。

## 目次

<TOC />

## 動的モードで読み込みが重要な理由

`importMode: 'static'`（デフォルト）では、コンポーネントの内容が JavaScript チャンクに埋め込まれます。レンダリング時にはテキストが用意されています。

`importMode: 'dynamic'` では、辞書をロケールごとの小さな JSON チャンクに分割します。英語で読むユーザーはフランス語をダウンロードしません。ただし、テキストの表示前にチャンクのダウンロードが必要です。

何もしなければ、ダウンロードはコンポーネントのレンダリング時に始まります。流れは次のとおりです。

<Steps spacing="sm">
<Step number={1}>

ルートの JavaScript をダウンロードして実行します。

</Step>
<Step number={2}>

コンポーネントがレンダリングされ、辞書を要求します。

</Step>
<Step number={3}>

辞書がまだないためコンポーネントが中断し、ローディング用のフォールバック（または空白）が表示されます。

</Step>
<Step number={4}>

辞書が届くと再レンダリングされ、テキストが表示されます。

</Step>
</Steps>

手順 3 はユーザーに見えます。React 19 では最低 **300 ms** かかります。Suspense のフォールバックを一度表示すると、ちらつき防止のため、辞書が 10 ms 後に届いてもコンテンツの表示を 300 ms 遅らせるためです。

この待ち時間は次の 3 場面で発生します。

| 場面                                   | 読み込み最適化がない場合                                                                                                                 |
| :------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------- |
| **初回表示（SSR + ハイドレーション）** | サーバーが HTML にテキストを描画済みでも、ブラウザーは JavaScript の実行後に初めて辞書を検出し、それを待ってからハイドレーションします。 |
| **クライアント遷移**                   | リンクのクリックで辞書より先に次のページが描画され、フォールバックが出ます。                                                             |
| **ロケール切り替え**                   | テキスト更新の前に新しいロケールの辞書をダウンロードする必要があります。                                                                 |

読み込みの最適化は最初の 2 つの待ち時間をなくし、3 つ目を最短にします。

![読み込み最適化がない場合、辞書はコンポーネントのレンダー後にダウンロードされ、その間は fallback が表示されます。最適化があると、辞書はルートの JavaScript と同時にダウンロードされ、fallback は表示されません](https://github.com/aymericzip/intlayer/blob/main/docs/assets/how_works/load_timeline.svg?raw=true)

## Intlayer の処理

どのフレームワークでも、次の 3 原則を使います。

1. **早めにダウンロードを開始**し、レンダリングを待たず、辞書を使うコードの読み込み時に取得します。
2. **内容を待ってからページを表示**し、テキストのない描画を防ぎます。
3. **サーバーが知っている情報を活用**します。サーバーはページを描画済みなので、読んだ辞書を送信する（Next.js）か、すぐにダウンロードすべき辞書をブラウザーに伝えられます（Vite のサーバーフレームワーク）。

基盤は動的辞書ごとの生成ファイルです。ロケール別の JSON と、各ロケールをローダーに対応付けるエントリーファイルがあります。

```js fileName=".intlayer/dynamic_dictionary/about-page.mjs (generated, simplified)"
const content = {
  en: () =>
    import("./json/about-page/en.json").then((module) => module.default),
  fr: () =>
    import("./json/about-page/fr.json").then((module) => module.default),
};

export default content;
```

ビルド時に `useIntlayer` 呼び出しを書き換え、このエントリーを読み取ります。

```tsx
// Your code
const content = useIntlayer("about-page");

// After the build (simplified)
import aboutPage from ".intlayer/dynamic_dictionary/about-page.mjs";

const content = useDictionaryDynamic(aboutPage, "about-page");
```

ローダーの呼び出しとページ表示のタイミングはフレームワークが決めます。ここで手法が分かれます。

<Tabs>
 <Tab label="Vite" value="vite">

### Vite（シングルページアプリ）

Vite で構築した React、Vue、Svelte、Solid、Preact、Lit、バニラアプリが対象です。

**1. ページのセクションごとに 1 リクエスト。** ビルド時に、遅延読み込みするページの辞書をロケールごとの 1 チャンクにまとめます。複数ページで共有する辞書はメインチャンク、または該当ページのみの共有チャンクに入るため、他のページの内容を取得しません。

```bash
# Without grouping: one request per dictionary
assets/about-page.en-a1b2.js
assets/about-hero.en-c3d4.js
assets/about-team.en-e5f6.js

# With grouping: one request for the whole page
assets/about.en-g7h8.js
```

**2. ページコードと同時にダウンロード開始。** 各辞書エントリーは評価直後にユーザーのロケールを読み込み始めます。

```js fileName="about-page.mjs (after the Intlayer build, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// Starts loading the current locale now, without blocking the module
registerDictionaryPreload(import.meta.url, content);

export default content;
```

**3. ルーターが内容を待機。** Intlayer はアプリの `import()` をラップし、ページとともに辞書を読み込み、メモリに揃ってから Promise を解決します。

```tsx
// Your code
const AboutPage = lazy(() => import("./pages/AboutPage"));

// After the build (simplified)
const AboutPage = lazy(() =>
  awaitDictionaryPreloads(
    import("./pages/AboutPage"), // the page code
    aboutPageDictionaryChunks // its dictionary chunks, per locale
  )
);
```

辞書チャンクとページコードは同時に要求され、両方が揃うとフォールバックなしで描画します。ルーターがホバー時にページをプリフェッチする場合は辞書も対象です。

**4. 初回ページは HTML からプリロード。** `index.html` に小さなスクリプトを追加し、ロケールを判定して、メイン JavaScript と並列で初回ページの辞書をプリロードします。

```html fileName="dist/index.html (simplified)"
<script>
  // Resolves the locale (URL, cookie, browser language), then:
  // <link rel="modulepreload" href="/assets/home.fr-k9l0.js">
</script>
<script type="module" src="/assets/index-m1n2.js"></script>
```

**5. Svelte、Lit、vanilla、Solid は最初のレンダリング前に待機。** React、Preact、Vue は辞書の読み込み中もサーバーのテキストを画面に残します。ほかのフレームワークではテキストが消えてしまうため、メインファイルは HTML がすでにリクエストした初回ページの辞書を待ちます。

```js fileName="src/main.ts (after the Intlayer build, simplified)"
await awaitStartupDictionaries(); // dictionaries of the first page

mount(App, { target: document.getElementById("app") });
```

この待機にはトップレベルの `await` を使います。Vite のデフォルトの `build.target` は対応しています。古い target（`es2020` など）では、ページはすぐにレンダリングされ、辞書が届いた時点でテキストが表示されます。

**6. コレクションとバリアントもプリロード。** 各エントリーは専用のチャンクを持ちます。Svelte、Lit、vanilla、Solid のアプリでは、`useIntlayer("hero", { variant: "promo" })` のようにコードで指定したエントリーをプリロードします。`() => ({ variant })` のようにセレクターが実行時にしか分からない場合は、次のものをプリロードします。

- `default` バリアントがあれば、それだけ
- なければ、最大 5 個までのすべてのバリアント
- コレクションの項目は何もプリロードしません。1 項目のためにコレクション全体をダウンロードすることはありません

 </Tab>
 <Tab label="TanStack Start" value="tanstack-start">

### TanStack Start

TanStack Start は Vite ベースなので、**Vite** タブと同じ最適化を受けます。グループ化、コードと同時のダウンロード、辞書を待つ `import()` です。

TanStack Router はルートを個別チャンクに分割し `import()` で読み込みます。Intlayer がラップすることで、辞書が揃ってからルートが解決されます。

```tsx fileName="src/routes/{-$locale}/about.tsx"
export const Route = createFileRoute("/{-$locale}/about")({
  component: AboutPage,
});

const AboutPage = () => {
  const content = useIntlayer("about-page"); // read synchronously, no Suspense
  return <h1>{content.title}</h1>;
};
```

```tsx fileName="Generated by the router, after the Intlayer build (simplified)"
const AboutPage = lazyRouteComponent(() =>
  awaitDictionaryPreloads(
    import("./about.tsx?tsr-split=component"),
    aboutRouteDictionaryChunks
  )
);
```

**クライアント遷移。** `defaultPreload: "intent"` では、リンクへのホバーでルートコードと辞書をプリロードします。クリック時には即座にページが表示されます。

```tsx fileName="src/router.tsx"
export const getRouter = () =>
  createRouter({
    routeTree,
    defaultPreload: "intent", // preloads code and dictionaries on hover
  });
```

**初回表示。** サーバーがテキスト付きのページを描画し、ページが読んだ辞書チャンクを訪問者のロケールで `<head>` に通知します。

```html fileName="HTML sent by the server (simplified)"
<head>
  <link
    rel="modulepreload"
    href="/assets/intlayer-about-194f8g-fr-Cm4jlUiY.js"
  />
  <link
    rel="modulepreload"
    href="/assets/index-ntXB9wJr.js"
    fetchpriority="low"
  />
</head>
```

ブラウザーはルートのコードと並行してダウンロードするため、hydration の時点ですでに揃っています。追加の round trip も fallback もありません。コストは chunk ごとに HTML タグ 1 つで、ブラウザー側の JavaScript は増えません。

 </Tab>
 <Tab label="React Router, Nuxt, SolidStart" value="vite-ssr">

### React Router、Nuxt、SolidStart

これらのフレームワークは Vite ベースなので、**Vite** タブと同じビルド最適化を受けます。グループ化と、ページコードの読み込みと同時に始まるダウンロードです。

**初回表示。** TanStack Start と同様に、サーバーはページが読んだ辞書チャンクを訪問者のロケールで、フレームワーク自身の head を通じて通知します。

| フレームワーク   | 通知経路                                                        |
| :--------------- | :-------------------------------------------------------------- |
| **React Router** | React 19 の `preloadModule`、`<head>` へ巻き上げ                |
| **Nuxt**         | Nuxt の head マネージャー、`cdnURL` または `app.baseURL` を使用 |
| **SolidStart**   | Solid のサーバーアセット、`<head>` に挿入                       |

ブラウザーはページの JavaScript と一緒にチャンクをダウンロードするため、ハイドレーションはそれを待ちません。

**クライアントナビゲーション。** Nuxt と SolidStart は、Intlayer がラップした `import()` で各ページを読み込むため、ページは辞書が揃った状態でレンダーされます。React Router はルートモジュールを独自の runtime から読み込むので、辞書はルートモジュールの実行時にリクエストされます。round trip が 1 回増えますが、その間は前のページが表示されたままで、fallback は出ません。

> Astro はクライアントより先にサーバーをビルドするため、サーバーはクライアントのチャンク名を知ることができません。ページは従来どおりハイドレーションし、アイランドのコードの実行後に辞書をダウンロードします。SvelteKit にはまだサーバー側の通知がありませんが、ページはハイドレーション前に辞書を待ちます。往復が 1 回増えますが、テキストは画面に残ります。

 </Tab>
 <Tab label="Next.js" value="nextjs">

### Next.js

`withIntlayer` がすべて設定します。コンポーネントやレイアウトへの追加は不要です。

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({/* your config */});
```

**1. クライアント遷移。** ブラウザーバンドル内だけで、辞書エントリーの読み込み完了前に現在のロケールを待機させます。

```js fileName="about-page.mjs (browser bundle, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// The module finishes loading once the current locale is in memory
await awaitDynamicEntry(content, "about-page");

export default content;
```

Next.js はプリフェッチ時も含め、次のページのモジュールを待ってから表示します。テキスト付きで描画され、フォールバックはありません。`<Link>` のプリフェッチならクリック前に辞書が届きます。

**2. 初回表示（サーバーからクライアントへの転送）。** サーバーは HTML 生成のためクライアントコンポーネントの辞書を読みます。Intlayer は辞書を HTML ストリーム内で送り、ブラウザーの再ダウンロードを防ぎます。

1. サーバーレンダリング中、クライアントコンポーネントが読む現在のロケールの動的辞書を記録します。
2. 利用箇所のマークアップより前に、小さなインラインスクリプトとして書き込みます。
3. ブラウザーのコンポーネントはこのスクリプトから読み取り、辞書リクエストなしでハイドレーションを開始します。

```html fileName="HTML sent by the server (simplified)"
<script>
  (self.__INTLAYER_DICTIONARIES__ ||= []).push({
    "about-page.fr": { title: "À propos", description: "..." },
  });
</script>
<h1>À propos</h1>
```

スクリプトには実際に読まれた現在のロケールの内容だけが入ります。サーバーコンポーネントの辞書は、テキストが既に HTML にあるため含みません。削減するのはリクエスト数であり、バイト数ではありません。

> これらの最適化には、webpack を使う Next.js 15、または webpack か Turbopack を使う Next.js 16 が必要です。Next.js 14 と、Turbopack を使う Next.js 15 では、いずれも適用されません。

 </Tab>
</Tabs>

## フレームワーク別の対応

| フレームワーク                                             | グループ化 | 先行取得 | フォールバックなしの遷移  |     待機なしの初回表示     |
| :--------------------------------------------------------- | :--------: | :------: | :-----------------------: | :------------------------: |
| **Vite**（React、Vue、Svelte、Solid、Preact、Lit、バニラ） |     ✅     |    ✅    |            ✅             |             ➖             |
| **TanStack Start**                                         |     ✅     |    ✅    |            ✅             | ✅（チャンクのプリロード） |
| **React Router**                                           |     ✅     |    ✅    | ✅（+1 ラウンドトリップ） | ✅（チャンクのプリロード） |
| **Nuxt**                                                   |     ✅     |    ✅    |            ✅             | ✅（チャンクのプリロード） |
| **SolidStart**                                             |     ✅     |    ✅    |            ✅             | ✅（チャンクのプリロード） |
| **Astro**                                                  |     ✅     |    ✅    |            ➖             |             ❌             |
| **Next.js 16**（Turbopack と webpack）                     |     ➖     |    ✅    |            ✅             | ✅（HTML 内のコンテンツ）  |
| **Next.js 15**（webpack）                                  |     ➖     |    ✅    |            ✅             | ✅（HTML 内のコンテンツ）  |
| **Next.js 14**、および Turbopack の **15**                 |     ➖     |    ❌    |            ❌             |             ❌             |

- ➖：対象外。Vite の SPA にはサーバーレンダリングがなく、Astro のサイトはページ全体を読み込んで遷移し、Next.js は独自にチャンクをまとめます。
- SvelteKit には **Vite** タブのビルド最適化が適用され、ページは辞書がメモリに揃ってからハイドレーションします。所要時間はまだ計測していません。
- **チャンクのプリロード**：サーバーがページの辞書チャンクを通知し、ブラウザーはページの JavaScript と一緒にダウンロードします。**HTML 内のコンテンツ**：サーバーがコンテンツ自体を送るため、ブラウザーはリクエストを一切行いません。

## 計測結果

ネットワーク遅延 50 ms の本番ビルドで計測：

| シナリオ                                 | 最適化前                     | 最適化後                 |
| :--------------------------------------- | :--------------------------- | :----------------------- |
| Next.js 16、クライアント遷移             | 307 ms、フォールバックあり   | 4～10 ms、なし           |
| Next.js 16、SSR ページのハイドレーション | 約345 ms、辞書リクエストあり | 約262 ms、リクエストなし |
| Vite SPA、クライアント遷移               | 361 ms、フォールバックあり   | 58 ms、なし              |
| TanStack Start、ハイドレーション         | 210 ms                       | 168 ms（静的：170 ms）   |
| React Router、ハイドレーション           | 181 ms                       | 137 ms（静的：135 ms）   |
| Nuxt、ハイドレーション                   | 241 ms                       | 185 ms（静的：184 ms）   |
| SolidStart、ハイドレーション             | 192 ms                       | 133 ms（静的：128 ms）   |

Vite のサーバーフレームワークのハイドレーションは HTTP/2 で計測しました。実行時コストは、動的モードで 1 ページあたり約 **100～170 バイト**の JavaScript、静的モードでは**ゼロ**です。Vite のサーバーフレームワークのチャンクのプリロードは JavaScript を一切追加せず、HTML にチャンクごとの `<link>` タグを 1 つ加えるだけです。

## ロケール切り替え

ロケールを切り替えると、現在のページ用に新しいロケールの辞書をセクションあたり 1 リクエストで取得し、テキストを更新します。

他のロケールは事前取得しません。大多数の訪問者は言語を変えません。すべて取得すると、ユーザーのロケールだけダウンロードする動的モードの利点が失われます。

Next.js では、前の locale 用に転送されたコンテンツは HTML に残りますが、表示されることはありません。各辞書はキー**と** locale（`about-page.fr`、`about-page.es`）で保存されるため、スペイン語のコンポーネントはスペイン語のコンテンツだけを読みます。

## ベストプラクティス

- **小さなコンポーネントではなくページのセクション単位でまとめる。** ヘッダー、料金表、FAQ ごとに辞書を作るとリクエストが少なくなり、適切なチャンクになります。同じキーの `.content` ファイルは統合されます。
- **小さな共通内容は静的にする。** 全ページのナビゲーションやフッターでは動的モードの効果が小さいため `importMode: 'static'` を使い、長い本文や多言語アプリに `'dynamic'` を使います。
- **ルーターのプリフェッチを活用する。** ホバーや画面への表示時にページを取得すると辞書も取得され、クリックですぐ表示できます。
- **ネットワークタブを確認する。** 本番の遷移では辞書チャンクと JavaScript が並行取得されるはずです。サーバー描画の Next.js ページは辞書リクエストなしでハイドレーションし、TanStack Start、React Router、Nuxt、SolidStart のページは HTML に辞書チャンクを `<link rel="modulepreload">` として列挙するはずです。
- **HTTP/2 で配信する。** HTTP/1.1 では、ブラウザーはホストごとに 6 本の接続しか開きません。既に 6 つのスクリプトをプリロードするページ（Nuxt でよくあります）では、7 番目のリクエストが何であれ 1 ラウンドトリップ遅れます。

## よくある質問

<FAQ>

<Question title="コードや設定の変更は必要ですか？">

不要です。同じ package から `useIntlayer` を呼び続けてください。Next.js では設定を `withIntlayer` でラップするだけで全機能が有効になります。

</Question>
<Question title="開発環境にも適用されますか？">

適用されません。本番ビルド専用です。開発時は再ビルドを速くするため、辞書を必要に応じて読み込みます。

</Question>
<Question title="サーバーからの転送で HTML は大きくなりますか？">

少し増えますが、ブラウザーがどのみち取得する内容です。サーバー描画中にクライアントコンポーネントが読んだ現在のロケールの動的辞書だけを含めます。Next.js のサーバーコンポーネントの辞書は、テキストが HTML にあるため除外します。

</Question>
<Question title="Nuxt や TanStack Start のページが初回表示で辞書をまだリクエストするのはなぜですか？">

サーバーは辞書を予告するだけで、内容は送りません。ページの JavaScript と同時にダウンロードされるため、hydration は待たされません。Next.js のように内容を HTML で送るには、ブラウザーが読むものと同じ chunk をサーバーが持つ必要がありますが、Vite のサーバー build は完全な辞書を読み込みます。

</Question>
<Question title="`getStaticProps` と同じですか？">

考え方は同じです。サーバーが使ったデータをブラウザーに渡し、再取得を防ぎます。ただしコードを書く必要はありません。Intlayer が描画中に読んだ辞書を検出し、その辞書だけを送ります。

</Question>
<Question title="静的モードにも効果がありますか？">

静的モードでは内容がコンポーネントの JavaScript に含まれ、待機が不要です。読み込みの最適化は、ダウンロード量を抑えたまま、動的モードを静的モードと同じように表示します。

</Question>

</FAQ>
