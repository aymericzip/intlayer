---
createdAt: 2026-01-30
updatedAt: 2026-12-25
priority: 5
title: Dokumentasi Middleware intlayer AdonisJS | adonis-intlayer
description: "Middleware intlayer untuk AdonisJS mendeteksi locale pengguna dan menyediakan fungsi terjemahan melalui konteks request."
keywords:
  - intlayer
  - adonisjs
  - middleware
  - Intlayer
  - Internasionalisasi
  - Dokumentasi
slugs:
  - doc
  - packages
  - adonis-intlayer
  - intlayer
history:
  - version: 8.0.0
    date: 2026-01-30
    changes: "Dokumentasi awal"
author: aymericzip
---

# Dokumentasi Middleware intlayer AdonisJS

Middleware `intlayer` untuk AdonisJS mendeteksi locale pengguna dan menyediakan fungsi terjemahan melalui konteks permintaan. Ini juga memungkinkan penggunaan fungsi terjemahan global dalam aliran permintaan.

## Penggunaan

```ts fileName="start/kernel.ts"
router.use([() => import("adonis-intlayer/middleware")]);
```

```ts fileName="start/routes.ts"
import router from "@adonisjs/core/services/router";
import { t } from "adonis-intlayer";

router.get("/", async () => {
  return t({
    en: "Hello",
    fr: "Bonjour",
  });
});
```

## Deskripsi

Middleware melakukan tugas-tugas berikut:

1. **Deteksi Locale**: Menganalisis permintaan (header, cookie, dll.) untuk menentukan locale pilihan pengguna.
2. **Setup Konteks**: Mengisi konteks permintaan dengan informasi locale.

> Catatan: Middleware membaca cookie melalui `ctx.request.cookie()` dan `ctx.request.plainCookie()`, jadi tidak perlu paket tambahan.
