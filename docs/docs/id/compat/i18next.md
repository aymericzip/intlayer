---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/i18next: adaptor kompatibilitas untuk i18next"
description: "Pertahankan kode i18next Anda dan sajikan lewat Intlayer: pasang @intlayer/i18next, buat alias untuk import, dan lihat apa yang diubah adaptor di balik layar."
keywords:
  - i18next
  - vanilla
  - javascript
  - typescript
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - i18next
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Menambahkan pengaturan Astro"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# @intlayer/i18next: adaptor kompatibilitas untuk i18next

Untuk tutorial langkah demi langkah yang terperinci, silakan lihat [Panduan Migrasi i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_i18next_to_intlayer.md) lengkap kami.

- [Panduan Migrasi i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_i18next_to_intlayer.md)

`@intlayer/i18next` mereproduksi perilaku runtime inti `i18next`: aplikasi vanilla dan modul internal Anda tetap memakai sintaks yang sama.

## Yang perlu dilakukan

Untuk memulai, inisialisasi Intlayer di proyek Anda:

```bash
npx intlayer init --interactive
```

Jika Anda menggunakan Vite, sertakan plugin Intlayer untuk merutekan impor ke `@intlayer/i18next`:

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { i18nextVitePlugin } from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

### Astro

`astro-intlayer` sudah menambahkan plugin Vite Intlayer dan mendeteksi `@intlayer/i18next` setelah terpasang: jangan tambahkan `i18nextVitePlugin()`. Alias mempertahankan import `i18next` di kode Anda:

```ts fileName="astro.config.mjs"
import { defineConfig } from "astro/config";
import { intlayer } from "astro-intlayer";

export default defineConfig({
  integrations: [intlayer()],
  vite: {
    resolve: { alias: { i18next: "@intlayer/i18next" } },
  },
});
```

## Yang terjadi di balik layar

`i18nextVitePlugin` mengaliaskan impor `i18next` ke `@intlayer/i18next`, menghindari pembengkakan bundle dari penyertaan file JSON.

- **Konfigurasi instance:** `createInstance` dengan benar mengurai dan menerapkan fallback namespace sambil memanfaatkan pipeline kompilasi Intlayer untuk pengambilan kamus.
- **Interpolasi:** Dukungan native untuk penggantian `{{name}}` dan nesting `$t(key)` secara rekursif.
- **Konteks & Plural:** Mengidentifikasi dan menyelesaikan format sufiks seperti `key_male` dan `key_one`/`key_other` yang dievaluasi terhadap `Intl.PluralRules` standar.
- **Mengembalikan objek:** Mode `returnObjects: true` dengan aman mengekstrak tree dari kamus Intlayer.
- **Pengetikan:** key dan tipe kembalian `getFixedT` berasal dari kamus Intlayer Anda. Key dari namespace yang dideklarasikan di `CustomTypeOptions['fallbackNS']` milik i18next juga lolos pemeriksaan tipe.

> Untuk memahami asal-usul pustaka-pustaka ini, baca sejarah i18n di JavaScript.

- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)
