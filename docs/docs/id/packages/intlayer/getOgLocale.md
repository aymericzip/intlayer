---
createdAt: 2027-01-01
updatedAt: 2027-01-01
priority: 5
title: Dokumentasi Fungsi getOgLocale | intlayer
description: "Gunakan getOgLocale untuk mengonversi locale seperti en-GB atau fr ke format og:locale yang diwajibkan Open Graph: en_GB, fr_FR."
keywords:
  - getOgLocale
  - og:locale
  - Open Graph
  - SEO
  - Intlayer
  - intlayer
  - Internasionalisasi
  - Dokumentasi
  - JavaScript
slugs:
  - doc
  - packages
  - intlayer
  - getOgLocale
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Dokumentasi: Fungsi `getOgLocale` di `intlayer`

## Deskripsi

Fungsi `getOgLocale` mengonversi locale menjadi nilai meta tag `og:locale`. Open Graph mewajibkan format `language_TERRITORY`: `en_GB` valid, sedangkan `en-GB` dan `en` tidak.

Jika locale tidak memiliki negara, fungsi ini menambahkan negara yang paling mungkin untuk bahasa tersebut.

## Parameter

- `locale?: LocalesValues`
  - **Deskripsi**: Locale yang akan dikonversi (misalnya, `Locales.ENGLISH_UNITED_KINGDOM`, `"fr"`).
  - **Tipe**: `LocalesValues` (opsional)

## Mengembalikan

- **Tipe**: `string`
- **Deskripsi**: Locale Open Graph. Jika locale tidak diberikan atau tidak valid, fungsi mengembalikan `en_US`, nilai default Open Graph.

## Contoh Penggunaan

### Mengonversi Locale

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, Locales } from "intlayer";

getOgLocale(Locales.ENGLISH_UNITED_KINGDOM); // Output: "en_GB"
getOgLocale(Locales.ENGLISH); // Output: "en_US"
getOgLocale(Locales.FRENCH); // Output: "fr_FR"
getOgLocale(Locales.JAPANESE); // Output: "ja_JP"
```

### Menambahkan Locale Alternatif

`og:locale:alternate` mencantumkan bahasa lain dari halaman tersebut, dalam format yang sama:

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

### Metadata Next.js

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

## Kasus Tepi

- **Bahasa yang digunakan di beberapa negara:**
  - Bahasa tanpa negara hanya mendapat satu negara: `pt` mengembalikan `pt_BR` dan `zh` mengembalikan `zh_CN`. Untuk menargetkan negara lain, berikan locale lengkap, seperti `pt-PT`.

- **Kode khusus Open Graph:**
  - `ar` mengembalikan `ar_AR` dan `es-419` mengembalikan `es_LA`.

- **Locale dengan sistem tulisan:**
  - Sistem tulisan dihapus dari hasil: `zh-Hant` mengembalikan `zh_TW`.
