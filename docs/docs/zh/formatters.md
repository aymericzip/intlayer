---
createdAt: 2024-08-13
updatedAt: 2027-01-01
priority: 8
title: "格式化工具：按语言格式化数字、日期和货币"
description: "使用 Intlayer 带缓存的 Intl 辅助函数，按语言环境格式化数字、百分比、货币、日期、相对时间和单位。"
keywords:
  - 格式化工具
  - Intl
  - 数字
  - 货币
  - 百分比
  - 日期
  - 相对时间
  - 单位
  - 紧凑
  - 列表
  - 国际化
slugs:
  - doc
  - formatters
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "新增 getOgLocale"
  - version: 10.0.0
    date: 2026-12-21
    changes: "从 `intlayer/format` 导入格式化函数，`intlayer` 中的对应导出已弃用"
  - version: 9.6.0
    date: 2026-10-02
    changes: "未传入语言环境时，格式化器使用请求的语言环境，然后是存储的语言环境"
  - version: 9.4.0
    date: 2026-08-22
    changes: "更新到 Next.js >= 9.4.0 架构"
  - version: 8.0.0
    date: 2026-01-20
    changes: "新增 useIntl"
  - version: 6.2.0
    date: 2025-10-14
    changes: "从格式化函数中移除 getIntlayerAsync"
  - version: 5.8.0
    date: 2025-08-20
    changes: "添加了 vue 格式化器。添加了格式化器文档。添加列表格式化器文档。添加额外的 Intl 工具（DisplayNames、Collator、PluralRules）。添加语言环境工具（getLocaleName、getLocaleLang、getLocaleFromPath 等）。添加内容处理工具（getContent、getTranslation、getIntlayer 等）"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=864s
---

# Intlayer 格式化工具

<iframe title="关于 i18n 的一切：Web 国际化完整指南" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## 目录

<TOC/>

## 概述

Intlayer 基于原生 `Intl` API，按当前语言环境格式化数字、货币、日期和列表。你无需传入语言环境。

**在框架中**，导入与应用语言环境绑定的 hooks 或 composables：

| Framework                | Import                            |
| ------------------------ | --------------------------------- |
| **React** (客户端)       | `react-intlayer/format`           |
| **React** (服务端)       | `react-intlayer/server/format`    |
| **Next.js** (客户端)     | `next-intlayer/format`            |
| **Next.js** (服务端)     | `next-intlayer/server/format`     |
| **React Native**         | `react-native-intlayer/format`    |
| **Vue**                  | `vue-intlayer/format`             |
| **Preact**               | `preact-intlayer/format`          |
| **Solid**                | `solid-intlayer/format`           |
| **Svelte**               | `svelte-intlayer/format`          |
| **Angular**              | `angular-intlayer/format`         |
| **Lit**                  | `lit-intlayer/format`             |
| **Astro**                | `astro-intlayer/format`           |
| **Remix**                | `remix-intlayer/format`           |
| **Vanilla JS** (客户端)  | `vanilla-intlayer/format`         |
| **Vanilla JS / Node.js** | `intlayer/format` (无需 provider) |

hook 的返回值取决于框架：函数（React、Next.js、Preact、Solid、Astro、Remix、Vanilla JS）、computed ref（Vue）、store（Svelte）、signal（Angular），或带 `.value` 的 controller（Lit，需传入 host：`useNumber(this)`）。`useIntl` 在 Solid 中返回 accessor，在 Astro、Remix 和 Vanilla JS 中返回 `{ intl, subscribe }`。

## 使用哪个语言环境？

`locale` 选项始终优先。否则，格式化函数、对应的 hooks（`useNumber`、`useDate`、`useList`…）和 `useIntl` 按以下顺序确定语言环境：

1. **provider 的语言环境**（`IntlayerProvider`），用于 hooks 和 composables。
2. **当前请求的语言环境**，在服务端由 Intlayer 集成处理请求时（`express-intlayer`、`fastify-intlayer`、`hono-intlayer`、`remix-intlayer`、`astro-intlayer`…）。
3. **浏览器中存储的语言环境**（cookie、`localStorage`、`sessionStorage`），即语言切换器保存的值。
4. 配置中的 **`defaultLocale`**。

```ts
import { number, list } from "intlayer/format";

// 存储的语言环境：fr
number(1234.5); // "1 234,5"
list(["pomme", "banane"]); // "pomme et banane"
```

在 provider 或服务端集成之外，服务端使用 `defaultLocale` 格式化，而浏览器使用存储的语言环境，可能导致 hydration 不匹配。对于服务端渲染的页面，请使用 provider 或显式传入 `locale`。

- [可以不使用全局 provider 就使用 Intlayer 吗？](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/zh/use_without_provider.md)

## React 格式化函数

### 快速开始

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
// Next.js 客户端: "next-intlayer/format"
// Next.js 服务端: "next-intlayer/server/format"
// Preact: "preact-intlayer/format"

const PriceDisplay = () => {
  const currency = useCurrency();
  const percentage = usePercentage();

  return (
    <div>
      <p>价格: {currency(1234.5, { currency: "EUR" })}</p>
      <p>折扣: {percentage(0.25)}</p>
    </div>
  );
};
```

### 可用的 hooks

所有 hooks 都使用 `IntlayerProvider`（或 `IntlayerClientProvider` / `IntlayerServerProvider`）的语言环境。

| Hook                | 说明                           | 输出示例                      |
| ------------------- | ------------------------------ | ----------------------------- |
| `useNumber()`       | 格式化带分组的数字             | `"123,456.789"`               |
| `useCurrency()`     | 格式化货币金额                 | `"€1,234.50"`                 |
| `usePercentage()`   | 格式化百分比                   | `"25%"`                       |
| `useDate()`         | 格式化日期和时间               | `"Aug 2, 2025"`               |
| `useRelativeTime()` | 格式化相对时间                 | `"in 3 days"`                 |
| `useUnit()`         | 格式化带单位的值               | `"5 km"`                      |
| `useCompact()`      | 以紧凑记法格式化数字           | `"1.2K"`                      |
| `useList()`         | 将数组格式化为列表             | `"apple, banana, and orange"` |
| `useIntl()`         | 获取绑定语言环境的 `Intl` 对象 | 访问完整的 `Intl` API         |

### 完整示例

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

`useIntl` 返回绑定语言环境的 `Intl` 对象，用于 `DisplayNames`、`Collator`、`PluralRules` 等 API。在 React server components 中，从 `react-intlayer/server` 或 `next-intlayer/server/format` 导入。

```tsx
import { useIntl } from "react-intlayer/format";

const MyComponent = () => {
  const intl = useIntl(); // 使用上下文中的语言环境

  // 标准 Intl API，语言环境为 undefined 时自动注入
  const formatted = new intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(123.45);

  // 需要时仍可覆盖语言环境
  const date = new intl.DateTimeFormat("fr-FR").format(new Date());

  // 使用其他 Intl 功能
  const displayNames = new intl.DisplayNames(undefined, { type: "language" });
  const languageName = displayNames.of("fr"); // "French"（或其本地化名称）

  return (
    <div>
      <p>{formatted}</p>
      <p>{date}</p>
      <p>{languageName}</p>
    </div>
  );
};
```

## Vue 格式化函数

### 快速开始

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
    <p>价格: {{ currency(1234.5, { currency: "EUR" }) }}</p>
    <p>折扣: {{ percentage(0.25) }}</p>
  </div>
</template>
```

### 可用的 composables

所有 composables 都返回 computed ref，并跟随注入的 `IntlayerProvider` 的语言环境。在 `<script>` 中读取 `.value`；模板中会自动解包。

| Composable          | 说明                           | 输出示例                      |
| ------------------- | ------------------------------ | ----------------------------- |
| `useNumber()`       | 格式化带分组的数字             | `"123,456.789"`               |
| `useCurrency()`     | 格式化货币金额                 | `"€1,234.50"`                 |
| `usePercentage()`   | 格式化百分比                   | `"25%"`                       |
| `useDate()`         | 格式化日期和时间               | `"Aug 2, 2025"`               |
| `useRelativeTime()` | 格式化相对时间                 | `"in 3 days"`                 |
| `useUnit()`         | 格式化带单位的值               | `"5 km"`                      |
| `useCompact()`      | 以紧凑记法格式化数字           | `"1.2K"`                      |
| `useList()`         | 将数组格式化为列表             | `"apple, banana, and orange"` |
| `useIntl()`         | 获取绑定语言环境的 `Intl` 对象 | 访问完整的 `Intl` API         |

### 完整示例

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

当你需要完整的 `Intl` API 时，`useIntl` 返回绑定语言环境的 `Intl` 对象的 computed ref。

```vue
<script setup>
import { useIntl } from "vue-intlayer/format";

const intl = useIntl(); // 使用上下文中的语言环境

// 标准 Intl API，语言环境为 undefined 时自动注入
const formatted = new intl.value.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
}).format(123.45);

// 需要时仍可覆盖语言环境
const date = new intl.value.DateTimeFormat("fr-FR").format(new Date());

// 使用其他 Intl 功能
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

## Vanilla JS / Node.js 格式化函数

不使用框架时，从 `intlayer/format` 导入格式化函数。`locale` 选项是可选的，参见[使用哪个语言环境](#使用哪个语言环境？)。

### 导入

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

### 格式化函数

#### `number(value, options?)`

按语言环境的分组和小数格式化数字。

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
number(123456.789); // "123,456.789" (en-US)
number("1000000", { locale: "fr" }); // "1 000 000"
number(1234.5, { minimumFractionDigits: 2 }); // "1,234.50"
```

#### `percentage(value, options?)`

将数字格式化为百分比。大于 1 的值视为已经是百分比（`25` 和 `0.25` 都得到 `25%`）。

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
percentage(0.25); // "25%"
percentage(25); // "25%"
percentage(0.237, { minimumFractionDigits: 1 }); // "23.7%"
```

#### `currency(value, options?)`

将值格式化为货币。默认 `USD`，保留两位小数。

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - 常用选项: `currency`, `currencyDisplay` (`"symbol" | "code" | "name"`)

```ts
currency(1234.5, { currency: "EUR" }); // "€1,234.50"
currency("5000", { locale: "fr", currency: "CAD", currencyDisplay: "code" }); // "5 000,00 CAD"
```

#### `date(date, optionsOrPreset?)`

格式化日期或时间。

- **date**: `Date | string | number`
- **optionsOrPreset**: `Intl.DateTimeFormatOptions & { locale?: LocalesValues }` 或预设: `"short" | "long" | "dateOnly" | "timeOnly" | "full"`

```ts
date(new Date(), "short"); // 例如 "08/02/25, 02:30 PM"
date("2025-08-02T14:30:00Z", { locale: "fr", month: "long", day: "numeric" }); // "2 août"
```

#### `relativeTime(from, to?, options?)`

格式化两个时间点之间的间隔。第一个参数传当前时间，第二个传目标时间。

- **from**: `Date | string | number`
- **to**: `Date | string | number` (默认为 `new Date()`)
- **options**: `{ locale?, unit?, numeric?, style? }`
  - `unit` 默认为 `"second"`。

```ts
const now = new Date();
const in3Days = new Date(now.getTime() + 3 * 864e5);
relativeTime(now, in3Days, { unit: "day" }); // "in 3 days"

const twoHoursAgo = new Date(now.getTime() - 2 * 3600e3);
relativeTime(now, twoHoursAgo, { unit: "hour", numeric: "auto" }); // "2 hours ago"
```

#### `units(value, options?)`

格式化带单位的数字。

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - 仅应用 `unit`（默认 `"day"`，例如 `"kilometer"`、`"byte"`）、`unitDisplay`（`"short" | "narrow" | "long"`，默认 `"short"`）和 `useGrouping`（默认 `false`）。

```ts
units(5, { unit: "kilometer", unitDisplay: "long", locale: "en-US" }); // "5 kilometers"
units(1024, { unit: "byte", unitDisplay: "narrow" }); // "1024B"
```

#### `compact(value, options?)`

以紧凑记法格式化数字。

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
compact(1200); // "1.2K"
compact("1000000", { locale: "fr", compactDisplay: "long" }); // "1 million"
```

#### `list(values, options?)`

将数组格式化为本地化列表。

- **values**: `(string | number)[]`
- **options**: `Intl.ListFormatOptions & { locale?: LocalesValues }`
  - 常用选项: `type` (`"conjunction" | "disjunction" | "unit"`), `style` (`"long" | "short" | "narrow"`)

```ts
list(["apple", "banana", "orange"]); // "apple, banana, and orange"
list(["rouge", "vert", "bleu"], { locale: "fr", type: "disjunction" }); // "rouge, vert ou bleu"
list([1, 2, 3], { type: "unit" }); // "1, 2, 3"
```

## 带缓存的 Intl

`intlayer/format` 的 `Intl` 封装了全局 `Intl`，并缓存格式化器实例（`NumberFormat`、`DateTimeFormat`、`RelativeTimeFormat`、`ListFormat`、`DisplayNames`、`Collator`、`PluralRules`、`Segmenter`），不会在每次调用时重新创建。

> 如果引擎缺少 `Intl.DisplayNames`、`ListFormat` 或 `Segmenter`（例如 React Native 的 Hermes），会使用简单的 fallback，并在开发环境中警告一次。请加载 polyfill。

```ts
import { Intl } from "intlayer/format";

// 数字格式化
const numberFormat = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});
numberFormat.format(1234.5); // "£1,234.50"

// 语言、地区等的显示名称
const displayNames = new Intl.DisplayNames("fr", { type: "language" });
displayNames.of("en"); // "anglais"

// 用于排序的比较
const collator = new Intl.Collator("fr", { sensitivity: "base" });
collator.compare("é", "e"); // 0 (相等)

// 复数规则
const pluralRules = new Intl.PluralRules("fr");
pluralRules.select(1); // "one"
pluralRules.select(2); // "other"
```

### 其他 Intl 功能

#### `Intl.DisplayNames`

语言、地区、货币和文字的本地化名称：

```ts
import { Intl } from "intlayer/format";

const languageNames = new Intl.DisplayNames("en", { type: "language" });
languageNames.of("fr"); // "French"

const regionNames = new Intl.DisplayNames("fr", { type: "region" });
regionNames.of("US"); // "États-Unis"
```

#### `Intl.Collator`

按语言环境比较和排序字符串：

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

各语言环境的复数形式：

```ts
import { Intl } from "intlayer/format";

const pluralRules = new Intl.PluralRules("ar");
pluralRules.select(0); // "zero"
pluralRules.select(1); // "one"
pluralRules.select(2); // "two"
pluralRules.select(3); // "few"
pluralRules.select(11); // "many"
```

## 语言环境工具

### `getLocaleName(displayLocale, targetLocale?)`

获取语言环境的本地化名称：

```ts
import { getLocaleName } from "intlayer";

getLocaleName("fr", "en"); // "French"
getLocaleName("en", "fr"); // "Anglais"
getLocaleName("de", "es"); // "Alemán"
```

### `getLocaleLang(locale?)`

从语言环境中提取语言代码：

```ts
import { getLocaleLang } from "intlayer";

getLocaleLang("en-US"); // "en"
getLocaleLang("fr-CA"); // "fr"
getLocaleLang("de"); // "de"
```

### `getOgLocale(locale?)`

将 locale 转换为 `og:locale` 格式，即 `language_TERRITORY`：

```ts
import { getOgLocale } from "intlayer";

getOgLocale("en-GB"); // "en_GB"
getOgLocale("fr"); // "fr_FR"
```

### `getLocaleFromPath(inputUrl)`

从 URL 或 pathname 中提取语言环境。没有前缀时，结果取决于 routing 模式：`prefix-no-default` 下为默认语言环境，`prefix-all` 下为 `undefined`。

```ts
import { getLocaleFromPath } from "intlayer";

getLocaleFromPath("/en/dashboard"); // "en"
getLocaleFromPath("/fr/dashboard"); // "fr"
getLocaleFromPath("/dashboard"); // "en" (默认语言环境)
getLocaleFromPath("https://example.com/fr/dashboard"); // "fr"
```

### `getPathWithoutLocale(inputUrl, locales?)`

从 URL 或 pathname 中移除语言环境段：

```ts
import { getPathWithoutLocale } from "intlayer";

getPathWithoutLocale("/en/dashboard"); // "/dashboard"
getPathWithoutLocale("/fr/dashboard"); // "/dashboard"
getPathWithoutLocale("https://example.com/fr/dashboard"); // "https://example.com/dashboard"
```

### `getLocalizedUrl(url, currentLocale?, options?)`

生成本地化 URL。`options` 接受 `locales`、`defaultLocale`、`mode` 和其他 routing 设置；每项默认取自你的配置。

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

返回语言环境的文字方向：

```ts
import { getHTMLTextDir } from "intlayer";

getHTMLTextDir("en-US"); // "ltr"
getHTMLTextDir("ar"); // "rtl"
getHTMLTextDir("he"); // "rtl"
```

## 内容处理工具

### `getContent(node, nodeProps, plugins?)`

使用你传入的 plugins 转换内容节点。它由 `@intlayer/core/interpreter` 导出，而不是 `intlayer`。

```ts
import { getContent, translationPlugin } from "@intlayer/core/interpreter";

const content = getContent(
  contentNode,
  { dictionaryKey: "common", keyPath: [] },
  [translationPlugin("fr")]
);
```

### `getTranslation(languageContent, locale, fallback?)`

提取某个语言环境的内容。当 `locale` 没有内容时使用 `fallback` 语言环境。

```ts
import { getTranslation } from "intlayer";

const content = getTranslation(
  { en: "Hello", fr: "Bonjour", de: "Hallo" },
  "fr",
  "en"
); // "Bonjour"
```

### `getIntlayer(dictionaryKey, locale?, plugins?)`

获取并转换字典内容：

```ts
import { getIntlayer } from "intlayer";

const content = getIntlayer("common", "fr");
const nestedContent = getIntlayer("common", "fr", customPlugins);
```

## 注意事项

- 数字和日期辅助函数也接受字符串，内部会转换为数字或日期。
- 未传 `locale` 选项时按[解析顺序](#使用哪个语言环境？)处理，`defaultLocale` 排在最后。
- 这些工具是轻量 wrapper：高级格式化请传入标准的 `Intl` 选项。

## 常见问题

<FAQ>

<Question title="如何用 Intlayer 按特定时区格式化日期？">

将 `timeZone` 与其他 `Intl.DateTimeFormat` 选项一起传入。`"short"` 这类预设字符串不接受额外选项，因此请使用对象：

```ts
import { date } from "intlayer/format";

date("2025-08-02T14:30:00Z", {
  timeZone: "Asia/Tokyo",
  hour: "numeric",
  minute: "2-digit",
});
```

显式设置时区也能让服务端和浏览器输出相同的小时。

</Question>

<Question title="如何用用户的语言显示"昨天"或"3 天前"？">

调用 `relativeTime`，第一个参数是当前时间，第二个是目标日期，再指定想要的单位。添加 `numeric: "auto"` 可得到"昨天"这样的词，而不是"1 天前"。单位不会自动选择，默认是秒。

```ts
const now = new Date();
const yesterday = new Date(now.getTime() - 864e5);

relativeTime(now, yesterday, { unit: "day", numeric: "auto" }); // "yesterday"
```

</Question>

<Question title="为什么 percentage(1.5) 返回 1.5% 而不是 150%？">

`percentage` 把大于 1 的值视为已经是百分数，因此 `1.5` 表示 1.5%。要显示 150% 请传 `150`。小于等于 1 的值按比率读取：`0.25` 得到 25%，`1` 得到 100%。

</Question>

<Question title="Intlayer 的货币 formatter 会做货币换算吗？">

不会。`currency` 只按 locale 的符号、分隔符和位置格式化你给出的金额。`currency` 选项（默认 `USD`）只是标注金额，不改变其数值。请先用你自己的汇率换算价格，再传入结果和对应的货币代码。

</Question>

</FAQ>
