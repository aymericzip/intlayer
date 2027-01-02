---
createdAt: 2027-01-01
updatedAt: 2027-01-01
priority: 5
title: getOgLocale 関数ドキュメント | intlayer
description: "getOgLocale を使うと、en-GB や fr などのロケールを Open Graph が求める og:locale 形式（en_GB、fr_FR）に変換できます。"
keywords:
  - getOgLocale
  - og:locale
  - Open Graph
  - SEO
  - Intlayer
  - intlayer
  - 国際化
  - ドキュメント
  - JavaScript
slugs:
  - doc
  - packages
  - intlayer
  - getOgLocale
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "履歴初期化"
author: aymericzip
---

# ドキュメント: `intlayer` の `getOgLocale` 関数

## 説明

`getOgLocale` 関数は、ロケールを `og:locale` メタタグの値に変換します。Open Graph では `language_TERRITORY` 形式が必須です。`en_GB` は有効ですが、`en-GB` と `en` は無効です。

ロケールに国が含まれない場合は、その言語で最も可能性の高い国を補います。

## パラメーター

- `locale?: LocalesValues`
  - **説明**: 変換するロケール（例：`Locales.ENGLISH_UNITED_KINGDOM`、`"fr"`）。
  - **型**: `LocalesValues`（オプション）

## 戻り値

- **型**: `string`
- **説明**: Open Graph のロケール。ロケールが未指定または無効な場合は、Open Graph のデフォルト値である `en_US` を返します。

## 使用例

### ロケールの変換

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, Locales } from "intlayer";

getOgLocale(Locales.ENGLISH_UNITED_KINGDOM); // Output: "en_GB"
getOgLocale(Locales.ENGLISH); // Output: "en_US"
getOgLocale(Locales.FRENCH); // Output: "fr_FR"
getOgLocale(Locales.JAPANESE); // Output: "ja_JP"
```

### 代替ロケールの追加

`og:locale:alternate` は、ページの他の言語を同じ形式で列挙します。

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, locales, type LocalesValues } from "intlayer";

const getOgLocaleTags = (currentLocale: LocalesValues) => [
  { property: "og:locale", content: getOgLocale(currentLocale) },
  ...locales
    .filter((locale) => locale !== currentLocale)
    .map((locale) => ({
      property: "og:locale:alternate",
      content: getOgLocale(locale),
    })),
];
```

### Next.js の Metadata

```typescript fileName="app/[locale]/layout.tsx" codeFormat="typescript"
import { getOgLocale, locales } from "intlayer";
import type { Metadata } from "next";
import type { LocalPromiseParams } from "next-intlayer";

export const generateMetadata = async ({
  params,
}: LocalPromiseParams): Promise<Metadata> => {
  const { locale } = await params;

  return {
    openGraph: {
      locale: getOgLocale(locale),
      alternateLocale: locales
        .filter((alternateLocale) => alternateLocale !== locale)
        .map((alternateLocale) => getOgLocale(alternateLocale)),
    },
  };
};
```

## エッジケース

- **複数の国で話されている言語:**
  - 国のない言語には 1 つの国だけが割り当てられます。`pt` は `pt_BR`、`zh` は `zh_CN` を返します。別の国を対象にするには、`pt-PT` のように完全なロケールを渡してください。

- **Open Graph 固有のコード:**
  - `ar` は `ar_AR`、`es-419` は `es_LA` を返します。

- **文字体系を含むロケール:**
  - 文字体系は結果から取り除かれます。`zh-Hant` は `zh_TW` を返します。
