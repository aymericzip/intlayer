---
createdAt: 2025-08-23
updatedAt: 2026-12-21
priority: 5
title: Dokumentasi Fungsi getTranslation | intlayer
description: "Gunakan getTranslation (alias t) untuk memilih konten locale tertentu dari peta terjemahan, dengan fallback ke locale default."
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

Fungsi `getTranslation` mengambil konten yang sesuai dengan locale tertentu dari sekumpulan konten bahasa yang dapat disesuaikan. Jika locale yang ditentukan tidak ditemukan, fungsi ini akan mengembalikan konten untuk locale default yang dikonfigurasi dalam proyek.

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

## Mengembalikan

- **Tipe**: `Content`
- **Deskripsi**: Konten yang sesuai dengan locale yang ditentukan. Jika locale tidak ditemukan, konten dari locale default akan dikembalikan.

## Contoh Penggunaan

### Penggunaan Dasar

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.ENGLISH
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
  Locales.SPANISH
);

console.log(content); // Output: "Hello" (konten locale default)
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
  - Ketika `locale` tidak ditemukan dalam `languageContent`, fungsi mengembalikan konten untuk locale default.
- **Konten Bahasa Tidak Lengkap:**
  - Jika sebuah locale hanya didefinisikan sebagian, fungsi tidak menggabungkan konten. Fungsi secara ketat mengambil nilai dari locale yang ditentukan atau kembali ke default.
- **Penegakan TypeScript:**
  - Jika locale dalam `languageContent` tidak sesuai dengan konfigurasi proyek, TypeScript akan menegakkan semua locale yang diperlukan untuk didefinisikan, memastikan konten lengkap dan aman secara tipe.
