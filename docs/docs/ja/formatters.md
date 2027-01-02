---
createdAt: 2024-08-13
updatedAt: 2027-01-01
priority: 8
title: "フォーマッター：ロケールに応じた数値・日付・通貨"
description: "Intlayer のキャッシュ付き Intl ヘルパーで、数値、パーセント、通貨、日付、相対時間、単位をロケールに応じて整形します。"
keywords:
  - フォーマッター
  - Intl
  - 数字
  - 通貨
  - パーセンテージ
  - 日付
  - 相対時間
  - 単位
  - コンパクト
  - リスト
  - 国際化
slugs:
  - doc
  - formatters
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "getOgLocale を追加"
  - version: 10.0.0
    date: 2026-12-21
    changes: "formatter は `intlayer/format` からインポートします。`intlayer` からの export は非推奨です"
  - version: 9.6.0
    date: 2026-10-02
    changes: "ロケールが渡されない場合、フォーマッターはリクエストのロケール、次に保存されたロケールを使用"
  - version: 9.4.0
    date: 2026-08-22
    changes: "Next.js >= 9.4.0 のアーキテクチャに更新"
  - version: 8.0.0
    date: 2026-01-20
    changes: "useIntl を追加"
  - version: 6.2.0
    date: 2025-10-14
    changes: "formatter から getIntlayerAsync を削除"
  - version: 5.8.0
    date: 2025-08-20
    changes: "Vueフォーマッターを追加。フォーマッターのドキュメントを追加。リストフォーマッターのドキュメントを追加。追加のIntlユーティリティ（DisplayNames、Collator、PluralRules）を追加。ロケールユーティリティ（getLocaleName、getLocaleLang、getLocaleFromPathなど）を追加。コンテンツ処理ユーティリティ（getContent、getTranslation、getIntlayerなど）を追加"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=864s
---

# Intlayer フォーマッター

<iframe title="i18nのすべて：Web国際化の完全ガイド" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## 目次

<TOC/>

## 概要

Intlayer はネイティブの `Intl` API を使い、数値、通貨、日付、リストを現在のロケールに合わせて整形します。ロケールを渡す必要はありません。

**フレームワークでは**、アプリのロケールに紐づく hooks または composables をインポートします。

| Framework                     | Import                            |
| ----------------------------- | --------------------------------- |
| **React** (クライアント)      | `react-intlayer/format`           |
| **React** (サーバー)          | `react-intlayer/server/format`    |
| **Next.js** (クライアント)    | `next-intlayer/format`            |
| **Next.js** (サーバー)        | `next-intlayer/server/format`     |
| **React Native**              | `react-native-intlayer/format`    |
| **Vue**                       | `vue-intlayer/format`             |
| **Preact**                    | `preact-intlayer/format`          |
| **Solid**                     | `solid-intlayer/format`           |
| **Svelte**                    | `svelte-intlayer/format`          |
| **Angular**                   | `angular-intlayer/format`         |
| **Lit**                       | `lit-intlayer/format`             |
| **Astro**                     | `astro-intlayer/format`           |
| **Remix**                     | `remix-intlayer/format`           |
| **Vanilla JS** (クライアント) | `vanilla-intlayer/format`         |
| **Vanilla JS / Node.js**      | `intlayer/format` (provider 不要) |

hook の戻り値はフレームワークによって異なります。関数 (React、Next.js、Preact、Solid、Astro、Remix、Vanilla JS)、computed ref (Vue)、store (Svelte)、signal (Angular)、または `.value` を持つ controller (Lit。host を渡します: `useNumber(this)`) です。`useIntl` は Solid では accessor を、Astro、Remix、Vanilla JS では `{ intl, subscribe }` を返します。

## どのロケールが使われますか？

`locale` オプションは常に優先されます。指定がない場合、formatter、その hooks (`useNumber`、`useDate`、`useList`…) と `useIntl` は次の順でロケールを決定します。

1. **provider のロケール** (`IntlayerProvider`)。hooks と composables が対象です。
2. **現在のリクエストのロケール**。サーバー上で Intlayer の統合がリクエストを処理している場合です (`express-intlayer`、`fastify-intlayer`、`hono-intlayer`、`remix-intlayer`、`astro-intlayer`…)。
3. **ブラウザに保存されたロケール** (cookie、`localStorage`、`sessionStorage`)。言語切り替えが保存する値です。
4. 設定の **`defaultLocale`**。

```ts
import { number, list } from "intlayer/format";

// 保存されたロケール: fr
number(1234.5); // "1 234,5"
list(["pomme", "banane"]); // "pomme et banane"
```

provider やサーバー統合の外では、サーバーは `defaultLocale` で、ブラウザは保存されたロケールで整形するため、hydration の不一致が起きることがあります。サーバーレンダリングするページでは、provider を使うか `locale` を明示的に渡してください。

- [グローバルな provider なしで Intlayer を使えますか？](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/ja/use_without_provider.md)

## React の formatter

### クイックスタート

```tsx
import {
  useNumber,
  useCurrency,
  useDate,
  usePercentage,
  useCompact,
  useList,
  useRelativeTime,
  useUnit,
  useIntl,
} from "react-intlayer/format";
// Next.js クライアント: "next-intlayer/format"
// Next.js サーバー: "next-intlayer/server/format"
// Preact: "preact-intlayer/format"

const PriceDisplay = () => {
  const currency = useCurrency();
  const percentage = usePercentage();

  return (
    <div>
      <p>価格: {currency(1234.5, { currency: "EUR" })}</p>
      <p>割引: {percentage(0.25)}</p>
    </div>
  );
};
```

### 利用できる hooks

すべての hooks は `IntlayerProvider` (または `IntlayerClientProvider` / `IntlayerServerProvider`) のロケールを使います。

| Hook                | 説明                                       | 出力例                        |
| ------------------- | ------------------------------------------ | ----------------------------- |
| `useNumber()`       | 桁区切り付きの数値を整形                   | `"123,456.789"`               |
| `useCurrency()`     | 通貨の値を整形                             | `"€1,234.50"`                 |
| `usePercentage()`   | パーセントを整形                           | `"25%"`                       |
| `useDate()`         | 日付と時刻を整形                           | `"Aug 2, 2025"`               |
| `useRelativeTime()` | 相対時間を整形                             | `"in 3 days"`                 |
| `useUnit()`         | 単位付きの値を整形                         | `"5 km"`                      |
| `useCompact()`      | 数値をコンパクト表記に整形                 | `"1.2K"`                      |
| `useList()`         | 配列をリストに整形                         | `"apple, banana, and orange"` |
| `useIntl()`         | ロケールに紐づく `Intl` オブジェクトを取得 | `Intl` API 全体にアクセス     |

### 完全な例

```tsx
import {
  useNumber,
  useCurrency,
  useDate,
  usePercentage,
  useCompact,
  useList,
  useRelativeTime,
  useUnit,
} from "react-intlayer/format";

const MyComponent = () => {
  const number = useNumber();
  const currency = useCurrency();
  const date = useDate();
  const percentage = usePercentage();
  const compact = useCompact();
  const list = useList();
  const relativeTime = useRelativeTime();
  const unit = useUnit();

  return (
    <div>
      <p>{number(123456.789)}</p>
      <p>{currency(1234.5, { currency: "EUR" })}</p>
      <p>{date(new Date(), "short")}</p>
      <p>{percentage(0.25)}</p>
      <p>{compact(1200)}</p>
      <p>{list(["apple", "banana", "orange"])}</p>
      <p>{relativeTime(new Date(), new Date(Date.now() + 86400000))}</p>
      <p>{unit(5, { unit: "kilometer" })}</p>
    </div>
  );
};
```

### `useIntl` hook

`useIntl` はロケールに紐づく `Intl` オブジェクトを返します。`DisplayNames`、`Collator`、`PluralRules` などの API に使います。React server components では `react-intlayer/server` または `next-intlayer/server/format` からインポートしてください。

```tsx
import { useIntl } from "react-intlayer/format";

const MyComponent = () => {
  const intl = useIntl(); // コンテキストのロケールを使用

  // 標準の Intl API。undefined の場合はロケールが自動で入ります
  const formatted = new intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(123.45);

  // 必要ならロケールを上書きできます
  const date = new intl.DateTimeFormat("fr-FR").format(new Date());

  // その他の Intl 機能
  const displayNames = new intl.DisplayNames(undefined, { type: "language" });
  const languageName = displayNames.of("fr"); // "French" (または翻訳された名前)

  return (
    <div>
      <p>{formatted}</p>
      <p>{date}</p>
      <p>{languageName}</p>
    </div>
  );
};
```

## Vue の formatter

### クイックスタート

```vue
<script setup>
import {
  useNumber,
  useCurrency,
  useDate,
  usePercentage,
  useCompact,
  useList,
  useRelativeTime,
  useUnit,
  useIntl,
} from "vue-intlayer/format";

const currency = useCurrency();
const percentage = usePercentage();
</script>

<template>
  <div>
    <p>価格: {{ currency(1234.5, { currency: "EUR" }) }}</p>
    <p>割引: {{ percentage(0.25) }}</p>
  </div>
</template>
```

### 利用できる composables

すべての composables は、注入された `IntlayerProvider` のロケールに追従する computed ref を返します。`<script>` では `.value` を読みます。テンプレートでは自動で展開されます。

| Composable          | 説明                                       | 出力例                        |
| ------------------- | ------------------------------------------ | ----------------------------- |
| `useNumber()`       | 桁区切り付きの数値を整形                   | `"123,456.789"`               |
| `useCurrency()`     | 通貨の値を整形                             | `"€1,234.50"`                 |
| `usePercentage()`   | パーセントを整形                           | `"25%"`                       |
| `useDate()`         | 日付と時刻を整形                           | `"Aug 2, 2025"`               |
| `useRelativeTime()` | 相対時間を整形                             | `"in 3 days"`                 |
| `useUnit()`         | 単位付きの値を整形                         | `"5 km"`                      |
| `useCompact()`      | 数値をコンパクト表記に整形                 | `"1.2K"`                      |
| `useList()`         | 配列をリストに整形                         | `"apple, banana, and orange"` |
| `useIntl()`         | ロケールに紐づく `Intl` オブジェクトを取得 | `Intl` API 全体にアクセス     |

### 完全な例

```vue
<script setup>
import {
  useNumber,
  useCurrency,
  useDate,
  usePercentage,
  useCompact,
  useList,
  useRelativeTime,
  useUnit,
} from "vue-intlayer/format";

const number = useNumber();
const currency = useCurrency();
const date = useDate();
const percentage = usePercentage();
const compact = useCompact();
const list = useList();
const relativeTime = useRelativeTime();
const unit = useUnit();
</script>

<template>
  <div>
    <p>{{ number(123456.789) }}</p>
    <p>{{ currency(1234.5, { currency: "EUR" }) }}</p>
    <p>{{ date(new Date(), "short") }}</p>
    <p>{{ percentage(0.25) }}</p>
    <p>{{ compact(1200) }}</p>
    <p>{{ list(["apple", "banana", "orange"]) }}</p>
    <p>{{ relativeTime(new Date(), new Date(Date.now() + 86400000)) }}</p>
    <p>{{ unit(5, { unit: "kilometer" }) }}</p>
  </div>
</template>
```

### `useIntl` composable

`useIntl` は、`Intl` API 全体が必要な場合に、ロケールに紐づく `Intl` オブジェクトの computed ref を返します。

```vue
<script setup>
import { useIntl } from "vue-intlayer/format";

const intl = useIntl(); // コンテキストのロケールを使用

// 標準の Intl API。undefined の場合はロケールが自動で入ります
const formatted = new intl.value.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
}).format(123.45);

// 必要ならロケールを上書きできます
const date = new intl.value.DateTimeFormat("fr-FR").format(new Date());

// その他の Intl 機能
const displayNames = new intl.value.DisplayNames(undefined, {
  type: "language",
});
const languageName = displayNames.of("fr");
</script>

<template>
  <div>
    <p>{{ formatted }}</p>
    <p>{{ date }}</p>
    <p>{{ languageName }}</p>
  </div>
</template>
```

## Vanilla JS / Node.js の formatter

フレームワークを使わない場合は、`intlayer/format` から formatter をインポートします。`locale` オプションは任意です。[使われるロケール](#どのロケールが使われますか？)を参照してください。

### インポート

```ts
import {
  number,
  percentage,
  currency,
  date,
  relativeTime,
  units,
  compact,
  list,
  Intl,
} from "intlayer/format";
```

### formatter 関数

#### `number(value, options?)`

数値をロケールの桁区切りと小数で整形します。

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
number(123456.789); // "123,456.789" (en-US)
number("1000000", { locale: "fr" }); // "1 000 000"
number(1234.5, { minimumFractionDigits: 2 }); // "1,234.50"
```

#### `percentage(value, options?)`

数値をパーセントとして整形します。1 より大きい値はすでにパーセントとみなします (`25` と `0.25` はどちらも `25%`)。

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
percentage(0.25); // "25%"
percentage(25); // "25%"
percentage(0.237, { minimumFractionDigits: 1 }); // "23.7%"
```

#### `currency(value, options?)`

値を通貨として整形します。デフォルトは `USD`、小数は 2 桁です。

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - 主なオプション: `currency`, `currencyDisplay` (`"symbol" | "code" | "name"`)

```ts
currency(1234.5, { currency: "EUR" }); // "€1,234.50"
currency("5000", { locale: "fr", currency: "CAD", currencyDisplay: "code" }); // "5 000,00 CAD"
```

#### `date(date, optionsOrPreset?)`

日付または時刻を整形します。

- **date**: `Date | string | number`
- **optionsOrPreset**: `Intl.DateTimeFormatOptions & { locale?: LocalesValues }` またはプリセット: `"short" | "long" | "dateOnly" | "timeOnly" | "full"`

```ts
date(new Date(), "short"); // 例: "08/02/25, 02:30 PM"
date("2025-08-02T14:30:00Z", { locale: "fr", month: "long", day: "numeric" }); // "2 août"
```

#### `relativeTime(from, to?, options?)`

2 つの時点の間の時間を整形します。最初に現在、次に対象を渡します。

- **from**: `Date | string | number`
- **to**: `Date | string | number` (デフォルトは `new Date()`)
- **options**: `{ locale?, unit?, numeric?, style? }`
  - `unit` のデフォルトは `"second"` です。

```ts
const now = new Date();
const in3Days = new Date(now.getTime() + 3 * 864e5);
relativeTime(now, in3Days, { unit: "day" }); // "in 3 days"

const twoHoursAgo = new Date(now.getTime() - 2 * 3600e3);
relativeTime(now, twoHoursAgo, { unit: "hour", numeric: "auto" }); // "2 hours ago"
```

#### `units(value, options?)`

数値を単位付きで整形します。

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - 適用されるのは `unit` (デフォルト `"day"`、例: `"kilometer"`、`"byte"`)、`unitDisplay` (`"short" | "narrow" | "long"`、デフォルト `"short"`)、`useGrouping` (デフォルト `false`) だけです。

```ts
units(5, { unit: "kilometer", unitDisplay: "long", locale: "en-US" }); // "5 kilometers"
units(1024, { unit: "byte", unitDisplay: "narrow" }); // "1024B"
```

#### `compact(value, options?)`

数値をコンパクト表記で整形します。

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
compact(1200); // "1.2K"
compact("1000000", { locale: "fr", compactDisplay: "long" }); // "1 million"
```

#### `list(values, options?)`

配列をローカライズされたリストに整形します。

- **values**: `(string | number)[]`
- **options**: `Intl.ListFormatOptions & { locale?: LocalesValues }`
  - 主なオプション: `type` (`"conjunction" | "disjunction" | "unit"`), `style` (`"long" | "short" | "narrow"`)

```ts
list(["apple", "banana", "orange"]); // "apple, banana, and orange"
list(["rouge", "vert", "bleu"], { locale: "fr", type: "disjunction" }); // "rouge, vert ou bleu"
list([1, 2, 3], { type: "unit" }); // "1, 2, 3"
```

## キャッシュ付き Intl

`intlayer/format` の `Intl` はグローバルの `Intl` をラップし、formatter のインスタンス (`NumberFormat`、`DateTimeFormat`、`RelativeTimeFormat`、`ListFormat`、`DisplayNames`、`Collator`、`PluralRules`、`Segmenter`) をキャッシュするため、呼び出しのたびに再生成されません。

> エンジンに `Intl.DisplayNames`、`ListFormat`、`Segmenter` がない場合 (React Native の Hermes など)、簡易な fallback が使われ、開発中に一度だけ警告が出ます。polyfill を読み込んでください。

```ts
import { Intl } from "intlayer/format";

// 数値の整形
const numberFormat = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});
numberFormat.format(1234.5); // "£1,234.50"

// 言語や地域などの表示名
const displayNames = new Intl.DisplayNames("fr", { type: "language" });
displayNames.of("en"); // "anglais"

// ソート用の照合
const collator = new Intl.Collator("fr", { sensitivity: "base" });
collator.compare("é", "e"); // 0 (等しい)

// 複数形のルール
const pluralRules = new Intl.PluralRules("fr");
pluralRules.select(1); // "one"
pluralRules.select(2); // "other"
```

### その他の Intl 機能

#### `Intl.DisplayNames`

言語、地域、通貨、文字体系のローカライズされた名前:

```ts
import { Intl } from "intlayer/format";

const languageNames = new Intl.DisplayNames("en", { type: "language" });
languageNames.of("fr"); // "French"

const regionNames = new Intl.DisplayNames("fr", { type: "region" });
regionNames.of("US"); // "États-Unis"
```

#### `Intl.Collator`

ロケールを考慮した文字列の比較とソート:

```ts
import { Intl } from "intlayer/format";

const collator = new Intl.Collator("de", {
  sensitivity: "base",
  numeric: true,
});

const words = ["äpfel", "zebra", "100", "20"];
words.sort(collator.compare); // ["20", "100", "äpfel", "zebra"]
```

#### `Intl.PluralRules`

ロケールごとの複数形:

```ts
import { Intl } from "intlayer/format";

const pluralRules = new Intl.PluralRules("ar");
pluralRules.select(0); // "zero"
pluralRules.select(1); // "one"
pluralRules.select(2); // "two"
pluralRules.select(3); // "few"
pluralRules.select(11); // "many"
```

## ロケールのユーティリティ

### `getLocaleName(displayLocale, targetLocale?)`

ロケールのローカライズされた名前を取得します。

```ts
import { getLocaleName } from "intlayer";

getLocaleName("fr", "en"); // "French"
getLocaleName("en", "fr"); // "Anglais"
getLocaleName("de", "es"); // "Alemán"
```

### `getLocaleLang(locale?)`

ロケールから言語コードを取り出します。

```ts
import { getLocaleLang } from "intlayer";

getLocaleLang("en-US"); // "en"
getLocaleLang("fr-CA"); // "fr"
getLocaleLang("de"); // "de"
```

### `getOgLocale(locale?)`

ロケールを `og:locale` の形式（`language_TERRITORY`）に変換します。

```ts
import { getOgLocale } from "intlayer";

getOgLocale("en-GB"); // "en_GB"
getOgLocale("fr"); // "fr_FR"
```

### `getLocaleFromPath(inputUrl)`

URL または pathname からロケールを取り出します。プレフィックスがない場合、結果は routing モードで決まります。`prefix-no-default` ではデフォルトロケール、`prefix-all` では `undefined` です。

```ts
import { getLocaleFromPath } from "intlayer";

getLocaleFromPath("/en/dashboard"); // "en"
getLocaleFromPath("/fr/dashboard"); // "fr"
getLocaleFromPath("/dashboard"); // "en" (デフォルトロケール)
getLocaleFromPath("https://example.com/fr/dashboard"); // "fr"
```

### `getPathWithoutLocale(inputUrl, locales?)`

URL または pathname からロケールのセグメントを取り除きます。

```ts
import { getPathWithoutLocale } from "intlayer";

getPathWithoutLocale("/en/dashboard"); // "/dashboard"
getPathWithoutLocale("/fr/dashboard"); // "/dashboard"
getPathWithoutLocale("https://example.com/fr/dashboard"); // "https://example.com/dashboard"
```

### `getLocalizedUrl(url, currentLocale?, options?)`

ローカライズされた URL を生成します。`options` には `locales`、`defaultLocale`、`mode` などの routing 設定を渡せます。省略した項目は設定ファイルの値になります。

```ts
import { getLocalizedUrl } from "intlayer";

const options = {
  locales: ["en", "fr"],
  defaultLocale: "en",
  mode: "prefix-no-default",
};

getLocalizedUrl("/about", "fr", options); // "/fr/about"
getLocalizedUrl("/about", "en", options); // "/about"
getLocalizedUrl("https://example.com/about", "fr", options); // "https://example.com/fr/about"
```

### `getHTMLTextDir(locale?)`

ロケールの文字方向を返します。

```ts
import { getHTMLTextDir } from "intlayer";

getHTMLTextDir("en-US"); // "ltr"
getHTMLTextDir("ar"); // "rtl"
getHTMLTextDir("he"); // "rtl"
```

## コンテンツ処理のユーティリティ

### `getContent(node, nodeProps, plugins?)`

渡した plugins でコンテンツノードを変換します。`intlayer` ではなく `@intlayer/core/interpreter` から export されています。

```ts
import { getContent, translationPlugin } from "@intlayer/core/interpreter";

const content = getContent(
  contentNode,
  { dictionaryKey: "common", keyPath: [] },
  [translationPlugin("fr")]
);
```

### `getTranslation(languageContent, locale, fallback?)`

1 つのロケールのコンテンツを取り出します。`fallback` は `locale` のコンテンツがない場合に使うロケールです。

```ts
import { getTranslation } from "intlayer";

const content = getTranslation(
  { en: "Hello", fr: "Bonjour", de: "Hallo" },
  "fr",
  "en"
); // "Bonjour"
```

### `getIntlayer(dictionaryKey, locale?, plugins?)`

辞書のコンテンツを取得して変換します。

```ts
import { getIntlayer } from "intlayer";

const content = getIntlayer("common", "fr");
const nestedContent = getIntlayer("common", "fr", customPlugins);
```

## 補足

- 数値と日付のヘルパーは文字列も受け付け、内部で数値や日付に変換します。
- `locale` オプションがない場合は[解決順序](#どのロケールが使われますか？)が適用され、`defaultLocale` が最後になります。
- これらのユーティリティは薄い wrapper です。高度な整形には標準の `Intl` オプションを渡してください。

## よくある質問

<FAQ>

<Question title="Intlayer で特定のタイムゾーンの日付をフォーマットするにはどうすればよいですか？">

他の `Intl.DateTimeFormat` オプションと一緒に `timeZone` を渡します。`"short"` のような preset 文字列は追加オプションを受け付けないため、オブジェクトを使ってください：

```ts
import { date } from "intlayer/format";

date("2025-08-02T14:30:00Z", {
  timeZone: "Asia/Tokyo",
  hour: "numeric",
  minute: "2-digit",
});
```

タイムゾーンを明示すると、サーバーとブラウザの出力が同じ時刻にもなります。

</Question>

<Question title="ユーザーの言語で「昨日」や「3 日前」を表示するにはどうすればよいですか？">

最初に現在時刻、次に対象日付、続けて単位を指定して `relativeTime` を呼び出します。「1 日前」ではなく「昨日」のような表現にするには `numeric: "auto"` を追加します。単位は自動選択されず、デフォルトは秒です。

```ts
const now = new Date();
const yesterday = new Date(now.getTime() - 864e5);

relativeTime(now, yesterday, { unit: "day", numeric: "auto" }); // "yesterday"
```

</Question>

<Question title="percentage(1.5) が 150% ではなく 1.5% を返すのはなぜですか？">

`percentage` は 1 より大きい値をすでにパーセントとして扱うため、`1.5` は 1.5% を意味します。150% を表示するには `150` を渡してください。1 以下の値は比率として扱われ、`0.25` は 25%、`1` は 100% になります。

</Question>

<Question title="Intlayer の通貨フォーマッターは通貨を換算しますか？">

いいえ。`currency` は渡された金額を、ロケールの記号、区切り文字、配置でフォーマットするだけです。`currency` オプション（デフォルトは `USD`）は金額の通貨を示すもので、値は変更しません。先に独自の為替レートで価格を換算し、その結果と対応する通貨コードを渡してください。

</Question>

</FAQ>
