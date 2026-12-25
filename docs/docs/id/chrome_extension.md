---
createdAt: 2026-09-22
updatedAt: 2026-12-24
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
    changes: "Memeriksa analitik situs, terhubung ke Studio self-hosted, uji server live"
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

![Ekstensi Chrome Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension.png?raw=true)

[Tautan ekstensi Chrome](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)

[Tautan add-on Firefox](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/)

## Fitur

- **Deteksi teknologi**: mengidentifikasi framework (Next.js, Nuxt, Astro, SvelteKit, Angular, Vue.js, Qwik, React, Gatsby, WordPress) dan pustaka i18n (Intlayer, i18next, Vue I18n, @nuxtjs/i18n, Angular @angular/localize, next-intl / next-i18next, Weglot, Localize, WPML, Polylang). Setiap deteksi menampilkan bukti yang memicunya, seperti variabel global, cookie, atau penanda DOM.
- **Lokal (Locales)**: mencantumkan lokal yang ditemukan pada atribut `lang`, tag hreflang dan `og:locale`, awalan lokal URL, serta cookie atau entri penyimpanan lokal.
- **Tag SEO i18n**: memeriksa `html lang`, `html dir`, tautan kanonikal, tag hreflang, `x-default`, `og:locale`, dan rasio tautan internal yang dilokalisasi.
- **Navigasi antar locale**: mengalihkan halaman saat ini ke salah satu versi yang dilokalkan dengan satu klik, berdasarkan tag hreflang-nya.
- **Pencarian di sitemap**: mencari semua halaman yang tercantum di sitemap situs dan membukanya di tab saat ini.
- **Audit lengkap**: menjalankan audit yang sama dengan [Pemindai SEO i18n](https://intlayer.org/i18n-seo-scanner) dan menampilkan skor langsung.
- **Pemeriksaan analitik**: pada situs yang dibuat dengan Intlayer, memeriksa apakah analitiknya sampai ke proyek Anda di Studio.
- **Uji server live**: pada situs yang dibuat dengan Intlayer, menampilkan feature flag yang dikirim server live-nya dan setiap perubahan dari Studio begitu tiba.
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

![Navigasi Ekstensi Chrome Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_navigation.png?raw=true)

Bagian **Navigasi** menampilkan **Versi yang dilokalkan** dari halaman saat ini, dibaca dari tag hreflang-nya. Klik sebuah locale untuk membuka versi tersebut di tab saat ini.

Di **Halaman sitemap**, ketik untuk mencari URL dari sitemap situs, lalu klik hasil untuk membukanya.

### Menjalankan audit lengkap

![Skor audit Ekstensi Chrome Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_audit_score.png?raw=true)

Gulir ke bagian **Audit lengkap** dan klik **Jalankan audit i18n lengkap**. Hasil akan ditampilkan secara bertahap saat setiap pemeriksaan selesai, yang dikelompokkan ke dalam:

- **Halaman**: atribut `html lang` dan `dir`, lokal saat ini, tag hreflang, `x-default`, tautan kanonikal, tautan internal yang dilokalisasi, pemilih bahasa, ikon bendera, dan konten lokal yang tidak digunakan yang dikirim dalam bundle JavaScript.
- **Robots.txt**: keberadaan file dan apakah jalur lokal tetap dapat dirayapi oleh crawler.
- **Peta situs (Sitemap)**: keberadaan file, setiap lokal yang terdaftar, tautan alternatif, dan `x-default`.
- **Domain**: jumlah lokal yang ditemukan di seluruh situs web.

Setiap pemeriksaan ditandai sebagai lolos, peringatan, atau gagal, dan skor merangkum kesehatan SEO i18n secara keseluruhan dari halaman tersebut.

### Memeriksa analitik situs Anda

1. Buka situs Anda. Saat Intlayer terdeteksi, baris **Analitik** muncul di antara teknologi yang terdeteksi.
2. Klik **Masuk ke Studio** jika Anda belum masuk, lalu kembali ke panel.
3. Klik **Periksa analitik**. Pemeriksaan bisa memakan waktu hingga satu menit.

Intlayer mencari proyek Anda yang `auth.applicationURL`-nya mencakup situs tersebut, lalu mengunjungi URL itu dari servernya untuk melihat kunci akses yang dipakai. Panel menampilkan kapan Studio terakhir menerima tampilan halaman, atau apa yang harus diperbaiki. Kunjungan ini tidak dihitung dalam statistik Anda.

### Menguji server live

Klik **Uji server live** pada baris **Konten live**, yang muncul saat Intlayer terdeteksi. Tidak perlu masuk. Panel menampilkan daftar feature flag yang diterima situs dari [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/live-sync.md). Ubah flag atau konten di Studio: namanya muncul di panel saat perubahan sampai ke situs. Jika pengujian gagal, panel memberi tahu apakah server live tidak ada atau aliran event-nya terblokir, misalnya oleh proxy yang melakukan buffering respons.

### Terhubung ke Studio self-hosted

Buka menu akun, luaskan **Instans Studio**, masukkan `STUDIO_URL` dan `BACKEND_URL` dari [instans self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md) Anda, lalu klik **Hubungkan**. Browser meminta akses ke host API. Akun dan pemeriksaan analitik kemudian memakai instans Anda; audit lengkap tetap berjalan di `back.intlayer.org`.

### Gunakan dengan agen AI (WebMCP)

Ekstensi ini mendukung [WebMCP](https://webmachinelearning.github.io/webmcp/), standar browser yang memungkinkan situs web dan ekstensi menyediakan alat bagi agen AI yang berjalan di browser. Selama popup terbuka, agen dapat menggunakan ekstensi seperti Anda, misalnya untuk:

- Menjelaskan bagaimana situs saat ini menangani internasionalisasi, dan panduan migrasi Intlayer mana yang sesuai dengan library i18n-nya.
- Menjelajahi situs: beralih ke versi halaman yang dilokalkan, atau menemukan dan membuka halaman yang tercantum di sitemap.
- Menjalankan audit lengkap, merangkum pemeriksaan yang gagal, dan menyarankan cara memperbaikinya.
- Menjawab pertanyaan tentang Intlayer berdasarkan dokumentasinya.

## Privasi dan izin

Ekstensi hanya meminta izin minimal:

- **activeTab** dan **scripting**: pendeteksi hanya berjalan pada tab yang sedang Anda lihat, dan hanya saat Anda membuka popup.
- **back.intlayer.org**: menerima URL halaman yang diperiksa beserta teknologi yang terdeteksi, URL yang dipindai saat Anda menjalankan audit lengkap, dan origin situs saat Anda memeriksa analitiknya. Juga membaca sesi Studio Anda. Instans self-hosted menggantikannya untuk sesi dan pemeriksaan analitik.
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
