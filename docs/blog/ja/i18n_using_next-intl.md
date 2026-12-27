---
createdAt: 2025-11-01
updatedAt: 2026-12-25
priority: 9
title: "Next.js 16でnext-intlを使う：App Routerセットアップガイド"
description: "Next.js 16でnext/root-paramsとproxy.tsを使ってnext-intlをセットアップし、Next.js 14・15との違いを確認して、Intlayerで翻訳を自動化します。"
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - next/root-params
  - setRequestLocale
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

Next.js 16.3以降、next-intlは`next/root-params`からロケールを読み取ります。`setRequestLocale`がなくてもページは静的なままです。前半でその設定を行い、後半では同じアプリのコンテンツをIntlayerが抽出して翻訳します。

## 目次

<TOC/>

## Next.jsのバージョンによる違い

| Next.js    | ルーティングファイル | next-intlがロケールを読み取る方法   | ページを静的に保つには                                                       |
| :--------- | :------------------- | :---------------------------------- | :--------------------------------------------------------------------------- |
| 16.3+      | `proxy.ts`           | `next/root-params`                  | ルートレイアウトの`generateStaticParams`                                     |
| 16.0〜16.2 | `proxy.ts`           | `next/root-params`（フラグが必要）  | ルートレイアウトの`generateStaticParams`                                     |
| 15.5       | `middleware.ts`      | `next/root-params`（フラグが必要）  | ルートレイアウトの`generateStaticParams`                                     |
| 15.4以前   | `middleware.ts`      | `requestLocale`（middlewareが送信） | `generateStaticParams`に加え、すべてのレイアウトとページで`setRequestLocale` |

フラグは`next.config.ts`の`experimental: { rootParams: true }`です。`requestLocale`と`setRequestLocale`は新しいバージョンでも動作しますが、next-intlは現在これらをlegacyと位置づけています。

## パート1：next-intlをセットアップする

コーディングエージェントにセットアップを任せる場合は、このプロンプトを渡し、以下のステップで結果を確認してください。

```text
Set up next-intl in this Next.js App Router project.
- Locales: en, fr, es. Default: en, without a prefix in the URL.
- Check the installed Next.js version first. From 16.3, read the locale with
  next/root-params in src/i18n/request.ts and do not use setRequestLocale.
- Put the routing config in src/i18n/routing.ts, the middleware in src/proxy.ts
  (src/middleware.ts before Next.js 16) and the messages in messages/{locale}.json.
- Move the routes under src/app/[locale] and add generateStaticParams to its layout.
- Run the build: every page under [locale] must be static.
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

次にプラグインを登録します。`src/i18n/request.ts`は自動で検出されます。

```ts fileName="next.config.ts"
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

export default withNextIntl({});
```

</Step>
<Step number={2} title="ロケールとproxy.tsを宣言する">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr", "es"],
  defaultLocale: "en",
  localePrefix: "as-needed", // /about, /fr/about
});
```

proxyはロケールをURL、`NEXT_LOCALE` cookie、ブラウザの言語の順に決定します。

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
```

</Step>
<Step number={3} title="getRequestConfigでメッセージを読み込む">

ロケールごとにJSONファイルを1つ作成します。キーの第1階層がnamespaceです。

```json fileName="messages/en.json"
{
  "about": {
    "title": "About"
  }
}
```

これらを読み込むのがrequest configです。Next.jsのバージョンによって変わるのはこのファイルです。

<Tabs>
 <Tab value='root-params' label='Next.js 15.5以降'>

```ts fileName="src/i18n/request.ts"
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
  const requested = locale ?? (await rootParams.locale());

  if (!hasLocale(routing.locales, requested)) notFound();

  return {
    locale: requested,
    messages: (await import(`../../messages/${requested}.json`)).default,
  };
});
```

`rootParams.locale`の名前は`[locale]`フォルダに由来します。16.3より前では`rootParams`フラグを有効にしてください。有効にしないと、このimportでビルドが失敗します。

 </Tab>
 <Tab value='request-locale' label='Next.js 15.4以前'>

```ts fileName="src/i18n/request.ts"
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
```

すべてのレイアウトとページで、next-intlの他の関数より先に`setRequestLocale(locale)`を呼び出します。呼び忘れたページはリクエストごとにレンダリングされます。

 </Tab>
</Tabs>

</Step>
<Step number={4} title="ルートをapp/[locale]に移動する">

`[locale]/layout.tsx`は、`<html>`をレンダリングするルートレイアウトでなければなりません。そうでない場合、`locale`はroot paramになりません。

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";

export const generateStaticParams = () =>
  routing.locales.map((locale) => ({ locale }));

const LocaleLayout = async ({ children }: { children: ReactNode }) => (
  <html lang={await getLocale()}>
    <body>
      <NextIntlClientProvider>{children}</NextIntlClientProvider>
    </body>
  </html>
);

export default LocaleLayout;
```

`NextIntlClientProvider`は、他のページの分も含めてすべてのメッセージをブラウザに送ります。大きなアプリでは、ページに必要なnamespaceだけを入れた`messages` propを渡してください。

</Step>
<Step number={5} title="メッセージを読み取る：useTranslationsとgetTranslationsの使い分け">

| 場所                                              | API                                                     |
| :------------------------------------------------ | :------------------------------------------------------ |
| asyncのServer Components、`generateMetadata`      | `await getTranslations("about")`                        |
| Client Components、asyncではないServer Components | `useTranslations("about")`                              |
| Server Actions, Route Handlers                    | `await getTranslations({ locale, namespace: "about" })` |

Server ActionsとRoute Handlersにはroot paramsがないため、ロケールを自分で渡します。

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getTranslations } from "next-intl/server";

const AboutPage = async () => {
  const t = await getTranslations("about");

  return <h1>{t("title")}</h1>;
};

export default AboutPage;
```

</Step>
</Steps>

`next build`を実行して結果を確認します。各ページがロケールごとに1回、`●`付きで表示されていれば正常です。`ƒ`は、リクエストごとにレンダリングされることを示します。

`hreflang`、サイトマップ、`robots.txt`については、[国際化とSEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/internationalization_and_SEO.md)を参照してください。

- [国際化とSEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/internationalization_and_SEO.md)

## パート2：Intlayerでコンテンツを自動化する

next-intlはメッセージを表示します。キーを書き、文字列をJSONに移し、各ファイルを翻訳する作業は残ります。Intlayerは、`useTranslations`の呼び出しを置き換えずにその作業を引き受けます。

<Steps>
<Step number={1} title="intlayer initを実行する">

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

next-intlを検出し、次の4つを変更します。

| 対象                 | 変更内容                                                                                         |
| :------------------- | :----------------------------------------------------------------------------------------------- |
| パッケージ           | `intlayer`、`next-intlayer`、`@intlayer/next-intl`を追加し、`next-intl`を`devDependencies`に移動 |
| `next.config.ts`     | プラグインを`@intlayer/next-intl/plugin`からインポート                                           |
| `intlayer.config.ts` | 新規ファイル。ロケールとJSONメッセージのパスを含む                                               |
| 型、`.gitignore`     | 生成される`.intlayer`フォルダを追加                                                              |

コンポーネント、ルート、JSONファイルはそのままです。

</Step>
<Step number={2} title="ルーティングを確認する">

コード内の`next-intl`のimportには、[`@intlayer/next-intl`アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/next-intl.md)が応答します。`init`の後に確認する点は2つです。

- `intlayer.config.ts`で`routing.enableProxy`を`true`に設定します。`proxy.ts`はIntlayerを経由するようになり、この値が`false`の間は何もしません。
- アダプターはまだ`next/root-params`を読み取りません。静的に保つには、Next.js 15.4と同じように、レイアウトとページで`setRequestLocale`を呼び出してください。

- [`@intlayer/next-intl`アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/next-intl.md)

</Step>
<Step number={3} title="ハードコードされたテキストを抽出する">

通常のテキストでコンポーネントを書き、次を実行します。

```bash
npx intlayer extract -f src/components/Promo.tsx
```

テキストはコンテンツファイルに移り、コンポーネントはそこから読み取ります。

```tsx
// Before
<h2>Free shipping</h2>

// After
<h2>{content.freeShipping}</h2>
```

デフォルトでは、テキストはコンポーネントの隣の`.content.ts`ファイルに入ります。すべてをnext-intlのJSONファイルにまとめるには、[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)を追加します。

```ts fileName="intlayer.config.ts"
content: [
  { format: "next-intl", content: ({ locale }) => `/messages/${locale}.json` },
  { format: "next-intl", code: "src/**/*.tsx" },
],
```

- [コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)

</Step>
<Step number={4} title="またはコンパイラに任せる">

[Intlayerコンパイラ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)は、Next.jsのビルド中にテキストを抽出し、コンポーネントには手を加えません。`@intlayer/babel`をインストールして有効にします。

```ts fileName="intlayer.config.ts"
compiler: {
  enabled: true,
  saveComponents: false, // true rewrites the components, like extract
},
```

| やりたいこと                                      | 使うもの           |
| :------------------------------------------------ | :----------------- |
| 変更を1つずつ確認する、または既存アプリを整理する | `intlayer extract` |
| 通常のテキストを書き、キーを一切管理しない        | コンパイラ         |

- [Intlayerコンパイラ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)

</Step>
<Step number={5} title="不足している翻訳を埋める">

```bash
npx intlayer fill
```

`fill`は、`intlayer.config.ts`に設定したAIプロバイダーとキーで不足しているロケールを翻訳し、既存の翻訳は保持します。本番ビルドの前に実行してください。新しいコンテンツファイルにはデフォルトロケールしかなく、他のロケールが揃うまでTypeScriptがエラーにします。`npx intlayer test`は不足分を一覧表示するので、CIなどで使えます。

- [`fill`コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/fill.md)
- [`test`コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/test.md)

</Step>
<Step number={6} title="エディタとエージェントを設定する">

```bash
npx intlayer init vscode-extension
npx intlayer init skills
npx intlayer init mcp
```

[VS Code拡張機能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)は`useTranslations`と`getTranslations`を理解します。キーにホバーすると翻訳を確認でき、クリックするとメッセージが開き、行末のヒントからテキストを抽出できます。

[スキル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)と[MCPサーバー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)は、コーディングエージェントにIntlayerのドキュメントとコマンドを提供します。「料金ページを抽出して翻訳して」のように依頼できます。

- [VS Code拡張機能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)
- [エージェントスキル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)
- [MCPサーバー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)

</Step>
</Steps>

[next-intlテンプレート](https://github.com/aymericzip/next-intl-template)は、アダプター上で動く完全なアプリです。

## バンドルサイズ：next-intlとアダプター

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

`next-intl`の構成では、すべてのメッセージが共有レイアウトで読み込まれます。そのため、ページに送られるテキストの89.8%は他のページのものです。

## よくある質問

<FAQ>

<Question title="next-intlでsetRequestLocaleはまだ必要ですか？">

Next.js 16.3以降は、`src/i18n/request.ts`が`next/root-params`からロケールを読み取っていれば不要です。15.5から16.2では、先に`experimental.rootParams`を有効にしてください。それより古いバージョンでは、静的にしたいすべてのレイアウトとページで呼び出します。

</Question>

<Question title="next-intlはNext.js 16とproxy.tsで動作しますか？">

はい。Next.js 16では`middleware.ts`が`proxy.ts`に改名されました。ファイルの内容は変わりません。

</Question>

<Question title="NextIntlClientProviderは必要ですか？">

next-intlのフックを呼び出すClient Componentsにのみ必要です。Server Componentsはrequest configを直接読み取ります。

</Question>

<Question title="Intlayerを使うにはnext-intlのコードを書き直す必要がありますか？">

いいえ。`@intlayer/next-intl`は同じAPIを持つため、`useTranslations`と`getTranslations`の呼び出しはそのまま残ります。`useIntlayer`へはコンポーネント単位で移行しても、まったく移行しなくてもかまいません。

</Question>

<Question title="next-intlとnext-i18next、どちらを選ぶべきですか？">

どちらもApp Routerで動作します。next-intlはICUメッセージ、next-i18nextはi18nextの形式とプラグインを使います。[next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/next-i18next_vs_next-intl_vs_intlayer.md)を参照してください。

</Question>

</FAQ>

## さらに詳しく

- [next-intlからIntlayerへの移行](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_next-intl_to_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/next-intl_vs_intlayer-next-intl.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/next-i18next_vs_next-intl_vs_intlayer.md)
- [IntlayerとNext.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_16.md)
- [`intlayer init`リファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/init.md)
- [i18nベンチマークスイート](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md)
