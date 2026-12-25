---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

Dengan Vite, tambahkan `reactIntlVitePlugin()`: plugin ini mengalihkan `react-intl` ke `@intlayer/react-intl` saat build. Dengan bundler lain, misalnya dengan Next.js, ubah sendiri impornya dan tambahkan plugin Intlayer untuk bundler Anda (`withIntlayer` dari `next-intlayer/server`).

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import reactIntlVitePlugin from "@intlayer/react-intl/plugin";

export default defineConfig({
  plugins: [react(), reactIntlVitePlugin()],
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
