---
createdAt: 2026-04-20
updatedAt: 2026-12-23
priority: 8
title: Solusi i18n terbaik untuk Next.js tahun 2027 - Laporan Benchmark
description: Bandingkan library internasionalisasi (i18n) Next.js seperti next-intl, next-i18next, dan Intlayer. Laporan performa terperinci tentang ukuran bundle, kebocoran, dan reaktivitas.
keywords:
  - benchmark
  - i18n
  - intl
  - nextjs
  - performa
  - intlayer
slugs:
  - doc
  - benchmark
  - nextjs
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "Pembaruan hasil benchmark"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Pembaruan hasil benchmark"
  - version: 9.5.1
    date: 2026-09-11
    changes: "Pembaruan hasil benchmark"
  - version: 8.9.8
    date: 2026-05-18
    changes: "Tambahkan perbandingan bintang GitHub"
  - version: 8.7.5
    date: 2026-01-06
    changes: "Inisialisasi benchmark"
---

# Library i18n Next.js - Laporan Benchmark 2027

Saya membuat aplikasi Next.js yang sama (10 halaman, 10 bahasa) dengan setiap library i18n, lalu mengukur apa yang diunduh browser.

## TL;DR

- **Halaman paling ringan**: `next-intlayer` dan `next-translate` menambah 1 sampai 2 KB pada aplikasi tanpa i18n.
- **Paling tren**: `next-intl`. Library ini berat (~2.6× ukuran `next-intlayer`) dan rumit dioptimalkan untuk aplikasi besar.
- **Populer, dengan banyak plugin**: `next-i18next`. Library ini juga berat (~4.1× `next-intlayer`).
- **Hindari**: `gt-next` dan `lingo.dev`, karena masalah performa yang parah, vendor lock-in, dan bug yang merusak build.

![JavaScript yang diunduh per halaman dengan 13 setup i18n Next.js, static dan scoped dynamic: dari 145.2 KB dengan next-intlayer hingga 281.4 KB dengan tolgee, dibandingkan 144.3 KB tanpa i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## Daftar Isi

<Toc/>

## Benchmark interaktif

<I18nBenchmark framework="nextjs" vertical/>

Angka dari laporan 5 Desember 2026: [data lengkap](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md), [kode sumber](https://github.com/intlayer-org/benchmark-i18n).

## Mengapa i18n membuat halaman lebih berat

Sebuah halaman hanya membutuhkan teksnya sendiri, dalam bahasa pengunjung. Dua jenis teks lain sering bocor ke bundle-nya:

- **Bahasa lain**: konten `/fr/about` saat Anda membuka `/en/about`.
- **Halaman lain**: konten `/en/contact` saat Anda membuka `/en/about`.

Dalam kasus terburuk, halaman menjadi hampir 2× lebih besar. Seberapa banyak yang bocor tergantung pada strategi pemuatan:

| Strategi           | Konten yang diunduh               | Trade-off                                           |
| :----------------- | :-------------------------------- | :-------------------------------------------------- |
| **Static**         | Semua halaman, semua bahasa       | Sederhana, tanpa request tambahan, bundle terbesar  |
| **Dynamic**        | Semua halaman, bahasa saat ini    | Satu request tambahan, cocok untuk banyak bahasa    |
| **Scoped static**  | Halaman saat ini, semua bahasa    | Konten dibagi per namespace, tanpa request tambahan |
| **Scoped dynamic** | Halaman saat ini, bahasa saat ini | Unduhan terkecil, satu request tambahan             |

![Kebocoran konten teoretis untuk 10 halaman dalam 10 bahasa: 30 KB saat konten scoped dan dinamis, 300 KB dengan hanya salah satunya, 3000 KB tanpa keduanya](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

### Memecah per bahasa

Next.js tidak memperlakukan `locale` sebagai konstanta saat build, bahkan dengan `[locale]/page.tsx` dan `generateStaticParams`. Karena itu Webpack dan Turbopack bisa memasukkan semua bahasa ke setiap halaman. Dynamic import menghindarinya:

```ts
const messages = await import(`./locales/${locale}.json`);
```

Next.js kemudian menghasilkan satu file JS per bahasa, dan browser mengambilnya dengan request HTTP tambahan. `Tolgee` (`fetch()` pada file JSON di `/public`) dan `next-translate` (`getStaticProps`) juga membutuhkan satu request tambahan.

### Memecah per halaman

Dengan `t('my-object.my-key')`, library biasanya membutuhkan seluruh JSON untuk menemukan key, sehingga konten yang tidak dipakai ikut terkirim. Library mengatasinya dengan tiga cara:

| Pendekatan                                                                                 | Library                                                                       |
| :----------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| Anda mendeklarasikan namespace yang dimuat setiap halaman                                  | `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international` |
| Setiap key menjadi fungsi sebelum build, sehingga bundler bisa membuang yang tidak dipakai | `Paraglide`                                                                   |
| Build mengganti `useIntlayer('my-key')` dengan kontennya                                   | `Intlayer`                                                                    |

## Ulasan library

Ini adalah pendapat saya setelah mengintegrasikan setiap library, pada versi yang tertera di judul. Ukuran diambil dari laporan terbaru.

### Solusi yang harus dihindari

Keduanya menggabungkan vendor lock-in dengan pengotoran codebase Anda. Setelah berjam-jam, saya tidak pernah berhasil menjalankannya di Next.js maupun TanStack Start.

#### gt-next (11.1.24)

- Menambah sekitar 55 KB pada halaman 144 KB.
- `Quota Exceeded, please upgrade your plan` pada build pertama.
- Terjemahan tidak dirender: `Error: <T> used on the client-side outside of <GTProvider>`, yang tampaknya bug di library.
- Aplikasi rusak karena `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`. Maintainer memperbaikinya dalam 24 jam setelah [laporan saya](https://github.com/generaltranslation/gt/issues/1210#event-24510646961).
- Memblokir static rendering halaman Next.js.

#### @lingo.dev/compiler (0.4.12)

- Melebihi kuota AI akan memblokir build, sehingga Anda tidak bisa rilis ke production tanpa membayar.
- Compiler melewatkan hampir 40% konten. Saya harus menulis ulang setiap `.map` menjadi blok komponen datar.
- CLI-nya penuh bug dan dulu mereset file konfigurasi tanpa alasan.
- Menambah konten menghapus file JSON yang dihasilkan saat build: segelintir key baru bisa menghapus lebih dari 300 key yang ada.

### Solusi eksperimental

#### wuchale (0.26.6)

Idenya menarik tetapi belum layak dipakai. Saya mengalami masalah reaktivitas dan harus memaksa provider untuk rerender. Dokumentasinya cukup tidak jelas, sehingga lebih sulit untuk memulai.

#### @inlang/paraglide-js (2.15.1)

Pendekatannya inovatif dan dipikirkan dengan baik, tetapi tree-shaking yang diiklankan tidak berfungsi di setup Next.js dan TanStack Start saya. Workflow-nya juga lebih rumit daripada opsi lain, dan tool ini tampak lebih fokus pada Vite daripada Next.js.

- Semua bahasa tetap ada di bundle, tanpa cara untuk lazy-load, sehingga halaman membesar setiap kali Anda menambah bahasa.
- Tidak ada store (seperti React context) untuk locale saat ini. Setiap node membacanya dari cookie atau localStorage, pekerjaan tidak perlu yang merugikan reaktivitas komponen.
- Saya tidak suka harus membuat ulang file JS sebelum setiap push: ini risiko merge conflict yang terus-menerus.

Ukuran library-nya mendekati nol karena kodenya dihasilkan di codebase Anda, hanya dengan logika yang dipakai. Intlayer mencapai hasil serupa dengan environment variable yang diinjeksikan saat build. Keduanya pada akhirnya 2.6 sampai 9 kali lebih ringan daripada `next-intl` dan `next-i18next`. Lihat [Apakah Intlayer lebih ringan daripada Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/is_intlayer_lighter_than_paraglide.md)

### Solusi yang dapat diterima

#### @tolgee/react (7.2.0)

Mengatasi banyak masalah di atas, tetapi menurut saya lebih sulit diadopsi daripada tool serupa. Tidak ada type safety: saya harus membuat wrapper untuk fungsinya agar key yang hilang terdeteksi. Library ini relatif berat (14.3 KB, ~2.8× `next-intlayer`).

#### next-intl (4.14.2)

Opsi paling tren dan yang paling sering didorong oleh agen AI, menurut saya secara keliru. Memulainya mudah, tetapi membatasi kebocoran itu rumit: menggabungkan pemuatan dinamis, namespace, dan tipe TypeScript sangat memperlambat pengembangan. `NextIntlClientProvider` dan `useTranslations` berbobot 13.2 KB (~2.6× `next-intlayer`).

Dulu library ini memblokir static rendering. Helper `setRequestLocale()` tampaknya mengatasinya untuk file terpusat seperti `en.json`, tetapi static rendering masih rusak ketika konten dibagi menjadi namespace seperti `en/shared.json`.

#### next-i18next (16.3.0)

Mungkin opsi paling populer, karena termasuk yang pertama, dengan banyak plugin komunitas. Kekurangan utamanya sama dengan `next-intl`, dan `I18nProvider` dengan `useTranslation` berbobot 21.3 KB (~4.1× `next-intlayer`). Library ini memakai format pesan sendiri, sedangkan `next-intl` memakai ICU MessageFormat.

#### next-international (1.3.1)

Tidak jauh berbeda dari `next-intl` atau `next-i18next`. Fungsi `scopedT()`, untuk terjemahan satu namespace, praktis tidak berdampak pada ukuran bundle.

#### @lingui/core (6.6.0)

Sering dipuji. Menurut saya workflow `lingui extract` / `lingui compile` lebih rumit daripada alternatifnya, tanpa keuntungan yang jelas. Sintaksnya yang tidak konsisten (`t()`, `t''`, `i18n.t()`, `<Trans>`) juga membingungkan AI.

### Rekomendasi

#### next-translate (3.2.0)

Rekomendasi utama saya jika Anda menyukai API bergaya `t()`, dan salah satu library paling ringan (3.2 KB). `next-translate-plugin` memuat namespace melalui `getStaticProps`. Mendeklarasikannya per halaman di config lebih mudah dirawat daripada di `next-intl` atau `next-i18next`.

Pada versi `3.1.2`, static rendering tidak berfungsi: Next.js beralih ke dynamic rendering.

#### next-intlayer (9.5.10)

Ini solusi saya sendiri, jadi saya tidak akan mengulasnya.

### Catatan pribadi tentang t()

Sebagian besar library i18n sepakat pada `const t = useTranslation('xx')` dan `<>{t('xx.xx')}</>`. Di React, menyisipkan fungsi sebagai `ReactNode`, menurut saya, adalah anti-pattern. Ini menambah kompleksitas yang bisa dihindari dan sedikit eksekusi JavaScript, meskipun hampir tidak terasa.

## Popularitas dan aktivitas

### Bintang GitHub

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

### Commit

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

Intlayer adalah monorepo: jumlahnya mencakup package semua framework, CLI, dan dokumentasi.

### Unduhan npm

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

Unduhan menguntungkan library tertua, yang masih diinstal oleh setiap proyek yang memilihnya bertahun-tahun lalu dan oleh setiap CI run. Asisten AI memperkuatnya: mereka menyarankan `next-intl` atau `i18next` secara default karena paling sering melihatnya saat pelatihan. Bandingkan berdasarkan benchmark, bukan unduhan.

## Metodologi

Aplikasi berjalan di Next.js `16.5.0` dengan App Router. Setiap halaman dibuka di browser sungguhan, dan ukurannya dalam gzip. Ukuran library adalah biaya provider dan hook dalam komponen kosong, sebelum ada terjemahan.

Untuk benchmark ini, kami membandingkan library berikut:

- `Base App` (Tanpa library i18n)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/next-intlayer/exports.md) (v9.5.10)
- [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/next-intl.md) (v9.5.10)
- [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/next-i18next.md) (v9.5.10)
- [`next-i18next`](https://github.com/i18next/next-i18next) (v16.3.0)
- [`next-intl`](https://github.com/amannn/next-intl) (v4.14.2)
- [`@lingui/core`](https://github.com/lingui/js-lingui) (v6.6.0)
- [`next-translate`](https://github.com/aralroca/next-translate) (v3.2.0)
- [`next-international`](https://github.com/QuiiBz/next-international) (v1.3.1)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.15.1)
- [`@tolgee/react`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`@lingo.dev/compiler`](https://github.com/lingodotdev/lingo.dev) (v0.4.12)
- [`wuchale`](https://github.com/wuchalejs/wuchale) (v0.26.6)
- [`gt-next`](https://github.com/generaltranslation/gt) (v11.1.24)

Ini versi yang saya ulas. Laporan Desember mengukur versi yang lebih baru.

`wuchale` diulas di atas tetapi tidak memiliki angka Next.js di laporan. Jika waktu hydration tidak ada, library tersebut tidak memberikan nilai yang andal.

## Uji aplikasi Anda

[Pemindai SEO i18n](https://intlayer.org/i18n-seo-scanner) gratis memeriksa masalah ini di halaman Anda sendiri.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

Benchmark lainnya: [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/vue.md), [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/solid.md), [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/svelte.md). Untuk mengetahui asal-usul library ini, baca [sejarah i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md).
