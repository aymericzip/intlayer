---
createdAt: 2025-04-18
updatedAt: 2026-12-20
priority: 1
title: Pemberitahuan Privasi Intlayer
description: Temukan bagaimana Intlayer menangani informasi yang dikumpulkan melalui situs web dan CMS kami. Ikuti dokumentasi untuk memahami berbagai format dan kasus penggunaan.
keywords:
  - Internasionalisasi
  - Dokumentasi
  - Intlayer
  - Privasi
  - Pemberitahuan
  - Cookies
  - Pelacakan
  - Analitik
  - Google Analytics
  - Meta (Facebook) Pixel
  - Autentikasi
  - Data Pengguna
slugs:
  - privacy-notice
author: aymericzip
---

# Pemberitahuan Privasi Intlayer

## Pendahuluan

Di Intlayer, kami sangat memperhatikan privasi. Pemberitahuan ini menjelaskan bagaimana kami menangani informasi yang dikumpulkan melalui situs web dan CMS kami.

## Kontak

Jika Anda memiliki pertanyaan atau kekhawatiran tentang privasi, silakan hubungi kami di alamat berikut: [contact@intlayer.org](mailto:contact@intlayer.org).

## Penggunaan Cookies dan Teknologi Pelacakan

Kami menggunakan **Google Analytics** dan **Meta (Facebook) Pixel** untuk menganalisis penggunaan situs web kami dan meningkatkan layanan kami. Alat-alat ini menghasilkan statistik dan informasi lain tentang situs web dengan menggunakan cookies yang disimpan di perangkat pengguna.

Untuk informasi lebih lanjut:

- [Kebijakan privasi Google](https://policies.google.com/privacy)
- [Kebijakan privasi Meta](https://www.facebook.com/privacy/policy)

## Autentikasi dan Data Pengguna

Akses ke Intlayer Studio memerlukan autentikasi pengguna. Kami menawarkan autentikasi menggunakan email/password serta masuk melalui pihak ketiga via **Google** dan **GitHub**.

Selama proses autentikasi, kami mengumpulkan:

- Alamat email
- Nama tampilan (atau nama yang dipilih)

Pengguna juga dapat mengakses CMS melalui token akses yang terkait dengan akun mereka. Token ini terikat pada data autentikasi yang sama.

## Intlayer i18n Scanner (Ekstensi Chrome)

Ekstensi Chrome **Intlayer i18n Scanner** memeriksa konfigurasi internasionalisasi halaman yang terbuka di tab saat ini.

- **Analisis lokal:** Saat Anda membuka popup ekstensi, ekstensi membaca halaman saat ini (atribut bahasa, tautan hreflang, tag meta, variabel global framework) langsung di browser Anda. Konten halaman ini tidak dikirim ke server kami.
- **Pemindaian audit:** Hanya ketika Anda mengklik tombol pindai, URL halaman saat ini dikirim ke API Intlayer (`back.intlayer.org`) untuk menjalankan audit. Kami hanya menyimpan **nama domain** halaman yang dipindai, **skor** yang dihasilkan, dan **tanggal** pemindaian, untuk menghitung statistik agregat. Catatan ini tidak terkait dengan identitas Anda atau akun Intlayer.
- **Tidak ada pengumpulan lain:** Ekstensi tidak mengumpulkan informasi pribadi, data autentikasi, atau aktivitas pengguna, tidak melacak halaman yang Anda kunjungi, tidak menggunakan cookie atau analitik, dan tidak menjalankan kode jarak jauh.

## Penyimpanan Data dan Keamanan

Data autentikasi pengguna disimpan dalam **database MongoDB** yang dihosting di **cloud.mongodb.com**:

- **Wilayah:** AWS / Oregon (us-west-2)
- **Tipe:** Replica Set (3 node)
- **Keamanan Kata Sandi:** Semua kata sandi di-hash menggunakan praktik standar industri.

Kami tidak menyimpan data pribadi yang tidak diperlukan selain yang dibutuhkan untuk autentikasi dan akses CMS yang aman.

## Berbagi Data dengan Pihak Ketiga

Kami **tidak** menjual atau membagikan data pribadi Anda kepada pihak ketiga, kecuali jika diperlukan untuk analitik (Google Analytics, Facebook Pixel) atau sebagai bagian dari proses autentikasi (login Google atau GitHub).

## Hak Pengguna

Sebagai pengguna, Anda memiliki hak untuk:

- Mengakses data pribadi yang kami miliki tentang Anda
- Meminta koreksi atau penghapusan data Anda
- Mencabut akses atau menghapus akun Anda

Untuk setiap permintaan terkait data Anda, hubungi kami di [contact@intlayer.org](mailto:contact@intlayer.org).

## Perubahan pada Pemberitahuan Ini

Kami dapat memperbarui pemberitahuan privasi ini dari waktu ke waktu. Pengguna disarankan untuk secara rutin memeriksa halaman ini agar tetap mendapatkan informasi tentang setiap perubahan.
