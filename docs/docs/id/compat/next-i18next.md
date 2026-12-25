---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/next-i18next: adaptor kompatibilitas untuk next-i18next"
description: "Pertahankan kode next-i18next Anda dan sajikan lewat Intlayer: pasang @intlayer/next-i18next, buat alias untuk import, dan lihat apa yang diubah adaptor di balik layar."
keywords:
  - next-i18next
  - nextjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - next-i18next
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Mendokumentasikan deteksi bahasa `getT` di Next.js 14 dan 15, serta build callers untuk `getT`, `useT`, dan `<Trans>`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# @intlayer/next-i18next: adaptor kompatibilitas untuk next-i18next

Untuk tutorial langkah demi langkah yang lengkap dan terperinci, silakan lihat [Panduan Migrasi next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_next-i18next_to_intlayer.md) lengkap kami.

- [Panduan Migrasi next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_next-i18next_to_intlayer.md)

Adapter ini mencakup Pages Router maupun App Router, dan kode `next-i18next` Anda tetap apa adanya.

## Yang perlu dilakukan

Untuk memulai, jalankan:

```bash
npx intlayer init --interactive
```

Ini membuat file setup Intlayer yang diperlukan. Untuk beralih ke Intlayer di balik layar, perbarui `next.config.ts` Anda:

```typescript fileName="next.config.ts"
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {}; // Pages Router: { i18n }

export default withIntlayer(nextConfig);
```

## Yang terjadi di balik layar

`createNextI18nPlugin` mengomposisikan perilaku native Next.js bersama plugin inti `next-intlayer`, menyuntikkan semua alias Webpack/Turbopack yang diperlukan untuk `next-i18next`, `react-i18next`, dan `i18next`.

- **`serverSideTranslations` & `appWithTranslation`:** `appWithTranslation` membungkus `App` Anda dengan `IntlayerProvider`. `serverSideTranslations` tidak memuat JSON apa pun ke props halaman, karena kamus dikompilasi saat build: ia hanya mengembalikan bentuk `_nextI18Next` yang diharapkan halaman Anda.
- **Hook klien:** Mendelegasikan langsung ke `@intlayer/react-i18next` yang mempertahankan semua fitur pemformatan, plural, dan namespace bersarang.
- **`getT` (App Router):** bahasa diambil dari opsi `lng`, lalu dari root param `localeParamName`, header `headerName`, cookie `cookieName`, locale yang ditentukan `next-intlayer` (header `x-intlayer-locale`, cookie locale, `Accept-Language`), dan terakhir dari `fallbackLng`. Plugin hanya mengaktifkan root params di tempat Next.js menyediakan `next/root-params`: Next.js 16, atau Next.js 15 dengan `experimental.rootParams` / `cacheComponents`. Di Next.js 14, dan di 15 tanpa flag tersebut, `getT` tidak pernah mengimpor modul itu, sehingga build tidak memerlukan workaround apa pun: berikan `lng`, atau biarkan proxy mengatur header locale.
- **Optimasi build:** build mengenali `getT`, `useT`, dan `<Trans>` dari `next-i18next/server` dan `next-i18next/client`, lalu mempertahankan dan memangkas kamusnya seperti untuk `useIntlayer`.

> Untuk memahami asal-usul pustaka-pustaka ini, baca sejarah i18n di JavaScript.

- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)
