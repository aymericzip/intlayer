---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/vue-i18n: adaptor kompatibilitas untuk vue-i18n"
description: "Pertahankan kode vue-i18n Anda dan sajikan lewat Intlayer: pasang @intlayer/vue-i18n, buat alias untuk import, dan lihat apa yang diubah adaptor di balik layar."
keywords:
  - vue-i18n
  - vue
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin diganti namanya menjadi `vueI18n()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# @intlayer/vue-i18n: adaptor kompatibilitas untuk vue-i18n

Jika aplikasi Anda memakai `vue-i18n`, adapter kompatibilitas meniru API-nya, sehingga Anda dapat pindah ke Intlayer tanpa menulis ulang komponen atau hook terjemahan.

## Yang perlu dilakukan

Untuk memulai, cukup jalankan perintah inisialisasi di proyek Anda:

```bash
npx intlayer init --interactive
```

Ini membuat `intlayer.config.ts`. Lalu tambahkan plugin Intlayer ke konfigurasi Vite untuk mengalihkan impor `vue-i18n`, dan pertahankan `createI18n()` serta `app.use(i18n)`: keduanya mendaftarkan `$t`, `<i18n-t>`, dan `v-t`.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import vue from "@vitejs/plugin-vue";
+ import vueI18n from "@intlayer/vue-i18n/plugin";

  export default defineConfig({
-   plugins: [vue()],
+   plugins: [vue(), vueI18n()],
  });
```

### Astro

Dengan Astro, gunakan integrasi dari `astro-intlayer/compat`. Integrasi ini menggantikan `intlayer()` dan plugin Vite, dan import `vue-i18n` Anda tetap sama:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import vue from "@astrojs/vue";
+ import { vueI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [vue()],
+   integrations: [vue(), vueI18n()],
  });
```

## Yang terjadi di balik layar

`vueI18n()` menyuntikkan alias modul ke bundler Anda. Setiap impor dari `vue-i18n` di codebase Anda akan secara transparan dialihkan ke `@intlayer/vue-i18n`.

**Di balik layar, adapter menangani sintaks `vue-i18n` yang kompleks secara native:**

- **Interpolasi & Plural:** Menyelesaikan interpolasi `{name}` dan daftar `{0}`. Plural pipe (`"car | cars"`) dikonversi menjadi node enumerasi/plural Intlayer berdasarkan semantik posisional.
- **Format:** Fungsi seperti `d()` dan `n()` membungkus `Intl` di balik layar, menghormati `datetimeFormats` dan `numberFormats` yang ditentukan dalam opsi Anda.
- **State Global & Lokal:** `global.locale` dipetakan ke `WritableComputedRef` yang didukung oleh klien Intlayer, sehingga reaktivitas berperilaku persis seperti yang diharapkan (misalnya `locale.value = 'fr'`).
- **Direktif:** Direktif `v-t` terdaftar dan berfungsi secara normal.

Aplikasi Anda dirender seperti sebelumnya, dengan konten dari kamus Intlayer, optimasi bundle yang lebih baik, dan integrasi Studio. Kunci diperiksa tipenya setelah Anda mengimpor `useI18n` dari `@intlayer/vue-i18n` dan memberikan `namespace`.

> Untuk memahami asal-usul pustaka-pustaka ini, baca sejarah i18n di JavaScript.

- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bisakah saya mempertahankan file locale JSON vue-i18n dengan Intlayer?">

Bisa. Deklarasikan [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) dengan `format: "vue-i18n"`, yang mem-parse placeholder `{name}` dan plural dengan pipe. Intlayer membaca file saat build dan memantaunya saat development.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "vue-i18n",
    content: ({ locale }) => `./src/locales/${locale}.json`,
  },
],
```

</Question>

<Question title="Apa yang terjadi pada opsi `messages` dari `createI18n()`?">

Adapter masih membacanya sebagai lookup fallback, sehingga aplikasi yang baru dimigrasi sebagian tetap ter-render. Import JSON tersebut masih ada di bundle, jadi hapus setelah dictionary Anda mencakup key yang sama. Setter runtime seperti `setLocaleMessage()` dan `mergeLocaleMessage()` hanya mencatat peringatan, karena dictionary dikompilasi saat build.

</Question>

<Question title="Apakah Legacy API (`$t`, `this.$i18n`) berfungsi dengan `@intlayer/vue-i18n`?">

Ya. `app.use(i18n)` mendaftarkan `$t`, `$tc`, `$te`, `$tm`, `$rt`, `$d`, `$n`, dan `$i18n` pada app, ditambah komponen `<i18n-t>`, `<i18n-n>`, dan `<i18n-d>` serta directive `v-t`. Mengatur `this.$i18n.locale` mengubah locale lewat client Intlayer, sehingga kedua API berbagi satu bahasa aktif.

</Question>

</FAQ>
