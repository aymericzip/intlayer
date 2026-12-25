---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

```typescript fileName="next.config.ts"
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {};

export default withIntlayer(nextConfig);
```

## Yang terjadi di balik layar

Wrapper bundler mengalihkan `next-intl`, `/server`, `/routing`, `/navigation`, dan `/middleware` ke `@intlayer/next-intl`, sehingga `Link`, `redirect`, dan `usePathname` juga berasal dari adapter. Impor yang tetap `next-intl` mempertahankan tipenya: ubah menjadi `@intlayer/next-intl` agar kunci diberi tipe berdasarkan kamus Anda.

- **Runtime ICU:** Bentuk jamak (`=0`, `one`, `other`), select/selectordinal, `#`, dan argumen berformat (`{ts, date, long}`) berfungsi: aturan konten mengonversinya saat build dan adapter mengevaluasinya.
- **`useTranslations()` & `getTranslations()`:** Tanpa namespace, segmen pertama kunci menunjukkan kamus. Namespace bertingkat (`about.counter`) dipecah menjadi kamus dan prefiks kunci.
- **Pemformatan kaya:** `t.rich()` mengembalikan node React dan `t.markup()` sebuah string, keduanya dari markup `<tag>chunks</tag>`.
- **`useFormatter`:** `relativeTime`, `list`, `dateTimeRange`, dan formatter lainnya memakai `Intl` native. Format bernama dibaca dari `formats` yang diberikan ke `createFormatter`, bukan dari konfigurasi next-intl Anda.

> Untuk memahami asal-usul pustaka-pustaka ini, baca sejarah i18n di JavaScript.

- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)
