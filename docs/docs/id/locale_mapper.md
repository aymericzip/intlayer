---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Locale Mapper: localeMap, localeFlatMap, localeRecord"
description: "Ubah data locale dengan localeMap, localeFlatMap, dan localeRecord untuk membuat rute, parameter statis, dan objek per locale."
keywords:
  - Pemeta Locale
  - Memulai
  - Intlayer
  - Aplikasi
  - Paket
slugs:
  - doc
  - locale-mapper
history:
  - version: 5.7.2
    date: 2025-07-27
    changes: "Menambahkan dokumentasi pemeta locale"
author: aymericzip
---

# Pemeta Locale

Pemeta Locale membuat data untuk setiap locale Anda dengan tiga fungsi: `localeMap`, `localeFlatMap`, dan `localeRecord`.

## Cara Kerja Pemeta Locale

Pemeta Locale beroperasi pada objek `LocaleData` yang berisi semua informasi yang diperlukan tentang sebuah locale:

```typescript
type LocaleData = {
  locale: LocalesValues; // Kode locale saat ini (misalnya, 'en', 'fr')
  defaultLocale: LocalesValues; // Kode locale default
  isDefault: boolean; // Apakah ini adalah locale default
  locales: LocalesValues[]; // Array dari semua locale yang tersedia
  urlPrefix: string; // Prefix URL untuk locale ini (misalnya, '/fr' atau '')
};
```

Fungsi pemeta secara otomatis menghasilkan data ini untuk setiap locale dalam konfigurasi Anda, dengan mempertimbangkan:

- Daftar locale yang telah Anda konfigurasi
- Pengaturan locale default
- Apakah locale default harus diberi prefix di URL

## Fungsi Inti

### `localeMap`

Mengubah setiap locale menjadi sebuah objek tunggal menggunakan fungsi pemeta.

```typescript
localeMap<T>(
  mapper: (locale: LocaleData) => T,
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**Contoh: Membuat objek route**

```typescript
import { localeMap } from "intlayer";

const routes = localeMap((localizedData) => ({
  path: localizedData.urlPrefix,
  name: localizedData.locale,
  isDefault: localizedData.isDefault,
  locales: localizedData.locales,
  defaultLocale: localizedData.defaultLocale,
}));

// Hasil:
// [
//   { path: '', name: 'en', isDefault: true, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/fr', name: 'fr', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/es', name: 'es', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' }
// ]
```

### `localeFlatMap`

Mirip dengan `localeMap`, tetapi fungsi pemeta mengembalikan array objek yang kemudian diratakan menjadi satu array tunggal.

```typescript
localeFlatMap<T>(
  mapper: (locale: LocaleData) => T[],
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**Contoh: Membuat beberapa route per locale**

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

// Hasil:
// [
//   { path: '', name: 'en', isDefault: true },
//   { path: '/about', name: 'en-about', isDefault: true },
//   { path: '/fr', name: 'fr', isDefault: false },
//   { path: '/fr/about', name: 'fr-about', isDefault: false },
//   { path: '/es', name: 'es', isDefault: false },
//   { path: '/es/about', name: 'es-about', isDefault: false }
// ]
```

### `localeRecord`

Membuat objek record di mana setiap locale menjadi kunci yang memetakan ke nilai yang diubah oleh fungsi pemeta.

```typescript
localeRecord<T>(
  mapper: (locale: LocaleData) => T,
  locales?: Locales[],
  defaultLocale?: Locales,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): Record<Locales, T>
```

**Contoh: Memuat file terjemahan**

```typescript
import { localeRecord } from "intlayer";

const translations = localeRecord(({ locale }) =>
  require(`./translations/${locale}.json`)
);

// Hasil:
// {
//   en: { welcome: 'Welcome', hello: 'Hello' },
//   fr: { welcome: 'Bienvenue', hello: 'Bonjour' },
//   es: { welcome: 'Bienvenido', hello: 'Hola' }
// }
```

## Mengatur Locale Mapper

Locale Mapper secara otomatis menggunakan konfigurasi Intlayer Anda, tetapi Anda dapat menimpa default dengan melewatkan parameter:

### Menggunakan Konfigurasi Default

```typescript
import { localeMap } from "intlayer";

// Menggunakan konfigurasi dari intlayer.config.ts
const routes = localeMap((data) => ({
  path: data.urlPrefix,
  locale: data.locale,
}));
```

### Menimpa Konfigurasi

```typescript
import { localeMap } from "intlayer";

// Menimpa locales dan default locale
const customRoutes = localeMap(
  (data) => ({ path: data.urlPrefix, locale: data.locale }),
  ["en", "fr", "de"], // Locales kustom
  "en", // Default locale kustom
  "prefix-all" // Mode routing: prefix untuk semua locale, termasuk default
);
```

## Contoh Penggunaan Lanjutan

### Membuat Menu Navigasi

```typescript
import { localeMap } from "intlayer";

const navigationItems = localeMap((data) => ({
  label: data.locale.toUpperCase(),
  href: data.urlPrefix || "/",
  isActive: data.isDefault,
  flag: `/flags/${data.locale}.svg`,
}));
```

### Menghasilkan Data Sitemap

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

### Pemuatan Terjemahan Dinamis

```typescript
import { localeRecord } from "intlayer";

const translationModules = localeRecord(({ locale }) => ({
  messages: import(`./locales/${locale}/messages.json`),
  validation: import(`./locales/${locale}/validation.json`),
  metadata: {
    locale,
    direction: ["ar", "he", "fa"].includes(locale) ? "rtl" : "ltr",
  },
}));
```

## Integrasi Konfigurasi

Locale Mapper membaca konfigurasi Intlayer Anda:

- **Locales**: Secara otomatis menggunakan `configuration.internationalization.locales`
- **Default Locale**: Menggunakan `configuration.internationalization.defaultLocale`
- **URL Prefixing**: Menghormati `configuration.routing.mode`

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bagaimana cara menghasilkan static params untuk setiap locale di Next.js App Router?">

Re-export fungsi siap pakai dari `next-intlayer` di layout atau page `[locale]` Anda:

```ts
export { generateStaticParams } from "next-intlayer";
```

Fungsi ini mengembalikan satu objek `{ locale }` per locale yang dikonfigurasi. Gunakan `localeMap(({ locale }) => ({ locale }))` dari `intlayer` ketika Anda perlu memfilter daftar atau menggabungkannya dengan parameter route lain.

</Question>

<Question title="Bagaimana cara menampilkan semua bahasa aplikasi saya dengan nama aslinya?">

Gabungkan `localeMap` dengan `getLocaleName`, yang mengembalikan nama locale dalam bahasa itu sendiri ketika Anda memberi satu argumen:

```ts
import { getLocaleName, localeMap } from "intlayer";

const languages = localeMap(({ locale }) => ({
  locale,
  label: getLocaleName(locale), // "English", "Français", "Español"
}));
```

</Question>

<Question title="Sebaiknya memakai localeFlatMap atau generateSitemap untuk sitemap multibahasa?">

Gunakan `generateSitemap` dari `intlayer` untuk sitemap XML. Fungsi ini menerima path kanonik dan `siteUrl`, lalu menulis alternate `hreflang` dan entri `x-default`, mengikuti routing mode, rewrite, dan domain Anda. `localeFlatMap` cocok untuk struktur kustom, seperti tabel route atau objek sitemap dalam format framework Anda sendiri. Lihat [panduan Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md).

</Question>

<Question title="Mengapa urlPrefix kosong untuk default locale saya?">

Routing mode default, `prefix-no-default`, menyajikan default locale tanpa prefix, sehingga `urlPrefix`-nya `''`. Atur `routing.mode` ke `prefix-all`, atau teruskan sebagai argumen keempat fungsi mapper, untuk mendapatkan `/en`. Dalam mode `no-prefix` dan `search-params`, `urlPrefix` kosong untuk semua locale.

</Question>

</FAQ>
