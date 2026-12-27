---
createdAt: 2026-12-27
updatedAt: 2026-12-27
priority: 6
title: "GitHub App Intlayer: Otomatiskan Terjemahan di Pull Request"
description: "Instal GitHub App Intlayer untuk menerjemahkan konten yang belum ada di pull request Anda, memeriksa locale wajib, dan meng-commit perubahan Intlayer Studio ke repositori Anda."
keywords:
  - GitHub App
  - GitHub Actions
  - Pull Request
  - Terjemahan Otomatis
  - CI/CD
  - Intlayer
  - Lokalisasi
  - Alat Pengembangan
slugs:
  - doc
  - github-app
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Riwayat awal"
author: aymericzip
---

# GitHub App: Otomatiskan Terjemahan di Pull Request Anda

[GitHub App Intlayer](https://github.com/apps/intlayer-i18n) menghubungkan repositori Anda ke Intlayer. Setelah diinstal, app ini:

- membuka pull request berisi workflow yang menerjemahkan dan memeriksa konten Anda,
- memungkinkan [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md) melakukan commit ke repositori yang Anda pilih, tanpa bergantung pada akun GitHub anggota tim.

Build kode Anda berjalan di GitHub Actions Anda sendiri, bukan di server Intlayer.

## Menyiapkan app

<Steps>

<Step number={1} title="Siapkan repositori Anda">

Branch default Anda memerlukan file `intlayer.config`. Jika belum ada, jalankan:

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

Anda juga bisa menginstal app terlebih dahulu: app membuka pull request setelah file tersebut masuk ke branch default.

</Step>

<Step number={2} title="Instal app">

App diinstal dari halamannya di GitHub. Halaman ini bukan repositori kode sumber Intlayer, dan tidak ada yang ditambahkan ke komputer atau dependensi Anda.

1. Buka [halaman app Intlayer](https://github.com/apps/intlayer-i18n) dan klik **Install**.
2. Pilih akun atau organisasi Anda.
3. Pilih **Only select repositories**, lalu repositori yang menggunakan Intlayer.
4. Klik **Install**.

GitHub memberi app akses hanya ke repositori tersebut. App kemudian membuka pull request di setiap repositori yang memiliki file `intlayer.config`.

Di sebuah organisasi, owner mungkin harus menyetujui instalasi.

</Step>

<Step number={3} title="Tambahkan kunci AI">

Workflow terjemahan memerlukan akses ke AI. Di repositori Anda, buka **Settings → Secrets and variables → Actions** dan tambahkan salah satu dari berikut ini:

- `AI_API_KEY`: kunci penyedia AI Anda. Default-nya adalah OpenAI. Untuk memakai yang lain, ubah `AI_PROVIDER` dan `AI_MODEL` di `intlayer-fill.yml`.
- `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET`: [kunci akses Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/access_keys.md) Anda. Hapus juga tanda komentar pada baris terkait di `intlayer-fill.yml`.

Tanpa kunci, langkah terjemahan dilewati dan workflow tetap hijau.

</Step>

<Step number={4} title="Merge pull request">

App membuka pull request bernama **ci: add Intlayer workflows**. Tinjau, lalu merge. Pull request ini menambahkan:

| File                                  | Pada setiap pull request                                                                                                                    |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/intlayer-fill.yml` | Menerjemahkan konten yang belum ada dan meng-commit-nya ke branch                                                                           |
| `.github/workflows/intlayer-test.yml` | Gagal jika [locale wajib](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md) belum memiliki terjemahan lengkap |

Perintahnya menyesuaikan package manager Anda dan monorepo Anda, jika ada. File yang sudah ada tidak diubah.

</Step>

<Step number={5} title="Hubungkan repositori ke Studio" isOptional={true}>

Lakukan langkah ini agar Studio dapat meng-commit perubahannya ke repositori Anda, atau menjalankan pipeline Anda saat konten berubah.

1. Buka [/projects#repository](https://studio.intlayer.org/projects#repository) dan klik **GitHub**.
2. Pilih repositori. Akun GitHub Anda memerlukan akses tulis ke repositori tersebut.
3. Aktifkan opsi yang Anda inginkan, misalnya **Commit perubahan Studio ke repositori**.

<StudioView page="projects#repository" highlight="provider" />

Jika repositori sudah terhubung sebelum app diinstal, putuskan lalu hubungkan kembali. Studio kemudian memakai app, bukan akun GitHub Anda.

</Step>

</Steps>

## Periksa apakah berfungsi

Buka pull request yang menambahkan teks hanya dalam bahasa default Anda. **Intlayer Fill** meng-commit terjemahan yang belum ada ke branch.

## Izin

| Izin              | Akses          | Digunakan untuk                                                                         |
| ----------------- | -------------- | --------------------------------------------------------------------------------------- |
| **Contents**      | Baca dan tulis | Menemukan konfigurasi Anda dan meng-commit konten                                       |
| **Pull requests** | Baca dan tulis | Membuka pull request penyiapan, dan mengusulkan perubahan Studio saat branch dilindungi |
| **Workflows**     | Baca dan tulis | Menambahkan file workflow                                                               |
| **Metadata**      | Hanya baca     | Diwajibkan GitHub untuk setiap app                                                      |

Untuk mengubah repositori yang dipilih atau menghapus app, buka **Settings → Applications → Installed GitHub Apps** di GitHub. Untuk organisasi, buka **Settings → GitHub Apps** di organisasi tersebut.

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Mengapa app tidak membuka pull request?">

App tidak melakukan apa pun jika:

- branch default tidak memiliki file `intlayer.config`,
- kedua file workflow sudah ada,
- app sudah pernah membuka pull request ini, meskipun Anda telah menutupnya.

Untuk kasus terakhir, tambahkan sendiri workflow dengan `npx intlayer init ci`.

</Question>

<Question title="Apakah saya memerlukan app untuk menggunakan Intlayer di GitHub Actions?">

Tidak. `npx intlayer init ci` menulis workflow yang sama. Lihat [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/CI_CD.md).

</Question>

<Question title="Apakah berfungsi dengan GitLab, Bitbucket, atau Codeberg?">

App ini hanya untuk GitHub. Untuk penyedia lain, gunakan `npx intlayer init ci --provider <gitlab|bitbucket|codeberg>`.

</Question>

<Question title="Mengapa pull request saya menunggu check setelah terjemahan ditambahkan?">

Commit dari **Intlayer Fill** tidak menjalankan ulang workflow Anda. Jika branch Anda mewajibkan check, push commit lain ke pull request untuk menjalankannya.

</Question>

</FAQ>

## Dokumentasi terkait

- [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/CI_CD.md)
- [Proyek Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/projects.md)
- [Melengkapi terjemahan dengan CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/fill.md)
