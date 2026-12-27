---
createdAt: 2026-09-09
updatedAt: 2026-12-26
priority: 9
title: "Remix 3 i18n - アプリを多言語化するための完全ガイド"
description: "Remix 3 に Intlayer を導入：ルーターミドルウェアでのロケール検出、翻訳済みのルートハンドラーとビュー、ローカライズされた URL。"
keywords:
  - 国際化
  - ドキュメント
  - Intlayer
  - Remix 3
  - Remix
  - JavaScript
  - TypeScript
  - Web 標準
slugs:
  - doc
  - environment
  - remix-3
applicationTemplate: https://github.com/aymericzip/intlayer-remix-3-template
applicationShowcase: https://remix-3.intlayer.org
history:
  - version: 9.12.0
    date: 2026-12-12
    changes: "ローカライズされたリンクを追加：`localizeHref`、`localize(redirect)`、`remix-intlayer` の JSX ランタイム"
  - version: 9.5.5
    date: 2026-09-19
    changes: "remix-intlayer ミドルウェアとフックの使用"
  - version: 9.5.0
    date: 2026-09-09
    changes: "Remix 3 用の初期ドキュメント"
author: aymericzip
---

# Intlayer を使用して Remix 3 Web サイトを翻訳する

**Intlayer** で **Remix 3** アプリの i18n を設定します。ロケール対応ルーティング、型安全なコンテンツ宣言、サーバーレンダリングされる JSX コンポーネントを、Node.js、Bun、Deno、Cloudflare Workers で利用できます。

## Remix 3 とは？

**Remix 3** は、**Web 標準のみの上に構築された、コンポーザブルでランタイム非依存の Web フレームワーク**です。特定のバンドラーや独自のサーバー API に縛られず、単一目的のパッケージとして配布されます:

- **`remix/fetch-router`** (または `remix/router`): Fetch API (`Request` および `Response`) に基づく軽量で標準準拠のルーティング。
- **`remix/component`**: JSX コンポーネントモデル (`jsxImportSource: "remix/component"`)。コンポーネントは Handle を受け取りレンダー関数を返すセットアップ関数であり、React に似ていますが状態はプレーンな JavaScript クロージャ内に保持されます。
- **`remix/middleware/render`**: 各リクエストに `context.render(<Page />)` を登録し、JSX ツリーを HTML `Response` としてストリーミングします。
- **`remix/node-fetch-server`**: Bun、Deno、およびエッジランタイムをネイティブサポートする Node.js 用サーバーアダプター。
- **`remix/cookie`**: 暗号学的に安全な Cookie の解析とシリアル化。

**`remix-intlayer`** は、ロケールミドルウェアと、Remix のリクエストコンテキストにバインドされた `react-intlayer` の `useIntlayer` / `useDictionary` / `useLocale` フックを追加します。**Intlayer** により、コンパイル時の安全性、AI による自動翻訳、オーバーヘッドのないサーバーレンダリング、ロケールルーティングが得られます。

## 目次

<TOC/>

## 他の選択肢ではなく Intlayer を選ぶ理由

`i18next` や自作の翻訳ローダーと比べて、Intlayer は次を提供します:

<AccordionGroup>
<Accordion header="Remix 3 と Web 標準の完全なサポート">

`remix-intlayer` は、Web 標準（`Request`、`Response`、`Headers`、`URL`）に基づくミドルウェアとして Remix 3 の Fetch ルーターに組み込まれます。URL パス、Cookie、`Accept-Language` ヘッダーからロケールを読み取り、ハンドラー、ビュー、`remix/component` コンポーネントに公開するため、値を引き回す必要も特定のランタイムに縛られることもありません。

</Accordion>
<Accordion header="型安全なコンテンツ宣言">

緩い JSON キーや、キー欠落による実行時クラッシュはありません。TypeScript が宣言されたすべてのロケールをチェックし、翻訳の欠落や不正をビルド時に警告します。

![home.content.ts の TypeScript エラー: en の翻訳がありません](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

</Accordion>
<Accordion header="サーバー上でのバンドルオーバーヘッドゼロ">

Remix 3 は JSX をサーバーでレンダリングして HTML をストリーミングするため、出力に含まれるのは要求されたロケールのテキストだけです。コンポーネントが `clientEntry` に指定されない限り、ハイドレーションバンドルや翻訳カタログは不要です。

</Accordion>
<Accordion header="AI エージェントと自動化に対応">

コンテンツ宣言（`.content.ts`）はルートのロジックの隣に置かれるため、大規模言語モデル（LLM）に必要なコンテキストが減ります。`intlayer fill` と `intlayer test` により、自分の AI プロバイダーの料金で CI/CD 上の翻訳を自動化できます。

</Accordion>
<Accordion header="ビジュアルエディターと Intlayer Studio">

セルフホストの[ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)と [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md) により、開発者でない編集者、翻訳者、コピーライターがコードを再デプロイせずに文言を更新できます。

![ビジュアルエディタ：アプリ上で選択したテキストと、サイドパネルに表示された英語、フランス語、スペイン語の値](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## ステップバイステップガイド

<Tabs defaultTab="code">
  <Tab label="コード" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-remix-3-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Intlayer を使用してアプリケーションを国際化する方法"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="デモ" value="demo">

<iframe
  src="https://remix-3.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo Intlayer Remix 3 テンプレート"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

GitHub の [アプリケーションテンプレート](https://github.com/aymericzip/intlayer-remix-3-template) をご覧ください。

<Steps>
<Step number={1} title="依存関係のインストール">

お好みのパッケージマネージャーを使用して、`intlayer`、`remix-intlayer`、および `remix`（バージョン 3）をインストールします:

```bash packageManager="npm"
npm install intlayer remix-intlayer remix
```

```bash packageManager="pnpm"
pnpm add intlayer remix-intlayer remix
```

```bash packageManager="yarn"
yarn add intlayer remix-intlayer remix
```

```bash packageManager="bun"
bun add intlayer remix-intlayer remix
```

- **`intlayer`**: 設定管理、辞書宣言 (`t()`, `Dictionary`)、CLI ツール、およびランタイムインタープリターを提供するコア国際化エンジン。
- **`remix-intlayer`**: Remix 3 統合: 各リクエストのロケールを解決する `intlayer()` ルーターミドルウェア、およびそれ以降の任意の場所で読み取る `useIntlayer`、`useDictionary`、`useLocale` フック。
- **`remix`**: `remix/router`、`remix/routes`、`remix/component`、`remix/middleware/render`、および `remix/node-fetch-server` をエクスポートする統合 Remix 3 フレームワークパッケージ。

</Step>
<Step number={2} title="Intlayer の設定">

### アーキテクチャ

`intlayer()` は `createRouter()` で `render()` より前に登録します。ルーターがマッチする前にロケールプレフィックスを取り除くため、`src/routes.ts` では各ルートを `:locale` セグメントなしで一度だけ宣言します。リクエストの残りは `AsyncLocalStorage` スコープ内で実行されるので、`useIntlayer` / `useLocale` は引数なしでロケールを読み取れます。コンテンツ宣言は `src/` 内のビューの隣に置きます:

```bash
.
├── src
│   ├── home.content.ts               # Home page content declaration
│   ├── router.tsx                    # createRouter() with the intlayer() and render() middleware
│   ├── routes.ts                     # Type-safe routes, declared once without locale segment
│   ├── server.ts                     # fetch handler (Node.js, Bun, Deno, Cloudflare Workers)
│   └── views
│       ├── document.tsx              # HTML shell setting <html lang dir> from the locale
│       └── home.tsx                  # Localized page using useIntlayer / useLocale
├── intlayer.config.ts
├── package.json
└── tsconfig.json
```

### 設定

プロジェクトのルートに `intlayer.config.ts` を作成し、サポートする言語と国際化設定を宣言します。

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.JAPANESE,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.mjs" codeFormat="esm"
import { Locales } from "intlayer";

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.JAPANESE,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.cjs" codeFormat="commonjs"
const { Locales } = require("intlayer");

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.JAPANESE,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

module.exports = config;
```

> その他の設定オプションについては、[設定ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md) を参照してください。

- [設定ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)

</Step>
<Step number={3} title="多言語コンテンツの宣言">

`.content.ts` ファイルでローカライズされたコンテンツを宣言します。

```typescript fileName="src/home.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      ja: "Remix 3 へようこそ",
      en: "Welcome to Remix 3",
      fr: "Bienvenue sur Remix 3",
      es: "Bienvenido a Remix 3",
    }),
    description: t({
      ja: "ネイティブ i18n 機能を備えた Web 標準準拠のコンポーザブルアプリケーション。",
      en: "A composable, web-standard application with native i18n.",
      fr: "Une application composable basée sur les standards web avec i18n native.",
      es: "Una aplicación componible basada en estándares web con i18n nativa.",
    }),
    switchLanguage: t({
      ja: "言語を切り替える:",
      en: "Switch language:",
      fr: "Changer de langue :",
      es: "Cambiar idioma:",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

> Intlayer は JSON、YAML、および CommonJS 形式もサポートしています。[コンテンツ宣言ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md) をご覧ください。

- [コンテンツ宣言ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)

![Home.tsx の useIntlayer で F12 を押すと、コンテンツファイル home.content.ts が開く](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

</Step>
<Step number={4} title="Intlayer 辞書のビルド">

辞書定義をコンパイルして TypeScript の型とランタイムレジストリを生成します。

```bash packageManager="npm"
npx intlayer build
```

```bash packageManager="pnpm"
pnpm dlx intlayer build
```

```bash packageManager="yarn"
yarn dlx intlayer build
```

```bash packageManager="bun"
bun x intlayer build
```

これにより、コンテンツが `.intlayer` アーティファクトディレクトリにコンパイルされ、TypeScript による完全な自動補完と高速な辞書参照が可能になります。

</Step>
<Step number={5} title="Intlayer ミドルウェアの追加">

Remix 3 は、`createRouter({ middleware: [...] })` を介して構成可能なミドルウェアパイプラインを提供します。

`remix-intlayer` は `intlayer()` ミドルウェアを提供します。これは `next-intlayer` と `vite-intlayer` のプロキシの Remix 版です。受信する各リクエストに対して:

1. `routing.mode`（デフォルトは `prefix-no-default`）に従って**ロケールをルーティングします**。ロケールプレフィックスのない URL は、そのロケールにプレフィックスが不要な場合を除き、検出されたロケール（保存用 Cookie `INTLAYER_LOCALE` またはカスタムヘッダー `x-intlayer-locale`、次に標準の `Accept-Language` ネゴシエーション、最後に `defaultLocale`）のローカライズ URL にリダイレクトされます。`/fr/about` のようなプレフィックス付き URL はフランス語として **`/about` ルートから**配信され、`/en/about` は `/about` にリダイレクトされ、`routing.rewrite` ルールは双方向に適用されます（`/fr/about` → `/fr/a-propos`）。`search-params` モードでは URL が `?locale=` としてロケールを持ちます。静的アセットと、`routing.domains` 構成でのロケールドメインは、他の連携と同じように処理されます。
2. **ロケールを解決し**、`locale`、`defaultLocale`、`availableLocales` を持つ `context.intlayer`（または `context.get(Intlayer)`）として Remix のリクエストコンテキストに格納します。
3. 設定された Cookie / ヘッダーで**ロケールを保持し**、以降のリクエストが同じロケールを解決できるようにします。

そのため、どのルーティングモードでもルートは `:locale` セグメントなしで一度だけ宣言します。リクエストの残りはリクエストコンテキストにバインドされた `AsyncLocalStorage` スコープ内で実行されるので、フックはルートハンドラー、ビュー、`remix/component` コンポーネントで引数なしでロケールを読み取ります:

```typescript
import { useIntlayer, useLocale } from "remix-intlayer";

// ミドルウェア以降の任意の場所
const { locale, availableLocales } = useLocale();
const { title } = useIntlayer("home");
```

`useIntlayer("home", "fr")` または `useIntlayer("faq", { item: 2 })` は1回の呼び出しでリクエストロケールを上書きし、`useDictionary(homeContent)` はキーの代わりにインポートされた辞書を読み取ります。リクエスト外ではフックはデフォルトロケールにフォールバックします。

> ミドルウェアはサーバー起動時に Intlayer 辞書も準備するため、`intlayer build` が実行されていなくてもレジストリが空になることはありません。

> `intlayer.config.ts` で `routing.enableProxy: false` を設定すると、ロケールの解決のみを維持し、ルーティングは自分で処理できます。`intlayer({ ignore })` は一致するリクエスト（例えば API のプレフィックス）をそのまま通し、`intlayer({ isDevServer })` はデフォルトの `enableProxy` 自動モードで保存されたロケールがリダイレクトを決定するかどうかを制御します。

</Step>
<Step number={6} title="型安全なルートの定義">

`remix/routes` の `route()` でアプリケーションのルートを定義します。ロケールセグメントなしで一度だけ宣言すれば、ミドルウェアがそこからすべての言語を配信します:

```typescript fileName="src/routes.ts" codeFormat={["typescript", "esm"]}
import { route } from "remix/routes";

export const routes = route({
  home: "/",
});
```

`route()` によりアプリケーション全体で型安全な URL 生成ができ、`getLocalizedPath` がそれにルーティングモードを適用します:

```typescript
import { getLocalizedPath } from "intlayer";

routes.home.href(); // "/"
getLocalizedPath(routes.home.href(), "fr"); // "/fr"
getLocalizedPath(routes.home.href(), "en"); // "/" (default locale)
```

</Step>
<Step number={7} title="JSX を使用したローカライズページのレンダリング">

Remix 3 は `remix/component` の JSX コンポーネントを使用して UI をレンダリングします。コンポーネントは `Handle` を受け取り**レンダー関数**を返す**セットアップ関数**です。セットアップはインスタンスごとに 1 回だけ実行され、レンダリングは更新ごとに実行され、props は `handle.props` を介して読み取られます。

ミドルウェアによって解決されたロケールから `<html lang="..." dir="...">` 属性を設定する共有 `Document` シェルから始めます:

```tsx fileName="src/views/document.tsx" codeFormat={["typescript", "esm"]}
import { getHTMLTextDir } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, RemixNode } from "remix/component";

type DocumentProps = {
  title: string;
  children?: RemixNode;
};

export const Document = (handle: Handle<DocumentProps>) => () => {
  const { title, children } = handle.props;
  const { locale } = useLocale();

  return (
    <html lang={locale} dir={getHTMLTextDir(locale)}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
      </head>
      <body>{children}</body>
    </html>
  );
};
```

次にホームページを作成します。`useIntlayer` でローカライズされた辞書を読み取り、手順 8 でルーターが渡す `pathname` prop から言語スイッチャーをレンダリングします:

```tsx fileName="src/views/home.tsx" codeFormat={["typescript", "esm"]}
import { getLocaleName, getLocalizedUrl, getPathWithoutLocale } from "intlayer";
import { useIntlayer, useLocale } from "remix-intlayer";
import type { Handle } from "remix/component";
import { Document } from "./document";

export const HomePage = (handle: Handle<{ pathname: string }>) => () => {
  const { locale, availableLocales } = useLocale();
  const home = useIntlayer("home");
  const pathWithoutLocale = getPathWithoutLocale(handle.props.pathname);

  return (
    <Document title={home.title}>
      <header>
        <nav aria-label="Languages">
          <span>{home.switchLanguage}</span>
          <ul>
            {availableLocales.map((localeItem) => {
              const isActive = localeItem === locale;

              return (
                <li key={localeItem} class="p-1">
                  <a
                    href={getLocalizedUrl(pathWithoutLocale, localeItem)}
                    hreflang={localeItem}
                    class={isActive ? "active" : undefined}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {getLocaleName(localeItem, locale)}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>
      <main>
        <h1>{home.title}</h1>
        <p>{home.description}</p>
      </main>
    </Document>
  );
};
```

> Remix JSX は React ではありません: `class` はそのまま記述され（`className` も使用可能）、再レンダリングは `handle.update()` で明示的にトリガーされます。補間された値は自動的にエスケープされます。Intlayer フックはリクエストスコープを読み取るプレーンな関数であるため、セットアップ関数またはレンダリング関数のどちらからでも呼び出すことができます。

</Step>
<Step number={8} title="ルーターとサーバーの接続">

Intlayer ミドルウェアの横に `remix/middleware/render` の `render()` ミドルウェアを追加します。各リクエストに `context.render(node, init)` が組み込まれ、JSX ツリーを HTML `Response` にストリーミングします (先頭に `<!DOCTYPE html>` を付加し、`Content-Type` ヘッダーを設定します)。

```tsx fileName="src/router.tsx" codeFormat={["typescript", "esm"]}
import { intlayer } from "remix-intlayer";
import { render } from "remix/middleware/render";
import { createRouter } from "remix/router";
import { routes } from "./routes";
import { HomePage } from "./views/home";

// 1. Initialize router with Intlayer + render middleware
export const router = createRouter({
  middleware: [intlayer(), render()],
});

// 2. Map route handlers: `/`, `/fr`, `/es`… → `home`
router.map(routes, {
  actions: {
    home(context) {
      return context.render(<HomePage pathname={context.url.pathname} />);
    },
  },
});
```

> `context.render` は第2引数としてオプションの `ResponseInit` を受け入れます（例: `context.render(<NotFoundPage />, { status: 404 })`）。解決されたロケールは、`Response.json` ペイロードを作成する場合などに、ハンドラーから `context.intlayer.locale` としてアクセスできます。

最後に、標準の `fetch` ハンドラーを介してルーターを公開します。同じルーターが Node.js、Bun、Deno、および Cloudflare Workers 上で動作します。

```typescript fileName="src/server.ts" codeFormat={["typescript", "esm"]}
import * as http from "node:http";
import { createRequestListener } from "remix/node-fetch-server";
import { router } from "./router";

const PORT = Number(process.env.PORT || 3000);

// Node.js
if (!process.versions.bun) {
  const server = http.createServer(
    createRequestListener((request) => router.fetch(request))
  );

  server.listen(PORT, () => {
    console.log(`サーバーが http://localhost:${PORT} で起動しました`);
  });
}

// Bun / Deno / Cloudflare Workers
export default {
  port: PORT,
  fetch(request: Request) {
    return router.fetch(request);
  },
};
```

</Step>
<Step number={9} title="国際化されたリンク" isOptional={true}>

ミドルウェアはフランス語の訪問者を `/about` から `/fr/about` へリダイレクトします。ローカライズされた URL に直接リンクすれば、リダイレクトが不要になり、検索エンジンにも正しい URL が伝わります。このコンポーネントは、リクエストのロケールに合わせて `href` をローカライズします。

```tsx fileName="src/views/localized-link.tsx" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, Props } from "remix/component";

export const LocalizedLink =
  (handle: Handle<Props<"a"> & { href: string }>) => () => {
    const { locale } = useLocale();

    return (
      <a {...handle.props} href={localizeHref(handle.props.href, locale)} />
    );
  };
```

外部リンク、相対パス（`#faq`、`../`）、ファイル（`/logo.png`）はそのまま残ります。

<Tabs group="localized-link">
  <Tab label="コンポーネント" value="component">

ルートハンドラーでも同じ方法でリダイレクト先をローカライズします。以下の関数では、`localizedRedirect("/about")` は `/fr/about` へリダイレクトします。

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = (
  location: string,
  init?: ResponseInit | number
) => {
  const { locale } = useLocale();

  return redirect(localizeHref(location, locale), init);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

ルートハンドラーで `redirect`（`remix/response/redirect`）を `localize` でラップします。`localizedRedirect("/about")` は `/fr/about` へリダイレクトします。

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localize } from "remix-intlayer/navigation";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = localize(redirect);
```

- 別のロケールへリダイレクトするには `locale` を渡します。`localize(redirect, { locale: "es" })("/about")` は `/es/about` へリダイレクトします。

  </Tab>
  <Tab label="プラグイン" value="plugin">

JSX の import ソースを `remix/component` から `remix-intlayer` に変更します。ビューの `<a>` 要素はレンダリング時にローカライズされ、`LocalizedLink` なしで `<a href="/about">` は `/fr/about` に移動します。

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "remix-intlayer"
  }
}
```

プラグインでは、リンクはリクエストの言語に従います。言語切り替えのように別の言語へのリンクは、`hreflang` でその言語を指定します。`<a href="/about" hreflang="es">` は `/es/about` に移動します。リダイレクトには `localize(redirect)` を使ってください（前のタブ）。

  </Tab>
</Tabs>

</Step>
<Step number={10} title="翻訳の監査と自動補完">

Intlayer は不足している翻訳を監査し、AI を使用して自動補完するための CLI を提供します。

```bash packageManager="npm"
# 不足している翻訳を監査
npx intlayer test

# AI を使用して不足している翻訳を自動補完
npx intlayer fill
```

```bash packageManager="pnpm"
# 不足している翻訳を監査
pnpm dlx intlayer test

# AI を使用して不足している翻訳を自動補完
pnpm dlx intlayer fill
```

```bash packageManager="yarn"
# 不足している翻訳を監査
yarn dlx intlayer test

# AI を使用して不足している翻訳を自動補完
yarn dlx intlayer fill
```

```bash packageManager="bun"
# 不足している翻訳を監査
bun x intlayer test

# AI を使用して不足している翻訳を自動補完
bun x intlayer fill
```

</Step>
</Steps>

## TypeScript 設定

JSX を `remix/component` ランタイムに向け、`tsconfig.json` に生成された `.intlayer` の型が含まれていることを確認してください。

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "moduleResolution": "Bundler",
    "module": "ESNext",
    "target": "ESNext",
    "jsx": "react-jsx",
    "jsxImportSource": "remix/component",
    "skipLibCheck": true,
    "strict": true
  },
  "include": ["src/**/*", ".intlayer/**/*.ts"]
}
```

> `jsxImportSource: "remix/component"` により、`<HomePage />` は React ではなく Remix の `createElement` に解決されます。

## 結論

Remix 3 と Intlayer により、オープンな Web 標準に基づく、軽量で完全に型付けされ、ランタイム間で移植できるスタックが手に入ります。ローカライズしたマーケティングページから、グローバルに分散しエッジでレンダリングするサービスまで対応します。

## よくある質問

<FAQ>

<Question title="Remix 3 でユーザーの言語を検出するにはどうすればよいですか？">

`createRouter()` で `render()` より前に `intlayer()` を登録します。デフォルトのルーティングモードでは、まず URL プレフィックスを使います。プレフィックスがない場合は、保存されたロケール（`INTLAYER_LOCALE` cookie または `x-intlayer-locale` ヘッダー）、次に `Accept-Language`、最後に `defaultLocale` を参照します。結果はリクエスト内のどこでも `useLocale()` で、handler では `context.intlayer.locale` で読み取れます。

</Question>

<Question title="Remix 3 アプリに hreflang タグを追加するにはどうすればよいですか？">

document コンポーネントの `<head>` で、ロケールごとに `<link rel="alternate">` を 1 つレンダリングします。`intlayer` の `getMultilingualUrls` は、宣言されたすべてのロケールについてパスのローカライズ URL を返します：

```tsx
{
  Object.entries(getMultilingualUrls(pathWithoutLocale)).map(([lang, url]) => (
    <link rel="alternate" hreflang={lang} href={url} />
  ));
}
```

検索エンジンは絶対 URL の `hreflang` リンクを期待するため、各 URL の前にサイトの origin を付けてください。

</Question>

<Question title="Intlayer は Cloudflare Workers や Bun 上の Remix 3 で動作しますか？">

はい。`remix-intlayer` は Fetch router の middleware なので、同じ router が Node.js、Bun、Deno、Cloudflare Workers で動作します。リクエストのロケールは `node:async_hooks` の `AsyncLocalStorage` に保持します。Cloudflare Workers では、このモジュールを使えるように Wrangler 設定で `nodejs_compat` 互換フラグを有効にしてください。

</Question>

</FAQ>
