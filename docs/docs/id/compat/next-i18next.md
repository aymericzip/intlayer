---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin diganti namanya menjadi `createNextI18n()`"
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

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
+ import { createNextI18n } from "@intlayer/next-i18next/plugin";

+ const withIntlayer = createNextI18n();
+
  const nextConfig: NextConfig = {}; // Pages Router: { i18n }

- export default nextConfig;
+ export default withIntlayer(nextConfig);
```

## Yang terjadi di balik layar

`createNextI18n` mengomposisikan perilaku native Next.js bersama plugin inti `next-intlayer`, menyuntikkan semua alias Webpack/Turbopack yang diperlukan untuk `next-i18next`, `react-i18next`, dan `i18next`.

- **`serverSideTranslations` & `appWithTranslation`:** `appWithTranslation` membungkus `App` Anda dengan `IntlayerProvider`. `serverSideTranslations` tidak memuat JSON apa pun ke props halaman, karena kamus dikompilasi saat build: ia hanya mengembalikan bentuk `_nextI18Next` yang diharapkan halaman Anda.
- **Hook klien:** Mendelegasikan langsung ke `@intlayer/react-i18next` yang mempertahankan semua fitur pemformatan, plural, dan namespace bersarang.
- **`getT` (App Router):** bahasa diambil dari opsi `lng`, lalu dari root param `localeParamName`, header `headerName`, cookie `cookieName`, locale yang ditentukan `next-intlayer` (header `x-intlayer-locale`, cookie locale, `Accept-Language`), dan terakhir dari `fallbackLng`. Plugin hanya mengaktifkan root params di tempat Next.js menyediakan `next/root-params`: Next.js 16, atau Next.js 15 dengan `experimental.rootParams` / `cacheComponents`. Di Next.js 14, dan di 15 tanpa flag tersebut, `getT` tidak pernah mengimpor modul itu, sehingga build tidak memerlukan workaround apa pun: berikan `lng`, atau biarkan proxy mengatur header locale.
- **Optimasi build:** build mengenali `getT`, `useT`, dan `<Trans>` dari `next-i18next/server` dan `next-i18next/client`, lalu mempertahankan dan memangkas kamusnya seperti untuk `useIntlayer`.

> Untuk memahami asal-usul pustaka-pustaka ini, baca sejarah i18n di JavaScript.

- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apakah saya masih perlu `public/locales` dan `next-i18next.config.js` dengan Intlayer?">

Anda bisa mempertahankan keduanya. [Content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) dengan `format: "i18next"` membaca file JSON di `public/locales` saat build. Plugin membaca `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator`, dan `interpolation.escapeValue` dari `next-i18next.config.js` lalu meng-inline-kannya, sehingga halaman Anda tetap memakai pengaturan tersebut.

</Question>

<Question title="Bagaimana cara mengganti bahasa di App Router dengan `@intlayer/next-i18next`?">

Gunakan `useChangeLanguage` dari `next-i18next/client`, seperti sebelumnya. Hook ini menulis cookie bahasa (`i18next` secara default), mengganti bahasa client, dan memanggil `router.refresh()` agar Server Components di-render ulang. URL tidak berubah.

```tsx
const changeLanguage = useChangeLanguage();

<button onClick={() => changeLanguage("de")}>Deutsch</button>;
```

</Question>

<Question title="Apakah adapter `next-i18next` berfungsi dengan Turbopack dan webpack?">

Ya. `createNextI18n()` menulis alias untuk `next-i18next`, `react-i18next`, dan `i18next` ke `turbopack.resolveAlias` maupun `resolve.alias` webpack, serta menambahkan package ini ke `transpilePackages`. Pages Router memerlukan langkah terakhir itu, jika tidak Node akan memuat library asli di server. Fungsi `webpack` Anda yang sudah ada tetap dijalankan.

</Question>

</FAQ>
