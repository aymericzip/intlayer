---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: Uji Terjemahan yang Hilang
description: Pelajari cara menguji dan mengidentifikasi terjemahan yang hilang dalam kamus Anda.
keywords:
  - Uji
  - Terjemahan yang Hilang
  - CLI
  - Intlayer
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - test
author: aymericzip
---

# Uji terjemahan yang hilang

```bash packageManager="npm"
npx intlayer content test
```

```bash packageManager="yarn"
yarn intlayer content test
```

```bash packageManager="pnpm"
pnpm intlayer content test
```

```bash packageManager="bun"
bun x intlayer content test
```

<iframe title="File JSON i18n Anda, diperiksa dan diisi oleh AI" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Alias:

- `npx intlayer test`

Menampilkan terjemahan yang hilang di setiap locale yang dikonfigurasi, per kunci kamus. Keluar dengan kode 1 jika locale wajib tidak ada.

## Contoh output:

```bash
pnpm intlayer content test
Missing translations:
 - home-page                      - tr         - src/components/HomePage/homePage.content.ts
 - server-component               - es, tr     - src/components/ServerComponent/serverComponent.content.ts
 - client-component               - pl, tr     - src/components/ClientComponent/clientComponent.content.ts
Locales: en, ru, ja, fr, ko, zh, es, de, ar, it, en-GB, pt, hi, tr, pl
Required locales: en
Missing locales: pl, tr, es
Missing required locales: -
Total missing locales: 3
Total missing required locales: 0
```

## Argumen:

**Opsi konfigurasi:**

- **`--env`**: Tentukan environment (misalnya, `development`, `production`).
- **`--env-file [envFile]`**: Berikan file environment khusus untuk memuat variabel.
- **`--base-dir`**: Tentukan direktori dasar untuk proyek.

  > Contoh: `npx intlayer content test --base-dir ./src --env-file .env.production.local`

- **`--no-cache`**: Nonaktifkan cache.

  > Contoh: `npx intlayer test --no-cache`

- **`--ci`**: Menjalankan perintah di setiap proyek Intlayer dalam monorepo (atau hanya proyek saat ini jika dijalankan dari direktori proyek). Kredensial per proyek dapat disuntikkan melalui `INTLAYER_PROJECT_CREDENTIALS`, sebuah objek JSON yang memetakan path proyek ke `{ "clientId", "clientSecret" }`.

  > Contoh: `npx intlayer test --ci`

**Opsi persiapan:**

- **`--build`**: Bangun kamus sebelum pengujian untuk memastikan konten terbaru. True akan memaksa build, false akan melewati build, undefined akan menggunakan cache dari build.

**Opsi log:**

- **`--verbose`**: Aktifkan logging verbose untuk debugging. (default true saat menggunakan CLI)

  > Contoh: `npx intlayer content test --verbose`

## Contoh:

```bash packageManager="npm"
npx intlayer content test --verbose
```

```bash packageManager="yarn"
yarn intlayer content test --verbose
```

```bash packageManager="pnpm"
pnpm intlayer content test --verbose
```

```bash packageManager="bun"
bun x intlayer content test --verbose
```
