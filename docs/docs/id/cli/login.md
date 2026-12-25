---
createdAt: 2025-12-16
updatedAt: 2026-12-25
priority: 5
title: "intlayer login: masuk ke Studio"
description: Pelajari cara menggunakan perintah login Intlayer CLI untuk mengautentikasi dengan Intlayer Studio dan memperoleh kredensial akses.
keywords:
  - CLI
  - Login
  - Autentikasi
  - Studio
  - Intlayer
  - Kredensial
slugs:
  - doc
  - concept
  - cli
  - login
author: aymericzip
---

# Perintah Login CLI Intlayer

## Deskripsi

Perintah `login` mengautentikasi CLI dengan Intlayer Studio. Perintah ini membuka browser default Anda, tempat Anda membuat token sesi 2 jam atau memilih access key (Client ID dan Client Secret).

## Penggunaan

```bash packageManager="npm"
npx intlayer login [options]
```

```bash packageManager="yarn"
yarn intlayer login [options]
```

```bash packageManager="pnpm"
pnpm intlayer login [options]
```

```bash packageManager="bun"
bun x intlayer login [options]
```

atau

```bash
intlayer login [options]
```

## Opsi

### `--studio-url <url>`

Tentukan URL Intlayer Studio yang akan digunakan untuk autentikasi.

- **Tipe**: `string`
- **Default**: Nilai yang dikonfigurasi di `studio.url` atau `https://studio.intlayer.org`
- **Contoh**:

```bash packageManager="npm"
npx intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://studio.intlayer.org
```

### Opsi Konfigurasi

Anda juga dapat menggunakan opsi konfigurasi umum:

- `--env-file <path>`: Path ke file environment
- `-e, --env <env>`: Lingkungan eksekusi
- `--base-dir <dir>`: Direktori dasar proyek
- `--verbose`: Aktifkan output rinci (default: true)
- `--prefix <prefix>`: Prefix untuk log

## Cara Kerjanya

1. **Mulai Server Lokal**: Perintah memulai server HTTP lokal pada port acak untuk menerima kredensial dari Studio
2. **Membuka Browser**: Perintah otomatis membuka browser default Anda ke URL login Studio
3. **Autentikasi**: Masuk dengan akun Intlayer Anda, pilih organisasi dan proyek, lalu pilih token sesi 2 jam atau access key
4. **Penerimaan Kredensial**: Server lokal menerima pilihan Anda dari Studio. Token sesi disimpan di `.intlayer/tmp/cli-session.json` sampai kedaluwarsa
5. **Instruksi**: Dengan access key, terminal dan halaman browser menampilkan apa yang perlu ditambahkan ke proyek Anda

## Keluaran

Dengan token sesi, perintah mencetak tanggal kedaluwarsanya. Dengan access key, perintah menampilkan:

1. **Kredensial yang diterima** (Client ID dan Client Secret)
2. **Instruksi untuk file `.env`**:

```bash
INTLAYER_CLIENT_ID=your_client_id
INTLAYER_CLIENT_SECRET=your_client_secret
```

3. **Instruksi untuk file konfigurasi Intlayer**:

```typescript
{
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  editor: {
    enabled: true,
  },
  studio: {
    url: 'https://studio.intlayer.org',
  },
}
```

## Menjaga akses key tetap aman

**Access key** adalah pasangan `clientId` / `clientSecret` yang digunakan setiap perintah terautentikasi (`push`, `pull`, `fill`, `configuration push`, `live`, …) untuk autentikasi. Anda membuat atau memilihnya saat `intlayer login`.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

> **`clientSecret` adalah kredensial sisi server.** Ini memberikan akses API penuh yang dibatasi proyek, membaca dan menulis kamus Anda, proyek, dan organisasi Anda. Simpan di `.env` (git-ignored) atau penyimpanan rahasia CI Anda, dan jangan pernah inline-kan di file konfigurasi.

Intlayer memberlakukan ini daripada hanya mendokumentasikannya:

- `clientSecret` adalah **dihapus dari konfigurasi yang bundler Anda inline**, sehingga tidak dapat mencapai bundle browser apa pun integrasi framework yang Anda gunakan. Ini hanya pernah dibaca sisi server, saat runtime, dari lingkungan.
- `clientId` berbeda: ini adalah **kunci proyek publik**, aman untuk dikirim, dan digunakan oleh [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/analytics.md#configuration) untuk mendapatkan token berumur pendek dan ingest-only.

Mengomentari `clientId` sudah cukup untuk menonaktifkan setiap perilaku terautentikasi (pengambilan kamus jarak jauh, akses Studio, analytics) bahkan ketika variabel lingkungan masih didefinisikan.

Untuk pipeline CI, lebih suka flag `--ci`, yang menyuntikkan kredensial untuk durasi satu run alih-alih mempertahankannya.

## Konfigurasi Manual

Jika browser tidak terbuka secara otomatis, Anda dapat mengunjungi URL yang ditampilkan di terminal secara manual.

## Contoh

### Login dengan URL Studio Kustom

```bash packageManager="npm"
npx intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://custom-cms.example.com
```

### Login dengan File Environment Tertentu

```bash packageManager="npm"
npx intlayer login --env-file .env.production
```

```bash packageManager="yarn"
yarn intlayer login --env-file .env.production
```

```bash packageManager="pnpm"
pnpm intlayer login --env-file .env.production
```

```bash packageManager="bun"
bun x intlayer login --env-file .env.production
```

### Login dalam Mode Verbose

```bash packageManager="npm"
npx intlayer login --verbose
```

```bash packageManager="yarn"
yarn intlayer login --verbose
```

```bash packageManager="pnpm"
pnpm intlayer login --verbose
```

```bash packageManager="bun"
bun x intlayer login --verbose
```

## Pemecahan Masalah

### Browser Tidak Terbuka

Jika browser tidak terbuka secara otomatis, salin URL yang ditampilkan di terminal dan buka secara manual di browser Anda.

### Masalah Koneksi

Jika Anda mengalami masalah koneksi, verifikasi:

1. Bahwa URL Studio sudah benar
2. Bahwa koneksi internet Anda berfungsi dengan baik
3. Bahwa tidak ada firewall yang memblokir koneksi

### Kredensial Tidak Diterima

Jika kredensial tidak diterima:

1. Pastikan Anda telah menyelesaikan proses autentikasi di browser
2. Verifikasi bahwa port lokal tidak diblokir
3. Coba jalankan perintah lagi

## Langkah Selanjutnya

Setelah menyelesaikan login:

1. Tambahkan kredensial ke file `.env` Anda
2. Konfigurasikan file `intlayer.config.*` Anda dengan kredensial tersebut
3. Gunakan perintah CLI untuk mengelola kamus Anda:
   - [`npx intlayer push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/push.md)
   - [`npx intlayer pull`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/pull.md)
   - [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/fill.md)

## Lihat Juga

- [Dokumentasi CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)
- [Konfigurasi Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)
