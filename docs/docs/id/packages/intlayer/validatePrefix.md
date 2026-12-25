---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Dokumentasi Fungsi validatePrefix | intlayer
description: "Gunakan validatePrefix untuk memeriksa apakah segmen URL merupakan prefix locale yang valid menurut konfigurasi Intlayer Anda."
keywords:
  - validatePrefix
  - terjemahan
  - Intlayer
  - intlayer
  - Internationalization
  - Dokumentasi
slugs:
  - doc
  - packages
  - intlayer
  - validatePrefix
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Init doc"
author: aymericzip
---

# Dokumentasi Fungsi validatePrefix

Fungsi `validatePrefix` memeriksa apakah segmen URL merupakan prefix locale yang valid menurut konfigurasi.

## Penggunaan

```ts
import { validatePrefix } from "intlayer";

validatePrefix("fr");
// Output: { isValid: true, localePrefix: "fr" }

validatePrefix("de");
// Output: { isValid: false, localePrefix: undefined }
```

## Parameter

| Parameter | Tipe     | Deskripsi                                                                                                                       |
| --------- | -------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `locale`  | `string` | Segmen yang diperiksa, tanpa garis miring (`'fr'`). Argumen kedua yang opsional menimpa `locales`, `defaultLocale`, dan `mode`. |

## Mengembalikan

Objek `{ isValid, localePrefix }`. `isValid` selalu `true` pada mode `no-prefix` dan `search-params`, serta untuk segmen yang tidak menyerupai kode locale.
