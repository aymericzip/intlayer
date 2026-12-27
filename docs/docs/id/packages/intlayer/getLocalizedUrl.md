---
createdAt: 2025-08-23
updatedAt: 2026-12-25
priority: 5
title: Dokumentasi Fungsi getLocalizedUrl | intlayer
description: "Gunakan getLocalizedUrl untuk menambahkan prefiks locale ke URL relatif atau absolut, mengikuti mode routing dan locale default Anda."
keywords:
  - getLocalizedUrl
  - terjemahan
  - Intlayer
  - intlayer
  - Internasionalisasi
  - Dokumentasi
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getLocalizedUrl
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Dokumentasi: Fungsi `getLocalizedUrl` di `intlayer`

## Deskripsi

Fungsi `getLocalizedUrl` menghasilkan URL yang dilokalisasi dengan menambahkan prefix locale yang ditentukan pada URL yang diberikan. Fungsi ini menangani URL absolut maupun relatif, memastikan bahwa prefix locale yang benar diterapkan berdasarkan konfigurasi.

**Fitur Utama:**

- Hanya `url` yang wajib; `currentLocale` secara default memakai locale default yang dikonfigurasi
- Object `options` opsional dengan `locales`, `defaultLocale`, dan `mode`
- Menggunakan konfigurasi internasionalisasi proyek Anda sebagai default
- Dapat digunakan dengan parameter minimal untuk kasus sederhana atau dikustomisasi sepenuhnya untuk skenario kompleks
- Mendukung multiple routing modes: `prefix-no-default`, `prefix-all`, `no-prefix`, dan `search-params`

## Tanda Tangan Fungsi

```typescript
getLocalizedUrl(
  url: string,                   // Wajib
  currentLocale?: Locales,        // Opsional, default defaultLocale
  options?: {                    // Opsional
    locales?: Locales[];
    defaultLocale?: Locales;
    mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params';
  }
): string
```

## Parameter

### Parameter Wajib

- `url: string`
  - **Deskripsi**: String URL asli yang akan diberi prefix locale.
  - **Tipe**: `string`
  - **Wajib**: Ya

- `currentLocale: Locales`
  - **Deskripsi**: Locale saat ini yang digunakan untuk melokalisasi URL.
  - **Tipe**: `Locales`
  - **Wajib**: Tidak

### Parameter Opsional

- `options?: object`
  - **Description**: Objek konfigurasi untuk perilaku lokalisasi URL.
  - **Type**: `object`
  - **Required**: No (Opsional)

  - `options.locales?: Locales[]`
    - **Description**: Array dari locale yang didukung. Jika tidak disediakan, menggunakan locale yang dikonfigurasi dari konfigurasi proyek Anda.
    - **Type**: `Locales[]`
    - **Default**: [`Project Configuration`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md#middleware)

  - `options.defaultLocale?: Locales`
    - **Description**: Locale default untuk aplikasi. Jika tidak disediakan, menggunakan locale default yang dikonfigurasi dari konfigurasi proyek Anda.
    - **Type**: `Locales`
    - **Default**: [`Project Configuration`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md#middleware)

  - `options.mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'`
    - **Description**: Mode routing URL untuk penanganan locale. Jika tidak disediakan, menggunakan mode yang dikonfigurasi dari konfigurasi proyek Anda.
    - **Type**: `'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'`
    - **Default**: [`Project Configuration`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md#middleware)
    - **Modes**:
      - `prefix-no-default`: Tidak ada prefix untuk locale default, prefix untuk semua yang lain
      - `prefix-all`: Prefix untuk semua locale termasuk default
      - `no-prefix`: Tidak ada prefix locale dalam URL
      - `search-params`: Gunakan query parameters untuk locale (misalnya, `?locale=fr`)

### Mengembalikan

- **Tipe**: `string`
- **Deskripsi**: URL yang sudah dilokalisasi untuk locale yang ditentukan.

## Contoh Penggunaan

### Penggunaan Dasar (Hanya Parameter Wajib)

Ketika Anda telah mengonfigurasi proyek Anda dengan pengaturan internasionalisasi, Anda dapat menggunakan fungsi ini hanya dengan parameter yang wajib:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getLocalizedUrl, Locales } from "intlayer";

// Menggunakan konfigurasi proyek Anda untuk locales, defaultLocale, dan mode
getLocalizedUrl("/about", Locales.FRENCH);
// Output: "/fr/about" (dengan asumsi bahasa Prancis didukung dan mode 'prefix-no-default')

getLocalizedUrl("/about", Locales.ENGLISH);
// Output: "/about" atau "/en/about" (tergantung pengaturan mode Anda)
```

### Penggunaan Lanjutan (Dengan Parameter Opsional)

Anda dapat mengganti konfigurasi default dengan menyediakan parameter `options` opsional:

### URL Relatif (Semua Opsi Ditentukan)

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getLocalizedUrl, Locales } from "intlayer";

// Secara eksplisit memberikan semua parameter opsional
getLocalizedUrl("/about", Locales.FRENCH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Output: "/fr/about" untuk locale Prancis

getLocalizedUrl("/about", Locales.ENGLISH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Output: "/about" untuk locale default (Inggris)
```

### Partial Configuration Override

Anda juga dapat memberikan hanya beberapa parameter opsional. Fungsi akan menggunakan konfigurasi proyek Anda untuk parameter yang tidak Anda tentukan:

```typescript codeFormat="typescript"
import { getLocalizedUrl, Locales } from "intlayer";

// Hanya timpa locales, pakai config proyek untuk defaultLocale dan mode
getLocalizedUrl("/about", Locales.SPANISH, {
  locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
});

// Hanya timpa mode, pakai config proyek untuk locales dan defaultLocale
getLocalizedUrl("/about", Locales.ENGLISH, {
  mode: "prefix-all", // Paksa prefiks untuk semua locale termasuk default
});

// Timpa beberapa opsi
getLocalizedUrl("/about", Locales.FRENCH, {
  defaultLocale: Locales.ENGLISH,
  mode: "search-params", // Gunakan query parameter: /about?locale=fr
});
```

### URL Absolut

```typescript
getLocalizedUrl("https://example.com/about", Locales.FRENCH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Output: "https://example.com/fr/about" untuk bahasa Prancis

getLocalizedUrl("https://example.com/about", Locales.ENGLISH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Output: "https://example.com/about" untuk bahasa Inggris (tanpa prefiks untuk default)

getLocalizedUrl("https://example.com/about", Locales.ENGLISH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-all",
});
// Output: "https://example.com/en/about" untuk bahasa Inggris (prefiks untuk semua)

getLocalizedUrl("https://example.com/about", Locales.FRENCH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "search-params",
});
// Output: "https://example.com/about?locale=fr" (menggunakan query parameter)
```

### Locale Tidak Didukung

```typescript
getLocalizedUrl("/about", Locales.ITALIAN, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Output: "/about" (tidak ada prefiks untuk locale yang tidak didukung)
```

## Kasus Tepi

- **Tidak Ada Segmen Locale:**
  - Jika URL tidak mengandung segmen locale, fungsi dengan aman menambahkan prefix locale yang sesuai.

- **Locale Default:**
  - Ketika `mode` adalah `'prefix-no-default'`, fungsi tidak menambahkan prefiks pada URL locale default.
  - Ketika `mode` adalah `'prefix-all'`, fungsi menambahkan prefiks pada semua locale termasuk default.

- **Locale Tidak Didukung:**
  - Untuk locale yang tidak tercantum dalam `locales`, fungsi tidak menerapkan prefix apapun.

- **Mode Routing:**
  - `'prefix-no-default'`: Locale default tidak memiliki prefix, yang lain memiliki (mis., `/about`, `/fr/about`)
  - `'prefix-all'`: Semua locale memiliki prefix (mis., `/en/about`, `/fr/about`)
  - `'no-prefix'`: Tidak ada prefix locale di URL (locale ditangani di tempat lain)
  - `'search-params'`: Locale ditentukan melalui parameter query (mis., `/about?locale=fr`)

## Penggunaan dalam Aplikasi

Dalam aplikasi multibahasa, mengonfigurasi pengaturan internasionalisasi dengan `locales` dan `defaultLocale` sangat penting untuk memastikan bahasa yang benar ditampilkan. Berikut adalah contoh bagaimana `getLocalizedUrl` dapat digunakan dalam pengaturan aplikasi:

```tsx codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

// Konfigurasi untuk locale yang didukung dan locale default
const config = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
} satisfies IntlayerConfig;

export default config;
```

Konfigurasi di atas memastikan bahwa aplikasi mengenali `ENGLISH`, `FRENCH`, dan `SPANISH` sebagai bahasa yang didukung dan menggunakan `ENGLISH` sebagai bahasa cadangan.

Dengan menggunakan konfigurasi ini, fungsi `getLocalizedUrl` dapat secara dinamis menghasilkan URL yang dilokalkan berdasarkan preferensi bahasa pengguna:

```typescript
getLocalizedUrl("/about", Locales.FRENCH); // Output: "/fr/about"
getLocalizedUrl("/about", Locales.SPANISH); // Output: "/es/about"
getLocalizedUrl("/about", Locales.ENGLISH); // Output: "/about"
```

Dengan mengintegrasikan `getLocalizedUrl`, pengembang dapat mempertahankan struktur URL yang konsisten di berbagai bahasa, meningkatkan pengalaman pengguna sekaligus SEO.
