---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "Next.js 16 App Routerでnext-i18nextを使う：セットアップガイド"
description: "Next.js 16のApp Routerアプリにnext-i18next v16を導入：proxy.ts、サーバーコンポーネントのgetT、クライアントコンポーネントのuseT、名前空間、SEOメタデータ。"
keywords:
  - next-i18next
  - next-i18next app router
  - i18next
  - i18next nextjs
  - Next.js 多言語対応
  - 国際化
  - ブログ
  - Next.js
  - JavaScript
  - React
slugs:
  - blog
  - nextjs-internationalization-using-next-i18next
applicationTemplate: https://github.com/aymericzip/next-i18next-template
history:
  - version: 7.0.6
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# Next.js 16 App Routerでnext-i18nextをセットアップする方法

## 目次

<TOC/>

## next-i18nextとは？

[next-i18next](https://github.com/i18next/next-i18next)は、`i18next`と`react-i18next`の上に乗る薄いレイヤーで、Next.jsとの連携部分を担当します：proxyでのロケール検出、サーバーとクライアントの切り分け、読み込んだ翻訳のブラウザへの受け渡しです。

バージョン16からApp Routerに対応しています。サーバーコンポーネントでは`await getT()`、クライアントコンポーネントでは`useT()`を呼び出し、`proxy.ts`では`createProxy()`が言語を検出します。Pages RouterのAPI（`appWithTranslation`、`serverSideTranslations`）は、`next-i18next/pages`の下に引き続き用意されています。

React Server Componentsにも対応しています。どのサーバーコンポーネント、レイアウト、`generateMetadata`でも`await getT("namespace")`を直接呼び出せるため、`t`をpropsでバケツリレーする必要はありません。

まだライブラリを選んでいる段階なら、[next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/next-i18next_vs_next-intl_vs_intlayer.md)や[next-intlガイド](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/i18n_using_next-intl.md)を読んでください。

## Next.js App Routerにnext-i18nextをセットアップする

このガイドでは、Next.js 16とnext-i18next 16を使い、ロケールをURLに含めます（`/en/about`、`/fr/about`）。最終的な構成は次のとおりです：

```bash
.
├── i18n.config.ts
├── proxy.ts
├── types
│   └── i18next.d.ts
├── components
│   ├── Counter.tsx
│   └── LanguageSwitcher.tsx
└── app
    ├── sitemap.ts
    ├── i18n
    │   └── locales
    │       ├── en
    │       │   ├── common.json
    │       │   └── home.json
    │       └── fr
    │           ├── common.json
    │           └── home.json
    └── [lng]
        ├── layout.tsx
        └── page.tsx
```

<Steps>
<Step number={1} title="next-i18next、i18next、react-i18nextをインストールする">

```bash packageManager="npm"
npm install next-i18next i18next react-i18next
```

```bash packageManager="pnpm"
pnpm add next-i18next i18next react-i18next
```

```bash packageManager="yarn"
yarn add next-i18next i18next react-i18next
```

</Step>
<Step number={2} title="名前空間ごとに翻訳ファイルを作成する">

各ロケールに、名前空間ごとに1つのJSONファイルを用意します。ページは自分が使う名前空間だけを読み込みます。

<Tabs group="locale">
 <Tab value='en' label='英語'>

```json fileName="app/i18n/locales/en/common.json"
{
  "appTitle": "Next.js i18n App"
}
```

```json fileName="app/i18n/locales/en/home.json"
{
  "title": "Home",
  "description": "Home page description",
  "counter": {
    "label": "Counter",
    "increment": "Increment"
  }
}
```

 </Tab>
 <Tab value='fr' label='フランス語'>

```json fileName="app/i18n/locales/fr/common.json"
{
  "appTitle": "Application Next.js i18n"
}
```

```json fileName="app/i18n/locales/fr/home.json"
{
  "title": "Accueil",
  "description": "Description de la page d'accueil",
  "counter": {
    "label": "Compteur",
    "increment": "Incrémenter"
  }
}
```

 </Tab>
</Tabs>

> `public/locales/`にファイルを置いても動作しますが、通常のNodeサーバーの場合に限られます。Vercelなどのサーバーレス環境では、実行時に`public/`がファイルシステム上に存在しないため、ファイルはアプリ内に置き、`resourceLoader`で読み込んでください（次のステップ）。

</Step>
<Step number={3} title="next-i18nextを設定する">

```ts fileName="i18n.config.ts"
import type { I18nConfig } from "next-i18next/proxy";

const i18nConfig: I18nConfig = {
  supportedLngs: ["en", "fr"],
  fallbackLng: "en",
  defaultNS: "common",
  ns: ["common", "home"],
  resourceLoader: (language, namespace) =>
    import(`./app/i18n/locales/${language}/${namespace}.json`),
};

export default i18nConfig;
```

型は`next-i18next/proxy`からimportしてください。そうすれば、この設定をproxyで読み込んでも安全です。デフォルト言語にプレフィックスを付けたくない場合（`/en/about`ではなく`/about`）は、`hideDefaultLocale: true`を設定します。

</Step>
<Step number={4} title="proxy.tsでロケールを検出する（Next.js 16のミドルウェア）">

Next.js 16では`middleware.ts`が`proxy.ts`に置き換わりました：

```ts fileName="proxy.ts"
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";

export const proxy = createProxy(i18nConfig);

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|assets|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
```

proxyはcookie、`Accept-Language`ヘッダー、`fallbackLng`の順に言語を読み取り、`/about`を`/en/about`へリダイレクトします。Next.js 15以前では、`middleware.ts`で`next-i18next/middleware`の`createMiddleware`を使ってください。

</Step>
<Step number={5} title="ルートレイアウトで翻訳を読み込む">

```tsx fileName="app/[lng]/layout.tsx"
import {
  initServerI18next,
  getT,
  getResources,
  generateI18nStaticParams,
} from "next-i18next/server";
import { I18nProvider } from "next-i18next/client";
import i18nConfig from "../../i18n.config";

initServerI18next(i18nConfig);

export async function generateStaticParams() {
  return generateI18nStaticParams();
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lng: string }>;
}) {
  const { lng } = await params;
  const { i18n } = await getT();
  const resources = getResources(i18n, ["common", "home"], [lng, "en"]);

  return (
    <html lang={lng} dir={i18n.dir(lng)}>
      <body>
        <I18nProvider language={lng} resources={resources}>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
```

`generateI18nStaticParams()`は、各ページを言語ごとに1つずつプリレンダリングします。`getResources()`は、クライアントコンポーネントが必要とする翻訳をシリアライズします。第2引数と第3引数を省略すると、サポートするすべての言語のすべての名前空間がHTMLに含まれて送られるため、クライアントコンポーネントが使う名前空間と、現在の言語およびフォールバック言語を指定してください。

</Step>
<Step number={6} title="サーバーコンポーネントでgetTを使って翻訳する">

```tsx fileName="app/[lng]/page.tsx"
import { getT } from "next-i18next/server";
import Counter from "../../components/Counter";

export default async function HomePage() {
  const { t } = await getT("home");

  return (
    <main>
      <h1>{t("title")}</h1>
      <Counter />
    </main>
  );
}
```

Next.js 16.3以降では、`getT()`はルートを動的にすることなく`[lng]`セグメントから言語を読み取るため、静的プリレンダリングはそのまま機能します。Route HandlersとServer Actionsにはルートセグメントがないので、`getT("home", { lng })`で言語を自分で渡してください。

サーバーコンポーネントで`<Trans>`を使う場合は、`react-i18next/TransWithoutContext`からimportし、`t`と`i18n`の両方を渡します。

</Step>
<Step number={7} title="クライアントコンポーネントでuseTを使って翻訳する">

```tsx fileName="components/Counter.tsx"
"use client";

import { useState } from "react";
import { useT } from "next-i18next/client";

export default function Counter() {
  const { t, i18n } = useT("home");
  const [count, setCount] = useState(0);

  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      {t("counter.increment")}:{" "}
      {new Intl.NumberFormat(i18n.language).format(count)}
    </button>
  );
}
```

`useT`が動作するのは、ルートレイアウトがアプリを`I18nProvider`で囲んでいるからです。クライアントコンポーネント向けの`<Trans>`は`next-i18next/client`からexportされています。

</Step>
<Step number={8} title="翻訳キーに型を付ける">

`i18next`に英語のファイルを指定します。これでTypeScriptが、サーバーとクライアントの両方で`t()`に渡すすべてのキーをチェックします。

```ts fileName="types/i18next.d.ts"
import "i18next";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    resources: {
      common: typeof import("../app/i18n/locales/en/common.json");
      home: typeof import("../app/i18n/locales/en/home.json");
    };
  }
}
```

これを設定すると、`t("counter.increment")`はコンパイルが通り、`t("counter.incremnt")`はエラーになります。ただし、フランス語のファイルに同じキーがあるかどうかはTypeScriptはチェックしません。

</Step>
<Step number={9} title="言語を切り替える" isOptional={true}>

ロケールをURLに含めている場合、言語の切り替えは、別のプレフィックスの下にある同じパスへ遷移することを意味します：

```tsx fileName="components/LanguageSwitcher.tsx"
"use client";

import { usePathname, useRouter } from "next/navigation";

export default function LanguageSwitcher({
  supportedLngs,
}: {
  supportedLngs: string[];
}) {
  const pathname = usePathname();
  const router = useRouter();

  const switchLocale = (locale: string) => {
    const segments = pathname.split("/");
    segments[1] = locale;
    router.push(segments.join("/"));
  };

  return (
    <nav aria-label="言語セレクター">
      {supportedLngs.map((locale) => (
        <button key={locale} type="button" onClick={() => switchLocale(locale)}>
          {locale}
        </button>
      ))}
    </nav>
  );
}
```

proxyは次回の訪問に備えて、新しい言語をcookieに保存します。ロケールをURLに含めない場合（`localeInPath: false`）は、代わりに`next-i18next/client`の`useChangeLanguage()`フックを使ってください。

</Step>
<Step number={10} title="メタデータを翻訳し、hreflangを追加する" isOptional={true}>

`getT`は`generateMetadata`でも動作します。`alternates.languages`を追加すると、Next.jsが`hreflang`リンクをレンダリングします：

```tsx fileName="app/[lng]/page.tsx"
import type { Metadata } from "next";
import { getT } from "next-i18next/server";
import i18nConfig from "../../i18n.config";

const origin = "https://example.com";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lng: string }>;
}): Promise<Metadata> {
  const { lng } = await params;
  const { t } = await getT("home", { lng });

  const languages = Object.fromEntries(
    i18nConfig.supportedLngs.map((language) => [
      language,
      `${origin}/${language}`,
    ])
  );

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `${origin}/${lng}`,
      languages: {
        ...languages,
        "x-default": `${origin}/${i18nConfig.fallbackLng}`,
      },
    },
  };
}
```

</Step>
<Step number={11} title="sitemapにすべてのロケールを載せる" isOptional={true}>

```ts fileName="app/sitemap.ts"
import type { MetadataRoute } from "next";
import i18nConfig from "../i18n.config";

const origin = "https://example.com";
const paths = ["", "/about"];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({
    url: `${origin}/${i18nConfig.fallbackLng}${path}`,
    lastModified: new Date(),
    alternates: {
      languages: Object.fromEntries(
        i18nConfig.supportedLngs.map((language) => [
          language,
          `${origin}/${language}${path}`,
        ])
      ),
    },
  }));
}
```

上のproxyのmatcherで`sitemap.xml`と`robots.txt`を除外しているのはこのためです。除外しないと、これらは`/en/sitemap.xml`へリダイレクトされてしまいます。`robots.txt`では、プライベートなルートをすべてのプレフィックスの下でdisallowしてください（`/dashboard`、`/en/dashboard`、`/fr/dashboard`）。それ以外の点は[i18nとSEOのガイド](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/internationalization_and_SEO.md)で扱っています。

</Step>
</Steps>

### Pages Router

Pages Routerのプロジェクトでは、`next-i18next/pages`のv15 APIをそのまま使います：`_app`で`appWithTranslation`、`getStaticProps`で`serverSideTranslations`です。移行期間中は両方のルーターを同じアプリに共存させることができ、その設定は[next-i18nextのREADME](https://github.com/i18next/next-i18next)に記載されています。

## ベンチマークから見たnext-i18next

[Next.js i18nベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/nextjs.md)は、10ページ・10ロケールの同じNext.jsアプリを各ライブラリで構築し、ブラウザに届くものを計測しています。`next-i18next`はバージョン16.3.0でテストしました。

<I18nBenchmark framework="nextjs" packages="next-i18next,@intlayer/next-i18next,next-intlayer" vertical/>

| 構成 (gzip)                           | ライブラリサイズ | ページ JS 平均 | 他ロケールの漏れ | 他ページの漏れ |
| :------------------------------------ | ---------------: | -------------: | ---------------: | -------------: |
| ベース (i18n なし)                    |                - |       141.0 KB |             0.0% |           0.0% |
| `next-i18next`                        |          19.7 KB |       169.5 KB |            50.0% |          89.8% |
| `@intlayer/next-i18next` (compat)     |           9.4 KB |       150.7 KB |             0.0% |           0.0% |
| `next-intlayer` (ネイティブ Intlayer) |           5.5 KB |       141.3 KB |             0.0% |           0.0% |

ポイント：

- すべての名前空間をルートで読み込むと、ページが受け取る翻訳コンテンツの89.8%が他のページのものになります。ページごとに`getT("namespace")`を呼び出し、クライアントコンポーネントが使う名前空間だけを`getResources()`に渡してください。
- 他のロケールをHTMLに含めないためには、ステップ5のように、現在の言語とフォールバック言語を`getResources()`に渡します。
- providerとフックは、コンテンツに関係なく、すべてのページで約19.7 KB（gzip）を占めます。

## すでにnext-i18nextを使っている場合

[`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/next-i18next.md)アダプターは、`next.config.ts`のプラグインを通じてランタイムを差し替え、next-i18nextのimportとコンポーネントはそのまま残します。上の表の「compat」の行がこれです。素のi18nextのコードには[`@intlayer/i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/i18next.md)があります。[移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_next-i18next_to_intlayer.md)では、切り替えをステップごとに説明しています。

## よくある質問

<FAQ>

<Question title="next-i18nextはNext.jsのApp Routerに対応していますか？">

はい、バージョン16から対応しています。サーバーコンポーネント向けの`getT()`、クライアントコンポーネント向けの`useT()`、ロケール検出用の`createProxy()`を提供しています。Pages RouterのAPIは`next-i18next/pages`に移動しました。

</Question>

<Question title="サーバーコンポーネントでnext-i18nextを使うには？">

どのサーバーコンポーネント、レイアウト、`generateMetadata`でも`const { t } = await getT("namespace")`を呼び出します。その前に、ルートレイアウトで一度だけ`initServerI18next(config)`を呼び出してください。Route HandlersとServer Actionsでは、`getT("namespace", { lng })`で言語を渡します。

</Question>

<Question title="ページに必要な名前空間だけを読み込むには？">

サーバー側では、`getT("home")`がそのページの`home`名前空間を読み込みます。クライアント側では、名前空間と言語のリストを`getResources(i18n, namespaces, languages)`に渡してください。渡さないと、すべてがシリアライズされます。

</Question>

<Question title="next-i18nextとnext-intl、どちらを使うべきですか？">

どちらもApp Routerとサーバーコンポーネントに対応しています。next-intlはICUメッセージを読み取ります。next-i18nextはi18nextのエコシステム（プラグイン、バックエンド、`_one` / `_other`の複数形キー）をそのまま使えます。[比較記事](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/next-i18next_vs_next-intl_vs_intlayer.md)では、バンドルサイズ、型、ルーティングを比べています。

</Question>

<Question title="middleware.tsはまだ必要ですか？">

Next.js 16では、`createProxy`を使った`proxy.ts`を使ってください。`next-i18next/middleware`の`createMiddleware`は、Next.js 15以前のために残されています。

</Question>

</FAQ>

## さらに詳しく

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/next-i18next_vs_next-intl_vs_intlayer.md)
- [Next.jsでnext-intlをセットアップする](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/i18n_using_next-intl.md)
- [Next.js 16でIntlayerをセットアップする](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_16.md)
- [i18next vs @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/i18next_vs_intlayer-i18next.md)
- [Next.js i18nベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/nextjs.md)
- [国際化とSEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/internationalization_and_SEO.md)
- [JavaScript i18nの歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)

<Sponsor startDate="2026-08-24" endDate="2027-08-24">

common.jsonやabout.jsonのような名前空間をi18nextのモジュール拡張で型付けした時点で、実質的にはコンテンツのスキーマを定義したことになります。次の問題は、そのスキーマをどこに置き、誰が編集するかです。Sanityはこれを第一級の存在として扱います。フィールド、参照、バリデーションをコードでモデル化し、編集者はロケールごとのJSONを手で編集する代わりに、Sanity Studio上で同じモデルに対して作業します。

コンテンツは構造化されたJSONとしてContent Lakeに保存され、GROQでクエリでき、API経由で配信されます。ロケールはフォルダではなくフィールドとして扱われます。Next.jsのApp Routerの構成では、サーバー上で名前空間を取得し、このパターンが想定するとおりにi18nのproviderへ渡し、同じソースからアプリ、メール、エージェントにデータを供給できます。ロケールや配信先が増えても、スキーマは契約として変わらず、配信レイヤーはi18nextのままです。

</Sponsor>
