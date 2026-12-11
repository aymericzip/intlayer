---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "Next.js 16でnext-intlを使う：App Routerセットアップガイド"
description: "Next.js 16にnext-intlを段階的に導入：getRequestConfig、proxy.tsによるロケールルーティング、NextIntlClientProvider、useTranslationsとgetTranslationsの使い分け、SEO。"
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - Next.js 多言語対応
  - 国際化
slugs:
  - blog
  - nextjs-internationalization-using-next-intl
applicationTemplate: https://github.com/aymericzip/next-intl-template
history:
  - version: 7.0.0
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# Next.js 16（App Router）でnext-intlをセットアップする方法

`next-intl`はNext.jsのApp Router向けに作られたi18nライブラリです。ロケールルーティング、ICUメッセージ、そしてサーバーコンポーネントとクライアントコンポーネントの両方での翻訳を扱います。

このガイドでは、[next-intlテンプレート](https://github.com/aymericzip/next-intl-template)（Next.js 16、next-intl 4）のコードを使って、Next.js 16アプリにnext-intlをセットアップします。まだライブラリを選んでいる段階なら、先に[next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/next-i18next_vs_next-intl_vs_intlayer.md)を読んでください。

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/next-i18next_vs_next-intl_vs_intlayer.md)

## 目次

<TOC/>

## クイックスタート

1. npmから`next-intl`パッケージをインストールします。
2. ロケール、リクエスト設定（`getRequestConfig`）、ルーティングのヘルパーをまとめた`src/i18n.ts`を作成します。
3. `next.config.ts`で`createNextIntlPlugin("./src/i18n.ts")`を使ってこのファイルを登録します。
4. `src/proxy.ts`からnext-intlのミドルウェアをexportします。Next.js 16では`middleware.ts`が`proxy.ts`に置き換わりました。
5. ルートを`app/[locale]`の下に移動し、レイアウトで`setRequestLocale`を呼び出し、クライアントコンポーネントを`NextIntlClientProvider`で囲みます。

## ステップごとのセットアップ

<iframe
  src="https://ide.intlayer.org/aymericzip/next-intl-template?file=src/i18n.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="デモ CodeSandbox - Intlayer を使ってアプリケーションを国際化する方法"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

プロジェクト構成：

```bash
.
├── global.ts
├── next.config.ts
├── locales
│   ├── en
│   │  ├── common.json
│   │  └── about.json
│   ├── fr
│   │  ├── common.json
│   │  └── about.json
│   └── es
│      ├── common.json
│      └── about.json
└── src
    ├── i18n.ts
    ├── proxy.ts
    ├── app
    │   └── [locale]
    │       ├── layout.tsx
    │       ├── (home) # / （ルートグループ。ホームのリソースを他のページに持ち込まない）
    │       │   ├── layout.tsx
    │       │   └── page.tsx
    │       └── about # /about
    │           ├── layout.tsx
    │           └── page.tsx
    └── components
        ├── ClientComponent.tsx
        └── ServerComponent.tsx
```

<Steps>
<Step number={1} title="next-intlをインストールする">

```bash packageManager="npm"
npm install next-intl
```

```bash packageManager="pnpm"
pnpm add next-intl
```

```bash packageManager="yarn"
yarn add next-intl
```

</Step>
<Step number={2} title="getRequestConfigでリクエスト設定を作成する">

`src/i18n.ts`には、ロケール、メッセージのローダー、ルーティングのヘルパーをまとめます。default exportはリクエスト設定です。next-intlはリクエストごとにこれを呼び出し、ロケールと、サーバーコンポーネントが読み取れるメッセージを取得します。

```tsx fileName="src/i18n.ts"
import { notFound } from "next/navigation";
import createMiddleware from "next-intl/middleware";
import { createNavigation } from "next-intl/navigation";

export const locales = ["en", "fr", "es"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export function isRTL(locale: Locale | (string & {})) {
  return /^(ar|fa|he|iw|ur|ps|sd|ug|yi|ckb|ku)(-|$)/i.test(locale);
}

// ロケールごとのJSONファイルがそれぞれ独立したチャンクになる
async function loadMessages(locale: Locale) {
  const [common, home, about] = await Promise.all([
    import(`../locales/${locale}/common.json`).then((m) => m.default),
    import(`../locales/${locale}/home.json`).then((m) => m.default),
    import(`../locales/${locale}/about.json`).then((m) => m.default),
  ]);

  return { common, home, about } as const;
}

// ローカライズされたURLを生成：デフォルトロケールは /about、それ以外は /fr/about
export function localizedPath(locale: string, path: string) {
  return locale === defaultLocale ? path : `/${locale}${path}`;
}

// リクエスト設定：リクエストごとに実行される
export default async function getRequestConfig({
  requestLocale,
}: {
  requestLocale: Promise<string | undefined>;
}) {
  const requested: Locale = ((await requestLocale) as Locale) ?? defaultLocale;

  if (!locales.includes(requested)) notFound();

  return {
    locale: requested,
    messages: await loadMessages(requested),
  };
}

export function getCookie(locale: Locale) {
  return [
    `NEXT_LOCALE=${locale}`,
    "Path=/",
    `Max-Age=${60 * 60 * 24 * 365}`, // 1年
    "SameSite=Lax",
  ].join("; ");
}

const routingOptions = {
  locales,
  defaultLocale,
  localePrefix: "as-needed", // /en/about ではなく /about
  // オプション：ローカライズされたパス名
  // pathnames: {
  //   '/': '/',
  //   '/about': {en: '/about', fr: '/a-propos', es: '/acerca-de'},
  // }
} as const;

// ロケール対応のLink、redirect、usePathname、useRouter
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routingOptions);

export const proxy = createMiddleware(routingOptions);
```

> 最新のnext-intlのリリースでは、`requestLocale`と`setRequestLocale`は非推奨とされ、Next.jsの`next/root-params`が推奨されています。どちらも引き続き動作し、テンプレートではこれらを使っています。

</Step>
<Step number={3} title="next.config.tsでプラグインを登録する">

このプラグインは、リクエスト設定がどこにあるかをnext-intlに伝えます。パスを指定しない場合は、`i18n/request.ts`または`src/i18n/request.ts`を探します。

```ts fileName="next.config.ts"
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n.ts");

const nextConfig: NextConfig = {};

export default withNextIntl(nextConfig);
```

</Step>
<Step number={4} title="proxy.ts（createMiddleware）でロケールをルーティングする">

Next.js 16では`middleware.ts`が非推奨となり、`proxy.ts`に置き換わりました。このファイルは`proxy`という名前の関数か、default exportの関数をexportする必要があります。`src/i18n.ts`からexportされる`proxy`は`createMiddleware`で作られたものです。URLのプレフィックス、`NEXT_LOCALE` cookie、`Accept-Language`ヘッダー、デフォルトロケールの順にロケールを決め、リクエストをそのロケールへルーティングします。Next.js 15では、同じコードを`middleware.ts`に置いてください。

```ts fileName="src/proxy.ts"
import { proxy } from "@/i18n";

export default proxy;

export const config = {
  // APIルート、Next.jsの内部処理、拡張子付きのファイルを除外
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
```

</Step>
<Step number={5} title="[locale]レイアウトを追加する">

すべてのルートは`app/[locale]`の下に置くため、ロケールごとに独自のURLセグメント（`/about`、`/fr/about`）が割り当てられます。レイアウトは`<html>`に`lang`と`dir`を設定し、すべてのロケールをプリレンダリングします。

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import { isRTL, locales } from "@/i18n";

// ビルド時にすべてのロケールをプリレンダリング
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // 静的レンダリング時にgetTranslations()が使うロケールを伝える
  setRequestLocale(locale);

  return (
    <html lang={locale} dir={isRTL(locale) ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
```

</Step>
<Step number={6} title="翻訳ファイルを作成する">

ロケールと名前空間ごとに1つのJSONファイルを用意すると、各ページは使うものだけを読み込めます。

<Tabs group="locale">
 <Tab value='en' label='英語'>

```json fileName="locales/en/common.json"
{
  "welcome": "Welcome",
  "greeting": "Hello, world!"
}
```

 </Tab>
 <Tab value='fr' label='フランス語'>

```json fileName="locales/fr/common.json"
{
  "welcome": "Bienvenue",
  "greeting": "Bonjour le monde!"
}
```

 </Tab>
</Tabs>

<Tabs group="locale">
 <Tab value='en' label='英語'>

```json fileName="locales/en/about.json"
{
  "title": "About",
  "description": "About page description",
  "counter": {
    "label": "Counter",
    "increment": "Increment"
  }
}
```

 </Tab>
 <Tab value='fr' label='フランス語'>

```json fileName="locales/fr/about.json"
{
  "title": "À propos",
  "description": "Description de la page À propos",
  "counter": {
    "label": "Compteur",
    "increment": "Incrémenter"
  }
}
```

 </Tab>
</Tabs>

</Step>
<Step number={7} title="NextIntlClientProviderで必要なメッセージだけを送る">

クライアントコンポーネントは`NextIntlClientProvider`からメッセージを読み取ります。providerをサーバーコンポーネントからレンダリングし、`messages`を省略すると、providerはリクエスト設定からメッセージを取得します。つまり、すべての名前空間がブラウザに送られます。代わりに`pick`でサブセットを渡しましょう。サーバーコンポーネントにはproviderは不要です。

```tsx fileName="src/app/[locale]/about/layout.tsx"
import pick from "lodash/pick";
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";

export default async function AboutLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = await getMessages();

  // このルートのクライアントコンポーネントが使う名前空間だけ
  const clientMessages = pick(messages, ["common", "about"]);

  return (
    <NextIntlClientProvider locale={locale} messages={clientMessages}>
      {children}
    </NextIntlClientProvider>
  );
}
```

</Step>
<Step number={8} title="useTranslationsとgetTranslationsの使い分け">

この2つのAPIは同じ`t`関数を返します。コンポーネントに合ったほうを使いましょう：

- `getTranslations`（`next-intl/server`から）は非同期です。ページやレイアウトなどの非同期サーバーコンポーネント、`generateMetadata`、Server Actionsで使います。
- `useTranslations`（`next-intl`から）はフックです。`NextIntlClientProvider`内のクライアントコンポーネントと、非同期ではないサーバーコンポーネントで使います。

`getFormatter`と`useFormatter`も同じように使い分けます。

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getFormatter, getTranslations } from "next-intl/server";
import ClientComponent from "@/components/ClientComponent";
import ServerComponent from "@/components/ServerComponent";

export default async function AboutPage() {
  const tAbout = await getTranslations("about");
  const tCounter = await getTranslations("about.counter");
  const format = await getFormatter();

  return (
    <main>
      <h1>{tAbout("title")}</h1>
      <ClientComponent />
      <ServerComponent
        formattedCount={format.number(0)}
        label={tCounter("label")}
        increment={tCounter("increment")}
      />
    </main>
  );
}
```

```tsx fileName="src/components/ClientComponent.tsx"
"use client";

import { useState } from "react";
import { useFormatter, useTranslations } from "next-intl";

const ClientComponent = () => {
  // NextIntlClientProviderから読み取り、ネストされたキーにスコープを絞る
  const t = useTranslations("about.counter");
  const format = useFormatter();
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>{format.number(count)}</p>
      <button aria-label={t("label")} onClick={() => setCount((c) => c + 1)}>
        {t("increment")}
      </button>
    </div>
  );
};

export default ClientComponent;
```

```tsx fileName="src/components/ServerComponent.tsx"
// 翻訳済みの文字列を受け取るので、next-intlのimportは不要
type ServerComponentProps = {
  formattedCount: string;
  label: string;
  increment: string;
};

const ServerComponent = ({
  formattedCount,
  label,
  increment,
}: ServerComponentProps) => (
  <div>
    <p>{formattedCount}</p>
    <button aria-label={label}>{increment}</button>
  </div>
);

export default ServerComponent;
```

テンプレートでは`ServerComponent`に文字列をpropsとして渡しています。このコンポーネントは非同期ではないので、自分で`useTranslations("about.counter")`を呼び出すこともできます。

</Step>
<Step number={9} title="言語切り替えとローカライズされたリンクを追加する" isOptional={true}>

言語切り替えコンポーネントは、別のロケールの同じパスへリンクし、選択を`NEXT_LOCALE` cookieに保存します。

```tsx fileName="src/components/LocaleSwitcher.tsx"
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { defaultLocale, getCookie, type Locale, locales } from "@/i18n";

const getLocaleLabel = (locale: Locale): string => {
  try {
    const displayNames = new Intl.DisplayNames([locale], { type: "language" });
    return displayNames.of(locale) ?? locale.toUpperCase();
  } catch {
    return locale.toUpperCase();
  }
};

export default function LocaleSwitcher() {
  const activeLocale = useLocale();
  const pathname = usePathname();

  // ロケールのプレフィックスを取り除いてベースパスを得る
  const getBasePath = (path: string) => {
    for (const locale of locales) {
      if (path.startsWith(`/${locale}`)) {
        return path.slice(locale.length + 1) || "/";
      }
    }
    return path;
  };

  const basePath = getBasePath(pathname);

  return (
    <nav aria-label="言語セレクター">
      {(locales as readonly Locale[]).map((locale) => {
        const href =
          locale === defaultLocale ? basePath : `/${locale}${basePath}`;
        return (
          <Link
            key={locale}
            href={href}
            aria-current={locale === activeLocale ? "page" : undefined}
            onClick={() => {
              document.cookie = getCookie(locale);
            }}
          >
            {getLocaleLabel(locale)}
          </Link>
        );
      })}
    </nav>
  );
}
```

ページ内のリンクには、`src/i18n.ts`の`createNavigation`が返す`Link`を使います。アクティブなロケールのプレフィックスを自動で付けてくれます：

```tsx fileName="src/components/AboutLink.tsx"
import { useTranslations } from "next-intl";
import { Link } from "@/i18n";

export const AboutLink = () => {
  const t = useTranslations("about");

  return <Link href="/about">{t("title")}</Link>;
};
```

</Step>
<Step number={10} title="Server Actionsでロケールを読み取る" isOptional={true}>

`next-intl/server`の`getLocale`はServer ActionsやRoute Handlersでも動作します。たとえばメールのテンプレートを選ぶときに使えます。

```ts fileName="src/app/actions/contact.ts"
"use server";

import { getLocale } from "next-intl/server";

export async function handleContactForm(formData: FormData) {
  const locale = await getLocale();

  console.log(`Contact form received in locale ${locale}`);
}
```

</Step>
<Step number={11} title="メタデータ、sitemap、robots.txtをローカライズする" isOptional={true}>

検索エンジンには、翻訳されたタイトルと説明に加えて、ページのすべてのロケール版を指す`hreflang`の代替リンクが必要です。

```tsx fileName="src/app/[locale]/about/layout.tsx"
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locales, localizedPath } from "@/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });

  const url = "/about";
  const languages = Object.fromEntries(
    locales.map((locale) => [locale, localizedPath(locale, url)])
  );

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: localizedPath(locale, url),
      languages: { ...languages, "x-default": url },
    },
  };
}

// ... ステップ7のAboutLayout
```

sitemapには各ページを1回だけ載せ、ロケール版を代替リンクとして添えます：

```tsx fileName="src/app/sitemap.ts"
import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/i18n";

const origin = "https://example.com";

const formatterLocalizedPath = (locale: string, path: string) =>
  locale === defaultLocale ? `${origin}${path}` : `${origin}/${locale}${path}`;

// { en: "https://example.com/about", fr: "https://example.com/fr/about", ..., "x-default": ... }
const getLocalizedMap = (path: string) =>
  Object.fromEntries([
    ...locales.map((locale) => [locale, formatterLocalizedPath(locale, path)]),
    ["x-default", formatterLocalizedPath(defaultLocale, path)],
  ]);

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/about"].map((path) => ({
    url: formatterLocalizedPath(defaultLocale, path),
    lastModified: new Date(),
    alternates: { languages: getLocalizedMap(path) },
  }));
}
```

`robots.txt`では、デフォルトロケールだけでなく、すべてのロケールでプライベートなルートをブロックする必要があります：

```tsx fileName="src/app/robots.ts"
import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/i18n";

const origin = "https://example.com";

// /admin, /fr/admin, /es/admin
const withAllLocales = (path: string) => [
  path,
  ...locales
    .filter((locale) => locale !== defaultLocale)
    .map((locale) => `/${locale}${path}`),
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/"],
      disallow: [...withAllLocales("/dashboard"), ...withAllLocales("/admin")],
    },
    host: origin,
    sitemap: `${origin}/sitemap.xml`,
  };
}
```

</Step>
<Step number={12} title="キーに型を付ける" isOptional={true}>

next-intlの`AppConfig`を拡張すると、キーの自動補完と型エラーが得られます：

```ts fileName="global.ts"
import type { locales } from "@/i18n";

type Messages = {
  common: typeof import("./locales/en/common.json");
  home: typeof import("./locales/en/home.json");
  about: typeof import("./locales/en/about.json");
};

declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof locales)[number];
    Messages: Messages;
  }
}
```

新しいJSONファイルを追加するたびに、`loadMessages`とこの型の両方に追加する必要があります。

</Step>
</Steps>

## ベンチマークから見たnext-intl

[Next.jsベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/nextjs.md)は、10ページ・10ロケールの同じアプリを各構成（`next-intl` 4.14.2）で構築し、ブラウザに送られるものを計測しています。

- [Next.jsベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

主な数値（gzip）：

| 構成                                  | ライブラリサイズ | ページ JS 平均 | 他ロケールの漏れ | 他ページの漏れ |
| :------------------------------------ | ---------------: | -------------: | ---------------: | -------------: |
| ベース (i18n なし)                    |                - |       141.0 KB |             0.0% |           0.0% |
| `next-intl`                           |          14.7 KB |       153.6 KB |             4.2% |          89.8% |
| `@intlayer/next-intl` (compat)        |           8.0 KB |       148.7 KB |             0.0% |           0.0% |
| `next-intlayer` (ネイティブ Intlayer) |           5.5 KB |       141.3 KB |             0.0% |           0.0% |

- 共有レイアウトですべてのメッセージを読み込むと、ブラウザに送られる翻訳コンテンツの約89.8%が他のページのものになります。ルートごとの`pick`（ステップ7）でこれを取り除けますが、名前空間のリストは手作業で最新に保つ必要があります。
- `next-intl`のランタイムは各ページに約14.7 KBを追加します。

> すでにnext-intlを使っているなら、[`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/next-intl.md) compatアダプターが`useTranslations`、`getTranslations`、`useFormatter`、`next-intl/navigation`をそのまま残し、その下のランタイムを置き換えます。必要なのは`npx intlayer init`と`next.config.ts`のプラグイン1つだけです。ベンチマークでは8.0 KB、漏れ0%でした。

- [`@intlayer/next-intl` compatアダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/next-intl.md)

## よくある質問

<FAQ>

<Question title="next-intlはNext.js 16とproxy.tsで動作しますか？">

はい。Next.js 16では`middleware.ts`が非推奨となり、`proxy.ts`に置き換わりました。`createMiddleware`で作ったミドルウェアを、default exportまたは`proxy`という名前の関数として`src/proxy.ts`からexportし、`matcher`はそのまま使ってください。

</Question>

<Question title="NextIntlClientProviderは必要ですか？">

`useTranslations`や`useFormatter`などのnext-intlのフックを呼び出すクライアントコンポーネントにだけ必要です。サーバーコンポーネントはリクエスト設定を直接読み取ります。`messages` propを渡さずにサーバーコンポーネントからレンダリングすると、providerはリクエストのすべてのメッセージを転送するため、使う名前空間を`pick`して渡してください。

</Question>

<Question title="useTranslationsとgetTranslationsのどちらを使うべきですか？">

非同期サーバーコンポーネント、`generateMetadata`、Server Actionsでは`getTranslations`を使います。クライアントコンポーネントと、非同期ではないサーバーコンポーネントでは`useTranslations`を使います。

</Question>

<Question title="ページに必要なメッセージだけを読み込むには？">

JSONを名前空間に分割し、ルートが使う名前空間だけを`pick`で`NextIntlClientProvider`に渡します。これをしない場合、ベンチマークではブラウザに送られるコンテンツの約89.8%が他のページのものでした。

</Question>

<Question title="next-intlとnext-i18next、どちらを選ぶべきですか？">

どちらもApp Routerで動作します。next-intlはICUメッセージを使い、next-i18nextはi18nextのフォーマットとプラグインを使います。[next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/next-i18next_vs_next-intl_vs_intlayer.md)の比較では、バンドルサイズ、型、サーバーコンポーネントを取り上げています。

</Question>

</FAQ>

## さらに詳しく

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/next-i18next_vs_next-intl_vs_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/next-intl_vs_intlayer-next-intl.md)
- [Next.jsでnext-i18nextをセットアップする](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/i18n_using_next-i18next.md)
- [Next.js 16でIntlayerを使う](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_16.md)
- [国際化とSEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/internationalization_and_SEO.md)
- [i18nベンチマークスイート](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md)
- [JavaScript i18nの歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)
