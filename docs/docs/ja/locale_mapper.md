---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Locale Mapper：localeMap、localeFlatMap、localeRecord"
description: "localeMap、localeFlatMap、localeRecord でロケールデータを変換し、ルート、静的パラメーター、ロケールごとのオブジェクトを生成します。"
keywords:
  - ロケールマッパー
  - はじめに
  - Intlayer
  - アプリケーション
  - パッケージ
slugs:
  - doc
  - locale-mapper
history:
  - version: 5.7.2
    date: 2025-07-27
    changes: "ロケールマッパーのドキュメントを追加"
author: aymericzip
---

# ロケールマッパー

ロケールマッパーは、`localeMap`、`localeFlatMap`、`localeRecord`の3つの関数で各ロケールのデータを生成します。

## ロケールマッパーの仕組み

ロケールマッパーは、ロケールに関する必要な情報をすべて含む`LocaleData`オブジェクトを操作します：

```typescript
type LocaleData = {
  locale: LocalesValues; // 現在のロケールコード（例：'en', 'fr'）
  defaultLocale: LocalesValues; // デフォルトのロケールコード
  isDefault: boolean; // これはデフォルトのロケールかどうか
  locales: LocalesValues[]; // 利用可能なすべてのロケールの配列
  urlPrefix: string; // このロケールのURLプレフィックス（例：'/fr' または ''）
};
```

マッパー関数は、設定内の各ロケールに対してこのデータを自動的に生成し、以下を考慮します：

- 設定されたロケールリスト
- デフォルトロケールの設定
- デフォルトロケールがURLにプレフィックスされるかどうか

## コア関数

### `localeMap`

マッパー関数を使って各ロケールを単一のオブジェクトに変換します。

```typescript
localeMap<T>(
  mapper: (locale: LocaleData) => T,
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**例：ルートオブジェクトの作成**

```typescript
import { localeMap } from "intlayer";

const routes = localeMap((localizedData) => ({
  path: localizedData.urlPrefix,
  name: localizedData.locale,
  isDefault: localizedData.isDefault,
  locales: localizedData.locales,
  defaultLocale: localizedData.defaultLocale,
}));

// 結果:
// [
//   { path: '', name: 'en', isDefault: true, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/fr', name: 'fr', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/es', name: 'es', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' }
// ]
```

### `localeFlatMap`

`localeMap`に似ていますが、マッパー関数がオブジェクトの配列を返し、それが単一の配列にフラット化されます。

```typescript
localeFlatMap<T>(
  mapper: (locale: LocaleData) => T[],
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**例: ロケールごとに複数のルートを作成する**

```typescript
import { localeFlatMap } from "intlayer";

const routes = localeFlatMap((localizedData) => [
  {
    path: localizedData.urlPrefix,
    name: localizedData.locale,
    isDefault: localizedData.isDefault,
  },
  {
    path: `${localizedData.urlPrefix}/about`,
    name: `${localizedData.locale}-about`,
    isDefault: localizedData.isDefault,
  },
]);

// 結果:
// [
//   { path: '', name: 'en', isDefault: true },
  { path: '/about', name: 'en-about', isDefault: true },
  { path: '/fr', name: 'fr', isDefault: false },
  { path: '/fr/about', name: 'fr-about', isDefault: false },
  { path: '/es', name: 'es', isDefault: false },
  { path: '/es/about', name: 'es-about', isDefault: false }
]
```

### `localeRecord`

各ロケールをキーとし、マッパー関数によって変換された値をマッピングするレコードオブジェクトを作成します。

```typescript
localeRecord<T>(
  mapper: (locale: LocaleData) => T,
  locales?: Locales[],
  defaultLocale?: Locales,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): Record<Locales, T>
```

**例: 翻訳ファイルの読み込み**

```typescript
import { localeRecord } from "intlayer";

const translations = localeRecord(({ locale }) =>
  require(`./translations/${locale}.json`)
);

// 結果:
// {
//   en: { welcome: 'Welcome', hello: 'Hello' },
//   fr: { welcome: 'Bienvenue', hello: 'Bonjour' },
//   es: { welcome: 'Bienvenido', hello: 'Hola' }
// }
```

## ロケールマッパーの設定

ロケールマッパーは自動的にあなたのIntlayer設定を使用しますが、パラメータを渡すことでデフォルト設定を上書きすることができます。

### デフォルト設定の使用

```typescript
import { localeMap } from "intlayer";

// intlayer.config.tsの設定を使用
const routes = localeMap((data) => ({
  path: data.urlPrefix,
  locale: data.locale,
}));
```

### 設定の上書き

```typescript
import { localeMap } from "intlayer";

// ロケールとデフォルトロケールを上書き
const customRoutes = localeMap(
  (data) => ({ path: data.urlPrefix, locale: data.locale }),
  ["en", "fr", "de"], // カスタムロケール
  "en", // カスタムデフォルトロケール
  "prefix-all" // ルーティングモード：デフォルトを含むすべてのロケールにプレフィックスを付ける
);
```

## 高度な使用例

### ナビゲーションメニューの作成

```typescript
import { localeMap } from "intlayer";

const navigationItems = localeMap((data) => ({
  label: data.locale.toUpperCase(),
  href: data.urlPrefix || "/",
  isActive: data.isDefault,
  flag: `/flags/${data.locale}.svg`, // 国旗のパス
}));
```

### サイトマップデータの生成

```typescript
import { localeFlatMap } from "intlayer";

const sitemapUrls = localeFlatMap((data) => [
  {
    url: `${data.urlPrefix}/`,
    lastmod: new Date().toISOString(),
    changefreq: "daily",
    priority: data.isDefault ? 1.0 : 0.8,
  },
  {
    url: `${data.urlPrefix}/about`,
    lastmod: new Date().toISOString(),
    changefreq: "monthly",
    priority: data.isDefault ? 0.8 : 0.6,
  },
]);
```

### 動的翻訳の読み込み

```typescript
import { localeRecord } from "intlayer";

const translationModules = localeRecord(({ locale }) => ({
  messages: import(`./locales/${locale}/messages.json`), // メッセージのインポート
  validation: import(`./locales/${locale}/validation.json`), // バリデーションメッセージのインポート
  metadata: {
    locale,
    direction: ["ar", "he", "fa"].includes(locale) ? "rtl" : "ltr", // 右から左への言語かどうかの判定
  },
}));
```

## 設定との統合

Locale MapperはIntlayerの設定を読み込みます：

- **ロケール**: `configuration.internationalization.locales` を自動的に使用します
- **デフォルトロケール**: `configuration.internationalization.defaultLocale` を使用します
- **URLプレフィックス**: `configuration.routing.mode` を尊重します

## よくある質問

<FAQ>

<Question title="Next.js App Router ですべてのロケールの static params を生成するにはどうすればよいですか？">

`[locale]` の layout または page で、`next-intlayer` の用意された関数を re-export します：

```ts
export { generateStaticParams } from "next-intlayer";
```

設定されたロケールごとに `{ locale }` オブジェクトを 1 つ返します。一覧をフィルターしたり、他のルートパラメータと組み合わせる必要がある場合は、`intlayer` の `localeMap(({ locale }) => ({ locale }))` を使ってください。

</Question>

<Question title="アプリのすべての言語をネイティブ名で一覧表示するにはどうすればよいですか？">

`localeMap` と `getLocaleName` を組み合わせます。引数を 1 つだけ渡すと、`getLocaleName` はその言語自身で表記したロケール名を返します：

```ts
import { getLocaleName, localeMap } from "intlayer";

const languages = localeMap(({ locale }) => ({
  locale,
  label: getLocaleName(locale), // "English", "Français", "Español"
}));
```

</Question>

<Question title="多言語 sitemap には localeFlatMap と generateSitemap のどちらを使うべきですか？">

XML sitemap には `intlayer` の `generateSitemap` を使います。正規のパスと `siteUrl` を受け取り、ルーティングモード、rewrite、ドメインに従って `hreflang` の代替リンクと `x-default` エントリを書き出します。`localeFlatMap` は、ルートテーブルやフレームワーク独自形式の sitemap オブジェクトなど、独自の構造に適しています。[Next.js ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_16.md)を参照してください。

</Question>

<Question title="デフォルトロケールで urlPrefix が空になるのはなぜですか？">

デフォルトのルーティングモード `prefix-no-default` は、デフォルトロケールをプレフィックスなしで配信するため、その `urlPrefix` は `''` です。`/en` を得るには、`routing.mode` を `prefix-all` に設定するか、mapper 関数の第 4 引数として渡してください。`no-prefix` と `search-params` モードでは、すべてのロケールで `urlPrefix` が空になります。

</Question>

</FAQ>
