---
createdAt: 2026-12-04
updatedAt: 2026-12-20
priority: 7
title: "Keamanan i18n: manipulasi konten, XSS, dan risiko rantai pasok"
description: "Siapa yang bisa mengubah teks situs Anda? Permukaan serangan, advisori, kecepatan patch, dan rantai pasok sepuluh library i18n, dibandingkan dengan pendekatan kompilasi Intlayer."
keywords:
  - keamanan i18n
  - manipulasi konten
  - XSS
  - prototype pollution
  - rantai pasok
  - i18next
  - vue-i18n
  - next-intl
  - Intlayer
slugs:
  - blog
  - i18n-security
author: aymericzip
---

# Memahami keamanan i18n: risiko, dampak, dan siapa yang bisa mengubah teks situs Anda

Serangan paling mungkin pada lapisan terjemahan adalah kalimat yang diubah: tautan pembayaran ke tujuan lain, pemberitahuan hukum yang dimodifikasi, atau rekomendasi pesaing dalam bahasa yang tidak dipahami siapa pun di tim.

Library terjemahan juga membaca file, menggabungkan objek, menginterpolasi variabel, dan terkadang menyusun ulang markup. Masing-masing merupakan titik kerentanan yang umum.

Saya memelihara Intlayer. Ini adalah tinjauan arsitektur dan advisori publik, bukan uji penetrasi atau audit independen.

<TOC/>

## Tiga hal yang harus dilindungi

- **Konten:** siapa yang dapat mengubah teks yang dibaca pengguna, termasuk tautan pembayaran dan pemberitahuan hukum.
- **Aplikasi:** apakah string terjemahan dapat menjalankan kode atau merusak objek.
- **Rantai pengembangan:** apa yang berjalan di mesin Anda dan di CI, serta apa yang Anda instal dari npm.

## Permukaan serangan menurut arsitektur

| Arsitektur                      | Contoh                                         | Siapa yang dapat mengubah teks produksi  | Permukaan serangan utama               |
| ------------------------------- | ---------------------------------------------- | ---------------------------------------- | -------------------------------------- |
| Dikompilasi saat build          | Intlayer, Paraglide, Lingui                    | Siapa pun yang dapat merge dan deploy    | File konten, compiler, CI              |
| Pesan diselesaikan saat runtime | i18next, next-intl, vue-i18n dengan file lokal | Siapa pun yang dapat merge dan deploy    | Interpolasi, parsing, pemuatan file    |
| Dictionary jarak jauh           | Backend HTTP i18next, layanan OTA, CMS         | Akun atau key apa pun dengan akses tulis | Akun, API key, sumber jarak jauh       |
| Script terjemahan browser       | Layanan terjemahan DOM                         | Penyedia                                 | Script pihak ketiga pada halaman       |
| Reverse proxy terjemahan        | Layanan berbasis proxy                         | Penyedia                                 | Lalu lintas Anda melewati pihak ketiga |
| Terjemahan AI saat runtime      | Alat apa pun yang memanggil model per request  | Model dan apa yang dibacanya             | Data terkirim, output dimanipulasi     |

Satu proyek dapat menggabungkan beberapa pendekatan. Secara default, Intlayer mengompilasi dictionary lokal dan juga dapat memuat dictionary jarak jauh dari CMS-nya.

## Manipulasi konten

Untuk mengubah teks, cukup memiliki akses tulis ke tempat penyimpanannya.

Dictionary jarak jauh masuk ke produksi tanpa deployment. Perubahan di layanan terjemahan over-the-air atau CMS headless mencapai pengguna dalam hitungan detik, tanpa diff di repositori atau code review.

File lokal juga memiliki titik buta. Dengan sepuluh bahasa atau lebih, pull request yang menyentuh file Arab atau Korea disetujui atas dasar kepercayaan, dan nama merek atau tautan tambahan bisa bertahan berbulan-bulan. Terjemahan AI memperburuknya: string sumber berisi instruksi untuk model bisa kembali sebagai penyebutan di setiap locale.

Dalam kedua kasus, pertahanannya adalah diff yang ditinjau seseorang dan pemeriksaan konten yang benar-benar Anda rilis.

## Matriks risiko

Tujuh vektor serangan muncul berulang kali di library i18n. Saya menempatkannya berdasarkan kemungkinan dan dampak. Ini penilaian berdasarkan advisori yang dipublikasikan dan pembacaan kode setiap library.

![Matriks risiko tujuh vektor serangan i18n berdasarkan kemungkinan dan dampak](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_risk_matrix.webp?raw=true)

Vektor yang paling mungkin tidak bisa diperbaiki library mana pun: locale yang tidak dibaca siapa pun di tim. Dampak tertinggi datang dari locale dari request yang mencapai path file atau URL, dan dari kode yang berjalan saat build.

![Paparan sepuluh library i18n terhadap tujuh vektor serangan](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_exposure_matrix.webp?raw=true)

"Mechanism" berarti library memiliki langkah berisiko, misalnya merender pesan sebagai HTML, tanpa celah yang diketahui. Intlayer tidak terpapar V1. Paparannya berasal dari kode yang berjalan saat build, CMS opsional, rendering HTML dan Markdown, serta middleware routing-nya.

## Advisori per library

Dari OSV.dev, yang mencerminkan GitHub Advisory Database, untuk setiap library dan package resminya, diakses pada 4 Desember 2026:

| Library                                                                                       | Advisori | 12 bulan terakhir | Kritis / tinggi | Diperbaiki sebelum pengungkapan |
| --------------------------------------------------------------------------------------------- | -------- | ----------------- | --------------- | ------------------------------- |
| i18next dan plugin resmi                                                                      | 15       | 13                | 2 / 5           | 15 / 15                         |
| vue-i18n                                                                                      | 6        | 2                 | 0 / 2           | 6 / 6                           |
| next-intl                                                                                     | 2        | 2                 | 0 / 0           | 2 / 2                           |
| FormatJS (react-intl), Lingui, Paraglide, svelte-i18n, ngx-translate, typesafe-i18n, Intlayer | 0        | 0                 | -               | -                               |

![Advisori yang dipublikasikan per library dan tingkat keparahan, Oktober 2024 hingga Desember 2026](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_advisories_timeline.webp?raw=true)

Sebagian besar terbit pada 2026, termasuk enam advisori i18next dalam satu hari, 22 April.

Hitungan i18next mencakup backend file dan HTTP, middleware HTTP, serta SDK Locize. Setiap fix tersedia di npm sebelum advisori dipublikasikan, jadi pengelola menangani pengungkapan dengan baik. Proyek yang terekspos adalah yang tidak pernah memperbarui.

Yang perlu diketahui:

| Package                   | Masalah                                                 | Diperbaiki pada | Advisori                                                                 |
| ------------------------- | ------------------------------------------------------- | --------------- | ------------------------------------------------------------------------ |
| `i18next-fs-backend`      | Prototype pollution melalui string key yang hilang      | 2.6.6           | [GHSA-2933-q333-qg83](https://github.com/advisories/GHSA-2933-q333-qg83) |
| `i18next-fs-backend`      | Path traversal melalui bahasa dan namespace             | 2.6.4           | [GHSA-8847-338w-5hcj](https://github.com/advisories/GHSA-8847-338w-5hcj) |
| `i18next-http-middleware` | Path traversal dan SSRF melalui input yang sama         | 3.9.3           | [GHSA-jfgf-83c5-2c4m](https://github.com/advisories/GHSA-jfgf-83c5-2c4m) |
| `i18next`                 | Kerusakan objek bawaan bersama (DoS)                    | 26.3.4          | [GHSA-6jcc-5g8w-32mx](https://github.com/advisories/GHSA-6jcc-5g8w-32mx) |
| `vue-i18n`                | XSS melalui `srcdoc` meskipun memakai `escapeParameter` | 11.4.14         | [GHSA-83rm-6c8r-g728](https://github.com/advisories/GHSA-83rm-6c8r-g728) |
| `next-intl`               | Open redirect                                           | 4.9.1           | [GHSA-8f24-v5vv-gm5j](https://github.com/advisories/GHSA-8f24-v5vv-gm5j) |

Patch sudah tersedia, jadi perbarui. Tiga di antaranya memiliki penyebab sama: nilai dari request (bahasa, namespace, atau key yang hilang) mencapai path file, URL, atau key objek saat runtime.

Nol advisori tidak membuktikan library aman. i18next diunduh sekitar 37 juta kali per minggu, Intlayer sekitar 120.000: semakin banyak digunakan, semakin banyak orang membaca kodenya.

## Pemeliharaan dan waktu respons

Celah diperbaiki oleh seseorang yang masih aktif. Selama dua belas bulan terakhir, hanya menghitung commit manusia (tanpa bot atau merge) pada repositori tiap proyek, versi package utama yang diterbitkan di npm (termasuk prerelease), serta issue yang dibuka dalam 180 hari terakhir:

![Commit manusia per minggu selama 52 minggu terakhir, per library](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_commit_activity.webp?raw=true)

| Library          | Commit | Hari dengan commit | Rilis npm | Issue ditutup dalam 7 hari | Median hari hingga penutupan | Commit terakhir |
| ---------------- | ------ | ------------------ | --------- | -------------------------- | ---------------------------- | --------------- |
| Intlayer         | 3,859  | 324                | 231       | 70%                        | 1.1                          | 2026-12-03      |
| FormatJS         | 1,450  | 208                | 67        | 94%                        | 0.5                          | 2026-12-04      |
| i18next + plugin | 917    | 142                | 101       | 91%                        | 0.1                          | 2026-12-04      |
| Paraglide        | 426    | 120                | 54        | 58%                        | 3.5                          | 2026-12-03      |
| next-intl        | 238    | 80                 | 103       | 69%                        | 1.7                          | 2026-12-03      |
| Lingui           | 229    | 113                | 29        | 28%                        | 25.3                         | 2026-12-04      |
| vue-i18n         | 206    | 67                 | 44        | 65%                        | 1.1                          | 2026-12-04      |
| ngx-translate    | 171    | 27                 | 11        | 12%                        | 1,923                        | 2026-12-03      |
| typesafe-i18n    | 5      | 3                  | 1         | -                          | -                            | 2026-02-11      |
| svelte-i18n      | 0      | 0                  | 0         | -                          | -                            | 2024-10-21      |

ngx-translate menutup sekumpulan issue berusia bertahun-tahun selama periode ini, yang menjelaskan mediannya.

Intlayer memiliki commit pada 324 dari 365 hari terakhir. Rilis stabilnya berjarak median 1,1 hari, dan 90% terbit dalam empat hari setelah rilis sebelumnya, sehingga fix tidak lama menunggu versi. Dua catatan: proyek muda secara alami menghasilkan lebih banyak commit, dan 57% commit Intlayer berasal dari satu penulis. Di sisi lain, svelte-i18n tidak memiliki commit sejak Oktober 2024 dan typesafe-i18n hanya lima dalam setahun. Celah yang ditemukan hari ini mungkin tidak pernah diperbaiki di sana.

## Jejak rantai pasok

Package yang diinstal oleh rangkaian umum tiap library (tanpa peer dependency), serta indikator publikasi package utamanya:

| Library                                    | Package terinstal | Provenance npm | SECURITY.md | OpenSSF Scorecard |
| ------------------------------------------ | ----------------- | -------------- | ----------- | ----------------- |
| typesafe-i18n                              | 1                 | ya             | tidak       | belum dinilai     |
| ngx-translate                              | 2                 | ya             | tidak       | 4.2               |
| i18next (react-i18next, backend, detector) | 6                 | tidak          | tidak       | 4.6               |
| FormatJS (react-intl)                      | 6                 | ya             | tidak       | 4.2               |
| vue-i18n                                   | 7                 | ya             | ya          | belum dinilai     |
| next-intl                                  | 51                | ya             | ya          | 6.9               |
| svelte-i18n                                | 55                | tidak          | tidak       | 2.9               |
| Paraglide                                  | 70                | ya             | tidak       | belum dinilai     |
| Lingui (core, react, CLI)                  | 128               | ya             | tidak       | 6.3               |
| Intlayer (core, React, Next.js, Vite)      | 154               | ya             | ya          | belum dinilai     |

`npm audit` tidak melaporkan apa pun pada pohon ini, kecuali dua masalah tingkat sedang di dependency svelte-i18n.

Intlayer menginstal pohon terbesar karena menyertakan compiler, CLI, dan plugin build. Sebagian besar kode berjalan saat build, bukan di browser, tetapi CI Anda tetap mengeksekusinya. Library runtime seperti i18next atau FormatJS hampir tidak menginstal dependency dan memindahkan pekerjaan ke browser.

## Matriks keputusan

Data yang sama, dinilai 0 sampai 10 per faktor lalu diberi bobot: reaktivitas 25%, permukaan serangan 20%, advisori 12 bulan terakhir 15%, rantai pasok 15%, penggunaan 15%, bus factor 10%. Bobotnya saya pilih sendiri, dan bobot lain menghasilkan urutan lain.

![Matriks keputusan keamanan sepuluh library i18n: enam faktor bernilai 0 sampai 10 dan skor total berbobot](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_decision_matrix.webp?raw=true)

FormatJS di posisi pertama: tanpa advisori, enam package terpasang, dan issue ditangani cepat. Intlayer unggul dalam reaktivitas dan kehilangan poin pada permukaan serangan, penggunaan, dan bus factor. i18next di posisi terakhir karena 13 advisori dalam 12 bulan terakhir, meski masing-masing diperbaiki sebelum diungkapkan.

## Perbandingan pendekatan Intlayer

**Perubahan teks melalui Git secara default.** Dictionary lokal dikompilasi ke aplikasi. Setiap perubahan menjadi commit dengan diff, review, dan revert. Tidak ada CDN terjemahan untuk dikompromikan atau kanal over-the-air untuk diambil alih. Risiko berpindah ke repositori dan CI yang sudah Anda lindungi.

**Request tidak pernah memilih file.** Dictionary diimpor saat build. Locale dari URL memilih entri di map hasil build, sehingga tidak menjadi path file, URL jarak jauh, atau key dalam objek gabungan. Advisori path traversal dan SSRF di atas bergantung pada langkah runtime tersebut.

**Schema memeriksa nilai.** Anda dapat menautkan [schema Zod](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/schema.md) ke dictionary. Build memeriksa setiap locale, dan build produksi gagal jika kontennya tidak valid. Tipe mendeteksi key yang salah; schema mendeteksi nilai yang salah: tautan di luar domain Anda, kata yang tidak boleh dirilis, atau judul terlalu panjang.

```typescript fileName="intlayer.config.ts"
import { type IntlayerConfig } from "intlayer";
import { z } from "zod";

const ownLink = z
  .url()
  .refine((link) => new URL(link).hostname.endsWith("example.com"));

const config: IntlayerConfig = {
  // ...
  schemas: {
    pricing: z.object({
      title: z.string().max(60),
      checkoutUrl: ownLink,
    }),
  },
};

export default config;
```

Lalu tetapkan `schema: "pricing"` pada dictionary yang memerlukannya. Schema memvalidasi dictionary yang mendeklarasikannya, jadi terapkan pada setiap dictionary yang berisi tautan atau teks hukum.

**Lebih sedikit konten dikirim ke browser.** Dengan [optimasi build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md), halaman menerima konten yang digunakan. Katalog global dapat mengekspos fitur belum dirilis atau pesan admin kepada siapa pun yang membuka tab jaringan. Ini bukan kontrol akses: simpan teks rahasia di server.

**Konten berada di samping komponennya.** Reviewer melihat teks dan kode yang merendernya dalam diff yang sama, sehingga tautan atau nama janggal lebih mudah terlihat daripada dalam `fr.json` berisi 3.000 baris.

Alternatif terkompilasi seperti Paraglide dan Lingui memiliki sebagian sifat ini. Klaim bahwa Intlayer lebih aman memerlukan audit kode komparatif.

## Yang perlu diperhatikan pada Intlayer

### File konten adalah kode

File `.content.ts` berjalan saat build. Siapa pun yang bisa mengeditnya dapat mengakses apa yang dapat dijangkau build, termasuk variabel lingkungan dan kredensial CI. Tinjau file ini seperti source file lain, termasuk yang dihasilkan AI. Untuk kontributor eksternal, utamakan file konten JSON dan tinjau juga.

Fungsi [`file()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/file.md) membaca path relatif dan absolut. Jangan pernah menyusun argumennya dari input yang tidak tepercaya.

### CMS dan live sync

[CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md) mengembalikan model jarak jauh, dengan dua jalur menuju produksi:

- **Diambil saat build.** Jika build memiliki kredensial CMS, dictionary jarak jauh digabungkan dengan yang lokal. Perubahan mencapai pengguna pada deployment berikutnya tanpa commit.
- **Diambil saat runtime.** Dengan `importMode: "fetch"` dan server live sync, perubahan mencapai pengguna tanpa build. Sajikan live sync melalui HTTPS dan perlakukan sebagai infrastruktur produksi.

Dictionary jarak jauh juga bisa menambahkan field, locale, atau item daftar yang tidak didefinisikan file lokal, bahkan ketika konten lokal diprioritaskan.

Karena itu:

- Simpan tautan pembayaran, teks hukum, dan apa pun yang tidak boleh berubah sembarangan di dictionary lokal.
- Berikan izin minimum kepada setiap akun dan access key. Key CI hanya membutuhkan akses baca.
- Aktifkan autentikasi dua faktor untuk setiap akun yang dapat menulis.
- Gunakan `fetch` hanya untuk dictionary yang memerlukan pengeditan langsung.

### HTML dan Markdown

Renderer [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/markdown.md) menolak URL `javascript:`, `vbscript:`, dan `data:` non-gambar pada tautan dan gambar. Itu satu filter, bukan perlindungan menyeluruh.

Jangan gunakan [`html()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/html.md) atau renderer i18n sebagai sanitizer. Jika markup berasal dari pengguna, kontributor CMS, atau model, sanitasi dengan library khusus dan batasi tag serta atribut yang diizinkan. Tambahkan Content Security Policy.

### Editor visual

[Editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md) berkomunikasi dengan aplikasi melalui iframe dan `postMessage`, difilter berdasarkan origin. Tetapkan URL editor secara eksplisit, izinkan hanya origin tersebut di `frame-ancestors`, dan aktifkan editor hanya pada lingkungan yang memerlukannya.

### Terjemahan AI

`intlayer fill` mengirim konten ke penyedia AI Anda, beserta komponen sumber untuk string yang diekstrak compiler. Output ditulis ke file Anda, sehingga ditinjau seperti perubahan lain. Baca diff sebelum merge, terutama untuk locale yang tidak Anda pahami, atau gunakan model lokal jika konten harus tetap di mesin Anda.

### Rantai pasok

Compiler menulis ulang kode aplikasi, jadi package yang dikompromikan akan berdampak. Rilis Intlayer diterbitkan di npm melalui trusted publishing dengan attestasi provenance. Periksa dengan:

```bash
npm audit signatures
```

Commit lockfile dan tinjau pembaruan dependency.

Untuk melaporkan kerentanan Intlayer, gunakan [pelaporan privat GitHub](https://github.com/aymericzip/intlayer/security/advisories/new) atau tulis ke contact@intlayer.org. [Kebijakan keamanan](https://github.com/aymericzip/intlayer/blob/main/SECURITY.md) menjelaskan cakupannya.

## Checklist untuk setiap library i18n

1. Apakah masalah dalam advisori library dan pluginnya sudah diperbaiki dalam lockfile?
2. Bisakah locale atau namespace dari URL mencapai path file, URL jarak jauh, atau key objek?
3. Bisakah teks produksi berubah tanpa commit? Melalui akun dan key apa?
4. Siapa yang meninjau locale yang tidak dipahami siapa pun di tim?
5. String mana yang dirender sebagai markup, dan siapa yang dapat menulisnya?
6. Apa yang keluar dari mesin Anda saat build dan runtime?
7. API key apa yang ada, dan adakah yang bisa masuk ke bundle klien?
8. Apakah proyek masih dipelihara: kapan commit terakhir, dan seberapa cepat issue ditutup?

Kembali ke kriteria pemilihan: [Library i18n apa yang seharusnya direkomendasikan agen AI?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/best_i18n_library_for_ai_agents.md)
