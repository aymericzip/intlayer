---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Dokumentasi Fungsi getLocale | intlayer
description: "Gunakan getLocale untuk mendeteksi locale sebuah request dari cookie atau header-nya, dengan fallback ke locale default Anda."
keywords:
  - getLocale
  - terjemahan
  - Intlayer
  - intlayer
  - Internationalization
  - Dokumentasi
slugs:
  - doc
  - packages
  - intlayer
  - getLocale
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Init doc"
author: aymericzip
---

# Dokumentasi Fungsi getLocale

Fungsi `getLocale` mendeteksi locale sebuah request. Fungsi ini membaca locale yang tersimpan (cookie atau header), lalu `Accept-Language`, lalu kembali ke locale default. Untuk membaca locale dari URL atau path, gunakan [`getLocaleFromPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/intlayer/exports.md).

## Penggunaan

```ts
import { getLocale } from "intlayer";

const locale = await getLocale({
  getHeader: (name) => request.headers.get(name),
});

// Output: 'fr'
```

## Parameter

| Parameter   | Tipe                                            | Deskripsi                                          |
| ----------- | ----------------------------------------------- | -------------------------------------------------- |
| `getHeader` | `(name: string) => string \| null \| undefined` | Membaca header request berdasarkan nama. Opsional. |
| `getCookie` | `(name: string) => string \| null \| undefined` | Membaca cookie request berdasarkan nama. Opsional. |

## Pengembalian

`Promise` yang menghasilkan locale terdeteksi, atau locale default.
