---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/react-i18next: adaptor kompatibilitas untuk react-i18next"
description: "Pertahankan kode react-i18next Anda dan sajikan lewat Intlayer: pasang @intlayer/react-i18next, buat alias untuk import, dan lihat apa yang diubah adaptor di balik layar."
keywords:
  - react-i18next
  - i18next
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - react-i18next
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# @intlayer/react-i18next: adaptor kompatibilitas untuk react-i18next

Untuk tutorial langkah demi langkah yang lengkap dan terperinci, silakan lihat [Panduan Migrasi react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_react-i18next_to_intlayer.md) lengkap kami.

- [Panduan Migrasi react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_react-i18next_to_intlayer.md)

Menggunakan adapter kompatibilitas Intlayer memungkinkan Anda migrasi dari `react-i18next` tanpa perubahan apa pun pada impor kode sumber Anda.

## Yang perlu dilakukan

Untuk menginisialisasi proyek, jalankan:

```bash
npx intlayer init --interactive
```

Selama inisialisasi, Intlayer akan menginstal `@intlayer/react-i18next` dan membuat `intlayer.config.ts`. Di bundler Anda (seperti Vite), terapkan plugin Intlayer:

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactI18nextVitePlugin } from "@intlayer/react-i18next/plugin";

export default defineConfig({
  plugins: [react(), reactI18nextVitePlugin()],
});
```

## Yang terjadi di balik layar

`reactI18nextVitePlugin` membungkus plugin inti `vite-intlayer` dan menyuntikkan alias resolve untuk `react-i18next` dan `i18next`, mengalihkannya ke `@intlayer/react-i18next` dan `@intlayer/i18next`.

- **`useTranslation` & `withTranslation`:** Ditulis ulang di atas hook native Intlayer, dengan penyelesaian TypeScript untuk key kamus Anda. Mendukung namespace (misalnya `t('namespace:key')`) dan `fallbackNS` yang diatur pada instance i18next yang didaftarkan dengan `initReactI18next`. Key dari namespace yang dideklarasikan di `CustomTypeOptions['fallbackNS']` milik i18next juga lolos pemeriksaan tipe. Nilai interpolasi tidak di-escape HTML, karena React sudah meng-escape teks yang dirender.
- **Plural & Konteks:** Menangani pluralisasi berbasis sufiks i18next (`key_one`, `key_other`) menggunakan `Intl.PluralRules` native dan sufiks konteks (`key_male`).
- **Komponen `<Trans>`:** Diimplementasikan ulang untuk mendukung prop `components`, bentuk objek dan array, serta tag bernomor `<1>...</1>` yang langsung dipetakan ke node React Anda, termasuk tag bersarang (`<1>a <1>b</1></1>`). Tanpa `defaults`, children menjadi pesan default, dan menjadi key saat tidak ada `i18nKey`. Nilai yang dikirim lewat `values` dirender sebagai teks: markup di dalam nilai tidak pernah menjadi elemen, sama seperti react-i18next.
- **Instance `i18n`:** Menyelesaikan key langsung dari Intlayer tanpa mengambil file JSON yang besar, sehingga ukuran bundle jauh lebih kecil. Bahasa instance yang didaftarkan dengan `initReactI18next` atau diteruskan ke `I18nextProvider` mengendalikan komponen: `init({ lng })` dan `i18n.changeLanguage()` mengganti locale, dan locale provider Intlayer (routing, storage) tetap sinkron dengannya.

> Untuk memahami asal-usul pustaka-pustaka ini, baca sejarah i18n di JavaScript.

- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)
