---
createdAt: 2024-08-11
updatedAt: 2026-12-19
priority: 5
title: "intlayer configuration: ambil dan kirim konfigurasi"
description: "Gunakan CLI Intlayer untuk menampilkan konfigurasi yang sudah di-resolve dan mengirimnya ke Intlayer CMS agar dashboard dan proyek tetap sinkron."
keywords:
  - Konfigurasi
  - Config
  - CLI
  - Intlayer
  - CMS
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Menambahkan perintah `configuration migrate`"
author: aymericzip
---

# Kelola Konfigurasi

## Dapatkan Konfigurasi

Perintah `configuration get` mengambil konfigurasi saat ini untuk Intlayer, khususnya pengaturan locale. Ini berguna untuk memverifikasi pengaturan Anda.

```bash packageManager="npm"
npx intlayer configuration get
```

```bash packageManager="yarn"
yarn intlayer configuration get
```

```bash packageManager="pnpm"
pnpm intlayer configuration get
```

```bash packageManager="bun"
bun x intlayer configuration get
```

## Alias:

- `npx intlayer config get`
- `npx intlayer conf get`

## Argumen:

- **`--env`**: Tentukan environment (misalnya, `development`, `production`).
- **`--env-file`**: Berikan file environment kustom untuk memuat variabel dari file tersebut.
- **`--base-dir`**: Tentukan direktori dasar untuk proyek.
- **`--verbose`**: Aktifkan logging verbose untuk debugging. (default true menggunakan CLI)
- **`--no-cache`**: Nonaktifkan cache.
- **`--ci`**: Menjalankan perintah di setiap proyek Intlayer dalam monorepo (atau hanya proyek saat ini jika dijalankan dari direktori proyek). Kredensial per proyek dapat disuntikkan melalui `INTLAYER_PROJECT_CREDENTIALS`, sebuah objek JSON yang memetakan path proyek ke `{ "clientId", "clientSecret" }`.

## Kirim Konfigurasi

Perintah `configuration push` mengunggah konfigurasi Anda ke Intlayer CMS dan editor. Langkah ini diperlukan untuk mengaktifkan penggunaan kamus jarak jauh di Intlayer Visual Editor.

```bash packageManager="npm"
npx intlayer configuration push
```

```bash packageManager="yarn"
yarn intlayer configuration push
```

```bash packageManager="pnpm"
pnpm intlayer configuration push
```

```bash packageManager="bun"
bun x intlayer configuration push
```

## Alias:

- `npx intlayer config push`
- `npx intlayer conf push`

## Argumen:

- **`--env`**: Tentukan environment (misalnya, `development`, `production`).
- **`--env-file`**: Berikan file environment kustom untuk memuat variabel dari.
- **`--verbose`**: Aktifkan logging verbose untuk debugging. (default true menggunakan CLI)
- **`--no-cache`**: Nonaktifkan cache.
- **`--ci`**: Menjalankan perintah di setiap proyek Intlayer dalam monorepo (atau hanya proyek saat ini jika dijalankan dari direktori proyek). Kredensial per proyek dapat disuntikkan melalui `INTLAYER_PROJECT_CREDENTIALS`, sebuah objek JSON yang memetakan path proyek ke `{ "clientId", "clientSecret" }`.

Dengan mengirim konfigurasi, proyek Anda sepenuhnya terintegrasi dengan Intlayer CMS, memungkinkan manajemen kamus yang mulus di seluruh tim.

## Migrasi Konfigurasi

Perintah `configuration migrate` memindahkan kunci v9 di file konfigurasi Anda ke tempatnya di v10: `editor` ke `auth`, `cms`, dan `liveSync`. Perintah ini mengedit file secara langsung dan mempertahankan setiap nilai sesuai yang ditulis, termasuk referensi `process.env`. `npx intlayer upgrade` menjalankannya untuk Anda.

```bash packageManager="npm"
npx intlayer configuration migrate
```

```bash packageManager="yarn"
yarn intlayer configuration migrate
```

```bash packageManager="pnpm"
pnpm intlayer configuration migrate
```

```bash packageManager="bun"
bun x intlayer configuration migrate
```

## Alias:

- `npx intlayer config migrate`
- `npx intlayer conf migrate`

## Argumen:

- **`--file`**: File konfigurasi yang akan dimigrasikan, relatif terhadap direktori dasar, misalnya preset (default: `intlayer.config.*`).
- **`--dry-run`**: Menampilkan kunci yang akan dipindahkan tanpa menulis file.
- **`--base-dir`**: Tentukan direktori dasar untuk proyek.
