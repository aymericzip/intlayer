---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Locale yang Salah Diambil dari URL
description: 'Perbaiki locale yang salah terbaca dari URL di Next.js, seperti "about" alih-alih "en", dengan struktur folder [locale] yang diharapkan Intlayer.'
keywords:
  - locale
  - url
  - intlayer
  - next.js
  - vite
  - framework
  - middleware
  - configuration
  - prefixDefault
  - noPrefix
slugs:
  - frequent-questions
  - locale-incorect-in-url
author: aymericzip
---

# Locale yang Salah Diambil dari URL

## Deskripsi Masalah

Saat mencoba mengakses parameter locale dari URL, Anda mungkin mengalami masalah di mana nilai locale yang didapatkan salah:

```js
const { locale } = await params;
console.log(locale); // mengembalikan "about" alih-alih locale yang diharapkan
```

## Solusi

### 1. Verifikasi Struktur File

Pastikan path router aplikasi Next.js Anda mengikuti struktur ini:

```bash
src/app/[locale]/about/page.tsx
```

### 2. Periksa Konfigurasi Middleware

Masalah ini sering terjadi ketika middleware tidak ada atau tidak dijalankan. File middleware harus berada di:

```bash
src/proxy.ts      # Next.js 16+
src/middleware.ts # Next.js 15 and below
```

Dalam mode default `prefix-no-default`, middleware ini menulis ulang rute tanpa prefiks. Misalnya, `/about` ditulis ulang secara internal menjadi `/en/about`.

### 3. Pola URL Berdasarkan Konfigurasi

#### Konfigurasi Default (`routing.mode: 'prefix-no-default'`)

- Bahasa Inggris: `/about`
- Bahasa Prancis: `/fr/about`
- Bahasa Spanyol: `/es/about`

#### Dengan `routing.mode: 'prefix-all'`

- Bahasa Inggris: `/en/about`
- Bahasa Prancis: `/fr/about`
- Bahasa Spanyol: `/es/about`

#### Dengan `routing.mode: 'no-prefix'`

- Bahasa Inggris: `/about`
- Bahasa Prancis: `/about`
- Bahasa Spanyol: `/about`

Untuk detail lebih lanjut tentang opsi konfigurasi ini, lihat [Dokumentasi Konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md).
