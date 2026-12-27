---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Kelola Proyek Intlayer Studio: Lingkungan, Git, dan Pengaturan"
description: "Buat proyek Intlayer Studio, ubah bahasa dan URL aplikasinya, tambah lingkungan, hubungkan repositori Git, siapkan AI, dan hapus proyek."
keywords:
  - Proyek
  - Lingkungan
  - Repositori Git
  - Konfigurasi
  - Webhook
  - Auto-fill
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - projects
author: aymericzip
---

# Kelola proyek di Intlayer Studio

Proyek menampung konten, kunci akses, dan konfigurasi satu aplikasi.

Satu proyek per aplikasi membuat analitik, feature flag, dan kunci akses tetap terpisah. Proyek dapat [berbagi kamus](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md#projectids-string).

**Di mana:** [https://studio.intlayer.org/projects](https://studio.intlayer.org/projects). Halaman ini menampilkan pengaturan proyek yang dipilih, dengan bagian-bagiannya di sidebar, atau daftar proyek jika belum ada yang dipilih. Klik **Kembali ke semua proyek** di sidebar untuk kembali ke daftar.

## Daftar isi

<TOC/>

## Mencari proyek

Cari di daftar berdasarkan nama, lalu klik proyek untuk membukanya. Untuk berpindah dari halaman lain, buka menu proyek di bilah atas.

Logo di samping nama adalah framework proyek tersebut. Untuk TanStack Start, yang ditampilkan adalah library UI-nya: React atau Solid. Studio mendeteksinya, dan mengambil screenshot proyek, saat URL aplikasi diatur atau diubah. [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/configuration.md) membacanya dari `package.json` Anda. Sebelum itu, Studio menampilkan huruf pertama dari nama.

## Membuat proyek

Klik **Buat proyek** di daftar, atau buka menu proyek di bilah atas dan klik **Buat proyek baru**. Lalu pilih:

- **Impor repositori Git**: Studio menemukan `intlayer.config` Anda dan membuat proyek darinya.
- **Mulai dengan proyek kosong**: masukkan nama.

Nama bergaya repositori diubah menjadi nama yang mudah dibaca: `intlayer-vite-react-template` membuat **Intlayer Vite React Template**. Untuk mengganti nama proyek, buka [/projects#general](https://studio.intlayer.org/projects#general).

Jumlah proyek bergantung pada [paket](https://studio.intlayer.org/pricing) Anda. Selanjutnya, [buat kunci akses](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/access_keys.md) untuk menghubungkan aplikasi Anda.

## Mengubah konfigurasi

**Di mana:** [/projects#configuration](https://studio.intlayer.org/projects#configuration)

Bagian ini menyimpan bahasa, URL aplikasi, dan pengaturan AI proyek. Untuk memperbaruinya:

- Push dari kode Anda dengan [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/configuration.md).
- Sebagai admin proyek, gunakan tombol di bagian ini: **Edit konfigurasi**, **Unggah file konfigurasi**, atau **Impor dari repositori**. Tombol muncul setelah proyek memiliki konfigurasi.

<StudioView page="projects#configuration" highlight="locales" />

[Editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/content.md#mengedit-konten-di-situs-anda) memerlukan URL aplikasi.

## Menggunakan lingkungan

**Di mana:** [/projects#general](https://studio.intlayer.org/projects#general), di bawah **Lingkungan**

Setiap lingkungan memiliki kontennya sendiri. `production` selalu ada dan tidak bisa dihapus. Hanya admin proyek yang dapat membuat, memigrasikan, atau menghapus lingkungan.

- **Membuat**: klik **Tambah lingkungan**, masukkan nama seperti `staging`, lalu klik **Buat**.
- **Berpindah**: pilih di daftar, atau gunakan menu lingkungan di bilah atas.
- **Mengatur URL**: klik ikon pensil dan masukkan lokasi aplikasi berjalan, misalnya `https://my-app-staging.vercel.app`. Analitik, editor visual, dan request browser yang memakai public key kemudian berfungsi di domain tersebut. Tanpa URL, lingkungan memakai URL proyek.
- **Menyalin konten**: klik **Migrasi**, pilih sumber dan target, lalu apa yang akan disalin. **Isi yang hilang saja** mempertahankan konten target yang sudah ada, **Timpa semua** menggantinya.
- **Menghapus**: klik ikon tempat sampah, lalu tahan tombol untuk mengonfirmasi. Konten dan pengaturan lingkungan akan hilang.

Di CLI, `--env staging` memuat `.env.staging`:

```bash
npx intlayer dictionary push --env staging
```

`npx intlayer config push --env staging` menyimpan konfigurasi pada lingkungan tersebut, termasuk `auth.applicationURL`. Pengaturan proyek tidak berubah.

<StudioView page="projects#general" highlight="environments" />

## Menyiapkan AI dan auto-fill

**Di mana:** [/projects#ai](https://studio.intlayer.org/projects#ai)

- **Gunakan OpenRouter**: menjalankan fitur AI dengan API key dan model OpenRouter Anda sendiri. Fitur tersebut berhenti memakai kredit AI paket Anda.
- **Isi otomatis saat push**: menerjemahkan konten yang kosong secara otomatis saat kamus berubah.

<StudioView page="projects#ai" highlight="auto-fill" />

Lihat [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/autoFill.md) untuk menerjemahkan dari codebase Anda.

## Menghubungkan repositori Git

**Di mana:** [/projects#repository](https://studio.intlayer.org/projects#repository)

Studio mendukung GitHub, GitLab (termasuk self-hosted), Bitbucket, Codeberg, dan Gitee. Klik sebuah provider: jika akun Anda belum terhubung, halaman otorisasinya langsung terbuka. Lalu pilih repositori. Jika repositori berisi satu file konfigurasi Intlayer, Studio menggunakannya tanpa bertanya.

Setelah terhubung, sebuah dialog menyarankan pembuatan [kunci akses](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/access_keys.md) jika proyek belum memilikinya.

Anda juga bisa:

- **Mengubah branch**: edit **Branch** di repositori yang terhubung, lalu klik **Simpan**. Branch harus berisi file konfigurasi.
- **Commit perubahan Studio ke repositori**: saat kamus dengan lokasi `hybrid` diedit di Studio, file `.content`-nya diperbarui dan di-commit.
- **Gunakan kode komponen sebagai konteks terjemahan**: saat Studio menerjemahkan kamus yang diekstrak oleh [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md), AI menerima source komponen dari repositori, sehingga tahu di mana tiap teks ditampilkan. Class CSS dihapus dan secret yang terdeteksi disamarkan. Aktif secara default.
- **Konfigurasi CI**: memeriksa apakah repositori memiliki workflow CI, dan menambahkan workflow yang mem-build aplikasi Anda saat konten berubah.
- **Tambah Webhook**: memanggil Vercel, Netlify, atau pipeline Anda sendiri saat konten berubah.

<StudioView page="projects#repository" highlight="provider" />

Lihat [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/CI_CD.md).

## Memantau penggunaan proyek

**Di mana:** [/projects#usage](https://studio.intlayer.org/projects#usage)

- **Penggunaan AI**: kredit, token, dan request selama 7, 30, atau 90 hari terakhir, per hari. Panggilan dengan API key AI Anda sendiri dihitung dalam token, bukan dalam kredit.
- **Fitur**, **Model**, dan **Kunci akses** memecah penggunaan ini. Anggota hanya melihat kunci akses yang mereka buat.
- **Anggota** menampilkan penggunaan tiap anggota, hanya untuk admin.
- **Penyimpanan**: ukuran tabel database dan aset proyek, serta sisa kuota paket organisasi. Instance self-hosted tidak memiliki batas penyimpanan, sehingga bagian ini disembunyikan.

Admin organisasi dapat beralih dari **Proyek** ke **Organisasi** untuk melihat semua proyek sekaligus.

<StudioView page="projects#usage" />

## Menghapus proyek

> [!WARNING]
> Tindakan ini tidak dapat dibatalkan. Semua isi proyek dihapus, di setiap lingkungan: kamus, tag, aset beserta filenya, tabel database, feature flag, eksperimen, analitik, kunci akses, dan pengaturan.

Hanya admin proyek yang melihat bagian ini.

1. Buka [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone) dan klik **Hapus Project**.
2. Periksa daftar apa saja yang dihapus bersama proyek.
3. Ketik nama proyek, atau salin dengan tombol lalu tempel.
4. Tahan **Hapus** untuk mengonfirmasi.

Kamus yang dibagikan dengan proyek lain tetap disimpan. Kamus itu hanya dilepas dari proyek ini. Akun anggota proyek juga tetap ada.

<StudioView page="projects#danger-zone" highlight="delete" />

## Tautan berguna

- [Tempat menemukan semuanya di Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/navigation.md)
- [Kunci akses](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/access_keys.md)
- [Anggota dan peran](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/members.md)
- [Referensi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)
