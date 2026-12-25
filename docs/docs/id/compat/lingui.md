---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

## Yang terjadi di balik layar

Lingui menggunakan macro (seperti `` t`Hello ${name}` `` dan `<Trans>`) yang dikompilasi menjadi panggilan runtime seperti `i18n._(id, values)`.

Di balik layar:

- **Macro:** Macro dikompilasi seperti sebelumnya, jadi kode sumber Anda tidak berubah.
- **Terjemahan runtime:** `i18n._()` yang sudah di-alias membaca kamus Intlayer, yang dibangun dari katalog Anda oleh [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md). Gunakan id pesan eksplisit: id yang dihasilkan dari teks sumber tidak dicocokkan dengan katalog.
- **Kemampuan ICU:** Parser ICU Intlayer menangani plural, select, dan varian ICU lainnya, dengan hasil render yang sama.

> Untuk memahami asal-usul pustaka-pustaka ini, baca sejarah i18n di JavaScript.

- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)

Untuk penyiapan langkah demi langkah, baca [panduan migrasi Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_lingui_to_intlayer.md).
