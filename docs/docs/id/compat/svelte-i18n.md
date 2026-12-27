---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Migrasi dari Svelte I18n ke Intlayer"
description: "Pelajari cara migrasi aplikasi Svelte Anda dari svelte-i18n ke Intlayer menggunakan adapter kompatibilitas."
keywords:
  - svelte-i18n
  - svelte
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin diganti namanya menjadi `svelteI18n()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Migrasi dari Svelte I18n ke Intlayer

Memindahkan aplikasi Svelte Anda dari `svelte-i18n` ke Intlayer hanya membutuhkan sebentar menggunakan adapter kompatibilitas.

## Yang perlu dilakukan

Jalankan perintah init di proyek Anda:

```bash
npx intlayer init --interactive
```

Ini menghasilkan `intlayer.config.ts`. Lalu tambahkan `svelteI18n()` dari `@intlayer/svelte-i18n/plugin` ke plugin SvelteKit / Vite: ia membuat alias `svelte-i18n` ke `@intlayer/svelte-i18n`. Pada aturan konten, atur `format: "icu"`: `init` saat ini menulis `i18next`, yang mencetak `{name}` sebagai teks biasa.

```diff fileName="vite.config.ts"
  import { sveltekit } from "@sveltejs/kit/vite";
  import { defineConfig } from "vite";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [sveltekit()],
+   plugins: [sveltekit(), svelteI18n()],
  });
```

### Astro

Dengan Astro, gunakan integrasi dari `astro-intlayer/compat`. Integrasi ini menggantikan `intlayer()` dan plugin Vite, dan import `svelte-i18n` Anda tetap sama:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import svelte from "@astrojs/svelte";
+ import { svelteI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [svelte()],
+   integrations: [svelte(), svelteI18n()],
  });
```

## Yang terjadi di balik layar

svelte-i18n dibangun di atas store (`$_`, `$t`, `$format`, dll.) dan ICU MessageFormat.

Di balik layar:

- **Store:** `@intlayer/svelte-i18n` mengimplementasikan ulang store tersebut. `$_` adalah store turunan dari locale saat ini yang mengembalikan resolver Intlayer.
- **Kunci:** Pada key datar seperti `$_('home.title')`, segmen pertama menunjuk kamus Intlayer.
- **Sintaks ICU:** Di-parse oleh resolver ICU bersama, seperti `intl-messageformat`.
- **Formatter:** `$date`, `$time`, dan `$number` memakai instance `Intl.DateTimeFormat` / `Intl.NumberFormat` yang di-cache dan mengikuti format bernama Anda.
- **Analisis Babel/SWC:** Analyzer Intlayer membaca pemanggilan store (`$_`) di file `.svelte` Anda saat build untuk mengetahui kamus dan field yang Anda gunakan.

> Untuk memahami asal-usul pustaka-pustaka ini, baca sejarah i18n di JavaScript.

- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)

Untuk penyiapan langkah demi langkah, baca [panduan migrasi svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_svelte-i18n_to_intlayer.md).

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bisakah saya mempertahankan file JSON svelte-i18n dengan Intlayer?">

Bisa. Deklarasikan [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) dengan `format: "icu"`, karena svelte-i18n memakai ICU MessageFormat. Intlayer membaca file saat build. Dengan satu file per namespace, `$_('home.title')` membaca `title` dari `home.json`.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "icu",
    content: ({ locale, key }) => `./src/locales/${locale}/${key}.json`,
  },
],
```

</Question>

<Question title="Apakah `addMessages`, `register`, dan `waitLocale` masih berfungsi dengan Intlayer?">

Ya, untuk pesan yang Anda simpan di luar Intlayer, misalnya katalog yang di-fetch saat runtime. `addMessages()` mengompilasi sintaks ICU-nya, `register()` memuatnya secara asinkron, dan `waitLocale()` resolve setelah loader selesai. Dictionary Intlayer tidak memerlukan pemanggilan ini, dan `$isLoading` selalu `false`.

</Question>

<Question title="Apa yang ditampilkan `$_` ketika terjemahan tidak ada?">

Urutannya mengikuti svelte-i18n: locale yang diminta, lalu `fallbackLocale` yang diteruskan ke `init()`, lalu callback `handleMissingMessage` Anda, lalu nilai `default` dari pemanggilan, dan terakhir id itu sendiri. Melihat `home.title` di layar biasanya berarti tidak ada dictionary `home` yang punya field `title`.

</Question>

</FAQ>
