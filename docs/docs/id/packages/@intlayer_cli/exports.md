---
createdAt: 2026-01-21
updatedAt: 2026-12-16
priority: 5
title: "Dokumentasi Paket @intlayer/cli"
description: Alat CLI untuk Intlayer, menyediakan perintah untuk membangun dan mengaudit kamus.
keywords:
  - "@intlayer/cli"
  - cli
  - tools
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - "@intlayer/cli"
  - exports
history:
  - version: 10.0.0
    date: 2026-12-16
    changes: "`intlayer-cli` dihapus, CLI tersedia di `@intlayer/cli`"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Dokumentasi terpadu untuk semua ekspor"
author: aymericzip
---

# Paket @intlayer/cli

Paket `@intlayer/cli` menyediakan serangkaian perintah untuk mengelola kamus Intlayer dan konfigurasi.

## Instalasi

```bash packageManager="npm"
npm install @intlayer/cli
```

```bash packageManager="yarn"
yarn add @intlayer/cli
```

```bash packageManager="pnpm"
pnpm add @intlayer/cli
```

```bash packageManager="bun"
bun add @intlayer/cli
```

> Jika paket `intlayer` sudah terinstal, CLI akan terinstal secara otomatis. Anda dapat melewatkan langkah ini.

## Ekspor

### Perintah CLI (Fungsi)

Paket ini mengekspor fungsi-fungsi yang menjalankan perintah CLI, memungkinkan Anda memicu operasi Intlayer secara terprogram.

Impor:

```tsx
import { build } from "@intlayer/cli";
```

| Fungsi                    | Deskripsi                                                   |
| ------------------------- | ----------------------------------------------------------- |
| `build`                   | Membangun kamus Intlayer.                                   |
| `liveContent`             | Menyinkronkan kamus secara real-time.                       |
| `pull`                    | Mengambil kamus dari sumber remote.                         |
| `push`                    | Mendorong kamus ke sumber remote.                           |
| `testMissingTranslations` | Menjalankan tes pada kamus.                                 |
| `fill`                    | Mengisi kamus dengan terjemahan yang hilang menggunakan AI. |
| `reviewDoc`               | Meninjau dokumentasi untuk internasionalisasi.              |
| `translateDoc`            | Menerjemahkan dokumentasi menggunakan AI.                   |
