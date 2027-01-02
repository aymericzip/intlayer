---
createdAt: 2024-08-13
updatedAt: 2027-01-01
priority: 8
title: "Formatter: angka, tanggal, dan mata uang per locale"
description: "Format angka, persentase, mata uang, tanggal, waktu relatif, dan satuan sesuai locale dengan helper Intl ber-cache milik Intlayer."
keywords:
  - Formatters
  - Intl
  - Number
  - Currency
  - Percentage
  - Date
  - Relative Time
  - Units
  - Compact
  - List
  - Internationalization
slugs:
  - doc
  - formatters
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "Menambahkan getOgLocale"
  - version: 10.0.0
    date: 2026-12-21
    changes: "Impor formatter dari `intlayer/format`, export-nya dari `intlayer` sudah deprecated"
  - version: 9.6.0
    date: 2026-10-02
    changes: "Formatter menggunakan locale request, lalu locale tersimpan, saat tidak ada locale yang diberikan"
  - version: 9.4.0
    date: 2026-08-22
    changes: "Pembaruan ke arsitektur Next.js >= 9.4.0"
  - version: 8.0.0
    date: 2026-01-20
    changes: "Menambahkan useIntl"
  - version: 6.2.0
    date: 2025-10-14
    changes: "Menghapus getIntlayerAsync dari formatter"
  - version: 5.8.0
    date: 2025-08-20
    changes: "Menambahkan formatters untuk vue. Menambahkan dokumentasi formatters. Menambahkan dokumentasi list formatter. Menambahkan utilitas Intl tambahan (DisplayNames, Collator, PluralRules). Menambahkan utilitas lokal (getLocaleName, getLocaleLang, getLocaleFromPath, dll.). Menambahkan utilitas penanganan konten (getContent, getTranslation, getIntlayer, dll.)"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=864s
---

# Formatters Intlayer

<iframe title="Semua tentang i18n: Panduan lengkap internasionalisasi web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Daftar Isi

<TOC/>

## Ikhtisar

Intlayer memformat angka, mata uang, tanggal, dan daftar sesuai locale saat ini, di atas API `Intl` bawaan. Anda tidak perlu meneruskan locale.

**Di dalam framework**, impor hook atau composable yang terikat ke locale aplikasi Anda:

| Framework                | Import                             |
| ------------------------ | ---------------------------------- |
| **React** (client)       | `react-intlayer/format`            |
| **React** (server)       | `react-intlayer/server/format`     |
| **Next.js** (client)     | `next-intlayer/format`             |
| **Next.js** (server)     | `next-intlayer/server/format`      |
| **React Native**         | `react-native-intlayer/format`     |
| **Vue**                  | `vue-intlayer/format`              |
| **Preact**               | `preact-intlayer/format`           |
| **Solid**                | `solid-intlayer/format`            |
| **Svelte**               | `svelte-intlayer/format`           |
| **Angular**              | `angular-intlayer/format`          |
| **Lit**                  | `lit-intlayer/format`              |
| **Astro**                | `astro-intlayer/format`            |
| **Remix**                | `remix-intlayer/format`            |
| **Vanilla JS** (client)  | `vanilla-intlayer/format`          |
| **Vanilla JS / Node.js** | `intlayer/format` (tanpa provider) |

Nilai yang dikembalikan hook bergantung pada framework: fungsi (React, Next.js, Preact, Solid, Astro, Remix, Vanilla JS), computed ref (Vue), store (Svelte), signal (Angular), atau controller yang menyediakan `.value` (Lit, teruskan host: `useNumber(this)`). `useIntl` mengembalikan accessor di Solid, dan `{ intl, subscribe }` di Astro, Remix, dan Vanilla JS.

## Locale mana yang digunakan?

Opsi `locale` selalu diutamakan. Jika tidak ada, formatter, hook-nya (`useNumber`, `useDate`, `useList`…), dan `useIntl` menentukannya dengan urutan berikut:

1. **Locale dari provider** (`IntlayerProvider`), untuk hook dan composable.
2. **Locale dari request saat ini**, di server, ketika integrasi Intlayer menanganinya (`express-intlayer`, `fastify-intlayer`, `hono-intlayer`, `remix-intlayer`, `astro-intlayer`…).
3. **Locale yang tersimpan di browser** (cookie, `localStorage`, `sessionStorage`), yang disimpan oleh pengalih bahasa Anda.
4. **`defaultLocale`** dari konfigurasi Anda.

```ts
import { number, list } from "intlayer/format";

// Locale tersimpan: fr
number(1234.5); // "1 234,5"
list(["pomme", "banane"]); // "pomme et banane"
```

Di luar provider atau integrasi server, server memformat dengan `defaultLocale` sementara browser memakai locale tersimpan, sehingga bisa terjadi hydration mismatch. Untuk halaman yang dirender di server, gunakan provider atau teruskan `locale` secara eksplisit.

- [Bisakah saya menggunakan Intlayer tanpa provider global?](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/id/use_without_provider.md)

## Formatter React

### Mulai Cepat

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
      <p>Harga: {currency(1234.5, { currency: "EUR" })}</p>
      <p>Diskon: {percentage(0.25)}</p>
    </div>
  );
};
```

### Hook yang Tersedia

Semua hook memakai locale dari `IntlayerProvider` (atau `IntlayerClientProvider` / `IntlayerServerProvider`).

| Hook                | Deskripsi                                    | Contoh Output                 |
| ------------------- | -------------------------------------------- | ----------------------------- |
| `useNumber()`       | Memformat angka dengan pemisah               | `"123,456.789"`               |
| `useCurrency()`     | Memformat nilai mata uang                    | `"€1,234.50"`                 |
| `usePercentage()`   | Memformat persentase                         | `"25%"`                       |
| `useDate()`         | Memformat tanggal dan waktu                  | `"Aug 2, 2025"`               |
| `useRelativeTime()` | Memformat waktu relatif                      | `"in 3 days"`                 |
| `useUnit()`         | Memformat nilai dengan satuan                | `"5 km"`                      |
| `useCompact()`      | Memformat angka dalam notasi ringkas         | `"1.2K"`                      |
| `useList()`         | Memformat array sebagai daftar               | `"apple, banana, and orange"` |
| `useIntl()`         | Mendapatkan objek `Intl` yang terikat locale | Akses penuh ke API `Intl`     |

### Contoh Lengkap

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

`useIntl` mengembalikan objek `Intl` yang terikat locale, untuk API seperti `DisplayNames`, `Collator`, atau `PluralRules`. Di React server components, impor dari `react-intlayer/server` atau `next-intlayer/server/format`.

```tsx
import { useIntl } from "react-intlayer/format";

const MyComponent = () => {
  const intl = useIntl(); // memakai locale dari context

  // API Intl standar, locale disisipkan otomatis saat undefined
  const formatted = new intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(123.45);

  // Anda tetap bisa mengganti locale
  const date = new intl.DateTimeFormat("fr-FR").format(new Date());

  // Akses fitur Intl lainnya
  const displayNames = new intl.DisplayNames(undefined, { type: "language" });
  const languageName = displayNames.of("fr"); // "French" (atau terjemahannya)

  return (
    <div>
      <p>{formatted}</p>
      <p>{date}</p>
      <p>{languageName}</p>
    </div>
  );
};
```

## Formatter Vue

### Mulai Cepat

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
    <p>Harga: {{ currency(1234.5, { currency: "EUR" }) }}</p>
    <p>Diskon: {{ percentage(0.25) }}</p>
  </div>
</template>
```

### Composable yang Tersedia

Semua composable mengembalikan computed ref yang mengikuti locale dari `IntlayerProvider` yang di-inject. Baca `.value` di `<script>`; template membukanya otomatis.

| Composable          | Deskripsi                                    | Contoh Output                 |
| ------------------- | -------------------------------------------- | ----------------------------- |
| `useNumber()`       | Memformat angka dengan pemisah               | `"123,456.789"`               |
| `useCurrency()`     | Memformat nilai mata uang                    | `"€1,234.50"`                 |
| `usePercentage()`   | Memformat persentase                         | `"25%"`                       |
| `useDate()`         | Memformat tanggal dan waktu                  | `"Aug 2, 2025"`               |
| `useRelativeTime()` | Memformat waktu relatif                      | `"in 3 days"`                 |
| `useUnit()`         | Memformat nilai dengan satuan                | `"5 km"`                      |
| `useCompact()`      | Memformat angka dalam notasi ringkas         | `"1.2K"`                      |
| `useList()`         | Memformat array sebagai daftar               | `"apple, banana, and orange"` |
| `useIntl()`         | Mendapatkan objek `Intl` yang terikat locale | Akses penuh ke API `Intl`     |

### Contoh Lengkap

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

`useIntl` mengembalikan computed ref dari objek `Intl` yang terikat locale, saat Anda membutuhkan seluruh API `Intl`.

```vue
<script setup>
import { useIntl } from "vue-intlayer/format";

const intl = useIntl(); // memakai locale dari context

// API Intl standar, locale disisipkan otomatis saat undefined
const formatted = new intl.value.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
}).format(123.45);

// Anda tetap bisa mengganti locale
const date = new intl.value.DateTimeFormat("fr-FR").format(new Date());

// Akses fitur Intl lainnya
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

## Formatter Vanilla JS / Node.js

Tanpa framework, impor formatter dari `intlayer/format`. Opsi `locale` bersifat opsional: lihat [locale mana yang digunakan](#locale-mana-yang-digunakan?).

### Impor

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

### Fungsi Formatter

#### `number(value, options?)`

Memformat angka dengan pemisah dan desimal sesuai locale.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
number(123456.789); // "123,456.789" (en-US)
number("1000000", { locale: "fr" }); // "1 000 000"
number(1234.5, { minimumFractionDigits: 2 }); // "1,234.50"
```

#### `percentage(value, options?)`

Memformat angka sebagai persentase. Nilai lebih besar dari 1 dianggap sudah berupa persentase (`25` dan `0.25` sama-sama menghasilkan `25%`).

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
percentage(0.25); // "25%"
percentage(25); // "25%"
percentage(0.237, { minimumFractionDigits: 1 }); // "23.7%"
```

#### `currency(value, options?)`

Memformat nilai sebagai mata uang. Default `USD`, dengan dua angka desimal.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - Opsi umum: `currency`, `currencyDisplay` (`"symbol" | "code" | "name"`)

```ts
currency(1234.5, { currency: "EUR" }); // "€1,234.50"
currency("5000", { locale: "fr", currency: "CAD", currencyDisplay: "code" }); // "5 000,00 CAD"
```

#### `date(date, optionsOrPreset?)`

Memformat tanggal atau waktu.

- **date**: `Date | string | number`
- **optionsOrPreset**: `Intl.DateTimeFormatOptions & { locale?: LocalesValues }` atau preset: `"short" | "long" | "dateOnly" | "timeOnly" | "full"`

```ts
date(new Date(), "short"); // misalnya "08/02/25, 02:30 PM"
date("2025-08-02T14:30:00Z", { locale: "fr", month: "long", day: "numeric" }); // "2 août"
```

#### `relativeTime(from, to?, options?)`

Memformat selang waktu antara dua titik waktu. Teruskan waktu sekarang lebih dulu, lalu targetnya.

- **from**: `Date | string | number`
- **to**: `Date | string | number` (default `new Date()`)
- **options**: `{ locale?, unit?, numeric?, style? }`
  - `unit` secara default adalah `"second"`.

```ts
const now = new Date();
const in3Days = new Date(now.getTime() + 3 * 864e5);
relativeTime(now, in3Days, { unit: "day" }); // "in 3 days"

const twoHoursAgo = new Date(now.getTime() - 2 * 3600e3);
relativeTime(now, twoHoursAgo, { unit: "hour", numeric: "auto" }); // "2 hours ago"
```

#### `units(value, options?)`

Memformat angka dengan satuan.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - Hanya `unit` (default `"day"`, misalnya `"kilometer"`, `"byte"`), `unitDisplay` (`"short" | "narrow" | "long"`, default `"short"`), dan `useGrouping` (default `false`) yang diterapkan.

```ts
units(5, { unit: "kilometer", unitDisplay: "long", locale: "en-US" }); // "5 kilometers"
units(1024, { unit: "byte", unitDisplay: "narrow" }); // "1024B"
```

#### `compact(value, options?)`

Memformat angka dalam notasi ringkas.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
compact(1200); // "1.2K"
compact("1000000", { locale: "fr", compactDisplay: "long" }); // "1 million"
```

#### `list(values, options?)`

Memformat array sebagai daftar yang dilokalkan.

- **values**: `(string | number)[]`
- **options**: `Intl.ListFormatOptions & { locale?: LocalesValues }`
  - Opsi umum: `type` (`"conjunction" | "disjunction" | "unit"`), `style` (`"long" | "short" | "narrow"`)

```ts
list(["apple", "banana", "orange"]); // "apple, banana, and orange"
list(["rouge", "vert", "bleu"], { locale: "fr", type: "disjunction" }); // "rouge, vert ou bleu"
list([1, 2, 3], { type: "unit" }); // "1, 2, 3"
```

## Intl dengan Cache

`Intl` dari `intlayer/format` membungkus `Intl` global dan menyimpan instance formatter di cache (`NumberFormat`, `DateTimeFormat`, `RelativeTimeFormat`, `ListFormat`, `DisplayNames`, `Collator`, `PluralRules`, `Segmenter`), sehingga tidak dibuat ulang di setiap pemanggilan.

> Jika engine tidak memiliki `Intl.DisplayNames`, `ListFormat`, atau `Segmenter` (misalnya Hermes pada React Native), fallback sederhana digunakan dan peringatan dicatat sekali saat development. Muat polyfill.

```ts
import { Intl } from "intlayer/format";

// Pemformatan angka
const numberFormat = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});
numberFormat.format(1234.5); // "£1,234.50"

// Nama tampilan bahasa, wilayah, dll.
const displayNames = new Intl.DisplayNames("fr", { type: "language" });
displayNames.of("en"); // "anglais"

// Collation untuk pengurutan
const collator = new Intl.Collator("fr", { sensitivity: "base" });
collator.compare("é", "e"); // 0 (sama)

// Aturan jamak
const pluralRules = new Intl.PluralRules("fr");
pluralRules.select(1); // "one"
pluralRules.select(2); // "other"
```

### Fitur Intl Lainnya

#### `Intl.DisplayNames`

Nama bahasa, wilayah, mata uang, dan aksara yang dilokalkan:

```ts
import { Intl } from "intlayer/format";

const languageNames = new Intl.DisplayNames("en", { type: "language" });
languageNames.of("fr"); // "French"

const regionNames = new Intl.DisplayNames("fr", { type: "region" });
regionNames.of("US"); // "États-Unis"
```

#### `Intl.Collator`

Perbandingan dan pengurutan string sesuai locale:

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

Bentuk jamak di tiap locale:

```ts
import { Intl } from "intlayer/format";

const pluralRules = new Intl.PluralRules("ar");
pluralRules.select(0); // "zero"
pluralRules.select(1); // "one"
pluralRules.select(2); // "two"
pluralRules.select(3); // "few"
pluralRules.select(11); // "many"
```

## Utilitas Locale

### `getLocaleName(displayLocale, targetLocale?)`

Mengambil nama locale yang dilokalkan:

```ts
import { getLocaleName } from "intlayer";

getLocaleName("fr", "en"); // "French"
getLocaleName("en", "fr"); // "Anglais"
getLocaleName("de", "es"); // "Alemán"
```

### `getLocaleLang(locale?)`

Mengambil kode bahasa dari sebuah locale:

```ts
import { getLocaleLang } from "intlayer";

getLocaleLang("en-US"); // "en"
getLocaleLang("fr-CA"); // "fr"
getLocaleLang("de"); // "de"
```

### `getOgLocale(locale?)`

Mengonversi locale ke format `og:locale`, yaitu `language_TERRITORY`:

```ts
import { getOgLocale } from "intlayer";

getOgLocale("en-GB"); // "en_GB"
getOgLocale("fr"); // "fr_FR"
```

### `getLocaleFromPath(inputUrl)`

Mengambil locale dari URL atau pathname. Tanpa prefiks, hasilnya bergantung pada mode routing: locale default pada `prefix-no-default`, `undefined` pada `prefix-all`.

```ts
import { getLocaleFromPath } from "intlayer";

getLocaleFromPath("/en/dashboard"); // "en"
getLocaleFromPath("/fr/dashboard"); // "fr"
getLocaleFromPath("/dashboard"); // "en" (locale default)
getLocaleFromPath("https://example.com/fr/dashboard"); // "fr"
```

### `getPathWithoutLocale(inputUrl, locales?)`

Menghapus segmen locale dari URL atau pathname:

```ts
import { getPathWithoutLocale } from "intlayer";

getPathWithoutLocale("/en/dashboard"); // "/dashboard"
getPathWithoutLocale("/fr/dashboard"); // "/dashboard"
getPathWithoutLocale("https://example.com/fr/dashboard"); // "https://example.com/dashboard"
```

### `getLocalizedUrl(url, currentLocale?, options?)`

Membuat URL yang dilokalkan. `options` menerima `locales`, `defaultLocale`, `mode`, dan pengaturan routing lainnya; masing-masing secara default diambil dari konfigurasi Anda.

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

Mengembalikan arah teks sebuah locale:

```ts
import { getHTMLTextDir } from "intlayer";

getHTMLTextDir("en-US"); // "ltr"
getHTMLTextDir("ar"); // "rtl"
getHTMLTextDir("he"); // "rtl"
```

## Utilitas Pengelolaan Konten

### `getContent(node, nodeProps, plugins?)`

Mentransformasi node konten dengan plugin yang Anda teruskan. Diekspor oleh `@intlayer/core/interpreter`, bukan oleh `intlayer`.

```ts
import { getContent, translationPlugin } from "@intlayer/core/interpreter";

const content = getContent(
  contentNode,
  { dictionaryKey: "common", keyPath: [] },
  [translationPlugin("fr")]
);
```

### `getTranslation(languageContent, locale, fallback?)`

Mengambil konten satu locale. `fallback` adalah locale yang dipakai ketika `locale` tidak memiliki konten.

```ts
import { getTranslation } from "intlayer";

const content = getTranslation(
  { en: "Hello", fr: "Bonjour", de: "Hallo" },
  "fr",
  "en"
); // "Bonjour"
```

### `getIntlayer(dictionaryKey, locale?, plugins?)`

Mengambil dan mentransformasi konten sebuah dictionary:

```ts
import { getIntlayer } from "intlayer";

const content = getIntlayer("common", "fr");
const nestedContent = getIntlayer("common", "fr", customPlugins);
```

## Catatan

- Helper angka dan tanggal juga menerima string, yang secara internal dikonversi menjadi angka atau tanggal.
- Tanpa opsi `locale`, berlaku [urutan penentuan](#locale-mana-yang-digunakan?); `defaultLocale` menjadi yang terakhir.
- Utilitas ini adalah wrapper tipis: untuk pemformatan lanjutan, teruskan opsi `Intl` standar.

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bagaimana cara memformat tanggal dalam time zone tertentu dengan Intlayer?">

Teruskan `timeZone` bersama opsi `Intl.DateTimeFormat` lainnya. String preset seperti `"short"` tidak menerima opsi tambahan, jadi gunakan objek:

```ts
import { date } from "intlayer/format";

date("2025-08-02T14:30:00Z", {
  timeZone: "Asia/Tokyo",
  hour: "numeric",
  minute: "2-digit",
});
```

Menetapkan zona secara eksplisit juga membuat output server dan browser berada di jam yang sama.

</Question>

<Question title="Bagaimana cara menampilkan 'kemarin' atau '3 hari yang lalu' dalam bahasa user?">

Panggil `relativeTime` dengan waktu sekarang sebagai argumen pertama, tanggal target sebagai argumen kedua, dan unit yang Anda inginkan. Tambahkan `numeric: "auto"` untuk kata seperti "yesterday" alih-alih "1 day ago". Unit tidak dipilih otomatis dan default-nya detik.

```ts
const now = new Date();
const yesterday = new Date(now.getTime() - 864e5);

relativeTime(now, yesterday, { unit: "day", numeric: "auto" }); // "yesterday"
```

</Question>

<Question title="Mengapa percentage(1.5) mengembalikan 1.5% dan bukan 150%?">

`percentage` menganggap nilai yang lebih besar dari 1 sudah dinyatakan dalam persen, sehingga `1.5` berarti 1,5%. Teruskan `150` untuk menampilkan 150%. Nilai 1 atau kurang dibaca sebagai rasio: `0.25` menghasilkan 25% dan `1` menghasilkan 100%.

</Question>

<Question title="Apakah currency formatter Intlayer mengonversi antar mata uang?">

Tidak. `currency` hanya memformat jumlah yang Anda berikan, dengan simbol, pemisah, dan posisi sesuai locale. Opsi `currency` (default `USD`) memberi label pada jumlah, tidak mengubah nilainya. Konversi harga dengan kurs Anda sendiri dulu, lalu teruskan hasilnya beserta kode mata uang yang sesuai.

</Question>

</FAQ>
