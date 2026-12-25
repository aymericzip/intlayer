---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer live: sinkronkan konten Studio saat runtime"
description: "Gunakan Live Content Intlayer untuk menerapkan perubahan dari Studio ke aplikasi yang berjalan tanpa build ulang atau deploy ulang."
keywords:
  - Live Content
  - Studio
  - Runtime
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - live
author: aymericzip
---

# Perintah Live Content

Live Content menerapkan perubahan konten Studio ke aplikasi Anda saat runtime, tanpa build ulang atau deploy ulang. Pembaruan dialirkan ke server Live Content, yang memperbarui kamus yang dibaca aplikasi. Lihat [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

```json fileName="package.json"
"scripts": {
  "intlayer:live:start": "npx intlayer live --with 'next dev --turbopack'"
}
```

`intlayer live` berjalan di depan aplikasi Anda (`npx intlayer live 3000:4143 --with 'next start'`) atau di port sendiri (`npx intlayer live --with 'next start'`). Lihat [skema kedua konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/live-sync.md) dan [cara memeriksa bahwa ini berfungsi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/live-sync.md).

## Argumen:

- **`[ports]`**: Port publik dan port aplikasi Anda, misalnya `3000:4143`. `intlayer live` melayani aplikasi dan rute live di port pertama. Lihat [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/live-sync.md).

- **`--with`**: Perintah yang menjalankan aplikasi Anda. `intlayer live` berhenti saat aplikasi berhenti, dengan kode keluar yang sama.

  > Contoh: `npx intlayer live 3000:4143 --with 'next start'`

- **`--snapshot <path>`**: File yang menyimpan konten Studio di antara dua eksekusi. File ini disajikan saat startup ketika Studio tidak dapat dijangkau, dan diabaikan jika lebih lama dari build.

  > Contoh: `npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'`

**Opsi konfigurasi:**

- **`--base-dir`**: Tentukan direktori dasar untuk proyek. Untuk mengambil konfigurasi intlayer, perintah akan mencari file `intlayer.config.{ts,js,json,cjs,mjs}` di direktori dasar.

- **`--no-cache`**: Nonaktifkan cache.

  > Contoh: `npx intlayer live --no-cache`

- **`--ci`**: Menjalankan perintah di setiap proyek Intlayer dalam monorepo (atau hanya proyek saat ini jika dijalankan dari direktori proyek). Kredensial per proyek dapat disuntikkan melalui `INTLAYER_PROJECT_CREDENTIALS`, sebuah objek JSON yang memetakan path proyek ke `{ "clientId", "clientSecret" }`.

  > Contoh: `npx intlayer live --ci`

**Opsi log:**

- **`--verbose`**: Aktifkan logging verbose untuk debugging. (default true saat menggunakan CLI)
