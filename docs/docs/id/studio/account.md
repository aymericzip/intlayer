---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Kelola Akun Intlayer Studio: Kata Sandi, 2FA, dan Penghapusan"
description: "Ubah nama, avatar, atau kata sandi Intlayer Studio, aktifkan autentikasi dua faktor, tambahkan passkey, hubungkan GitHub, atau hapus akun Anda."
keywords:
  - Akun
  - Profil
  - Kata sandi
  - Autentikasi dua faktor
  - Passkey
  - Hapus akun
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - account
author: aymericzip
---

# Kelola akun Intlayer Studio Anda

Semua pengaturan pribadi ada di satu halaman.

**Di mana:** [https://studio.intlayer.org/profile](https://studio.intlayer.org/profile), atau klik email Anda di bagian bawah sidebar, lalu **Lihat Profil**.

## Daftar isi

<TOC/>

## Mengubah nama atau avatar

- **Nama**: klik **Sunting profil**.
- **Avatar**: klik gambar saat ini dan pilih file JPEG, PNG, WebP, atau GIF.

<StudioView page="profile" highlight="rename" />

## Mengubah atau mengatur ulang kata sandi

- **Anda tahu kata sandi Anda**: klik **Ubah kata sandi** di profil, atau buka [/auth/password/change](https://studio.intlayer.org/auth/password/change). Centang **Keluar dari perangkat saya yang lain** untuk menutup sesi lainnya.
- **Anda belum memiliki kata sandi**, karena mendaftar dengan GitHub, Google, atau provider lain: halaman yang sama mengirimi Anda tautan lewat email untuk membuatnya.
- **Anda lupa kata sandi**: buka [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) dan masukkan email Anda. Jika tautannya sudah kedaluwarsa, halaman tersebut menawarkan tautan baru.

## Mengaktifkan autentikasi dua faktor

1. Di bawah **Autentikasi Dua Faktor**, klik **Aktifkan autentikasi dua faktor** dan masukkan kata sandi Anda.
2. Pindai kode QR dengan aplikasi authenticator, atau salin kuncinya ke aplikasi tersebut, lalu masukkan kode 6 digit.
3. Simpan kode cadangan di tempat yang aman. Jika perangkat Anda hilang, klik **Gunakan kode cadangan** saat masuk.

<StudioView page="profile" highlight="two-factor" />

## Menambahkan passkey

Di bawah **Kunci Sandi**, tambahkan passkey agar bisa masuk dengan sidik jari, wajah, atau security key sebagai pengganti kata sandi.

## Menghubungkan GitHub, GitLab, atau akun lain

Di bawah **Akun Terhubung**, klik **Hubungkan** di samping provider: Google, GitHub, GitLab, Atlassian, Codeberg, Gitee, LinkedIn, atau Microsoft.

Untuk menautkan repositori ke sebuah proyek, lihat [Menghubungkan repositori Git](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/projects.md#menghubungkan-repositori-git).

## Menggunakan beberapa akun

Klik email Anda di bagian bawah sidebar, lalu **Tambahkan akun lain**. Menu yang sama dipakai untuk berpindah akun dan keluar dari masing-masing.

## Menghapus akun

> [!WARNING]
> Tindakan ini tidak dapat dibatalkan. Anda juga dikeluarkan dari setiap organisasi dan proyek.

Organisasi dan proyek Anda tidak ikut terhapus bersama akun. Jika Anda satu-satunya admin sebuah organisasi, [naikkan peran anggota lain](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/members.md#mengubah-peran) atau [hapus organisasinya](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/organization.md#menghapus-organisasi) terlebih dahulu. Jika tidak, tidak ada yang bisa mengelolanya.

1. Buka [profil Anda](https://studio.intlayer.org/profile) dan gulir ke zona berbahaya di bagian bawah.
2. Klik **Hapus akun**.
3. Ketik alamat email Anda, lalu tahan tombol untuk mengonfirmasi.

<StudioView page="profile" highlight="delete" />

## Tautan berguna

- [Tempat menemukan semuanya di Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/navigation.md)
- [Anggota dan peran](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/members.md)
