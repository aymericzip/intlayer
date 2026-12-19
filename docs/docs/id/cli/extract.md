---
createdAt: 2024-08-11
updatedAt: 2026-12-19
priority: 5
title: "intlayer extract: ekstrak teks dari komponen"
description: Pelajari cara mengekstrak string dari komponen Anda ke file .content yang berada dekat dengan komponen.
keywords:
  - Ekstrak
  - Komponen
  - Migrasi
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - extract
author: aymericzip
---

# Ekstrak string

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

Perintah ini menganalisis berkas kode Anda untuk mengekstrak string dari komponen ke file .content yang berada dekat dengan komponen. Perintah ini mendukung pemilihan berkas secara interaktif atau penargetan berkas tertentu.

## Alias:

- `npx intlayer ext`

## Argumen:

**Opsi pemilihan file:**

/// - **`-f, --file [files...]`**: Daftar file spesifik untuk diekstrak. Jika tidak disediakan, CLI akan memindai file yang cocok (`**/*.{tsx,jsx,vue,svelte,ts,js}`) dan meminta Anda memilih file mana yang akan diekstrak.

> Contoh: `npx intlayer extract -f src/components/MyComponent.tsx`

- **`--code-only`**: Hanya mengekstrak kode komponen (tidak menulis deklarasi konten).

  > Contoh: `npx intlayer extract --code-only`

- **`--declaration-only`**: Hanya menghasilkan deklarasi konten (tidak menulis ulang komponen).

  > Contoh: `npx intlayer extract --declaration-only`

- **`--check`**: Tidak menulis apa pun, dan keluar dengan kode 1 jika sebuah teks tidak ada di dictionary-nya, atau tertinggal di komponen dengan `compiler.saveComponents`. Dibuat untuk CI.

  > Contoh: `npx intlayer extract --check`

**Opsi konfigurasi:**

- **`--base-dir`**: Tentukan direktori dasar untuk proyek.
- **`--env`**: Tentukan environment.
- **`--env-file`**: Sediakan berkas environment kustom.
- **`--verbose`**: Aktifkan verbose logging.
- **`--ci`**: Menjalankan perintah di setiap proyek Intlayer dalam monorepo (atau hanya proyek saat ini jika dijalankan dari direktori proyek). Kredensial per proyek dapat disuntikkan melalui `INTLAYER_PROJECT_CREDENTIALS`, sebuah objek JSON yang memetakan path proyek ke `{ "clientId", "clientSecret" }`.
