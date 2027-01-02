---
createdAt: 2027-01-01
updatedAt: 2027-01-01
priority: 5
title: getOgLocale 函数文档 | intlayer
description: "使用 getOgLocale 将 en-GB 或 fr 等 locale 转换为 Open Graph 要求的 og:locale 格式：en_GB、fr_FR。"
keywords:
  - getOgLocale
  - og:locale
  - Open Graph
  - SEO
  - Intlayer
  - intlayer
  - 国际化
  - 文档
  - JavaScript
slugs:
  - doc
  - packages
  - intlayer
  - getOgLocale
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "初始化历史"
author: aymericzip
---

# 文档：`intlayer` 中的 `getOgLocale` 函数

## 描述

`getOgLocale` 函数将 locale 转换为 `og:locale` meta 标签的值。Open Graph 要求使用 `language_TERRITORY` 格式：`en_GB` 有效，`en-GB` 和 `en` 无效。

如果 locale 不包含国家，该函数会补上该语言最可能对应的国家。

## 参数

- `locale?: LocalesValues`
  - **描述**：要转换的 locale（例如，`Locales.ENGLISH_UNITED_KINGDOM`，`"fr"`）。
  - **类型**：`LocalesValues`（可选）

## 返回值

- **类型**：`string`
- **描述**：Open Graph locale。如果未提供 locale 或 locale 无效，则返回 Open Graph 的默认值 `en_US`。

## 示例用法

### 转换 locale

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, Locales } from "intlayer";

getOgLocale(Locales.ENGLISH_UNITED_KINGDOM); // Output: "en_GB"
getOgLocale(Locales.ENGLISH); // Output: "en_US"
getOgLocale(Locales.FRENCH); // Output: "fr_FR"
getOgLocale(Locales.JAPANESE); // Output: "ja_JP"
```

### 添加备用 locale

`og:locale:alternate` 以相同格式列出页面的其他语言：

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

### Next.js Metadata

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

## 边界情况

- **在多个国家使用的语言：**
  - 不带国家的语言只会对应一个国家：`pt` 返回 `pt_BR`，`zh` 返回 `zh_CN`。如需指定其他国家，请传入完整的 locale，例如 `pt-PT`。

- **Open Graph 特有的代码：**
  - `ar` 返回 `ar_AR`，`es-419` 返回 `es_LA`。

- **包含文字系统的 locale：**
  - 结果中会去掉文字系统：`zh-Hant` 返回 `zh_TW`。
