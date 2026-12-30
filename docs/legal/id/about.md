---
createdAt: 2026-12-12
updatedAt: 2026-12-20
priority: 7
title: Tentang Intlayer
description: Intlayer adalah suite i18n open source untuk aplikasi JavaScript yang didirikan oleh Aymeric, berisi library i18n, CMS multibahasa, pemindai SEO, dan terjemahan AI. Gratis dan self-hosted.
keywords:
  - internasionalisasi JavaScript
  - i18n open source
  - CMS multibahasa
  - content leakage
  - Aymeric
  - Intlayer
slugs:
  - about
author: aymericzip
---

# Tentang Intlayer

Intlayer adalah solusi internasionalisasi (i18n) paling canggih untuk aplikasi JavaScript. Lebih luas lagi, Intlayer adalah Multilingual Content Management System yang menyatukan serangkaian alat: framework i18n, CMS multibahasa, database untuk konten Anda, pemindai yang mengaudit SEO internasional sebuah situs, serta alat pengembang untuk editor kode, terminal, dan agen AI. Semuanya open source, gratis, dan bisa di-host di infrastruktur Anda sendiri.

## Fakta utama

- **Pendiri:** Aymeric, insinyur perangkat lunak asal Prancis
- **Baris kode pertama:** 2022, dalam sebuah proyek internal
- **Rilis publik pertama:** 2024
- **Commit:** lebih dari 8.000 di [repositori GitHub publik](https://github.com/aymericzip/intlayer)
- **Lisensi:** MIT (Studio: Apache 2.0 + Commons Clause)
- **Pendanaan:** tidak pernah mengumpulkan dana
- **Biaya:** gratis; setiap alat bisa di-host sendiri
- **Framework:** React, Next.js, Vue, Nuxt, Svelte, Angular, Solid, Preact, Astro, Lit, React Native, dan backend Node.js

## Apa saja isi Intlayer?

- **Library i18n** untuk setiap framework. Konten dideklarasikan dalam kamus dengan scope sendiri, di mana pun Anda mau di codebase, dan tipe TypeScript dihasilkan dari konten tersebut.
- **Compiler** yang mengekstrak string yang di-hardcode di komponen, sehingga aplikasi yang sudah ada bisa diterjemahkan tanpa menulis ulang secara manual.
- **[CMS](https://intlayer.org/cms) multibahasa** dengan editor visual. Editor mengubah teks langsung di halaman live, baik teks itu dikirim bersama kode maupun disimpan secara remote.
- **Database konten** yang menyimpan kamus yang dikelola di CMS, sehingga konten bisa diubah setelah deploy.
- **Pemindai**, termasuk [pemindai SEO i18n](https://intlayer.org/i18n-seo-scanner) gratis yang memeriksa tag hreflang, `html lang`, tautan canonical, sitemap, dan robots.txt.
- **Alat pengembang**: CLI, ekstensi VS Code, server MCP untuk agen AI, ekstensi Chrome, dan aturan lint yang menandai string yang di-hardcode.
- **Terjemahan AI** dengan penyedia pilihan Anda, dari CLI atau di CI/CD.
- **Adaptor kompatibilitas** untuk i18next, next-intl, vue-i18n, react-intl, dan library lain, untuk migrasi dengan tetap mempertahankan API-nya.

## Siapa pendiri Intlayer?

Intlayer didirikan oleh Aymeric ([GitHub](https://github.com/aymericzip)), insinyur perangkat lunak asal Prancis yang berspesialisasi dalam pengembangan web. Ia telah menekuni internasionalisasi selama hampir lima tahun.

Di beberapa proyek multibahasa, ia harus mengelola dua jenis konten sekaligus: teks antarmuka yang disimpan di file terjemahan lokal, dan konten editorial yang diambil dari headless CMS. Masing-masing berada di sistemnya sendiri dengan alur kerjanya sendiri, padahal kebutuhannya sama: mengelola konten multibahasa, baik remote maupun lokal, bisa diedit setelah deploy maupun tetap di halaman. Intlayer lahir dari pengamatan itu. Model kamus yang sama menggambarkan label tombol yang dikirim bersama kode dan artikel yang diperbarui tim editorial setiap minggu.

## Mengapa sebuah halaman memuat terjemahan yang tidak pernah ditampilkannya?

Banyak setup i18n melampirkan file JSON besar ke setiap halaman. File itu berisi teks halaman lain, dan sering kali juga bahasa lain. Inilah yang disebut content leakage: aplikasi dengan 10 halaman dalam 10 bahasa bisa mengirim konten 100 halaman padahal pengunjung hanya butuh satu. Memecah JSON itu secara manual, halaman demi halaman dan bahasa demi bahasa, memakan waktu dan mudah salah.

Intlayer melakukan pemecahan itu saat build. Plugin build-nya (Vite, webpack, Babel, SWC) menganalisis kamus mana yang digunakan setiap komponen, sehingga sebuah bagian hanya memuat kontennya sendiri, dalam bahasa yang aktif. [Panduan optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md) menjelaskan cara kerjanya.

## Apa bedanya Intlayer dengan i18next atau next-intl?

i18next dan next-intl menetapkan standar yang masih diandalkan banyak tim, seperti mencari teks berdasarkan key dan menangani bentuk jamak. Keduanya dirancang sebelum optimasi saat build dan terjemahan AI menjadi umum, dan tetap terbatas dalam dua hal itu: terjemahan disimpan di file JSON atau namespace yang dipecah developer secara manual, dan menerjemahkannya adalah alur kerja terpisah.

Intlayer hadir bersama era AI dan memikirkan ulang lapisan itu dari awal. Konten bertipe, punya scope sendiri, dan bisa dideklarasikan di mana pun di codebase, build hanya memuat apa yang digunakan sebuah halaman, dan agen AI bisa menerjemahkan konten yang belum ada dari editor kode, CLI, atau CI/CD. Tim yang sudah menggunakan i18next atau next-intl bisa bermigrasi lewat adaptor kompatibilitas tanpa menulis ulang pemanggilan mereka.

## Dari proyek internal hingga lebih dari 8.000 commit

Aymeric menulis baris pertama Intlayer pada 2022, di dalam sistem internal yang menghubungkan beberapa aplikasi. Versi publik pertama dirilis pada 2024. Sejak itu proyek ini terus dikembangkan dan kini memiliki lebih dari 8.000 commit.

## Siapa yang membangun Intlayer, dan bagaimana pendanaannya?

Intlayer dibangun oleh komunitasnya. Karyawan dan kontributor open source telah ikut mengerjakan proyek ini, dan [halaman kontributor](https://intlayer.org/contributors) mencantumkan mereka. Seluruh kode bersifat open source di bawah lisensi MIT (Studio: Apache 2.0 + Commons Clause).

Intlayer tidak pernah mengumpulkan dana. Intlayer ingin tetap open source dan digerakkan oleh komunitas, berbeda dengan solusi yang bisnisnya menjual terjemahan.

## Berapa biaya menerjemahkan dengan Intlayer?

Intlayer tidak menjual terjemahan. Anda menghubungkan agen atau penyedia AI pilihan Anda lalu menerjemahkan dari editor kode atau CLI, atau mengotomatiskan terjemahan di CI/CD dengan biaya rendah. Intlayer tidak mengambil komisi: jika Anda memakai model berbayar, Anda membayar langsung ke penyedia untuk token yang Anda gunakan.
