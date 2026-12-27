---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin diganti namanya menjadi `reactI18next()`"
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

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactI18next } from "@intlayer/react-i18next/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactI18next()],
  });
```

### Astro

Dengan Astro, gunakan integrasi dari `astro-intlayer/compat`. Integrasi ini menggantikan `intlayer()` dan plugin Vite, dan import `react-i18next` Anda tetap sama:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactI18next } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactI18next()],
  });
```

## Yang terjadi di balik layar

`reactI18next()` membungkus plugin inti `vite-intlayer` dan menyuntikkan alias resolve untuk `react-i18next` dan `i18next`, mengalihkannya ke `@intlayer/react-i18next` dan `@intlayer/i18next`.

- **`useTranslation` & `withTranslation`:** Ditulis ulang di atas hook native Intlayer, dengan penyelesaian TypeScript untuk key kamus Anda. Mendukung namespace (misalnya `t('namespace:key')`) dan `fallbackNS` yang diatur pada instance i18next yang didaftarkan dengan `initReactI18next`. Key dari namespace yang dideklarasikan di `CustomTypeOptions['fallbackNS']` milik i18next juga lolos pemeriksaan tipe. Nilai interpolasi tidak di-escape HTML, karena React sudah meng-escape teks yang dirender.
- **Plural & Konteks:** Menangani pluralisasi berbasis sufiks i18next (`key_one`, `key_other`) menggunakan `Intl.PluralRules` native dan sufiks konteks (`key_male`).
- **Komponen `<Trans>`:** Diimplementasikan ulang untuk mendukung prop `components`, bentuk objek dan array, serta tag bernomor `<1>...</1>` yang langsung dipetakan ke node React Anda, termasuk tag bersarang (`<1>a <1>b</1></1>`). Tanpa `defaults`, children menjadi pesan default, dan menjadi key saat tidak ada `i18nKey`. Nilai yang dikirim lewat `values` dirender sebagai teks: markup di dalam nilai tidak pernah menjadi elemen, sama seperti react-i18next.
- **Instance `i18n`:** Menyelesaikan key langsung dari Intlayer tanpa mengambil file JSON yang besar, sehingga ukuran bundle jauh lebih kecil. Bahasa instance yang didaftarkan dengan `initReactI18next` atau diteruskan ke `I18nextProvider` mengendalikan komponen: `init({ lng })` dan `i18n.changeLanguage()` mengganti locale, dan locale provider Intlayer (routing, storage) tetap sinkron dengannya.

> Untuk memahami asal-usul pustaka-pustaka ini, baca sejarah i18n di JavaScript.

- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bisakah saya mempertahankan `initReactI18next` dan `I18nextProvider` dengan Intlayer?">

Bisa. Bahasa instance yang didaftarkan dengan `initReactI18next`, atau diteruskan ke `I18nextProvider`, mengendalikan komponen Anda, dan `i18n.changeLanguage()` mengganti locale. Provider Intlayer dijaga tetap sinkron dengannya. Hapus opsi `resources` beserta import JSON-nya: adapter mengabaikannya dan membaca dictionary yang sudah dikompilasi.

</Question>

<Question title="Mengapa nilai terjemahan saya tidak di-HTML-escape dengan `useTranslation`?">

`useTranslation` dan `<Trans>` tidak meng-escape nilai interpolasi karena React sudah meng-escape teks yang di-render, sehingga escape dua kali akan menampilkan entity seperti `&amp;` di layar. Nilai yang diteruskan ke `<Trans>` lewat `values` juga di-render sebagai teks, sehingga markup di dalam nilai dari user tidak pernah menjadi elemen.

</Question>

<Question title="Apakah saya perlu alias Vite kustom untuk `react-i18next` dan `i18next`?">

Tidak. `reactI18next()` dari `@intlayer/react-i18next/plugin` menambahkan kedua alias dan menjalankan build Intlayer, sehingga import Anda tetap seperti semula. TypeScript tidak mengikuti alias bundler: import dari `@intlayer/react-i18next` di tempat Anda ingin key diperiksa terhadap dictionary.

</Question>

</FAQ>
