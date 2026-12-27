---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Migrasi dari Lingui ke Intlayer"
description: "Pelajari cara migrasi aplikasi Anda dari Lingui ke Intlayer menggunakan adapter kompatibilitas."
keywords:
  - lingui
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Menambahkan pengaturan Astro"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Migrasi dari Lingui ke Intlayer

Beralih dari Lingui ke Intlayer mempertahankan alur kerja macro Anda: macro tetap ada, dan kompilasi JSON Intlayer menyajikan pesannya.

## Yang perlu dilakukan

Untuk memulai, inisialisasi Intlayer di proyek Anda:

```bash
npx intlayer init --interactive
```

Ini akan membuat `intlayer.config.ts` Anda. Pertahankan `@lingui/babel-plugin-lingui-macro` / `@lingui/swc-plugin` di build Anda, berjalan _sebelum_ compiler Intlayer. Lalu tambahkan `lingui()` dari `@intlayer/lingui/plugin` ke konfigurasi Vite: ia membuat alias `@lingui/core` dan `@lingui/react` ke `@intlayer/lingui`.

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

### Astro

Dengan Astro, gunakan integrasi dari `astro-intlayer/compat`. Integrasi ini menggantikan `intlayer()` dan plugin Vite, dan import `@lingui/*` Anda tetap sama:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
  import babel from "@rolldown/plugin-babel";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), lingui()],
    vite: {
      // Compiles the Lingui macros
-     plugins: [lingui(), babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
+     plugins: [babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
    },
  });
```

## Yang terjadi di balik layar

Lingui menggunakan macro (seperti `` t`Hello ${name}` `` dan `<Trans>`) yang dikompilasi menjadi panggilan runtime seperti `i18n._(id, values)`.

Di balik layar:

- **Macro:** Macro dikompilasi seperti sebelumnya, jadi kode sumber Anda tidak berubah.
- **Terjemahan runtime:** `i18n._()` yang sudah di-alias membaca kamus Intlayer, yang dibangun dari katalog Anda oleh [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md). Gunakan id pesan eksplisit: id yang dihasilkan dari teks sumber tidak dicocokkan dengan katalog.
- **Kemampuan ICU:** Parser ICU Intlayer menangani plural, select, dan varian ICU lainnya, dengan hasil render yang sama.

> Untuk memahami asal-usul pustaka-pustaka ini, baca sejarah i18n di JavaScript.

- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)

Untuk penyiapan langkah demi langkah, baca [panduan migrasi Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_lingui_to_intlayer.md).

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bisakah saya mempertahankan katalog `.po` Lingui dengan Intlayer?">

Bisa. Deklarasikan [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) dengan `format: "lingui"`. File seperti `locales/en/messages.po` menjadi dictionary `messages`, dan katalog JSON dari `@lingui/format-json` berfungsi dengan rule yang sama.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "lingui",
    content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
  },
],
```

</Question>

<Question title="Apakah `i18n.load()` masih berfungsi setelah beralih ke `@intlayer/lingui`?">

Ya, sebagai fallback. Pesan yang diteruskan ke `i18n.load()` atau `loadAndActivate()` dipakai ketika sebuah id tidak ada di dictionary yang sudah dikompilasi, yang tetap diprioritaskan. Katalog tersebut masih ikut ke bundle dan adapter mencatat peringatan saat development, jadi hapus import-nya setelah content rule Anda mencakupnya.

</Question>

<Question title="Mengapa aplikasi saya menampilkan pesan sumber, bukan terjemahannya?">

Id tidak ditemukan, sehingga adapter memakai fallback ke `message` yang ditulis di kode Anda, lalu ke id. Penyebab biasanya adalah id yang dihasilkan dari teks sumber. Beri setiap pesan id eksplisit yang cocok dengan katalog Anda, misalnya `t({ id: "hero.title", message: "Welcome" })` atau `<Trans id="hero.title">`.

</Question>

</FAQ>
