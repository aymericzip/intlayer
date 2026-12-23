---
createdAt: 2025-08-23
updatedAt: 2026-12-10
priority: 9
title: "next-intl vs next-i18next vs Intlayer（2026年版比較）"
description: "Next.js 16のApp Routerでnext-intl、next-i18next 16、Intlayerを比較：サーバーコンポーネント、proxy.ts、バンドルサイズ、コンテンツの漏れ、型付きキー。"
keywords:
  - next-intl vs i18next
  - next-intl vs next-i18next
  - next-intl
  - next-i18next
  - Intlayer
  - Next.js 多言語対応
  - サーバーコンポーネント
  - 国際化
  - ブログ
  - Next.js
  - React
slugs:
  - blog
  - next-i18next-vs-next-intl-vs-intlayer
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1465s
---

# next-intl vs next-i18next vs Intlayer：2026年、Next.jsで選ぶべきi18nライブラリは？

![next-intl vs next-i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/compare/next-i18next_vs_next-intl_vs_intlayer.svg?raw=true)

3つのライブラリはいずれも、サーバーコンポーネントや`proxy.ts`を含めて、Next.js 16のApp Routerアプリを翻訳できます。違いは、コンテンツをどこに置くか、そのうちどれだけがブラウザに届くか、そして型付けと分割をどこまで自分で組み込む必要があるか、という点にあります。

セットアップ全体については、[next-intlチュートリアル](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/i18n_using_next-intl.md)または[next-i18nextチュートリアル](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/i18n_using_next-i18next.md)を参照してください。

- [next-intlチュートリアル](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/i18n_using_next-intl.md)
- [next-i18nextチュートリアル](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/i18n_using_next-i18next.md)

<TOC/>

## 要点

- **すでにnext-i18nextやi18nextを使っている**：next-i18nextを使い続けましょう。バージョン16はApp Router（サーバーコンポーネントでは`getT()`、クライアントコンポーネントでは`useT()`、`proxy.ts`には`createProxy()`）に対応しており、i18nextのプラグインエコシステムもすべて使えます。
- **新しいApp Routerアプリで、ドキュメントが最も充実した選択肢がほしい**：next-intl。`useTranslations`はクライアントコンポーネントと非同期ではないサーバーコンポーネントの両方で動作し、ICUメッセージをネイティブに読み取ります。
- **ページとロケールが多く、各ページがダウンロードする量を気にしている**：Intlayer。Next.jsベンチマークでは、メッセージを手作業で分割せずに、すべてのページで他ページのコンテンツ0%・他ロケールのコンテンツ0%を保てたのは、`next-intlayer`とその2つのcompatアダプターだけでした。メッセージをレイアウトで読み込んだ場合、next-intlとnext-i18nextは他のページに属するコンテンツを約90%送っていました。
- **メンテナンス不要の型付きキーがほしい**：Intlayerはコンテンツファイルから型を生成します。next-intl（`AppConfig`経由）とi18next（`CustomTypeOptions`経由）は、自分で同期させておく宣言からキーの型を作ります。
- **TMSや翻訳会社から翻訳がICU形式のJSONで届く**：next-intl。next-i18nextには`i18next-icu`プラグインが必要です。Intlayerは`format: "icu"`でICUを読み取れますが、コンポーネントごとのファイルを1つのカタログとして翻訳者に渡すにはツールが必要です。

Intlayerの制約：ビルドプラグインが必要で、エコシステムが小さく、コンポーネント全体に散らばったコンテンツはTMSに渡しにくくなります。compatアダプターはnext-intlやnext-i18nextのAPIを維持するので、移行を書き直しから始める必要はありません（FAQを参照）。

## 機能比較

| 機能                               | `next-intl`                                            | `next-i18next` 16                 | Intlayer (`next-intlayer`)                                |
| :--------------------------------- | :----------------------------------------------------- | :-------------------------------- | :-------------------------------------------------------- |
| コンテンツの置き場所               | ロケールごとに1つのJSON                                | ロケールと名前空間ごとのJSON      | コンポーネントの隣に`.content.ts`（またはJSON、Markdown） |
| サーバーコンポーネント             | `useTranslations`（同期）、`getTranslations`（非同期） | `getT()`（await）                 | `useIntlayer`（同期）                                     |
| クライアントコンポーネント         | `useTranslations`                                      | `useT()`                          | `useIntlayer`、サーバーと同じimport                       |
| `proxy.ts`でのロケールルーティング | `createMiddleware(routing)`                            | `createProxy(config)`             | `intlayerProxy`                                           |
| ページ単位のコンテンツ読み込み     | 手動：ルートごとにメッセージのサブセットを渡す         | 手動：ページごとの名前空間        | 自動、ビルドプラグインが処理                              |
| 型付きキー                         | オプトイン（`AppConfig`）                              | オプトイン（`CustomTypeOptions`） | デフォルトで生成                                          |
| 翻訳漏れ                           | ランタイムでのフォールバック                           | ランタイムでのフォールバック      | ビルド時の警告、CIで`npx intlayer content test`           |
| ICUメッセージ                      | ネイティブ                                             | `i18next-icu`プラグイン           | `format: "icu"`                                           |
| リッチテキスト                     | `t.rich`                                               | `<Trans>`                         | コンテンツ内のJSX、Markdown、HTML                         |
| hreflang / sitemap                 | 代替`Link`ヘッダー、sitemapは手動                      | 手動                              | `getMultilingualUrls`ヘルパー                             |
| AI翻訳                             | 組み込みなし                                           | 組み込みなし                      | 自分のAPIキーで`intlayer fill`                            |
| ビジュアル編集                     | 外部TMS経由                                            | 外部TMS経由                       | ローカルのビジュアルエディター、オプションのCMS           |
| エコシステム                       | 大きい                                                 | 最大（i18next）                   | 小さめ                                                    |

## バンドルサイズとコンテンツの漏れ

[Next.jsベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/nextjs.md)は、10ページ・10ロケールの同じApp Routerアプリを各ライブラリで構築し、ページがダウンロードする量を計測しています。今回の計測でのバージョン：Next.js 16.3.4、`next-intl` 4.14.2、`next-i18next` 16.3.0、Intlayer 9.5.10。

- [Next.jsベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-i18next,next-intl,next-intlayer" vertical/>

主な数値（gzip）：

| 構成                                  | ライブラリサイズ | ページ JS 平均 | 他ロケールの漏れ | 他ページの漏れ | コンポーネント平均 |
| :------------------------------------ | ---------------: | -------------: | ---------------: | -------------: | -----------------: |
| ベース (i18n なし)                    |                - |       141.0 KB |             0.0% |           0.0% |             0.9 KB |
| `next-intl` (静的)                    |          14.7 KB |       153.6 KB |             4.2% |          89.8% |            21.8 KB |
| `next-intl` (動的)                    |          14.7 KB |       153.6 KB |             9.7% |          89.9% |            21.8 KB |
| `@intlayer/next-intl` (compat)        |           8.0 KB |       148.7 KB |             0.0% |           0.0% |             8.1 KB |
| `next-i18next` (静的)                 |          19.7 KB |       218.5 KB |             0.0% |          89.8% |            78.5 KB |
| `next-i18next` (動的)                 |          19.7 KB |       169.5 KB |            50.0% |          89.8% |            26.1 KB |
| `@intlayer/next-i18next` (compat)     |           9.4 KB |       150.7 KB |             0.0% |           0.0% |             9.7 KB |
| `next-intlayer` (ネイティブ Intlayer) |           5.5 KB |       141.3 KB |             0.0% |           0.0% |             6.9 KB |

「他ページの漏れ」は、ページ上の翻訳コンテンツのうち他のルートに属するものの割合です。「他ロケールの漏れ」は、他の言語で書かれたものの割合です。10ページ・10ロケールのアプリですべてを送ると、1回の訪問で、実際にレンダリングする量の最大100倍のコンテンツをダウンロードすることになります。

![アーキテクチャ別の理論上のコンテンツ漏れ](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

- **next-intlとnext-i18next**：メッセージをレイアウトで読み込むと、ページが受け取るコンテンツの約90%が他のページのものになります。ルートごとにスコープを絞れば（`NextIntlClientProvider`の前に`pick`、next-i18nextでは名前空間）これを取り除けますが、それを強制する仕組みはありません。共有コンポーネントが`common`のキーを1つ読むだけで、`common`はすべてのルートの依存になります。
- **動的読み込みのnext-i18next**は、今回の計測でも他ロケールのコンテンツを50%送っていました。レイアウトでは`getResources(i18n, namespaces, languages)`を明示的な引数付きで呼び出してください。引数がないと、すべての言語がHTMLにシリアライズされます。
- **Intlayer**はビルド時にコンポーネントごとにコンテンツを解決するため、ページは自分のロケールの自分のコンテンツだけを持ち、それ以外は含みません。代わりに、ビルドプラグイン（`@intlayer/swc`または`@intlayer/babel`）と、設定での`importMode: "dynamic"`が必要です。

生の結果は[ベンチマークリポジトリ](https://github.com/intlayer-org/benchmark-i18n)にあります。

## サーバーコンポーネントとproxy.ts

3つのライブラリはいずれも、App Routerのサーバーコンポーネントにネイティブ対応しています。違いはAPIの形です：

- **next-intl**：`useTranslations`は非同期ではないサーバーコンポーネントで動作します。非同期のものと`generateMetadata`は`getTranslations`が担当します。
- **next-i18next 16**：`next-i18next/server`の`getT()`をサーバーコンポーネントでawaitし、`next-i18next/client`の`useT()`がクライアントコンポーネントを担当します。両方のツリーで共有されるコンポーネントは、どちらか一方を選ぶ必要があります。
- **Intlayer**：`useIntlayer`はサーバー上で同期的に動作します。9.4以降、`next-intlayer`からの同じimportがサーバーコンポーネントとクライアントコンポーネントの両方で動作します。

各ライブラリでの同じサーバーコンポーネント：

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```json fileName="messages/en.json"
{
  "about": {
    "counter": { "label": "Counter" }
  }
}
```

```tsx fileName="src/components/CounterLabel.tsx"
import { useTranslations } from "next-intl";

export const CounterLabel = () => {
  const t = useTranslations("about.counter");

  return <p>{t("label")}</p>;
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```json fileName="app/i18n/locales/en/about.json"
{
  "counter": { "label": "Counter" }
}
```

```tsx fileName="app/[lng]/about/CounterLabel.tsx"
import { getT } from "next-i18next/server";

export const CounterLabel = async () => {
  const { t } = await getT("about");

  return <p>{t("counter.label")}</p>;
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/components/CounterLabel/counter.content.ts"
import { t, type Dictionary } from "intlayer";

const counterContent = {
  key: "counter",
  content: {
    label: t({ ja: "カウンター", en: "Counter", fr: "Compteur" }),
  },
} satisfies Dictionary;

export default counterContent;
```

```tsx fileName="src/components/CounterLabel/index.tsx"
import { useIntlayer } from "next-intlayer";

export const CounterLabel = () => {
  const { label } = useIntlayer("counter");

  return <p>{label}</p>;
};
```

  </Tab>
</Tabs>

Next.js 16では`middleware.ts`が`proxy.ts`に名前を変えました。各ライブラリでのロケール検出とリダイレクト：

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr"],
  defaultLocale: "en",
});
```

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```ts fileName="proxy.ts"
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";

export const proxy = createProxy(i18nConfig);

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/proxy.ts"
export { intlayerProxy as proxy } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|_next|.*\\..*).*)",
};
```

ロケールとルーティングモードは`intlayer.config.ts`で設定します。

  </Tab>
</Tabs>

## コンテンツの構成とTMSのワークフロー

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```bash
.
├── messages
│   ├── en.json
│   └── fr.json
└── src
    ├── proxy.ts
    ├── i18n
    │   ├── routing.ts
    │   └── request.ts
    └── app
        └── [locale]
            ├── layout.tsx
            └── about
                └── page.tsx
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```bash
.
├── i18n.config.ts
├── proxy.ts
└── app
    ├── i18n
    │   └── locales
    │       ├── en
    │       │   ├── common.json
    │       │   └── about.json
    │       └── fr
    │           ├── common.json
    │           └── about.json
    └── [lng]
        ├── layout.tsx
        └── about
            └── page.tsx
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```bash
.
├── intlayer.config.ts
└── src
    ├── proxy.ts
    ├── app
    │   └── [locale]
    │       ├── layout.tsx
    │       └── about
    │           ├── page.tsx
    │           └── page.content.ts
    └── components
        └── Navbar
            ├── index.tsx
            └── index.content.ts
```

  </Tab>
</Tabs>

中央集約型のカタログ（next-intl、next-i18next）は、Crowdin、Phrase、LokaliseなどのTMSにエクスポートしやすく、連携機能もすでに揃っています。コストはアプリが大きくなるにつれて表れます：ロケールごとに1つの共有ファイル、誰も削除する勇気のないキー、そして手作業で維持するルートごとのスコープです。

Intlayerは各辞書をコンポーネントの隣に置くので、コンテンツはコードと一緒に移動し、一緒に削除されます。トレードオフはTMSです：ロケールごとに1つのフラットなJSONを前提とするツールには、エクスポートの手順が必要になります。Intlayerはこのワークフローを、`intlayer fill`（自分のキーを使ったAI翻訳）、ビジュアルエディター、CIで翻訳漏れを報告するCLIで自らカバーしています。

## 人気と開発状況

[![Star History Chart](https://api.star-history.com/chart?repos=i18next/next-i18next%2Camannn/next-intl%2Caymericzip/intlayer&type=date&legend=top-left)](https://star-history.com/#i18next/next-i18next&amannn/next-intl&aymericzip/intlayer)

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,aymericzip/intlayer" />

Intlayerはモノレポなので、コミット数にはすべてのフレームワーク用パッケージ、CLI、ドキュメントが含まれます。品質ではなく、開発の活発さの目安として見てください。

<NpmDownloads packages="next-i18next,next-intl,next-intlayer" period="last-6-months" />

ダウンロード数は、先にリリースされたライブラリに有利です。何年も前にそれらを選んだプロジェクトは、今もCIを回すたびにインストールしています。AIアシスタントも数字を押し上げます。学習データで最もよく見たライブラリを提案するからです。

## まとめ

3つのライブラリはいずれもApp Routerをカバーしています。next-i18nextは、i18nextのエコシステムと、それに伴うチームの慣習をそのまま活かせます。next-intlは、アプリが小〜中規模でカタログが中央集約型なら、今もドキュメントの充実したいちばんシンプルな選択肢です。Intlayerは、ページ単位の分割、キーの型、翻訳漏れのチェックを自ら行いますが、その代わりにビルドプラグインが必要で、エコシステムもまだ若いです。

## よくある質問

<FAQ>

<Question title="Next.jsのApp Routerにはnext-intlとi18nextのどちらがよいですか？">

どちらも動作します。next-intlはApp Router向けに設計されています：1つのリクエスト設定、サーバーとクライアントの両方で使える`useTranslations`、そしてICUメッセージ。i18nextは、next-i18next 16を通じて、より大きなプラグインエコシステムと`react-i18next`と同じAPIをもたらします。チームや他のアプリですでにi18nextを使っているなら、こちらを選びましょう。

</Question>

<Question title="next-i18nextはサーバーコンポーネントに対応していますか？">

はい、バージョン16からネイティブに対応しています。サーバーコンポーネントでは`next-i18next/server`の`getT()`、クライアントコンポーネントでは`next-i18next/client`の`useT()`と`I18nProvider`、ルーティングには`next-i18next/proxy`の`createProxy()`を使います。Pages RouterのAPIは`next-i18next/pages`に移動しました。バージョン16より前に書かれたガイドでは`i18next`と`react-i18next`を手作業でつないでいますが、今はその必要はありません。

</Question>

<Question title="バンドルが最も小さいのはどれですか？">

上のベンチマークでは、i18nランタイムの重さは`next-intlayer`が5.5 KB、next-intlが14.7 KB、next-i18nextが19.7 KB（gzip）でした。ページの平均は、i18nなしの141.0 KBに対し、最良の場合でそれぞれ141.3 KB、153.6 KB、169.5 KBでした。ランタイムのサイズよりもコンテンツのスコープのほうが重要です。漏れの列を確認してください。

</Question>

<Question title="コンポーネントを書き直さずにnext-intlやnext-i18nextから移行できますか？">

ほぼ可能です。`@intlayer/next-intl`は`useTranslations`と`getTranslations`を、`@intlayer/next-i18next`は`getT`、`useT`、`createProxy`をそのまま残します。どちらも既存のメッセージを読み込み、ベンチマークでは元のライブラリより小さいランタイムで漏れ0%を達成しました。

- [`@intlayer/next-intl` compatアダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/next-intl.md)
- [`@intlayer/next-i18next` compatアダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/next-i18next.md)

</Question>

<Question title="Next.js 16のproxy.tsに対応しているのはどのライブラリですか？">

3つすべてです。next-intlの`createMiddleware`は、そのまま`proxy.ts`からexportできます。next-i18next 16は`createProxy`を提供し、Next.js 15以前向けに`createMiddleware`も残しています。Intlayerは`intlayerProxy`をexportしています。

</Question>

</FAQ>

## さらに詳しく

<iframe title="i18nのすべて：Web国際化の完全ガイド" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1465&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [i18nベンチマークの概要（全フレームワーク）](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md)
- [Next.js 16でIntlayerをセットアップする](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_16.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/next-intl_vs_intlayer.md)
- [i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/i18next_vs_intlayer.md)
- [Reactのi18nライブラリの選び方](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/how_to_pick_react_i18n_library.md)
- [JavaScript i18nの歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)
