---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-intl: adaptor kompatibilitas untuk next-intl"
description: "Pertahankan kode next-intl Anda dan sajikan lewat Intlayer: pasang @intlayer/next-intl, buat alias untuk import, dan lihat apa yang diubah adaptor di balik layar."
keywords:
  - next-intl
  - nextjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin diganti namanya menjadi `createNextIntl()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# @intlayer/next-intl: adaptor kompatibilitas untuk next-intl

Untuk tutorial langkah demi langkah yang lengkap dan terperinci, silakan lihat [Panduan Migrasi next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_next-intl_to_intlayer.md) lengkap kami.

- [Panduan Migrasi next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_next-intl_to_intlayer.md)

Berpindah dari `next-intl` ke Intlayer mempertahankan routing dan sintaks aplikasi Anda.

## Yang perlu dilakukan

Jalankan perintah berikut di repositori Anda:

```bash
npx intlayer init --interactive
```

Ini akan membuat `intlayer.config.ts`. Di `next.config.ts` Anda, gunakan wrapper plugin untuk menyuntikkan alias `next-intl` ke `@intlayer/next-intl` secara mulus.

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
- import createNextIntlPlugin from "next-intl/plugin";
+ import { createNextIntl } from "@intlayer/next-intl/plugin";

- const withNextIntl = createNextIntlPlugin();
+ const withIntlayer = createNextIntl();

  const nextConfig: NextConfig = {};

- export default withNextIntl(nextConfig);
+ export default withIntlayer(nextConfig);
```

## Yang terjadi di balik layar

Wrapper bundler mengalihkan `next-intl`, `/server`, `/routing`, `/navigation`, dan `/middleware` ke `@intlayer/next-intl`, sehingga `Link`, `redirect`, dan `usePathname` juga berasal dari adapter. Impor yang tetap `next-intl` mempertahankan tipenya: ubah menjadi `@intlayer/next-intl` agar kunci diberi tipe berdasarkan kamus Anda.

- **Runtime ICU:** Bentuk jamak (`=0`, `one`, `other`), select/selectordinal, `#`, dan argumen berformat (`{ts, date, long}`) berfungsi: aturan konten mengonversinya saat build dan adapter mengevaluasinya.
- **`useTranslations()` & `getTranslations()`:** Tanpa namespace, segmen pertama kunci menunjukkan kamus. Namespace bertingkat (`about.counter`) dipecah menjadi kamus dan prefiks kunci.
- **Pemformatan kaya:** `t.rich()` mengembalikan node React dan `t.markup()` sebuah string, keduanya dari markup `<tag>chunks</tag>`.
- **`useFormatter`:** `relativeTime`, `list`, `dateTimeRange`, dan formatter lainnya memakai `Intl` native. Format bernama dibaca dari `formats` yang diberikan ke `createFormatter`, bukan dari konfigurasi next-intl Anda.

> Untuk memahami asal-usul pustaka-pustaka ini, baca sejarah i18n di JavaScript.

- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apakah middleware next-intl masih berfungsi dengan Intlayer?">

Ya. `createMiddleware` dari adapter menjalankan proxy Intlayer dan juga menulis cookie `NEXT_LOCALE`. Argumen `routing` diterima tetapi diabaikan: locale, default locale, dan mode URL berasal dari `intlayer.config.ts`, jadi deklarasikan di sana. Jika Anda mengatur `routing.storage` sendiri, nilainya menggantikan default `NEXT_LOCALE` dari plugin.

</Question>

<Question title="Bisakah saya mempertahankan file `messages/en.json` dari next-intl?">

Bisa. Deklarasikan [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) dengan `format: "next-intl"`, yang mem-parse placeholder ICU seperti `{count, plural, one {# item} other {# items}}`. Dengan satu file per locale, setiap key tingkat atas adalah sebuah namespace.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "next-intl",
    content: ({ locale }) => `./messages/${locale}.json`,
  },
],
```

</Question>

<Question title="Mengapa key `useTranslations` saya tidak di-type check setelah migrasi dari next-intl?">

Plugin hanya meng-alias `next-intl` ke `@intlayer/next-intl` saat build, dan TypeScript tidak mengikuti alias bundler. File yang masih meng-import dari `next-intl` mempertahankan type aslinya. Ubah import menjadi `@intlayer/next-intl` (atau `@intlayer/next-intl/server`) agar namespace dan key diperiksa terhadap dictionary Intlayer Anda.

</Question>

</FAQ>
