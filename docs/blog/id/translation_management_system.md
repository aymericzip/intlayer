---
createdAt: 2026-12-10
updatedAt: 2026-12-20
priority: 8
title: "Apa Itu Sistem Manajemen Terjemahan (TMS)? Panduan 2027"
description: "Apa yang dilakukan sistem manajemen terjemahan, bagaimana harga TMS bekerja, TMS mana yang open source, dan kapan tim developer yang menerjemahkan dengan AI bisa tanpa TMS."
keywords:
  - sistem manajemen terjemahan
  - TMS
  - apa itu TMS
  - sistem manajemen terjemahan open source
  - software manajemen terjemahan
  - sistem manajemen terjemahan gratis
slugs:
  - blog
  - translation-management-system
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=69s
---

# Apa itu sistem manajemen terjemahan, dan apakah Anda masih membutuhkannya?

Sistem manajemen terjemahan (TMS, translation management system) adalah software yang menyimpan teks sebuah produk dalam semua bahasa, mengirimkannya ke penerjemah atau terjemahan mesin, lalu mengembalikan file terjemahan ke produk. Posisinya ada di antara kode, tempat string dipakai, dan orang-orang yang menerjemahkannya.

Selama dua puluh tahun lapisan perantara ini diperlukan: penerjemah tidak bisa bekerja di repository Git, dan terjemahan cukup lambat serta mahal sehingga butuh workflow tersendiri. Sejak itu, model bahasa besar membuat terjemahan cepat dan murah, sehingga sebagian besar alasan adanya workflow tersebut hilang. Di bawah ini: apa yang dilakukan TMS saat ini, bagaimana harganya, mana yang open source, dan kapan tim pengembang bisa melewatinya.

## Daftar isi

<TOC/>

## Apa yang dilakukan TMS

Sebagian besar TMS mencakup pekerjaan yang sama:

- Sinkronisasi dengan kode: CLI atau integrasi Git mengirim string sumber ke platform dan menarik terjemahan kembali sebagai file atau pull request.
- Editor untuk penerjemah: satu string setiap kali, dengan teks sumber, komentar, screenshot, atau pratinjau langsung halaman.
- Translation memory dan glosarium: kalimat yang sudah diterjemahkan dipakai ulang, dan istilah yang disepakati ditegakkan.
- Terjemahan mesin dan AI: draf pertama dari DeepL, Google, atau model bahasa besar.
- Workflow: membagi bahasa, mereview, menyetujui, memantau progres per locale.
- Pemeriksaan kualitas: placeholder yang hilang, batas panjang, istilah yang tidak konsisten.
- Pengiriman: file di repo, atau pembaruan over-the-air lewat CDN untuk aplikasi mobile.

## Cara harga TMS bekerja

Tiga meteran, sering digabungkan:

| Meteran         | Apa yang dihitung                                                   | Contoh                                                         |
| :-------------- | :------------------------------------------------------------------ | :------------------------------------------------------------- |
| Hosted words    | Kata sumber dikali bahasa target, selama masih disimpan             | Crowdin: 500 kata dalam 10 bahasa memakai 5.000 hosted words   |
| Processed words | Setiap kata yang dibuat atau diperbarui, oleh orang, impor, atau AI | Lokalise: satu putaran AI pada teks yang berubah dihitung lagi |
| Kursi           | Orang yang punya akses, kadang berdasarkan peran                    | Kursi developer, penerjemah, dan reviewer dengan harga berbeda |

Selain platform, beberapa vendor menjual terjemahan manusia per kata. Phrase mencantumkan terjemahan profesional mulai dari US$0,06 per kata.

Untuk membandingkan harga, proyeksikan pada pertumbuhan Anda sendiri: hosted words naik dengan setiap locale baru, processed words dengan setiap edit (termasuk edit oleh AI), dan kursi seiring bertambahnya tim.

## Peta TMS

Harga diambil dari halaman harga setiap vendor pada 10 Desember 2026.

| TMS      | Lisensi                                   | Self-hosting               | Dasar penagihan                                   |
| :------- | :---------------------------------------- | :------------------------- | :------------------------------------------------ |
| Crowdin  | Proprietary                               | Tidak                      | Hosted words, Pro mulai $75/bulan (tahunan)       |
| Lokalise | Proprietary                               | Tidak                      | Processed words, mulai $149/bulan                 |
| Phrase   | Proprietary                               | Tidak                      | Paket platform, plus terjemahan per kata          |
| Locize   | Proprietary, dibuat oleh tim i18next      | Tidak                      | Kata dan bahasa, paket gratis lalu mulai $7/bulan |
| Tolgee   | Open core: Apache-2.0 plus lisensi EE     | Ya                         | Cloud mulai €59/bulan (tahunan), license key EE   |
| Weblate  | GPL-3.0                                   | Ya                         | Self-hosted gratis, hosting berbayar              |
| Intlayer | MIT (Studio: Apache 2.0 + Commons Clause) | Ya, tanpa batas penggunaan | Self-hosted gratis, paket cloud                   |

Beberapa vendor TMS juga mendanai library i18n. README i18next menyebut Locize sebagai layanan resmi para pembuatnya. Crowdin pernah mensponsori `next-intl`, Lingui, dan `vue-i18n`. Paraglide bergabung dengan General Translation pada November 2026. Library yang didanai oleh platform yang menagih per kata punya sedikit alasan untuk membuat terjemahan gratis di dalam repo Anda.

## TMS open source

Jika Anda perlu memiliki platformnya sendiri, lihat tiga ini:

- Weblate sepenuhnya open source di bawah GPL dan membaca sebagian besar format file. Ini padanan open source yang paling dekat dengan TMS hosted klasik, termasuk translation memory.
- Tolgee bersifat open core. Sebagian besar kodenya Apache-2.0, tetapi binary resminya menyertakan modul enterprise dengan lisensi terpisah yang dibuka dengan sebuah key.
- Intlayer berlisensi MIT (Studio: Apache 2.0 + Commons Clause) dari ujung ke ujung: library, CLI, editor visual, backend CMS, dan dashboard. Dalam mode self-hosted, backend tidak punya batas kursi, kata, atau proyek, dan AI berjalan di penyedia Anda sendiri. Intlayer hanya menargetkan framework JavaScript dan tidak punya translation memory.

- [Panduan self-hosting Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md)

## Apakah Anda masih butuh TMS?

<iframe title="Semua tentang i18n: Panduan lengkap internasionalisasi web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=69&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

TMS mengasumsikan satu katalog pusat per locale, yang diedit di luar kode oleh orang-orang yang tidak memakai Git. Jika memang begitu, TMS adalah alat yang tepat.

Anda kemungkinan membutuhkannya jika:

- penerjemah atau agensi mengerjakan sebagian besar pekerjaan, dan butuh translation memory serta glosarium;
- produk mencakup banyak platform: web, iOS dan Android native, email backend, dokumen;
- tinjauan hukum atau brand harus menyetujui setiap string sebelum rilis.

Anda kemungkinan bisa melewatinya jika:

- developer menulis teks dan mereview terjemahan di pull request;
- model AI menghasilkan draf pertama untuk setiap locale;
- aplikasi dibangun dengan satu framework JavaScript.

Dalam kasus kedua, pekerjaan TMS pindah ke dalam repo. Konten berada di samping komponen, CLI mengisi locale yang hilang dengan key AI Anda sendiri, CI gagal jika ada terjemahan yang hilang, dan editor visual atau CMS melayani orang-orang yang tidak menulis kode. Setup inilah yang menjadi dasar [Intlayer TMS](https://intlayer.org/tms).

- [Intlayer TMS](https://intlayer.org/tms)
- [Mengotomatisasi terjemahan di CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/i18n_in_ci_cd_pipelines.md)
- [i18n per komponen vs terpusat](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/per-component_vs_centralized_i18n.md)

## Pertanyaan yang sering diajukan

<FAQ>

<Question title="Apa bedanya TMS dengan CAT tool?">

CAT tool (computer-assisted translation) adalah editor tempat penerjemah bekerja, dengan translation memory dan saran istilah. TMS mengelola seluruh alur di sekitarnya: proyek, file, orang, tenggat, dan pengiriman. Sebagian besar TMS modern menyertakan editor CAT.

</Question>

<Question title="Apa bedanya TMS dengan CMS?">

CMS mengelola konten: halaman, artikel, data produk, biasanya dalam satu bahasa terlebih dahulu. TMS mengelola terjemahan konten yang berada di tempat lain. Headless CMS dengan lokalisasi bawaan, seperti Intlayer Studio, mengaburkan batas ini untuk konten aplikasi.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

</Question>

<Question title="Apakah ada sistem manajemen terjemahan gratis?">

Weblate dan Intlayer gratis untuk di-self-host, tanpa batas penggunaan. Versi self-hosted Tolgee gratis untuk bagian Apache-2.0. Crowdin gratis untuk proyek open source publik, dan beberapa TMS hosted punya paket gratis kecil.

</Question>

<Question title="TMS mana yang terbaik untuk developer?">

Tergantung siapa yang menerjemahkan. Jika penerjemah, pilih TMS dengan integrasi Git terbaik untuk stack Anda dan meteran yang cocok dengan ritme rilis Anda. Jika developer dan AI, library dengan terjemahan AI di CLI menghapus langkah sinkronisasi sepenuhnya. [Halaman alternatif](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/l10n_platform_alternative/crowdin.md) membandingkan opsi-opsi utama.

- [halaman alternatif](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/l10n_platform_alternative/crowdin.md)

</Question>

</FAQ>

## Bacaan lanjutan

- [Alternatif Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/l10n_platform_alternative/crowdin.md)
- [Alternatif Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/l10n_platform_alternative/Lokalise.md)
- [Alternatif Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/l10n_platform_alternative/phrase.md)
- [Tool lokalisasi software untuk aplikasi JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/software_localization_tools.md)
- [Apa itu internasionalisasi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/what_is_internationalization.md)
