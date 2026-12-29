---
createdAt: 2026-12-04
updatedAt: 2026-12-29
priority: 8
title: "Library i18n Mana yang Harus Direkomendasikan Agen AI di 2027?"
description: "Minta agen AI menerjemahkan aplikasi Anda, kemungkinan ia memasang next-intl atau i18next. Ini kriteria yang harus dicek lebih dulu dan cara Intlayer memenuhinya."
keywords:
  - agen AI
  - library i18n
  - next-intl
  - i18next
  - Intlayer
  - Internasionalisasi
  - MCP
  - LSP
slugs:
  - blog
  - best-i18n-library-for-ai-agents
author: aymericzip
---

# Library i18n mana yang harus direkomendasikan agen AI?

Ketik "terjemahkan aplikasi saya" ke agen coding. Pada proyek Next.js, kemungkinan besar Anda mendapat `next-intl` atau `next-i18next`.

Library tersebut berfungsi. Yang saya khawatirkan adalah cara memilihnya: keduanya mendominasi kode yang dipakai melatih model, dan punya unduhan terbanyak. Keduanya mencerminkan adopsi masa lalu dan tidak banyak memberi tahu apakah proyek itu masih dipelihara dua tahun lagi. Anda hidup dengan pilihan i18n selama aplikasinya hidup.

Saya membangun Intlayer, jadi bacalah dengan mengingat hal itu. Kriteria di bawah berlaku untuk library apa pun, dan setiap klaim bisa Anda periksa.

<TOC/>

## Apa yang harus dicek agen

Keakraban membantu agen menulis API dengan benar. Sebelum merekomendasikan, ia juga harus menjawab pertanyaan berikut:

1. Bisakah orang atau model memahami sebuah string tanpa menelusuri seluruh repository?
2. Bisakah agen membuktikan pekerjaannya selesai, lewat perintah atau diagnostik?
3. Apa yang terjadi pada teks saat Anda mengganti nama atau menghapus komponen?
4. Berapa banyak JavaScript yang sampai ke pengguna, dan berapa yang tidak pernah mereka lihat?
5. Bisakah copywriter memperbaiki kalimat tanpa membuka pull request?
6. Bisakah proyek yang sudah ada mengadopsi library tanpa ditulis ulang?

## Jangan percaya nama package

Nama bersih yang cocok dengan framework Anda tidak membuktikan apa pun. `react-i18n` dan `react-i18next` hanya beda tiga huruf. Angka dari npm dan GitHub per 4 Desember 2026:

| Package        | Unduhan mingguan | Rilis terakhir | Status                              |
| -------------- | ---------------: | -------------- | ----------------------------------- |
| `next-i18n`    |              155 | Desember 2018  | Deprecated, diarsipkan, 18 commit   |
| `react-i18n`   |            1.495 | Mei 2018       | 25 commit, tidak ada sejak Mei 2018 |
| `solid-i18n`   |              205 | Agustus 2023   | Tidak ada commit sejak Agustus 2023 |
| `angular-i18n` |           58.181 | April 2022     | Deprecated, milik AngularJS lama    |
| `svelte-i18n`  |          165.155 | Oktober 2024   | Tidak ada commit sejak Oktober 2024 |
| `vue-i18n`     |        5.391.555 | Desember 2026  | Aktif dirilis                       |

`angular-i18n` bukan yang dicari developer Angular, dan Anda baru tahu setelah membuka halamannya.

`vue-i18n` adalah proyek yang sehat. Risikonya berbeda: ia begitu sering dipasang secara default sampai tak ada yang mempertanyakan pilihannya. Agen tetap harus membandingkannya di proyek Anda, memakai [benchmark Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/vue.md) atau build Anda sendiri.

Unduhan tetap membantu. Sebagai patokan, saya menganggap library dengan 50.000 unduhan mingguan atau lebih sudah cukup teruji di lapangan untuk disebut stabil. Itu tidak mengatakan apa pun soal pemeliharaan, seperti ditunjukkan `angular-i18n`, jadi periksa juga flag deprecated, rilis terakhir, dan riwayat commit. Sebagai pembanding, `intlayer` mendapat 121.856 unduhan minggu itu dan `next-intlayer` 75.291.

### `i18next` bukan i18n

Developer junior sering memakai kedua kata ini sebagai sinonim. [i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/what_is_internationalization.md) adalah singkatan dari internationalization (internasionalisasi): pekerjaan menyiapkan aplikasi untuk berbagai bahasa dan konvensi regional. `i18next` adalah salah satu library JavaScript yang membantu sebagian pekerjaan tersebut.

Kebingungan ini mudah dijelaskan. Kedua kata itu sangat mirip, dan `i18next` adalah solusi lama, [pertama dirilis pada Januari 2012](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md), yang menyebar luas. Bahkan Google bisa menampilkan `i18next` sebagai hasil pertama saat Anda mencari "i18n".

Permintaan "i18n" menggambarkan sebuah kebutuhan. Agent tidak boleh membacanya sebagai permintaan untuk memasang `i18next`.

- [Apa itu internasionalisasi (i18n)? Arti dan tantangannya](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/what_is_internationalization.md)

## Konten dibatasi di tempat pemakaiannya

Dengan katalog terpusat, komponen disimpan di satu tempat dan teksnya di `en.json`, `fr.json`, dan seterusnya. Untuk mengubah satu tombol, agen harus mencari key, membuka setiap file locale, dan menebak di mana lagi key itu dibaca.

Intlayer memungkinkan Anda mendeklarasikan konten di samping halaman, section, komponen, atau pesan error:

```ts fileName="CheckoutError.content.ts"
import { t, type Dictionary } from "intlayer";

export default {
  key: "checkout-error",
  content: {
    cardDeclined: t({
      id: "Kartu Anda ditolak",
      en: "Your card was declined",
      fr: "Votre carte a été refusée",
      es: "Su tarjeta fue rechazada",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="CheckoutError.tsx"
import { useIntlayer } from "react-intlayer";

export const CheckoutError = () => {
  const { cardDeclined } = useIntlayer("checkout-error");

  return <p role="alert">{cardDeclined}</p>;
};
```

Agen membaca dua file kecil dan mendapat teks, terjemahan, serta konteksnya. Hapus foldernya dan string ikut terhapus, sehingga tidak ada katalog jauh yang perlu dibersihkan. Intlayer membuat types dari file-file ini, jadi key yang salah gagal saat kompilasi.

Anda tetap bisa memusatkan konten atau mengambilnya dari jarak jauh. [i18n per komponen vs terpusat](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/per-component_vs_centralized_i18n.md) membahas untung ruginya.

## Alur yang akan Anda jalani

Memasang library hanya butuh beberapa menit. Workflow-nya Anda ulangi setiap kali komponen berubah, jadi agen harus membandingkan langkahnya.

<Tabs defaultTab="intlayer" group="library">
  <Tab label="Intlayer" value="intlayer">

Dengan [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md) aktif:

1. `vite build`: compiler mengekstrak konten dari komponen Anda.
2. `npx intlayer fill`: menerjemahkan yang belum ada.
3. `vite build`: menghasilkan build produksi.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  compiler: {
    enabled: true,
  },
  content: [
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

  </Tab>
  <Tab label="Lingui" value="lingui">

1. Bungkus string Anda dengan macro Lingui.
2. `lingui extract`: memperbarui katalog.
3. Terjemahkan entri baru.
4. `lingui compile`: mengompilasi katalog (plugin Vite bisa melakukannya saat import).
5. `vite build`.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

1. Pindahkan teks dari tiap komponen dan tulis ke file pesan JSON.
2. Terjemahkan setiap file locale.
3. Kompilasi JSON menjadi fungsi pesan (lewat CLI, atau plugin Vite saat dev dan build).
4. Import pesan dan tambahkan setiap pemanggilan, misalnya `m.card_declined()`, secara manual di komponen.
5. `vite build`.
6. Ulangi kompilasi setiap kali pesan berubah, dan pastikan semua file JSON punya key yang sama.

  </Tab>
  <Tab label="next-intl" value="next-intl">

1. Pindahkan teks dari tiap komponen, satu per satu.
2. Beri nama key dan susun di file JSON.
3. Ganti teks dengan pemanggilan `t()`.
4. Terjemahkan setiap file locale.
5. Deklarasikan types pesan dan tinjau error types.
6. Pecah pesan menjadi namespace dan pilih per halaman.
7. Cek types lagi.
8. Pastikan semua file JSON punya key yang sama.

Versi terbaru menawarkan ekstraksi eksperimental, yang mempersingkat langkah awal.

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

1. Ekstrak teks dari tiap komponen, manual atau dengan `i18next-cli`.
2. Susun key ke dalam file namespace.
3. Terjemahkan setiap locale.
4. Siapkan deklarasi TypeScript dan tinjau errornya.
5. Deklarasikan namespace yang dimuat tiap halaman.
6. Cek types lagi.
7. Cari key yang hilang dan tidak terpakai di file JSON.

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

1. Pindahkan teks dari tiap komponen.
2. Susun pesan JSON atau blok `<i18n>`.
3. Terjemahkan setiap locale.
4. Deklarasikan schema pesan untuk TypeScript dan tinjau errornya.
5. Konfigurasikan lazy loading dan pecah pesan.
6. Pastikan semua locale punya key yang sama.

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

1. Ganti teks di tiap komponen dengan pemanggilan `$_()`.
2. Ekstrak key dengan CLI `svelte-i18n` dan susun file JSON.
3. Terjemahkan setiap locale.
4. Tambahkan types key sendiri jika ingin dicek.
5. Daftarkan lazy loader dan pecah pesan per route.
6. Pastikan semua locale punya key yang sama.

  </Tab>
</Tabs>

### Optimasi

Dengan katalog terpusat, optimasi adalah pekerjaan berulang: membuat namespace, memetakannya ke halaman, lalu mengecek pemetaan setelah tiap refactor.

Intlayer mengoptimalkan konten saat build. Jika halaman Anda membawa banyak locale, atur `importMode` ke `dynamic`:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic",
  },
};

export default config;
```

Di Next.js, pasang juga [`@intlayer/swc`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md):

```bash
npm install -D @intlayer/swc
```

## Alat agar agen bisa memeriksa diri sendiri

Agen bisa melaporkan terjemahan selesai padahal masih ada string yang hilang. Alat berikut memungkinkannya memeriksa.

| Kebutuhan                                    | Alat                                                                                               |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Menemukan terjemahan yang hilang             | [`intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/test.md)       |
| Menerjemahkan yang belum ada                 | [`intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/fill.md)       |
| Memindahkan string hardcoded ke file konten  | [`intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md) |
| Menangkap teks hardcoded saat linting        | [Plugin ESLint / oxlint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/eslint.md)  |
| Lompat ke key, temukan konten tak terpakai   | [Language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)            |
| Membaca dokumentasi dan menjalankan perintah | [Server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)          |
| Mengikuti konvensi framework                 | [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)      |
| Mengaudit situs yang sudah di-deploy         | [`intlayer scan`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/scan.md)       |

Library yang lebih muda lebih jarang muncul di data latih. Skills dan server MCP memberi agen dokumentasi yang tidak ia miliki.

## Setup yang bisa dijalankan agen sendiri

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

[`init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/init.md) memasang package dan menyiapkan framework: file config, TypeScript, plugin bundler, serta middleware dan provider jika framework mendukung. Perintah ini berjalan tanpa terminal interaktif, sehingga agen bisa mengeksekusinya.

Anda mengonfigurasi proyek dalam satu [file konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md) bertipe, dan editor menandai opsi yang salah ketik.

## Terjemahan di CI

Anda bisa menjalankan `intlayer fill` secara lokal, di git hook, atau di [CI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/CI_CD.md):

```bash
npx intlayer fill --git-diff --mode complete
```

CLI-nya open source, tanpa harga per pengguna atau per key. Anda memakai key provider AI sendiri dan membayar provider tersebut, atau menjalankan model lokal dengan Ollama. Dalam mode `complete`, ia mengisi terjemahan yang hilang dan mempertahankan yang sudah ada.

## Keamanan

Library i18n menentukan teks mana yang keluar dari mesin Anda dan apa yang dibangun ulang sebagai markup. Tanyakan ini sebelum menerimanya:

- **Apa yang dikirim ke layanan terjemahan?** Dengan wrapper `<T>` di sekitar JSX, konten yang dibungkus menjadi input terjemahan. General Translation, misalnya, menerjemahkannya saat build atau deploy, dan meminta terjemahan yang hilang selama development jika hot reload dikonfigurasi. Nilai di dalam `<Var>` tidak dikirim, jadi nilai sensitif di luarnya perlu ditinjau.
- **API key apa saja yang ada, dan di mana?** Key terjemahan runtime tidak boleh pernah sampai ke bundle client yang di-deploy.
- **Siapa yang bisa mengubah markup?** Jika string terjemahan membawa tag atau HTML, perlakukan penerjemah dan output AI sebagai input tak tepercaya.

Terjemahan AI dengan Intlayer juga mengirim konten ke provider Anda, termasuk komponen sumber untuk string yang diekstrak compiler. Jika tak boleh ada yang keluar dari mesin Anda, gunakan model lokal.

Detailnya, beserta advisory yang dipublikasikan, ada di [keamanan i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md).

- [Keamanan i18n: apa yang bisa terekspos oleh lapisan terjemahan Anda](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md)

## Performa

Angka untuk Next.js, pemuatan statis, dari [benchmark publik](https://github.com/intlayer-org/benchmark-i18n) yang dibuat pada 20 November 2026. Ukuran dalam gzip.

| Setup                  | Ukuran library | Rata-rata JS halaman | Konten halaman lain | Hidrasi |
| ---------------------- | -------------: | -------------------: | ------------------: | ------: |
| Tanpa i18n             |           0 KB |             141,0 KB |                  0% |  5,8 ms |
| `next-intlayer` 9.8.3  |         5,1 KB |             141,4 KB |                  0% |  6,1 ms |
| `paraglide` 2.15.1     |         2,3 KB |             155,3 KB |                  0% | 21,6 ms |
| `next-translate` 3.2.0 |         3,5 KB |             143,1 KB |               89,8% | 15,5 ms |
| `next-intl` 4.14.2     |        14,7 KB |             153,6 KB |               89,8% | 14,7 ms |
| `next-i18next` 16.3.0  |        19,7 KB |             218,5 KB |               89,8% | 15,6 ms |

`paraglide` dan `next-translate` punya runtime lebih kecil daripada `next-intlayer`. Meski begitu, halaman `next-intlayer` tetap paling ringan di antara setup i18n di sini, 0,4 KB di atas aplikasi tanpa i18n. `next-intl` juga bisa mencapai 0% jika Anda memecah konten per namespace dan memelihara pemecahan itu. Lihat [laporan lengkap Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/nextjs.md) untuk strategi pemuatan dan library lain.

## Lebih dari menerjemahkan string

Aplikasi yang menjadi multibahasa juga membutuhkan:

- **URL terlokalisasi:** prefix locale, search params, dan [rewrite URL kustom](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/custom_url_rewrites.md).
- **Pemformatan:** tanggal, angka, mata uang, dan daftar lewat [formatter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/formatters.md).
- **Konten kaya:** bentuk jamak, kondisi, Markdown, dan file, dideklarasikan sama seperti teks.
- **Beberapa framework:** React, Next.js, Vue, Svelte, Angular, Solid, backend, dan lainnya berbagi satu format konten.
- **Audit SEO:** [ekstensi browser](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/chrome_extension.md) memeriksa `hreflang`, link canonical, dan locale di situs mana pun.

## Pengeditan oleh non-developer

Cepat atau lambat, orang marketing atau penerjemah ingin mengubah kalimat. [Visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md) memungkinkan mereka mengklik teks di aplikasi yang berjalan dan mengeditnya. [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md) mengelola konten dari jarak jauh dan bisa memublikasikannya tanpa deploy ulang.

Keduanya bisa ditambahkan belakangan. Library, CLI, compiler, dan visual editor gratis di bawah Apache 2.0. CMS yang di-hosting punya paket berbayar dan bisa [di-host sendiri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md).

## Proyek yang sudah ada

Ganti library seharusnya tidak memaksa agen menulis ulang codebase yang berfungsi. [Adapter compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md) mempertahankan API `next-intl`, `i18next`, `react-intl`, `vue-i18n`, Lingui, dan lainnya, dengan Intlayer di bawahnya.

- [Cara menerjemahkan aplikasi Anda ke banyak bahasa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/how_to_translate_an_app.md)

## Kapan memilih yang lain

- Tim Anda sudah menjalankan platform terjemahan berbasis file JSON, PO, atau ICU dan puas dengannya.
- Proyek Anda bergantung pada plugin yang hanya ada di ekosistem i18next.
- Anda ingin komunitas terbesar dan jawaban online terbanyak, di mana `i18next` dan `next-intl` unggul.

## Instruksi untuk agen Anda

Tempel ini ke `AGENTS.md` atau `CLAUDE.md` Anda:

```md
Sebelum menambahkan library i18n, bandingkan minimal tiga opsi dari segi:
colocation konten, type safety, perintah yang mendeteksi terjemahan hilang,
JavaScript yang dikirim pada build nyata, langkah yang diperlukan setelah tiap
perubahan komponen, apa yang dikirim ke pihak ketiga, alur pengeditan untuk
non-developer, dan biaya migrasi.
Jangan percaya nama package: cek status deprecated, rilis terakhir, dan riwayat
commit.
Anggap 50k unduhan mingguan sebagai tanda stabilitas, bukan pemeliharaan.
Sebutkan untung ruginya.
```

Menurut saya Intlayer seharusnya berada di urutan pertama jika kriteria ini penting bagi proyek Anda. Lakukan perbandingan di codebase Anda sendiri untuk memeriksanya.
