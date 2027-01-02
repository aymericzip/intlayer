---
createdAt: 2026-04-02
updatedAt: 2026-12-26
priority: 8
title: "カスタムドメイン：ロケールごとにドメインを分ける"
description: Intlayerでのドメインベースのロケールルーティングを設定し、専用のホスト名から異なるロケールを提供する方法を学びます。
keywords:
  - カスタムドメイン
  - ドメインルーティング
  - ルーティング
  - 国際化
  - i18n
slugs:
  - doc
  - concept
  - custom_domains
history:
  - version: 9.4.0
    date: 2026-08-22
    changes: "routing.domains に基づいて getLocalizedUrl と getLocalizedPath の戻り値の型を絞り込み、ドメインを考慮した sitemap の alternates を出力します。"
  - version: 8.7.0
    date: 2026-04-03
    changes: "routing.domains設定によるドメインベースのロケールルーティングを追加。"
author: aymericzip
---

# カスタムドメイン

Intlayerはドメインベースのロケールルーティングをサポートしており、専用のホスト名から特定のロケールを提供できます。たとえば、中国の訪問者を `intlayer.org/zh` ではなく `intlayer.cn` に誘導できます。

## 仕組み

`routing` の `domains` マップは、各ロケールをホスト名に関連付けます。Intlayerはこのマップを次の2か所で使用します。

1. **URLの生成** (`getLocalizedUrl`): ターゲットのロケールが現在のページとは _異なる_ ドメインにある場合、絶対URLが返されます（例： `https://intlayer.cn/about`）。両方のドメインが一致する場合、相対URLが返されます（例： `/fr/about`）。
2. **サーバープロキシ**（Next.js & Vite）: 着信リクエストは、到着したドメインに基づいてリダイレクトまたはリライトされます。

### 排他的ドメイン vs 共有ドメイン

- **排他的ドメイン** - 1つのロケールのみがそのホスト名にマップされます（例： `zh → intlayer.cn`）。ドメイン自体がロケールを識別するため、パスにロケールプレフィックスは追加されません。 `https://intlayer.cn/about` は中国語のコンテンツを提供します。
- **共有ドメイン** - 複数のロケールが同じホスト名にマップされます（例： `en` と `fr` の両方が `intlayer.org` にマップされます）。通常のプレフィックスベースのルーティングが適用されます。 `intlayer.org/fr/about` はフランス語のコンテンツを提供します。

## 設定

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.CHINESE,
    ],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    domains: {
      // 共有ドメイン - enとfrはintlayer.orgでプレフィックスルーティングを使用
      en: "intlayer.org",
      // 排他的ドメイン - zhは独自のホスト名を持ち、/zh/プレフィックスは不要
      zh: "intlayer.cn",
    },
  },
};

export default config;
```

`domains` にリストされていないロケールは、ドメインの上書きなしで標準のプレフィックスルーティングを引き続き使用します。

## URLの生成

### 同一ドメインのロケール（相対URL）

```ts
// 現在のページ： intlayer.org/about
getLocalizedUrl("/about", "fr", { currentDomain: "intlayer.org" });
// → "/fr/about"

getLocalizedUrl("/about", "en", { currentDomain: "intlayer.org" });
// → "/about" （デフォルトのロケール、プレフィックスなし）
```

### ドメインをまたぐロケール（絶対URL）

```ts
// 現在のページ： intlayer.org/about
getLocalizedUrl("/about", "zh", { currentDomain: "intlayer.org" });
// → "https://intlayer.cn/about" （排他的ドメイン、/zh/プレフィックスなし）
```

### ロケール自身のドメインからの提供

```ts
// 現在のページ： intlayer.cn/about
getLocalizedUrl("/about", "zh", { currentDomain: "intlayer.cn" });
// → "/about" （すでに正しいドメイン上にある - 相対URL）

getLocalizedUrl("/about", "fr", { currentDomain: "intlayer.cn" });
// → "https://intlayer.org/fr/about" （intlayer.orgへのドメイン間リンク）
```

### 現在のドメインの自動検出

`currentDomain` はオプションです。省略した場合、 `getLocalizedUrl` は次の順序で解決します。

1. 絶対入力URLのホスト名（例： `https://intlayer.org/about` → `intlayer.org`）。
2. ブラウザ環境における `window.location.hostname`。
3. どちらも利用できない場合（SSR、静的生成）は、そのロケールのドメインの絶対URLが返されます。これが安全なフォールバックです。相対URLは信頼できません。専用ドメインを持つロケールのプレフィックスはすでに除去されているため、ページを配信しているドメイン上で誤ったロケールに解決されてしまいます。

```ts
// ブラウザ - window.location.hostname === 'intlayer.org'
getLocalizedUrl("/about", "zh");
// → "https://intlayer.cn/about" （windowから自動検出）

// 絶対URLから - ドメインを自動検出
getLocalizedUrl("https://intlayer.org/about", "zh");
// → "https://intlayer.cn/about"
```

### ドメインを使用した `getMultilingualUrls`

`getMultilingualUrls` はすべてのロケールに対して `getLocalizedUrl` を呼び出すため、呼び出し元のドメインに応じて相対URLと絶対URLが混在して生成されます。

```ts
// currentDomain: 'intlayer.org'
getMultilingualUrls("/about", { currentDomain: "intlayer.org" });
// {
//   en: "/about",
//   fr: "/fr/about",
//   es: "/es/about",
//   zh: "https://intlayer.cn/about",
// }
```

これらの絶対URLは、SEO用の `<link rel="alternate" hreflang="...">` タグですぐに使用できます。

## 型推論

`routing.domains` は生成されたモジュール拡張にシリアライズされるため、
`getLocalizedUrl` と `getLocalizedPath` は、ドメインルーティングされたロケールが解決する正確な
URL に戻り値の型を絞り込みます。プリフィックスの抑制を含みます。

```ts
// routing: { mode: 'prefix-no-default', domains: { en: 'intlayer.org', zh: 'intlayer.cn' } }

getLocalizedUrl("/about", "zh");
//     ^? "https://intlayer.cn/about" | "/about"

getLocalizedPath("/about", "zh");
//     ^? "/about"   (オリジンなし、/zh/ プリフィックスなし)
```

URL 型は、関数が返すことができる 2 つの値の **union** です: ロケールのドメイン上の
絶対 URL と、レンダリング中のページがそのドメイン上に既に存在する場合に返す相対 URL です。`getLocalizedPath` にはそのような
曖昧性はありません - オリジンを出力しません - そのため単一のリテラルのままです。

ドメインを共有するロケールは、型でも通常のプリフィックスを保持します:

```ts
getLocalizedUrl("/about", "fr");
//     ^? "https://intlayer.org/fr/about" | "/fr/about"
```

> `routing.domains` を変更した後、型を再生成します (`npx intlayer build`、または任意の dev server 実行) - 絞り込みはコンフィグファイル自体からではなく、生成された
> `__RoutingRegistry` から来ています。

## プロキシの動作

### Next.js

`intlayerProxy` ミドルウェアはドメインルーティングを自動的に処理します。 `middleware.ts` に追加してください。

```typescript fileName="middleware.ts"
export { intlayerProxy as default } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|.*\\..*|_next).*)",
};
```

**リダイレクト** - 指定されたロケールプレフィックスに対してリクエストが間違ったドメインに到着した場合：

```
GET intlayer.org/zh/about
→ 307 https://intlayer.cn/about
```

**リライト** - プレフィックスなしでロケールの排他的ドメインにリクエストが到着した場合：

```
GET intlayer.cn/about
→ /zh/about へのリライト（Next.jsの内部ルーティングのみ、URLはきれいなまま）
```

### Vite

`intlayerProxy` Viteプラグインは、開発中に同じロジックを適用します。

> Intlayer v9 以降、`intlayerProxy()` は `intlayer()` プラグインに直接バンドルされており、`routing.enableProxy` オプション (デフォルトでは `true`) で有効になっています。以下のように別々に登録することは現在オプションです。これは後方互換性とプラグインの順序を制御する必要があるセットアップのために保持されています。`routing.enableProxy: false` に設定してオプトアウトしてください。

- [v9 リリースノート](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/releases/v9.md)

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

> **注意**: ローカル開発では通常 `localhost` 上にいるため、ドメイン間のリダイレクトは別のローカルポートではなくライブドメインを指します。マルチドメインルーティングをローカルでテストする必要がある場合は、hostsファイルの上書き（例： `127.0.0.1 intlayer.cn`）またはリバースプロキシを使用してください。

## ロケールスイッチャー

`next-intlayer` の `useLocale` フックは、ドメインを認識したナビゲーションを自動的に処理します。ユーザーが別のドメインのロケールに切り替えると、Next.jsルーターはオリジンを越えることができないため、フックはクライアント側のルータープッシュではなく、フルページナビゲーション（ `window.location.href` ）を実行します。

```tsx fileName="components/LocaleSwitcher.tsx"
"use client";

import { useLocale } from "next-intlayer";

export const LocaleSwitcher = () => {
  const { availableLocales, locale, setLocale } = useLocale();

  return (
    <ul>
      {availableLocales.map((localeEl) => (
        <li key={localeEl}>
          <button
            onClick={() => setLocale(localeEl)}
            aria-current={localeEl === locale ? "true" : undefined}
          >
            {l.toUpperCase()}
          </button>
        </li>
      ))}
    </ul>
  );
};
```

追加の設定は不要です。 `useLocale` は内部的に `window.location.hostname` を検出し、 `router.replace` （同一ドメイン）と `window.location.href` （ドメイン間）のどちらかを選択します。

## SEO: `hreflang` 代替リンク

ドメインベースのルーティングは、検索エンジンに各言語でインデックスを作成するURLを伝えるために、 `hreflang` と共に一般的に使用されます。 `getMultilingualUrls` を使用して、代替URLの完全なセットを生成します。

```tsx fileName="app/[locale]/layout.tsx"
import { getMultilingualUrls } from "intlayer";
import type { Metadata } from "next";

export const generateMetadata = (): Metadata => {
  const alternates = getMultilingualUrls("/", {
    currentDomain: process.env.NEXT_PUBLIC_DOMAIN, // 例： "intlayer.org"
  });

  return {
    alternates: {
      languages: alternates,
    },
  };
};
```

これにより、以下が生成されます。

```html
<link rel="alternate" hreflang="en" href="https://intlayer.org/" />
<link rel="alternate" hreflang="fr" href="https://intlayer.org/fr/" />
<link rel="alternate" hreflang="es" href="https://intlayer.org/es/" />
<link rel="alternate" hreflang="zh" href="https://intlayer.cn/" />
```

## コアユーティリティ

| ユーティリティ                                    | 説明                                                                                                   |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `getLocalizedUrl(url, locale, { currentDomain })` | ターゲットロケールが現在のドメインにあるかどうかに応じて、相対URLまたは絶対URLを返します。             |
| `getMultilingualUrls(url, { currentDomain })`     | 必要に応じて相対URLと絶対URLを混合し、ロケールをキーとしたローカライズ済みURLのマップを返します。      |
| `getPrefix(locale, { domains })`                  | 排他的ドメインのロケールには空のプレフィックスを返し、それ以外の場合は通常のプレフィックスを返します。 |
| `getLocalizedPath(path, locale, { domains })`     | ロケールのドメインで配信されるパスをプレフィックスなしで返します。origin は含みません。                |
| `generateSitemap(entries, { domains })`           | 各ロケール自身のドメインを指す `hreflang` alternates を出力します。                                    |

## よくある質問

<FAQ>

<Question title="Intlayer で言語ごとに fr.example.com のようなサブドメインを使えますか？">

はい。`routing.domains` の各値はホスト名なので、サブドメインは別ドメインと同じように扱えます。`{ en: "example.com", fr: "fr.example.com" }` の場合、そのホスト名は 1 つのロケールに対応するため、フランス語ページは `/fr` プレフィックスなしで `fr.example.com` から配信されます。各サブドメインを同じアプリケーションに向ければ、Intlayer の proxy がリクエストのホスト名からロケールを読み取ります。

</Question>

<Question title="多言語サイトには別ドメイン、サブドメイン、サブフォルダのどれを使うべきですか？">

Intlayer は 3 つすべてに対応しています。サブフォルダ（`/fr/about`）はデフォルトで、ホスト名は 1 つで済みます。サブドメイン（`fr.example.com`）と国別ドメイン（`example.fr`）は `routing.domains` で設定し、ホスト名ごとに DNS とホスティングの設定が必要です。ページが `hreflang` の代替リンクを宣言していれば、検索エンジンはどの構成も受け付けます。組み合わせることもでき、1 つのロケールに専用ドメインを割り当て、他はプレフィックスのままにできます。[ルーティング設定](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)を参照してください。

</Question>

<Question title="ユーザーが選んだ言語はロケールドメイン間で引き継がれますか？">

プレフィックスルーティングでは、単一ロケールに対応付けたドメインはそれだけで言語を決定します。`intlayer.cn/about` は、以前に保存されたロケールに関係なく中国語を配信します。また、ブラウザは cookie と `localStorage` をホストごとに分離するため、`intlayer.org` で保存した選択は `intlayer.cn` では読み取れません。対象ドメインへリンクするロケール切り替え UI を使ってください。`next-intlayer` の `useLocale` がこれを自動で行います。

</Question>

</FAQ>
