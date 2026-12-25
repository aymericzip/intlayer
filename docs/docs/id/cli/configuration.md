---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer configuration: ambil dan kirim konfigurasi"
description: "Gunakan CLI Intlayer untuk menampilkan konfigurasi yang sudah di-resolve dan mengirimnya ke Intlayer Studio agar dashboard dan proyek tetap sinkron."
keywords:
  - Konfigurasi
  - Config
  - CLI
  - Intlayer
  - Studio
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Mendokumentasikan `system.dir`, yang menggantikan folder `system`. Mengonversi `codeDir` dan `excludedPath` menjadi `code` dan `exclude` pada aturan konten di `configuration migrate`. Mengubah `content`, `compiler`, `dictionary.fill`, dan plugin sync menjadi aturan konten di `configuration migrate`, dan menambahkan `configuration explain`. Menambahkan perintah `configuration migrate`"
author: aymericzip
---

# Kelola Konfigurasi

## Dapatkan Konfigurasi

Perintah `configuration get` menampilkan konfigurasi Intlayer Anda yang sudah di-resolve, termasuk pengaturan locale. Gunakan untuk memverifikasi pengaturan Anda.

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

Perintah `configuration push` mengunggah konfigurasi Anda ke Intlayer Studio dan editor, beserta feature flags dan tabel database jika ada. Perintah ini diperlukan untuk menggunakan kamus jarak jauh di Intlayer Visual Editor.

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

- **`--env`**: Tentukan environment (misalnya, `development`, `production`). Dengan `--env staging`, konfigurasi hanya disimpan di [environment](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/projects.md#use-environments) `staging`. Secara default, proyek itu sendiri yang diperbarui.
- **`--env-file`**: Berikan file environment kustom untuk memuat variabel dari.
- **`--base-dir`**: Tentukan direktori dasar untuk proyek.
- **`--verbose`**: Aktifkan logging verbose untuk debugging. (default true menggunakan CLI)
- **`--no-cache`**: Nonaktifkan cache.
- **`--ci`**: Menjalankan perintah di setiap proyek Intlayer dalam monorepo (atau hanya proyek saat ini jika dijalankan dari direktori proyek). Kredensial per proyek dapat disuntikkan melalui `INTLAYER_PROJECT_CREDENTIALS`, sebuah objek JSON yang memetakan path proyek ke `{ "clientId", "clientSecret" }`.
- **`--dry-run`**: Melaporkan perubahan tabel database tanpa menerapkannya. Konfigurasi dan feature flags tidak dikirim.
- **`--force`**: Menerapkan perubahan tabel yang tidak kompatibel. Record yang tidak memenuhi schema baru ditandai tidak valid.

Setelah dikirim, proyek Anda terhubung ke Intlayer Studio sehingga tim dapat mengelola kamusnya.

## Migrasi Konfigurasi

Perintah `configuration migrate` memindahkan kunci v9 dari file konfigurasi Anda ke tempatnya di v10. Perintah ini mengedit file di tempatnya dan mempertahankan setiap nilai seperti yang ditulis, termasuk referensi `process.env` dan komentar. Perintah ini membaca file TypeScript, JavaScript, dan JSON (`.json`, `.jsonc`, `.json5`, `.intlayerrc`), dan juga memigrasikan file workspace di dalam proyek.

Saat upgrade dari v9, jalankan `npx intlayer@latest upgrade` sebagai gantinya: perintah ini meng-upgrade paket lalu menjalankan migrasi ini.

- Migrasi mengganti nama `cms` menjadi `studio` dan `liveSync` menjadi `liveContent`. Jika kedua bagian ada, migrasi membiarkannya agar Anda gabungkan sendiri.
- `build.outputFormat` dipindahkan ke `system`. `codeDir` dan `excludedPath`, di `content`, `build`, atau `system`, menjadi `code` dan `exclude` pada aturan konten: hanya direktori kode di luar proyek yang menjadi aturan, sisanya dihapus karena proyek selalu dibaca.
- Folder `system` (`dictionariesDir`, `mainDir`, `cacheDir`…) menjadi `system.dir` jika berbagi induk yang sama, dan dihapus jika dibiarkan pada nilai default.
- Kunci `editor` dipindahkan ke `auth`, `studio`, dan `liveContent`.
- `content.contentDir`, `compiler.output`, `compiler.dictionaryKeyPrefix`, dan `dictionary.fill` menjadi [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md). `watch` dan `formatCommand` dipindahkan ke `build`.
- Plugin `syncJSON`, `syncPO`, `loadJSON`, dan `loadPO` menjadi aturan konten, import-nya dihapus, dan paket yang perlu di-uninstall ditampilkan. `format: 'icu'` menjadi `next-intl`, `react-intl`, atau `lingui` jika hanya salah satunya yang terinstal.
- Apa yang tidak dapat dikonversi, seperti `contentDir` yang dihitung saat runtime, tetap di tempatnya dan dilaporkan beserta alasannya.

Konfigurasi tanpa `content` tidak mendapatkannya: semua file `.content.*` dibaca secara default. Menjalankan ulang perintah tidak mengubah apa pun.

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

- **`--file`**: File konfigurasi yang akan dimigrasikan, relatif terhadap direktori dasar, misalnya preset (default: file konfigurasi proyek dan workspace-nya).
- **`--dry-run`**: Menampilkan daftar perubahan tanpa menulis file.
- **`--base-dir`**: Tentukan direktori dasar untuk proyek.

## Menjelaskan sebuah file

Perintah `configuration explain` menampilkan [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) mana yang berlaku pada komponen atau file konten, aturan mana yang tersisih dan mengapa, serta ke mana kontennya pergi. Aturan dipilih berdasarkan presisi, bukan urutan: gunakan perintah ini saat dua aturan tumpang tindih.

```bash packageManager="npm"
npx intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="yarn"
yarn intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="pnpm"
pnpm intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="bun"
bun x intlayer configuration explain src/pages/home/Hero.tsx
```

```text
src/pages/home/Hero.tsx (component)
Rules:
  ✓ content[1]: src/pages/home/**/*.tsx
  - content[0]: src/**/*.tsx (less precise)
  - fallback rule: **/* (the fallback rule applies last)
Dictionary key: hero
Content written to:
  locales/en/home.json (en)
  locales/fr/home.json (fr)
```

Untuk file pesan, perintah ini mencetak aturannya, sintaks pesannya, dan apakah setiap kunci tingkat atas adalah kamus.

## Argumen:

- **`<file>`**: Komponen atau file konten, relatif terhadap direktori dasar.
- **`--base-dir`**: Tentukan direktori dasar untuk proyek.
