---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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

```diff fileName="nuxt.config.ts"
  export default defineNuxtConfig({
-   modules: ["@nuxtjs/i18n"],
+   modules: ["@intlayer/nuxtjs-i18n"],
  });
```

## Yang terjadi di balik layar

`@nuxtjs/i18n` membungkus `vue-i18n` sambil menyediakan composable routing khusus Nuxt (`useLocalePath`, `useSwitchLocalePath`, `<NuxtLinkLocale>`).

- **Terjemahan:** Composer `@intlayer/vue-i18n` menanganinya (format `vue-i18n`, jamak dengan pipe, reaktivitas). Modul ini melakukan auto-import `useI18n()` dan membuat alias `#i18n`, tetapi tidak untuk `vue-i18n`: ubah impor tersebut menjadi `@intlayer/vue-i18n`.
- **Routing:** Mencerminkan composable routing menggunakan helper URL yang dilokalisasi Intlayer.
- **Konfigurasi:** Locale, locale default, dan routing berasal dari `intlayer.config.ts`; key `i18n` yang tersisa di `nuxt.config.ts` diabaikan.

> Untuk memahami asal-usul pustaka-pustaka ini, baca sejarah i18n di JavaScript.

- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bagaimana strategy `@nuxtjs/i18n` dipetakan ke routing mode Intlayer?">

Atur `routing.mode` di `intlayer.config.ts` sebagai pengganti `strategy`:

| `strategy`              | `routing.mode`      |
| ----------------------- | ------------------- |
| `prefix`                | `prefix-all`        |
| `prefix_except_default` | `prefix-no-default` |
| `no_prefix`             | `no-prefix`         |

Intlayer juga menyediakan mode `search-params`, yang dilaporkan adapter sebagai `no_prefix`.

</Question>

<Question title="Apakah `defineI18nRoute` masih berfungsi untuk path halaman yang dilokalkan?">

Pemanggilannya bisa dikompilasi tetapi tidak melakukan apa-apa, sehingga halaman yang ada tidak rusak. Deklarasikan path yang dilokalkan di pengaturan `routing.rewrite` pada `intlayer.config.ts`, dijelaskan di [custom URL rewrites](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/custom_url_rewrites.md). `useSetI18nParams()` juga no-op, dan katalog pesan yang didefinisikan lewat `i18n.config.ts` tidak pernah dimuat.

</Question>

<Question title="Bisakah saya mempertahankan file `locales/*.json` di Nuxt dengan Intlayer?">

Bisa. Deklarasikan [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) dengan `format: "vue-i18n"` dan path seperti `./locales/${locale}.json`. Intlayer mengompilasi file menjadi dictionary saat build dan memantaunya saat development. Entri lazy loading di key `i18n` pada `nuxt.config.ts` tidak lagi dibaca, jadi rule tersebut menggantikannya.

</Question>

</FAQ>
