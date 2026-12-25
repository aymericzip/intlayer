---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/nuxtjs-i18n: adaptor kompatibilitas untuk @nuxtjs/i18n"
description: "Pertahankan kode @nuxtjs/i18n Anda dan sajikan lewat Intlayer: pasang @intlayer/nuxtjs-i18n, buat alias untuk import, dan lihat apa yang diubah adaptor di balik layar."
keywords:
  - nuxtjs-i18n
  - nuxt
  - vue
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - nuxtjs-i18n
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# @intlayer/nuxtjs-i18n: adaptor kompatibilitas untuk @nuxtjs/i18n

`@intlayer/nuxtjs-i18n` adalah modul Nuxt yang menggantikan `@nuxtjs/i18n` untuk memindahkan aplikasi Anda ke Intlayer.

## Yang perlu dilakukan

Untuk menginisialisasi proyek, jalankan:

```bash
npx intlayer init --interactive
```

Ini membuat `intlayer.config.ts`. Lalu ganti `@nuxtjs/i18n` dengan `@intlayer/nuxtjs-i18n` di array `modules` pada `nuxt.config.ts`.

## Yang terjadi di balik layar

`@nuxtjs/i18n` membungkus `vue-i18n` sambil menyediakan composable routing khusus Nuxt (`useLocalePath`, `useSwitchLocalePath`, `<NuxtLinkLocale>`).

- **Terjemahan:** Composer `@intlayer/vue-i18n` menanganinya (format `vue-i18n`, jamak dengan pipe, reaktivitas). Modul ini melakukan auto-import `useI18n()` dan membuat alias `#i18n`, tetapi tidak untuk `vue-i18n`: ubah impor tersebut menjadi `@intlayer/vue-i18n`.
- **Routing:** Mencerminkan composable routing menggunakan helper URL yang dilokalisasi Intlayer.
- **Konfigurasi:** Locale, locale default, dan routing berasal dari `intlayer.config.ts`; key `i18n` yang tersisa di `nuxt.config.ts` diabaikan.

> Untuk memahami asal-usul pustaka-pustaka ini, baca sejarah i18n di JavaScript.

- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)
