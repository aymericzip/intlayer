---
createdAt: 2025-08-23
updatedAt: 2026-12-25
priority: 5
title: Dokumentasi Fungsi getLocaleName | intlayer
description: 'Gunakan getLocaleName untuk mendapatkan nama locale dalam bahasa lain, misalnya "French" atau "Français", untuk label pengalih bahasa.'
keywords:
  - getLocaleName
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
  - getLocaleName
history:
  - version: 9.10.0
    date: 2026-12-01
    changes: "Nama selalu diawali huruf kapital agar server dan browser menampilkan teks yang sama"
  - version: 7.5.0
    date: 2025-12-18
    changes: "Tambahkan polyfills untuk React Native dan lingkungan yang lebih lama"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Dokumentasi: Fungsi `getLocaleName` di `intlayer`

## Deskripsi

Fungsi `getLocaleName` mengembalikan nama suatu locale (`displayLocale`) yang ditulis dalam bahasa `targetLocale`. Tanpa `targetLocale`, nama ditulis dalam bahasa `displayLocale` sendiri.

## Parameter

- `displayLocale: Locales`
  - **Deskripsi**: Locale yang ingin Anda ketahui namanya.
  - **Tipe**: Enum atau string yang mewakili locale yang valid.

- `targetLocale?: Locales`
  - **Deskripsi**: Locale yang bahasanya dipakai untuk menulis nama.
  - **Tipe**: Opsional. Enum atau string yang mewakili locale yang valid.

## Pengembalian

- **Tipe**: `string`
- **Deskripsi**: Nama `displayLocale` dalam bahasa `targetLocale`, atau dalam bahasanya sendiri jika `targetLocale` tidak diberikan. Mengembalikan `"Unknown locale"` hanya jika engine tidak mengembalikan nama.

## Contoh Penggunaan

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, getLocaleName } from "intlayer";

getLocaleName(Locales.ENGLISH); // Output: "English"
getLocaleName(Locales.ENGLISH, Locales.FRENCH); // Output: "Anglais"
getLocaleName(Locales.ENGLISH, Locales.SPANISH); // Output: "Inglés"
getLocaleName(Locales.ENGLISH, Locales.ENGLISH); // Output: "English"

getLocaleName(Locales.FRENCH); // Output: "Français"
getLocaleName(Locales.FRENCH, Locales.FRENCH); // Output: "Français"
getLocaleName(Locales.FRENCH, Locales.SPANISH); // Output: "Francés"
getLocaleName(Locales.FRENCH, Locales.ENGLISH); // Output: "French"

getLocaleName(Locales.CHINESE); // Output: "中文"
getLocaleName(Locales.CHINESE, Locales.FRENCH); // Output: "Chinois"
getLocaleName(Locales.CHINESE, Locales.SPANISH); // Output: "Chino"
getLocaleName(Locales.CHINESE, Locales.ENGLISH); // Output: "Chinese"

getLocaleName("unknown-locale"); // Output: "unknown-locale" (Bun, Safari), "Unknown (LOCALE)" (Node.js, Chrome)
```

## Kasus Tepi

- **Tidak ada `targetLocale` yang diberikan:**
  - Fungsi secara default mengembalikan nama dari `displayLocale` itu sendiri.
- **Huruf kapital:**
  - Nama selalu diawali huruf kapital (`"Русский"`, `"Español"`), mengikuti aturan huruf kapital dari locale tempat nama itu ditulis. Mesin JavaScript berbeda di sini: V8 (Node.js, Chrome) mengembalikan `"русский"`, sedangkan JavaScriptCore (Bun, Safari) mengembalikan `"Русский"`. Server dan browser dengan mesin berbeda akan menampilkan teks yang berbeda dan menyebabkan error hidrasi.
- **Terjemahan yang hilang:**
  - Nama berasal dari data `Intl.DisplayNames` milik engine. Jika tidak ada nama untuk suatu kode, engine mengembalikan kode itu sendiri.

## Polyfills untuk React Native dan Lingkungan yang Lebih Lama

Fungsi `getLocaleName` bergantung pada API `Intl.DisplayNames`, yang tidak tersedia di React Native atau lingkungan JavaScript yang lebih lama. Jika Anda menggunakan `getLocaleName` di lingkungan ini, Anda perlu menambahkan polyfills.

Impor polyfills di awal aplikasi Anda, idealnya di file titik masuk Anda (misalnya, `index.js`, `App.tsx`, atau `main.tsx`):

```typescript
import "intl";
import "@formatjs/intl-locale/polyfill";
import "@formatjs/intl-displaynames/polyfill";
```

Untuk detail lebih lanjut, lihat [dokumentasi polyfills FormatJS](https://formatjs.io/docs/polyfills/intl-displaynames/).
