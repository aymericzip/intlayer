---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "Migrasi dari NGX-Translate ke Intlayer"
description: "Pelajari cara migrasi aplikasi Angular Anda dari ngx-translate ke Intlayer menggunakan adapter kompatibilitas."
keywords:
  - ngx-translate
  - angular
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - ngx-translate
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Migrasi dari NGX-Translate ke Intlayer

Adaptor compat memindahkan aplikasi Angular Anda dari `ngx-translate` ke Intlayer tanpa menulis ulang template.

## Yang perlu dilakukan

Mulai dengan menjalankan:

```bash
npx intlayer init --interactive
```

Ini membuat `intlayer.config.ts`. Lalu buat alias `@ngx-translate/core` ke `@intlayer/ngx-translate` dengan `ngxTranslateVitePlugin` dari `@intlayer/ngx-translate/plugin` (Vite, Analog) atau dengan `@intlayer/ngx-translate/esbuild` (Angular CLI). Ganti `TranslateModule.forRoot()` dengan `provideTranslateService()`: adaptor tidak memiliki `TranslateModule`.

## Yang terjadi di balik layar

`ngx-translate` menggunakan `TranslateService` (`instant`, `get`, `stream`) bersama pipe `{{ 'KEY' | translate:params }}` dan direktif `[translate]`.

Di balik layar:

- **Layanan:** `TranslateService` membungkus `getIntlayer` dan sebuah observable locale, dengan method yang sama.
- **Pipe & Direktif:** Ditulis ulang untuk membaca kamus Intlayer.
- **Loader:** Intlayer mengompilasi kamus Anda saat build (atau memuatnya dengan dynamic import), jadi Anda tidak memerlukan HTTP loader: hapus opsi `loader` dan `TranslateHttpLoader`. Loader yang Anda pertahankan tetap berjalan, dan terjemahannya lebih diutamakan daripada kamus.

> Untuk memahami asal-usul pustaka-pustaka ini, baca sejarah i18n di JavaScript.

- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)

Untuk penyiapan langkah demi langkah, baca [panduan migrasi ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_ngx-translate_to_intlayer.md).
