---
createdAt: 2025-08-23
updatedAt: 2026-12-25
priority: 5
title: Dokumentasi Fungsi getTranslation | intlayer
description: "Gunakan getTranslation untuk memilih konten suatu locale dari map terjemahan, dengan locale fallback opsional."
keywords:
  - getTranslation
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
  - getTranslation
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Menghapus export yang sudah deprecated"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Dokumentasi: Fungsi `getTranslation` di `intlayer`

## Deskripsi

Fungsi `getTranslation` (padanan `t` saat runtime) mengambil konten locale tertentu dari sekumpulan konten bahasa yang dapat disesuaikan. Jika locale tidak ditemukan, fungsi mengembalikan konten locale `fallback`, atau `undefined` bila tidak diberikan.

Untuk detail lebih lanjut tentang cara mendeklarasikan terjemahan, lihat [dokumentasi Translation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/translation.md).

- [dokumentasi Translation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/translation.md)

## Parameter

- `languageContent: CustomizableLanguageContent<Content>`
  - **Deskripsi**: Objek yang berisi terjemahan untuk berbagai locale. Setiap kunci mewakili sebuah locale, dan nilainya adalah konten yang sesuai.
  - **Tipe**: `CustomizableLanguageContent<Content>`
    - `Content` dapat berupa tipe apa saja, dengan default `string`.

- `locale: Locales`
  - **Deskripsi**: Locale yang kontennya akan diambil.
  - **Tipe**: `Locales`

- `fallback?: Locales`
  - **Deskripsi**: Locale yang dipakai saat `locale` tidak memiliki konten.
  - **Tipe**: `Locales`

## Mengembalikan

- **Tipe**: `Content`
- **Deskripsi**: Konten locale yang ditentukan, jika tidak ada maka konten locale `fallback`.

## Contoh Penggunaan

### Penggunaan Dasar

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.FRENCH
);

console.log(content); // Output: "Bonjour"
```

### Locale yang Hilang:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.SPANISH,
  Locales.ENGLISH
);

console.log(content); // Output: "Hello" (konten locale fallback)
```

### Menggunakan Tipe Konten Kustom:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const customContent = getTranslation<Record<string, string>>(
  {
    en: { greeting: "Hello" },
    fr: { greeting: "Bonjour" },
  },
  Locales.FRENCH
);

console.log(customContent.greeting); // Output: "Bonjour"
```

## Kasus Khusus

- **Locale Tidak Ditemukan:**
  - Ketika `locale` (maupun bahasa dasarnya, `fr` untuk `fr-CA`) tidak ada di `languageContent`, fungsi mengembalikan konten locale `fallback`.
- **Konten Bahasa Tidak Lengkap:**
  - Objek parsial digabungkan secara mendalam (deep merge) dengan bahasa dasar dan locale `fallback`.
- **Penegakan TypeScript:**
  - Jika locale dalam `languageContent` tidak sesuai dengan konfigurasi proyek, TypeScript akan menegakkan semua locale yang diperlukan untuk didefinisikan, memastikan konten lengkap dan aman secara tipe.
