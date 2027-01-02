---
createdAt: 2024-08-13
updatedAt: 2027-01-01
priority: 8
title: "Formatter: số, ngày và tiền tệ theo locale"
description: "Định dạng số, phần trăm, tiền tệ, ngày, thời gian tương đối và đơn vị theo locale bằng các helper Intl có bộ nhớ đệm của Intlayer."
keywords:
  - Bộ định dạng
  - Intl
  - Số
  - Tiền tệ
  - Phần trăm
  - Ngày tháng
  - Thời gian tương đối
  - Đơn vị
  - Gọn
  - Danh sách
  - Quốc tế hóa
slugs:
  - doc
  - formatters
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "Thêm getOgLocale"
  - version: 10.0.0
    date: 2026-12-21
    changes: "Import các formatter từ `intlayer/format`, các export của chúng từ `intlayer` đã bị deprecated"
  - version: 9.6.0
    date: 2026-10-02
    changes: "Formatter dùng locale của request, sau đó là locale đã lưu, khi không truyền locale"
  - version: 9.4.0
    date: 2026-08-22
    changes: "Cập nhật theo kiến trúc Next.js >= 9.4.0"
  - version: 8.0.0
    date: 2026-01-20
    changes: "Thêm useIntl"
  - version: 6.2.0
    date: 2025-10-14
    changes: "Gỡ getIntlayerAsync khỏi các formatter"
  - version: 5.8.0
    date: 2025-08-20
    changes: "Thêm bộ định dạng cho vue. Thêm tài liệu cho bộ định dạng. Thêm tài liệu cho bộ định dạng danh sách. Thêm các tiện ích Intl bổ sung (DisplayNames, Collator, PluralRules). Thêm các tiện ích locale (getLocaleName, getLocaleLang, getLocaleFromPath, v.v.). Thêm các tiện ích xử lý nội dung (getContent, getTranslation, getIntlayer, v.v.)"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=864s
---

# Bộ định dạng Intlayer

<iframe title="Tất cả về i18n: Hướng dẫn đầy đủ về quốc tế hóa web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Mục lục

<TOC/>

## Tổng quan

Intlayer định dạng số, tiền tệ, ngày tháng và danh sách theo locale hiện tại, dựa trên các API `Intl` gốc. Bạn không cần truyền locale.

**Trong một framework**, hãy import các hook hoặc composable gắn với locale của ứng dụng:

| Framework                | Import                                 |
| ------------------------ | -------------------------------------- |
| **React** (client)       | `react-intlayer/format`                |
| **React** (server)       | `react-intlayer/server/format`         |
| **Next.js** (client)     | `next-intlayer/format`                 |
| **Next.js** (server)     | `next-intlayer/server/format`          |
| **React Native**         | `react-native-intlayer/format`         |
| **Vue**                  | `vue-intlayer/format`                  |
| **Preact**               | `preact-intlayer/format`               |
| **Solid**                | `solid-intlayer/format`                |
| **Svelte**               | `svelte-intlayer/format`               |
| **Angular**              | `angular-intlayer/format`              |
| **Lit**                  | `lit-intlayer/format`                  |
| **Astro**                | `astro-intlayer/format`                |
| **Remix**                | `remix-intlayer/format`                |
| **Vanilla JS** (client)  | `vanilla-intlayer/format`              |
| **Vanilla JS / Node.js** | `intlayer/format` (không cần provider) |

Giá trị hook trả về phụ thuộc vào framework: một hàm (React, Next.js, Preact, Solid, Astro, Remix, Vanilla JS), computed ref (Vue), store (Svelte), signal (Angular) hoặc controller có `.value` (Lit, truyền host: `useNumber(this)`). `useIntl` trả về accessor trong Solid, và `{ intl, subscribe }` trong Astro, Remix và Vanilla JS.

## Locale nào được sử dụng?

Tùy chọn `locale` luôn được ưu tiên. Nếu không, các formatter, hook của chúng (`useNumber`, `useDate`, `useList`…) và `useIntl` xác định locale theo thứ tự sau:

1. **Locale của provider** (`IntlayerProvider`), cho hook và composable.
2. **Locale của request hiện tại**, trên server, khi một tích hợp Intlayer xử lý request đó (`express-intlayer`, `fastify-intlayer`, `hono-intlayer`, `remix-intlayer`, `astro-intlayer`…).
3. **Locale được lưu trong trình duyệt** (cookie, `localStorage`, `sessionStorage`), locale mà bộ chuyển ngôn ngữ của bạn lưu lại.
4. **`defaultLocale`** trong cấu hình của bạn.

```ts
import { number, list } from "intlayer/format";

// Locale đã lưu: fr
number(1234.5); // "1 234,5"
list(["pomme", "banane"]); // "pomme et banane"
```

Bên ngoài provider hoặc tích hợp server, server định dạng với `defaultLocale` trong khi trình duyệt dùng locale đã lưu, điều này có thể gây lỗi hydration mismatch. Với các trang render trên server, hãy dùng provider hoặc truyền `locale` một cách tường minh.

- [Tôi có thể dùng Intlayer mà không cần provider toàn cục không?](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/vi/use_without_provider.md)

## Formatter cho React

### Bắt đầu nhanh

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
// Next.js client: "next-intlayer/format"
// Next.js server: "next-intlayer/server/format"
// Preact: "preact-intlayer/format"

const PriceDisplay = () => {
  const currency = useCurrency();
  const percentage = usePercentage();

  return (
    <div>
      <p>Giá: {currency(1234.5, { currency: "EUR" })}</p>
      <p>Giảm giá: {percentage(0.25)}</p>
    </div>
  );
};
```

### Các hook có sẵn

Tất cả hook dùng locale của `IntlayerProvider` (hoặc `IntlayerClientProvider` / `IntlayerServerProvider`).

| Hook                | Mô tả                               | Ví dụ đầu ra                  |
| ------------------- | ----------------------------------- | ----------------------------- |
| `useNumber()`       | Định dạng số có phân nhóm           | `"123,456.789"`               |
| `useCurrency()`     | Định dạng giá trị tiền tệ           | `"€1,234.50"`                 |
| `usePercentage()`   | Định dạng phần trăm                 | `"25%"`                       |
| `useDate()`         | Định dạng ngày và giờ               | `"Aug 2, 2025"`               |
| `useRelativeTime()` | Định dạng thời gian tương đối       | `"in 3 days"`                 |
| `useUnit()`         | Định dạng giá trị kèm đơn vị        | `"5 km"`                      |
| `useCompact()`      | Định dạng số dạng rút gọn           | `"1.2K"`                      |
| `useList()`         | Định dạng mảng thành danh sách      | `"apple, banana, and orange"` |
| `useIntl()`         | Lấy đối tượng `Intl` gắn với locale | Truy cập toàn bộ API `Intl`   |

### Ví dụ hoàn chỉnh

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

### Hook `useIntl`

`useIntl` trả về đối tượng `Intl` gắn với locale, dành cho các API như `DisplayNames`, `Collator` hoặc `PluralRules`. Trong React server components, import nó từ `react-intlayer/server` hoặc `next-intlayer/server/format`.

```tsx
import { useIntl } from "react-intlayer/format";

const MyComponent = () => {
  const intl = useIntl(); // dùng locale của context

  // API Intl chuẩn, locale được tự chèn khi là undefined
  const formatted = new intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(123.45);

  // Bạn vẫn có thể ghi đè locale
  const date = new intl.DateTimeFormat("fr-FR").format(new Date());

  // Truy cập các tính năng Intl khác
  const displayNames = new intl.DisplayNames(undefined, { type: "language" });
  const languageName = displayNames.of("fr"); // "French" (hoặc bản dịch)

  return (
    <div>
      <p>{formatted}</p>
      <p>{date}</p>
      <p>{languageName}</p>
    </div>
  );
};
```

## Formatter cho Vue

### Bắt đầu nhanh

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
    <p>Giá: {{ currency(1234.5, { currency: "EUR" }) }}</p>
    <p>Giảm giá: {{ percentage(0.25) }}</p>
  </div>
</template>
```

### Các composable có sẵn

Tất cả composable trả về computed ref đi theo locale của `IntlayerProvider` được inject. Đọc `.value` trong `<script>`; template tự unwrap.

| Composable          | Mô tả                               | Ví dụ đầu ra                  |
| ------------------- | ----------------------------------- | ----------------------------- |
| `useNumber()`       | Định dạng số có phân nhóm           | `"123,456.789"`               |
| `useCurrency()`     | Định dạng giá trị tiền tệ           | `"€1,234.50"`                 |
| `usePercentage()`   | Định dạng phần trăm                 | `"25%"`                       |
| `useDate()`         | Định dạng ngày và giờ               | `"Aug 2, 2025"`               |
| `useRelativeTime()` | Định dạng thời gian tương đối       | `"in 3 days"`                 |
| `useUnit()`         | Định dạng giá trị kèm đơn vị        | `"5 km"`                      |
| `useCompact()`      | Định dạng số dạng rút gọn           | `"1.2K"`                      |
| `useList()`         | Định dạng mảng thành danh sách      | `"apple, banana, and orange"` |
| `useIntl()`         | Lấy đối tượng `Intl` gắn với locale | Truy cập toàn bộ API `Intl`   |

### Ví dụ hoàn chỉnh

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

### Composable `useIntl`

`useIntl` trả về computed ref của một đối tượng `Intl` gắn với locale, khi bạn cần toàn bộ API `Intl`.

```vue
<script setup>
import { useIntl } from "vue-intlayer/format";

const intl = useIntl(); // dùng locale của context

// API Intl chuẩn, locale được tự chèn khi là undefined
const formatted = new intl.value.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
}).format(123.45);

// Bạn vẫn có thể ghi đè locale
const date = new intl.value.DateTimeFormat("fr-FR").format(new Date());

// Truy cập các tính năng Intl khác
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

## Formatter cho Vanilla JS / Node.js

Khi không dùng framework, import các formatter từ `intlayer/format`. Tùy chọn `locale` là không bắt buộc: xem [locale nào được sử dụng](#locale-nao-đuoc-su-dung?).

### Import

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

### Các hàm định dạng

#### `number(value, options?)`

Định dạng một số với phân nhóm và phần thập phân theo locale.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
number(123456.789); // "123,456.789" (en-US)
number("1000000", { locale: "fr" }); // "1 000 000"
number(1234.5, { minimumFractionDigits: 2 }); // "1,234.50"
```

#### `percentage(value, options?)`

Định dạng một số thành phần trăm. Giá trị lớn hơn 1 được hiểu sẵn là phần trăm (`25` và `0.25` đều cho `25%`).

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
percentage(0.25); // "25%"
percentage(25); // "25%"
percentage(0.237, { minimumFractionDigits: 1 }); // "23.7%"
```

#### `currency(value, options?)`

Định dạng một giá trị thành tiền tệ. Mặc định là `USD`, với hai chữ số thập phân.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - Thường dùng: `currency`, `currencyDisplay` (`"symbol" | "code" | "name"`)

```ts
currency(1234.5, { currency: "EUR" }); // "€1,234.50"
currency("5000", { locale: "fr", currency: "CAD", currencyDisplay: "code" }); // "5 000,00 CAD"
```

#### `date(date, optionsOrPreset?)`

Định dạng ngày hoặc giờ.

- **date**: `Date | string | number`
- **optionsOrPreset**: `Intl.DateTimeFormatOptions & { locale?: LocalesValues }` hoặc một preset: `"short" | "long" | "dateOnly" | "timeOnly" | "full"`

```ts
date(new Date(), "short"); // ví dụ "08/02/25, 02:30 PM"
date("2025-08-02T14:30:00Z", { locale: "fr", month: "long", day: "numeric" }); // "2 août"
```

#### `relativeTime(from, to?, options?)`

Định dạng khoảng thời gian giữa hai thời điểm. Truyền thời điểm hiện tại trước, mốc đích sau.

- **from**: `Date | string | number`
- **to**: `Date | string | number` (mặc định là `new Date()`)
- **options**: `{ locale?, unit?, numeric?, style? }`
  - `unit` mặc định là `"second"`.

```ts
const now = new Date();
const in3Days = new Date(now.getTime() + 3 * 864e5);
relativeTime(now, in3Days, { unit: "day" }); // "in 3 days"

const twoHoursAgo = new Date(now.getTime() - 2 * 3600e3);
relativeTime(now, twoHoursAgo, { unit: "hour", numeric: "auto" }); // "2 hours ago"
```

#### `units(value, options?)`

Định dạng một số kèm đơn vị.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - Chỉ áp dụng `unit` (mặc định `"day"`, ví dụ `"kilometer"`, `"byte"`), `unitDisplay` (`"short" | "narrow" | "long"`, mặc định `"short"`) và `useGrouping` (mặc định `false`).

```ts
units(5, { unit: "kilometer", unitDisplay: "long", locale: "en-US" }); // "5 kilometers"
units(1024, { unit: "byte", unitDisplay: "narrow" }); // "1024B"
```

#### `compact(value, options?)`

Định dạng một số theo ký hiệu rút gọn.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
compact(1200); // "1.2K"
compact("1000000", { locale: "fr", compactDisplay: "long" }); // "1 million"
```

#### `list(values, options?)`

Định dạng một mảng thành danh sách đã bản địa hóa.

- **values**: `(string | number)[]`
- **options**: `Intl.ListFormatOptions & { locale?: LocalesValues }`
  - Thường dùng: `type` (`"conjunction" | "disjunction" | "unit"`), `style` (`"long" | "short" | "narrow"`)

```ts
list(["apple", "banana", "orange"]); // "apple, banana, and orange"
list(["rouge", "vert", "bleu"], { locale: "fr", type: "disjunction" }); // "rouge, vert ou bleu"
list([1, 2, 3], { type: "unit" }); // "1, 2, 3"
```

## Intl có cache

`Intl` từ `intlayer/format` bọc `Intl` toàn cục và cache các instance formatter (`NumberFormat`, `DateTimeFormat`, `RelativeTimeFormat`, `ListFormat`, `DisplayNames`, `Collator`, `PluralRules`, `Segmenter`), nên chúng không bị tạo lại ở mỗi lần gọi.

> Nếu engine thiếu `Intl.DisplayNames`, `ListFormat` hoặc `Segmenter` (ví dụ Hermes của React Native), một fallback cơ bản được dùng và cảnh báo được ghi một lần khi phát triển. Hãy nạp polyfill.

```ts
import { Intl } from "intlayer/format";

// Định dạng số
const numberFormat = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});
numberFormat.format(1234.5); // "£1,234.50"

// Tên hiển thị của ngôn ngữ, khu vực, v.v.
const displayNames = new Intl.DisplayNames("fr", { type: "language" });
displayNames.of("en"); // "anglais"

// So sánh để sắp xếp
const collator = new Intl.Collator("fr", { sensitivity: "base" });
collator.compare("é", "e"); // 0 (bằng nhau)

// Quy tắc số nhiều
const pluralRules = new Intl.PluralRules("fr");
pluralRules.select(1); // "one"
pluralRules.select(2); // "other"
```

### Các tính năng Intl khác

#### `Intl.DisplayNames`

Tên đã bản địa hóa của ngôn ngữ, khu vực, tiền tệ và chữ viết:

```ts
import { Intl } from "intlayer/format";

const languageNames = new Intl.DisplayNames("en", { type: "language" });
languageNames.of("fr"); // "French"

const regionNames = new Intl.DisplayNames("fr", { type: "region" });
regionNames.of("US"); // "États-Unis"
```

#### `Intl.Collator`

So sánh và sắp xếp chuỗi theo locale:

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

Các dạng số nhiều ở từng locale:

```ts
import { Intl } from "intlayer/format";

const pluralRules = new Intl.PluralRules("ar");
pluralRules.select(0); // "zero"
pluralRules.select(1); // "one"
pluralRules.select(2); // "two"
pluralRules.select(3); // "few"
pluralRules.select(11); // "many"
```

## Tiện ích locale

### `getLocaleName(displayLocale, targetLocale?)`

Lấy tên đã bản địa hóa của một locale:

```ts
import { getLocaleName } from "intlayer";

getLocaleName("fr", "en"); // "French"
getLocaleName("en", "fr"); // "Anglais"
getLocaleName("de", "es"); // "Alemán"
```

### `getLocaleLang(locale?)`

Trích mã ngôn ngữ từ một locale:

```ts
import { getLocaleLang } from "intlayer";

getLocaleLang("en-US"); // "en"
getLocaleLang("fr-CA"); // "fr"
getLocaleLang("de"); // "de"
```

### `getOgLocale(locale?)`

Chuyển một locale sang định dạng `og:locale`, tức `language_TERRITORY`:

```ts
import { getOgLocale } from "intlayer";

getOgLocale("en-GB"); // "en_GB"
getOgLocale("fr"); // "fr_FR"
```

### `getLocaleFromPath(inputUrl)`

Trích locale từ một URL hoặc pathname. Khi không có tiền tố, kết quả phụ thuộc vào chế độ routing: locale mặc định với `prefix-no-default`, `undefined` với `prefix-all`.

```ts
import { getLocaleFromPath } from "intlayer";

getLocaleFromPath("/en/dashboard"); // "en"
getLocaleFromPath("/fr/dashboard"); // "fr"
getLocaleFromPath("/dashboard"); // "en" (locale mặc định)
getLocaleFromPath("https://example.com/fr/dashboard"); // "fr"
```

### `getPathWithoutLocale(inputUrl, locales?)`

Loại bỏ phần locale khỏi URL hoặc pathname:

```ts
import { getPathWithoutLocale } from "intlayer";

getPathWithoutLocale("/en/dashboard"); // "/dashboard"
getPathWithoutLocale("/fr/dashboard"); // "/dashboard"
getPathWithoutLocale("https://example.com/fr/dashboard"); // "https://example.com/dashboard"
```

### `getLocalizedUrl(url, currentLocale?, options?)`

Tạo URL đã bản địa hóa. `options` nhận `locales`, `defaultLocale`, `mode` và các thiết lập routing khác; mỗi mục mặc định lấy từ cấu hình của bạn.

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

Trả về hướng văn bản của một locale:

```ts
import { getHTMLTextDir } from "intlayer";

getHTMLTextDir("en-US"); // "ltr"
getHTMLTextDir("ar"); // "rtl"
getHTMLTextDir("he"); // "rtl"
```

## Tiện ích xử lý nội dung

### `getContent(node, nodeProps, plugins?)`

Chuyển đổi một node nội dung bằng các plugin bạn truyền vào. Hàm được export bởi `@intlayer/core/interpreter`, không phải `intlayer`.

```ts
import { getContent, translationPlugin } from "@intlayer/core/interpreter";

const content = getContent(
  contentNode,
  { dictionaryKey: "common", keyPath: [] },
  [translationPlugin("fr")]
);
```

### `getTranslation(languageContent, locale, fallback?)`

Trích nội dung của một locale. `fallback` là locale được dùng khi `locale` không có nội dung.

```ts
import { getTranslation } from "intlayer";

const content = getTranslation(
  { en: "Hello", fr: "Bonjour", de: "Hallo" },
  "fr",
  "en"
); // "Bonjour"
```

### `getIntlayer(dictionaryKey, locale?, plugins?)`

Lấy và chuyển đổi nội dung của một từ điển:

```ts
import { getIntlayer } from "intlayer";

const content = getIntlayer("common", "fr");
const nestedContent = getIntlayer("common", "fr", customPlugins);
```

## Ghi chú

- Các helper số và ngày cũng nhận string, được chuyển nội bộ thành số hoặc ngày.
- Khi không có tùy chọn `locale`, áp dụng [thứ tự xác định](#locale-nao-đuoc-su-dung?); `defaultLocale` đứng cuối.
- Các tiện ích này là wrapper mỏng: để định dạng nâng cao, hãy truyền các tùy chọn `Intl` tiêu chuẩn.

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Làm thế nào để định dạng ngày theo múi giờ cụ thể với Intlayer?">

Truyền `timeZone` cùng các tùy chọn khác của `Intl.DateTimeFormat`. Chuỗi preset như `"short"` không nhận tùy chọn thêm, nên hãy dùng object:

```ts
import { date } from "intlayer/format";

date("2025-08-02T14:30:00Z", {
  timeZone: "Asia/Tokyo",
  hour: "numeric",
  minute: "2-digit",
});
```

Đặt múi giờ tường minh cũng giúp output của server và trình duyệt cùng một giờ.

</Question>

<Question title="Làm thế nào để hiển thị 'hôm qua' hoặc '3 ngày trước' theo ngôn ngữ người dùng?">

Gọi `relativeTime` với thời điểm hiện tại đầu tiên, ngày đích thứ hai và đơn vị bạn muốn. Thêm `numeric: "auto"` để có các từ như "yesterday" thay vì "1 day ago". Đơn vị không được chọn tự động và mặc định là giây.

```ts
const now = new Date();
const yesterday = new Date(now.getTime() - 864e5);

relativeTime(now, yesterday, { unit: "day", numeric: "auto" }); // "yesterday"
```

</Question>

<Question title="Tại sao percentage(1.5) trả về 1.5% thay vì 150%?">

`percentage` coi mọi giá trị lớn hơn 1 là đã ở dạng phần trăm, nên `1.5` nghĩa là 1,5%. Truyền `150` để hiển thị 150%. Giá trị từ 1 trở xuống được hiểu là tỷ lệ: `0.25` cho 25% và `1` cho 100%.

</Question>

<Question title="Formatter tiền tệ của Intlayer có chuyển đổi giữa các loại tiền không?">

Không. `currency` chỉ định dạng số tiền bạn đưa vào, với ký hiệu, dấu phân cách và vị trí theo locale. Tùy chọn `currency` (mặc định `USD`) gắn nhãn cho số tiền, không đổi giá trị của nó. Hãy quy đổi giá bằng tỷ giá của bạn trước, rồi truyền kết quả cùng mã tiền tệ tương ứng.

</Question>

</FAQ>
