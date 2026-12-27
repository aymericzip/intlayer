---
createdAt: 2025-05-20
updatedAt: 2026-12-27
priority: 8
title: "Integrasi CI/CD Intlayer untuk terjemahan"
description: Pelajari cara mengintegrasikan Intlayer ke dalam pipeline CI/CD Anda untuk manajemen konten dan deployment otomatis.
keywords:
  - CI/CD
  - Integrasi Berkelanjutan
  - Deployment Berkelanjutan
  - Otomatisasi
  - Internasionalisasi
  - Dokumentasi
  - Intlayer
slugs:
  - doc
  - concept
  - ci-cd
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Menghasilkan Terjemahan Otomatis dalam Pipeline CI/CD

Intlayer memungkinkan pembuatan terjemahan secara otomatis untuk file deklarasi konten Anda. Ada beberapa cara untuk mencapainya tergantung pada alur kerja Anda.

## Daftar Isi

<TOC/>

## Di pipeline CI Anda

`intlayer init ci` menulis dua job, yang berjalan pada setiap pull request atau merge request:

- **fill** menerjemahkan konten yang kurang pada pull request dengan AI, lalu meng-commit-nya ke branch.
- **test** gagal jika locale wajib belum memiliki terjemahan.

```bash packageManager="npm"
npx intlayer init ci
```

```bash packageManager="pnpm"
pnpm intlayer init ci
```

```bash packageManager="yarn"
yarn intlayer init ci
```

```bash packageManager="bun"
bunx intlayer init ci
```

Di GitHub, [GitHub App Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/github_app.md) juga dapat mengusulkan file ini melalui pull request.

Provider ditentukan dari remote `origin` Anda. Atur dengan `--provider <github|gitlab|bitbucket|codeberg>`.

| Provider                        | File                                                                           |
| ------------------------------- | ------------------------------------------------------------------------------ |
| GitHub Actions                  | `.github/workflows/intlayer-fill.yml`, `.github/workflows/intlayer-test.yml`   |
| GitLab CI, termasuk self-hosted | `.gitlab/intlayer.gitlab-ci.yml`, disertakan dari `.gitlab-ci.yml`             |
| Bitbucket Pipelines             | `bitbucket-pipelines.yml`                                                      |
| Codeberg (Forgejo Actions)      | `.forgejo/workflows/intlayer-fill.yml`, `.forgejo/workflows/intlayer-test.yml` |

`.gitlab-ci.yml` atau `bitbucket-pipelines.yml` yang sudah ada tidak pernah diubah: perintah ini mencetak baris yang perlu ditambahkan.

### Beri pipeline akses ke AI

Tambahkan salah satu dari ini ke secret atau variabel repositori Anda:

- `AI_API_KEY`: key provider AI Anda sendiri. `AI_PROVIDER` dan `AI_MODEL` memilih model.
- `INTLAYER_CLIENT_ID` dan `INTLAYER_CLIENT_SECRET`: [access key Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/access_keys.md) Anda. Di GitHub dan Codeberg, hapus juga komentar pada baris-baris ini di workflow.

Tempat menambahkannya:

- **GitHub**: Settings → Secrets and variables → Actions
- **GitLab**: Settings → CI/CD → Variables. Biarkan "Protect variable" tidak dicentang.
- **Bitbucket**: Repository settings → Repository variables
- **Codeberg**: Settings → Actions → Secrets

### Izinkan GitLab mem-push terjemahan

Job GitLab memerlukan hak push. Izinkan request Git push di Settings → CI/CD → Job token permissions, atau tambahkan variabel `INTLAYER_GIT_TOKEN` berisi project access token dengan scope `write_repository`.

### Kode komponen sebagai konteks

Job berjalan pada checkout kode Anda, sehingga `intlayer fill` mengirim source komponen yang diekstrak oleh [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md) ke AI, seperti di lokal. Mengedit sebuah komponen sudah cukup untuk memilih kamusnya. Tambahkan `--no-component-context` ke perintah untuk mematikannya.

> Di monorepo, `--ci` menjalankan setiap perintah di semua project Intlayer dalam repositori.

> `--git-diff` hanya memilih konten yang berubah sejak branch target, diatur dengan `--git-diff-base` (default `origin/main`).

- [dokumentasi CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)

## Menggunakan Studio

Dengan Intlayer, Anda dapat mengadopsi alur kerja di mana hanya satu locale yang dideklarasikan secara lokal, sementara semua terjemahan dikelola secara remote melalui Studio. Ini memungkinkan konten dan terjemahan benar-benar terpisah dari codebase, memberikan fleksibilitas lebih bagi editor konten dan memungkinkan Live Content (tidak perlu membangun ulang aplikasi untuk menerapkan perubahan).

<StudioView page="translate" />

### Contoh Konfigurasi

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // Locale opsional akan dikelola secara remote
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    // Kredensial Studio jika Anda memakai Studio
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  ai: {
    applicationContext: "This is a test application", // Membantu menjaga konsistensi hasil terjemahan
  },
};

export default config;
```

Untuk mempelajari lebih lanjut tentang Studio, lihat [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

## Menggunakan Husky

Anda dapat mengintegrasikan pembuatan terjemahan ke dalam alur kerja Git lokal Anda menggunakan [Husky](https://typicode.github.io/husky/).

### Contoh Konfigurasi

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // Locale opsional akan dikelola secara remote
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  ai: {
    provider: "openai",
    apiKey: process.env.OPENAI_API_KEY, // Use your own API key

    applicationContext: "This is a test application", // Membantu menjaga konsistensi hasil terjemahan
  },
};

export default config;
```

```bash fileName=".husky/pre-push"
npx intlayer build                          # Untuk memastikan kamus sudah mutakhir
npx intlayer fill --unpushed --mode complete    # Hanya mengisi konten yang kurang, tidak memperbarui yang sudah ada
```

> Untuk informasi lebih lanjut tentang perintah Intlayer CLI dan penggunaannya, lihat [dokumentasi CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md).

- [dokumentasi CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)

> Jika Anda memiliki beberapa aplikasi dalam repo Anda yang menggunakan instance intlayer terpisah, Anda dapat menggunakan argumen `--base-dir` seperti ini:

```bash fileName=".husky/pre-push"
# App 1
npx intlayer build --base-dir ./app1
npx intlayer fill --base-dir ./app1 --unpushed --mode complete

# App 2
npx intlayer build --base-dir ./app2
npx intlayer fill --base-dir ./app2 --unpushed --mode complete
```

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Mengapa test check Intlayer masih merah setelah job fill melakukan commit terjemahan?">

Di GitHub Actions, workflow fill dan test dimulai bersamaan pada pull request, sehingga job test memeriksa commit yang ada sebelum terjemahan dibuat. Pesan commit dari bot berisi `[skip ci]`, artinya tidak ada run baru yang dimulai. Jalankan ulang job test setelah fill melakukan push, atau push commit lain ke branch tersebut.

</Question>

<Question title="Mengapa workflow Intlayer fill tidak berjalan pada pull request dari fork?">

Workflow GitHub yang dihasilkan sengaja melewati fork: pull request dari fork tidak punya akses ke secret repository Anda dan tidak bisa menerima push dari job. Workflow test tidak memerlukan AI key. Untuk menerjemahkan konten kontributor, jalankan sendiri `intlayer fill` di branch repository utama.

</Question>

<Question title="Apakah job CI menerjemahkan seluruh proyek pada setiap pull request?">

Tidak. Command yang dihasilkan adalah `intlayer fill --git-diff --mode complete`, dibandingkan dengan target branch. Command ini memilih konten yang diubah oleh pull request dan mengisi terjemahan yang belum ada tanpa menulis ulang yang sudah ada. Lihat [command fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/fill.md) untuk filter lainnya.

</Question>

</FAQ>
