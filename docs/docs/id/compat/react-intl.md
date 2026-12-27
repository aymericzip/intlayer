---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Migrasi dari React Intl ke Intlayer"
description: "Pelajari cara migrasi aplikasi React Anda dari react-intl ke Intlayer menggunakan adapter kompatibilitas."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin diganti namanya menjadi `reactIntl()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Migrasi dari React Intl ke Intlayer

Adapter kompatibilitas menangani ICU MessageFormat dan semua komponen `Formatted*` milik `react-intl` (FormatJS), sehingga Anda dapat memindahkan aplikasi React ke Intlayer.

## Yang perlu dilakukan

Mulai dengan menjalankan perintah inisialisasi di proyek Anda:

```bash
npx intlayer init --interactive
```

Dengan Vite, tambahkan `reactIntl()`: plugin ini mengalihkan `react-intl` ke `@intlayer/react-intl` saat build. Dengan bundler lain, misalnya dengan Next.js, ubah sendiri impornya dan tambahkan plugin Intlayer untuk bundler Anda (`withIntlayer` dari `next-intlayer/server`).

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

### Astro

Dengan Astro, gunakan integrasi dari `astro-intlayer/compat`. Integrasi ini menggantikan `intlayer()` dan plugin Vite, dan import `react-intl` Anda tetap sama:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactIntl } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactIntl()],
  });
```

## Yang terjadi di balik layar

Anda tetap memakai `IntlProvider`, tanpa prop `messages`: build mengekstrak kunci, dan pesan berasal dari kamus Intlayer saat runtime. Impor yang tetap `react-intl` mempertahankan tipenya: impor dari `@intlayer/react-intl` untuk memberi tipe pada id pesan.

- **ICU MessageFormat:** Intlayer menggunakan resolver `resolveMessage(..., 'icu')` yang mendukung sepenuhnya pluralisasi ICU, seleksi, pemformatan tanggal/angka, dan tag teks kaya secara native.
- **Pemanggil method & JSX:** `intl.formatMessage({ id: 'a.b' })` dan `<FormattedMessage id="a.b">` diidentifikasi oleh plugin compiler Intlayer (`@intlayer/babel` / `@intlayer/swc`), mengonversi kunci bertitik datar sehingga segmen pertama dengan benar menyelesaikan kunci kamus Intlayer.
- **Formatter:** `<FormattedNumber>`, `<FormattedDate>`, dll., dijembatani ke `core/formatters` native menggunakan `Intl`.

> Untuk memahami asal-usul pustaka-pustaka ini, baca sejarah i18n di JavaScript.

- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)

Untuk penyiapan langkah demi langkah, baca [panduan migrasi react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_react-intl_to_intlayer.md).

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bisakah saya mempertahankan file `lang/en.json` dari react-intl?">

Bisa. Deklarasikan [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) dengan `format: "react-intl"`, yang mengarah ke file seperti `./src/lang/${locale}.json`. Segmen pertama setiap id menjadi dictionary Intlayer, sehingga `home.title` berada di dictionary `home`. Ketika Intlayer menulis terjemahan kembali, file tetap dalam bentuk flat.

</Question>

<Question title="Apakah `createIntl` berfungsi di luar komponen React dengan Intlayer?">

Ya. `createIntl` dari `@intlayer/react-intl` mengembalikan `IntlShape` yang didukung dictionary terkompilasi, yang bisa Anda gunakan di server route atau utility. Argumen `messages` dan `cache` diterima tetapi tidak dipakai.

```ts
import { createIntl } from "@intlayer/react-intl";

const intl = createIntl({ locale: "fr" });
intl.formatMessage({ id: "home.title" });
```

</Question>

<Question title="Apakah `formats`, `defaultRichTextElements`, dan `onError` masih berlaku?">

Ya. Tetap teruskan ke `IntlProvider` atau `createIntl`, beserta `timeZone`: semuanya berlaku untuk setiap pesan dan formatter. `messages` dan `onWarn` diterima demi kompatibilitas API dan tidak melakukan apa-apa, karena Intlayer memuat pesan dari dictionary-nya sendiri. Hapus import JSON yang dulu mengisi `messages`, agar tidak ikut ke bundle.

</Question>

</FAQ>
