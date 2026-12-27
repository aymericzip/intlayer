---
createdAt: 2026-09-22
updatedAt: 2026-12-27
priority: 6
title: Ekstensi Chrome & Firefox, Pemindai i18n & SEO
description: Periksa konfigurasi i18n dari situs web mana pun dengan ekstensi Chrome Intlayer. Deteksi framework, pustaka i18n, lokal, tag hreflang dan SEO, serta jalankan audit SEO i18n lengkap.
keywords:
  - Ekstensi Chrome
  - Pemindai i18n
  - Pemeriksa hreflang
  - SEO Multibahasa
  - Intlayer
  - Lokalisasi
  - Alat Pengembangan
slugs:
  - doc
  - chrome-extension
history:
  - version: 10.0.0
    date: 2026-12-24
    changes: "Menguji fitur Intlayer sebuah situs (analitik, konten live, feature flag, uji A/B, basis data), mengubah feature flag-nya, terhubung ke Studio self-hosted"
  - version: 9.5.13
    date: 2026-09-30
    changes: "Menambahkan dukungan WebMCP untuk agen AI di browser"
  - version: 9.5.6
    date: 2026-09-22
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Ekstensi Chrome & Firefox: Pemindai i18n & SEO

## Ikhtisar

[**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) adalah ekstensi Chrome resmi untuk **Intlayer**. Buka ekstensi ini di situs web mana pun untuk melihat bagaimana situs tersebut menangani internasionalisasi: framework dan pustaka i18n apa yang digunakan, lokal apa saja yang disediakan, dan apakah tag SEO multibahasa telah dikonfigurasi dengan benar.

Ekstensi ini berfungsi di setiap situs web, baik yang menggunakan Intlayer maupun tidak.

![Ekstensi Chrome Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension.webp?raw=true)

[Tautan ekstensi Chrome](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)

[Tautan add-on Firefox](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/)

## Fitur

- **Deteksi teknologi**: mengidentifikasi framework (Next.js, Nuxt, Astro, SvelteKit, Angular, Vue.js, Qwik, React, Gatsby, WordPress) dan pustaka i18n (Intlayer, i18next, Vue I18n, @nuxtjs/i18n, Angular @angular/localize, next-intl / next-i18next, Weglot, Localize, WPML, Polylang). Setiap deteksi menampilkan bukti yang memicunya, seperti variabel global, cookie, atau penanda DOM.
- **Lokal (Locales)**: mencantumkan lokal yang ditemukan pada atribut `lang`, tag hreflang dan `og:locale`, awalan lokal URL, serta cookie atau entri penyimpanan lokal.
- **Tag SEO i18n**: memeriksa `html lang`, `html dir`, tautan kanonikal, tag hreflang, `x-default`, `og:locale`, dan rasio tautan internal yang dilokalisasi.
- **Navigasi antar locale**: mengalihkan halaman saat ini ke salah satu versi yang dilokalkan dengan satu klik, berdasarkan tag hreflang-nya.
- **Pencarian di sitemap**: mencari semua halaman yang tercantum di sitemap situs dan membukanya di tab saat ini.
- **Audit lengkap**: menjalankan audit yang sama dengan [Pemindai SEO i18n](https://intlayer.org/i18n-seo-scanner) dan menampilkan skor langsung.
- **Fitur Intlayer**: di situs Anda yang dibuat dengan Intlayer, menguji analitik dan konten live, mengubah feature flag, mempratinjau uji A/B, dan menampilkan tabel basis datanya.
- **Alat untuk agen AI (WebMCP)**: memungkinkan agen AI yang berjalan di browser memeriksa, menjelajahi, dan mengaudit situs saat ini untuk Anda.

## Instalasi

<Tabs group="browser">
  <Tab label="Chrome" value="chrome">

Pasang [**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) dari Chrome Web Store, lalu sematkan ke toolbar Anda.

Ekstensi ini berfungsi di Chrome dan di peramban berbasis Chromium mana pun yang mendukung ekstensi Chrome Web Store (Edge, Brave, Arc, Opera).

  </Tab>
  <Tab label="Firefox" value="firefox">

Pasang [**Intlayer i18n Scanner**](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/) dari Firefox Add-ons, lalu sematkan ke toolbar Anda.

  </Tab>
</Tabs>

## Penggunaan

### Memeriksa halaman

1. Buka situs web yang ingin Anda periksa.
2. Klik ikon **Intlayer i18n Scanner** di toolbar.
3. Popup akan menampilkan bagian **Teknologi yang terdeteksi**, **Lokal**, dan **Tag SEO i18n** untuk halaman saat ini.

Deteksi berjalan secara lokal di peramban Anda, hanya pada tab yang sedang aktif.

### Berpindah antar locale

![Navigasi Ekstensi Chrome Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_navigation.webp?raw=true)

Bagian **Navigasi** menampilkan **Versi yang dilokalkan** dari halaman saat ini, dibaca dari tag hreflang-nya. Klik sebuah locale untuk membuka versi tersebut di tab saat ini.

Di **Halaman sitemap**, ketik untuk mencari URL dari sitemap situs, lalu klik hasil untuk membukanya.

### Menjalankan audit lengkap

![Skor audit Ekstensi Chrome Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_audit_score.webp?raw=true)

Gulir ke bagian **Audit lengkap** dan klik **Jalankan audit i18n lengkap**. Hasil akan ditampilkan secara bertahap saat setiap pemeriksaan selesai, yang dikelompokkan ke dalam:

- **Halaman**: atribut `html lang` dan `dir`, lokal saat ini, tag hreflang, `x-default`, tautan kanonikal, tautan internal yang dilokalisasi, pemilih bahasa, ikon bendera, dan konten lokal yang tidak digunakan yang dikirim dalam bundle JavaScript.
- **Robots.txt**: keberadaan file dan apakah jalur lokal tetap dapat dirayapi oleh crawler.
- **Peta situs (Sitemap)**: keberadaan file, setiap lokal yang terdaftar, tautan alternatif, dan `x-default`.
- **Domain**: jumlah lokal yang ditemukan di seluruh situs web.

Setiap pemeriksaan ditandai sebagai lolos, peringatan, atau gagal, dan skor merangkum kesehatan SEO i18n secara keseluruhan dari halaman tersebut.

### Menguji fitur Intlayer di situs Anda

Saat Intlayer terdeteksi di halaman, bagian **Fitur Intlayer** muncul di bawah teknologi yang terdeteksi.

1. Klik **Uji fitur Intlayer**, lalu **Masuk ke Studio** jika Anda belum masuk. Untuk Studio self-hosted, [atur alamatnya terlebih dahulu](#terhubung-ke-studio-self-hosted).
2. Kembali ke panel. Panel mencari proyek Anda yang `auth.applicationURL`-nya mencakup situs, dan menampilkan fitur yang dipakai konfigurasinya.
3. Pilih proyek dan environment jika ada beberapa, lalu uji setiap fitur.

**Tampilkan fitur yang tidak dipakai** menampilkan fitur lainnya beserta tautan ke dokumentasinya. Jika fitur yang Anda pakai muncul di sana, jalankan `npx intlayer config push` lagi: ekstensi membaca konfigurasi yang tersimpan di Studio.

#### Analitik

Klik **Periksa analitik**. Server Intlayer mengunjungi `auth.applicationURL` Anda untuk melihat apakah SDK ada dan access key mana yang dipakai. Pemeriksaan bisa memakan waktu hingga satu menit, dan kunjungan ini tidak dihitung dalam statistik Anda. Panel menampilkan kapan Studio terakhir menerima page view, atau apa yang perlu diperbaiki. Lihat [Analitik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/analytics.md#memeriksa-apakah-sudah-berfungsi).

#### Konten live

Klik **Uji server live**. Studio mengirim uji ke server [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/live-sync.md) Anda, dan panel menunjukkan apakah setiap sambungan berfungsi: dari Studio ke `intlayer live`, antara `intlayer live` dan web server Anda, lalu ke halaman. Ini berfungsi dalam mode proxy maupun pada port sendiri.

Panel kemudian menampilkan feature flag yang diterima situs. Ubah flag atau konten di Studio: namanya muncul saat perubahan sampai ke situs.

#### Feature flag

Klik **Uji** untuk menampilkan [flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/feature_flags.md) milik environment, lalu ubah nilainya seperti di Studio. Perubahan berlaku untuk semua pengunjung environment tersebut, dan meminta konfirmasi di produksi. Flag yang punya aturan menampilkan jumlah aturan yang berlaku sebelum nilainya. Peran Anda di proyek harus mengizinkan penulisan flag, jika tidak daftar hanya bisa dibaca.

#### Uji A/B

Klik **Uji** untuk menampilkan [eksperimen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/ab_testing.md) beserta arm-nya, lalu klik sebuah arm untuk melihatnya di tab saat ini. Hanya tab ini yang berubah, dan kunjungan ini tidak dihitung dalam hasil. **Hentikan pratinjau** kembali ke arm yang ditetapkan untuk Anda.

#### Basis data

Klik **Uji** untuk menampilkan tabel [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_database.md), beserta jumlah record dan apakah pengunjung dapat membacanya.

### Terhubung ke Studio self-hosted

Buka menu akun, luaskan **Instans Studio**, masukkan `STUDIO_URL` dan `BACKEND_URL` dari [instans self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md) Anda, lalu klik **Hubungkan**. Browser meminta akses ke host API. Akun dan fitur Intlayer kemudian memakai instans Anda; audit lengkap tetap berjalan di `back.intlayer.org`.

### Gunakan dengan agen AI (WebMCP)

Ekstensi ini mendukung [WebMCP](https://webmachinelearning.github.io/webmcp/), standar browser yang memungkinkan situs web dan ekstensi menyediakan alat bagi agen AI yang berjalan di browser. Selama popup terbuka, agen dapat menggunakan ekstensi seperti Anda, misalnya untuk:

- Menjelaskan bagaimana situs saat ini menangani internasionalisasi, dan panduan migrasi Intlayer mana yang sesuai dengan library i18n-nya.
- Menjelajahi situs: beralih ke versi halaman yang dilokalkan, atau menemukan dan membuka halaman yang tercantum di sitemap.
- Menjalankan audit lengkap, merangkum pemeriksaan yang gagal, dan menyarankan cara memperbaikinya.
- Menjawab pertanyaan tentang Intlayer berdasarkan dokumentasinya.

## Privasi dan izin

Ekstensi hanya meminta izin minimal:

- **activeTab** dan **scripting**: pendeteksi hanya berjalan pada tab yang sedang Anda lihat, dan hanya saat Anda membuka popup.
- **back.intlayer.org**: menerima URL halaman yang diperiksa beserta teknologi yang terdeteksi, URL yang akan dipindai saat Anda menjalankan audit lengkap, dan origin situs saat Anda menguji fitur Intlayer-nya. Layanan ini juga membaca sesi Studio Anda, dan mengubah feature flag saat Anda memintanya. Instans self-hosted menggantikannya untuk sesi dan fitur Intlayer.
- **mcp.intlayer.org**: hanya dihubungi saat agen browser WebMCP tersedia, untuk memuat alat dokumentasi Intlayer.

Tidak ada riwayat penjelajahan yang dikumpulkan dan tidak ada yang berjalan di latar belakang.

## FAQ

<FAQ>

<Question title="Apakah situs web harus menggunakan Intlayer?">

Tidak. Ekstensi ini dapat memeriksa situs web mana pun, apa pun framework atau pustaka i18n yang digunakan.

</Question>
<Question title="Mengapa suatu teknologi tidak terdeteksi?">

Deteksi bergantung pada apa yang diekspos oleh halaman di peramban: variabel global, cookie, tag meta, dan penanda DOM. Beberapa build produksi menghapus penanda ini, sehingga suatu pustaka mungkin sedang digunakan tanpa meninggalkan jejak yang terlihat.

</Question>
<Question title="Bagaimana cara memperbaiki masalah yang ditemukan oleh audit?">

Sebagian besar pemeriksaan berkaitan dengan pengaturan perutean atau metadata. Dengan Intlayer, hreflang, tautan kanonikal, `x-default`, tautan yang dilokalisasi, peta situs, dan robots.txt dihasilkan dari [konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md) Anda. Lihat panduan integrasi untuk framework Anda, misalnya [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md), [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nuxt.md), atau [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_tanstack.md).

- [konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nuxt.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_tanstack.md)

</Question>

</FAQ>

## Alat terkait

- [Ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)
- [Server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)
- [Server LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)
