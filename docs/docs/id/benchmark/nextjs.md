---
createdAt: 2026-04-20
updatedAt: 2026-12-26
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

## Daftar Isi

<Toc/>

## Benchmark Interaktif

<I18nBenchmark framework="nextjs" vertical/>

## Referensi hasil:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md"
width="100%"
height="600px"
style="border:none;"
/>

- [Lihat data benchmark lengkap](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md) (5 Desember 2026)
- [Lihat repositori benchmark lengkap](https://github.com/intlayer-org/benchmark-i18n)

## Pendahuluan

Library internasionalisasi memiliki dampak besar pada aplikasi Anda. Risiko utamanya adalah memuat konten untuk setiap halaman dan setiap bahasa padahal pengguna hanya mengunjungi satu halaman.

Sebagai contoh, pada kasus terburuk, setelah diinternasionalisasi, halaman Anda bisa menjadi hampir 2 kali lebih besar.

Dampak lain dari library i18n adalah pengembangan yang lebih lambat. Mengubah komponen menjadi konten multibahasa di berbagai bahasa memakan waktu lama.

Karena masalah ini sulit, banyak solusi tersedia-beberapa berfokus pada DX (Developer Experience), yang lain pada performa atau skalabilitas, dan sebagainya. Intlayer mencoba mengoptimalkan di semua dimensi ini.

> Untuk memahami asal-usul pustaka-pustaka ini, baca sejarah i18n di JavaScript.

- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)

## TL;DR

- **Halaman paling ringan**: `next-intlayer` dan `next-translate` menambah 1 sampai 2 KB pada aplikasi tanpa i18n.
- **Paling tren**: `next-intl`. Library ini berat (~2.6× ukuran `next-intlayer`) dan rumit dioptimalkan untuk aplikasi besar.
- **Populer, dengan banyak plugin**: `next-i18next`. Library ini juga berat (~4.1× `next-intlayer`).
- **Hindari**: `gt-next` dan `lingo.dev`, karena masalah performa yang parah, vendor lock-in, dan bug yang merusak build.

![JavaScript yang diunduh per halaman dengan 13 setup i18n Next.js, static dan scoped dynamic: dari 145.2 KB dengan next-intlayer hingga 281.4 KB dengan tolgee, dibandingkan 144.3 KB tanpa i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## Uji aplikasi Anda

[Pemindai SEO i18n](https://intlayer.org/i18n-seo-scanner) gratis memeriksa masalah ini di halaman Anda sendiri.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## Masalah

Ada dua cara utama untuk membatasi dampak aplikasi multibahasa pada bundle Anda:

- Memisahkan JSON (atau konten) Anda ke berbagai file / variabel / namespace sehingga bundler dapat melakukan tree-shaking pada konten yang tidak digunakan untuk halaman tertentu.
- Memuat konten halaman Anda secara dinamis hanya dalam bahasa pengguna.

Batasan teknis untuk pendekatan ini:

**Pemuatan dinamis**

Next.js tidak memperlakukan `locale` sebagai konstanta saat build, bahkan dengan `[locale]/page.tsx` dan `generateStaticParams`. Karena itu Webpack dan Turbopack bisa memasukkan semua bahasa ke setiap halaman. Cara utama untuk membatasinya adalah dynamic import (misalnya `import(`./locales/${locale}.json`)`).

Next.js kemudian menghasilkan satu file JS per bahasa, dan browser mengambilnya dengan request HTTP tambahan.

> `Tolgee` (`fetch()` pada file JSON di `/public`) dan `next-translate` (`getStaticProps`) juga membutuhkan satu request tambahan.

**Pemisahan konten (Content splitting)**

Dengan `t('my-object.my-key')`, library biasanya membutuhkan seluruh JSON untuk menemukan key, sehingga konten yang tidak dipakai ikut terkirim.

Untuk memitigasi hal ini, beberapa library meminta Anda untuk mendeklarasikan per halaman namespace mana yang akan dimuat-misalnya `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international`.

Sebaliknya, `Paraglide` menambahkan langkah ekstra sebelum build untuk mengubah JSON menjadi simbol datar seperti `const en_my_var = () => 'nilai saya'`. Secara teori, hal itu memungkinkan tree-shaking konten yang tidak digunakan pada halaman. Seperti yang akan kita lihat, metode tersebut masih memiliki trade-off.

Terakhir, `Intlayer` menerapkan optimisasi waktu build sehingga `useIntlayer('kunci-saya')` diganti dengan konten yang sesuai secara langsung.

## Metodologi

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

Aplikasi berjalan di Next.js `16.5.0` dengan App Router.

Saya membangun aplikasi multibahasa dengan **10 halaman** dan **10 bahasa**.

Saya membandingkan **empat strategi pemuatan**:

| Strategi             | Tanpa namespace (global)                     | Dengan namespace (terlingkup/scoped)                                    |
| :------------------- | :------------------------------------------- | :---------------------------------------------------------------------- |
| **Pemuatan statis**  | **Static**: Semuanya di memori saat startup. | **Scoped static**: Dipisah per namespace; semuanya dimuat saat startup. |
| **Pemuatan dinamis** | **Dynamic**: Pemuatan on-demand per lokal.   | **Scoped dynamic**: Pemuatan granular per namespace dan lokal.          |

![Kebocoran konten teoretis untuk 10 halaman dalam 10 bahasa: 30 KB saat konten scoped dan dinamis, 300 KB dengan hanya salah satunya, 3000 KB tanpa keduanya](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

## Ringkasan strategi

- **Static**: Sederhana; tidak ada latensi jaringan setelah pemuatan awal. Kekurangannya: ukuran bundle yang besar.
- **Dynamic**: Mengurangi beban awal (lazy-loading). Ideal bila Anda memiliki banyak lokal.
- **Scoped static**: Menjaga kode tetap teratur (pemisahan logis) tanpa permintaan jaringan ekstra yang kompleks.
- **Scoped dynamic**: Pendekatan terbaik untuk _code splitting_ dan performa. Meminimalkan memori dengan memuat hanya apa yang dibutuhkan tampilan saat ini dan lokal yang aktif.

### Apa yang saya ukur:

Setiap halaman dibuka di browser sungguhan, dan ukurannya dalam gzip.

- **Ukuran library internasionalisasi**: Setelah pemaketan, tree-shaking, dan minifikasi, ukuran library i18n adalah ukuran kode provider (misalnya `NextIntlClientProvider`) + hook (misalnya `useTranslations`) dalam komponen kosong. Ini tidak termasuk pemuatan file terjemahan.
- **JavaScript per halaman**: Untuk setiap rute benchmark, berapa banyak skrip yang ditarik browser untuk kunjungan tersebut, dirata-ratakan di seluruh halaman dalam suite (dan di seluruh lokal di mana laporan menggabungkannya).
- **Kebocoran dari lokal lain (Leakage)**: Ini adalah konten dari halaman yang sama tetapi dalam bahasa lain yang tidak sengaja dimuat di halaman yang diaudit. Konten ini tidak perlu dan harus dihindari (misalnya konten halaman `/fr/about` dalam bundle halaman `/en/about`).
- **Kebocoran dari rute lain**: Ide yang sama untuk **layar lain** di aplikasi: apakah teks mereka ikut terbawa saat Anda hanya membuka satu halaman (misalnya konten halaman `/en/about` dalam bundle halaman `/en/contact`). Skor tinggi menandakan pemisahan yang lemah atau bundle yang terlalu luas.
- **Ukuran bundle komponen rata-rata**: Bagian UI umum diukur **satu per satu** daripada bersembunyi di dalam satu angka aplikasi yang besar. Ini menunjukkan apakah internasionalisasi secara diam-diam membesarkan komponen sehari-hari. Misalnya, jika komponen Anda merender ulang, ia akan memuat semua data itu dari memori.
- **Responsivitas pergantian bahasa**: Saya mengganti bahasa menggunakan kontrol aplikasi itu sendiri dan mencatat berapa lama waktu yang dibutuhkan hingga halaman benar-benar berganti - apa yang akan diperhatikan pengunjung, bukan langkah mikro laboratorium.
- **Pekerjaan render setelah perubahan bahasa**: Tindak lanjut yang lebih sempit: seberapa besar upaya yang dilakukan antarmuka untuk menggambar ulang bahasa baru setelah pergantian dilakukan. Berguna ketika waktu yang "dirasakan" dan biaya framework berbeda.
- **Waktu pemuatan halaman awal**: Dari navigasi hingga browser menganggap halaman dimuat sepenuhnya untuk skenario yang saya uji.
- **Waktu hidrasi (Hydration)**: Ketika aplikasi mengeksposnya, berapa lama waktu yang dihabiskan klien untuk mengubah HTML server menjadi sesuatu yang benar-benar dapat Anda klik. Tanda strip dalam tabel berarti implementasi tersebut tidak memberikan angka hidrasi yang andal dalam benchmark ini.

## Bintang GitHub

Bintang GitHub adalah indikator kuat dari popularitas proyek, kepercayaan komunitas, dan relevansi jangka panjang. Meskipun bukan ukuran langsung dari kualitas teknis, bintang-bintang tersebut mencerminkan berapa banyak pengembang yang menganggap proyek tersebut berguna, mengikuti kemajuannya, dan kemungkinan akan mengadopsinya.

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

## Aktivitas commit

Bintang menunjukkan popularitas. Commit menunjukkan seberapa banyak kerja yang masuk ke sebuah proyek. Saat tulisan ini dibuat, Intlayer memiliki sekitar 8.700 commit, lebih banyak dari sebagian besar library yang dibandingkan di sini, dan sekitar 5 kali lebih banyak dari `next-intl` atau `next-i18next`.

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

> Intlayer adalah monorepo, jadi jumlah ini mencakup setiap paket framework, CLI, dan dokumentasi. Baca commit sebagai sinyal aktivitas, bukan kualitas.

## Unduhan npm

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

Unduhan menguntungkan library tertua, yang masih diinstal oleh setiap proyek yang memilihnya bertahun-tahun lalu dan oleh setiap CI run.

Asisten AI memperkuatnya: mereka menyarankan `next-intl` atau `i18next` secara default karena paling sering melihatnya saat pelatihan. Bandingkan berdasarkan benchmark, bukan unduhan.

## Hasil secara terperinci

### 1 - Solusi yang harus dihindari

Beberapa solusi, seperti `gt-next` atau `lingo.dev`, jelas paling baik dihindari. Mereka menggabungkan ketergantungan pada vendor (vendor lock-in) dengan pengotoran basis kode Anda. Meskipun menghabiskan banyak waktu mencoba menerapkannya, saya tidak pernah berhasil membuatnya bekerja-baik di TanStack Start maupun di Next.js.

Masalah yang ditemui:

<Tabs>

<Tab label="gt-next" value="gt-next">

**(General Translation)** (`gt-next@11.1.24`):

- Menambah sekitar 55 KB pada halaman 144 KB.
- `Quota Exceeded, please upgrade your plan` pada build pertama dengan General Translation.
- Terjemahan tidak dirender: `Error: <T> used on the client-side outside of <GTProvider>`, yang tampaknya bug di library.
- Aplikasi rusak karena `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`. Maintainer memperbaikinya dalam 24 jam setelah [laporan saya](https://github.com/generaltranslation/gt/issues/1210#event-24510646961).
- Memblokir static rendering halaman Next.js.

</Tab>
<Tab label="lingo.dev" value="lingo.dev">

**(Lingo.dev)** (`@lingo.dev/compiler@0.4.12`):

- Melebihi kuota AI akan memblokir build, sehingga Anda tidak bisa rilis ke production tanpa membayar.
- Compiler melewatkan hampir 40% konten. Saya harus menulis ulang setiap `.map` menjadi blok komponen datar.
- CLI-nya penuh bug dan dulu mereset file konfigurasi tanpa alasan.
- Menambah konten menghapus file JSON yang dihasilkan saat build: segelintir key baru bisa menghapus lebih dari 300 key yang ada.

</Tab>
</Tabs>

### 2 - Solusi eksperimental

<Tabs>

<Tab label="wuchale" value="wuchale">

**(Wuchale)** (`wuchale@0.26.6`):

Idenya menarik tetapi belum layak dipakai. Saya mengalami masalah reaktivitas dan harus memaksa provider untuk rerender. Dokumentasinya cukup tidak jelas, sehingga lebih sulit untuk memulai. Laporan tidak memuat angka Next.js untuk library ini.

</Tab>
<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.15.1`):

Pendekatannya inovatif dan dipikirkan dengan baik, tetapi tree-shaking yang diiklankan tidak berfungsi di setup Next.js dan TanStack Start saya. Workflow-nya juga lebih rumit daripada opsi lain, dan tool ini tampak lebih fokus pada Vite daripada Next.js.

Saya tidak suka harus membuat ulang file JS sebelum setiap push: ini risiko merge conflict yang terus-menerus.

Semua bahasa tetap ada di bundle, tanpa cara untuk lazy-load, sehingga halaman membesar setiap kali Anda menambah bahasa.

Tidak ada store (seperti React context) untuk locale saat ini. Setiap node membacanya dari cookie atau localStorage, pekerjaan tidak perlu yang merugikan reaktivitas komponen.

> Ukuran library-nya mendekati nol karena kodenya dihasilkan di codebase Anda, hanya dengan logika yang dipakai. Intlayer mencapai hasil serupa dengan environment variable yang diinjeksikan saat build. Keduanya pada akhirnya 2.6 sampai 9 kali lebih ringan daripada `next-intl` dan `next-i18next`.

</Tab>
</Tabs>

### 3 - Solusi yang dapat diterima

<Tabs>

<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/react@7.2.0`):

Mengatasi banyak masalah di atas, tetapi menurut saya lebih sulit diadopsi daripada tool serupa. Tidak ada type safety: saya harus membuat wrapper untuk fungsinya agar key yang hilang terdeteksi. Library ini relatif berat (14.3 KB, ~2.8× `next-intlayer`).

</Tab>
<Tab label="next-intl" value="next-intl">

**(Next Intl)** (`next-intl@4.14.2`):

Opsi paling tren dan yang paling sering didorong oleh agen AI, menurut saya secara keliru. Memulainya mudah, tetapi membatasi kebocoran itu rumit: menggabungkan pemuatan dinamis, namespace, dan tipe TypeScript sangat memperlambat pengembangan. `NextIntlClientProvider` dan `useTranslations` berbobot 13.2 KB (~2.6× `next-intlayer`). Dulu library ini memblokir static rendering. Helper `setRequestLocale()` tampaknya mengatasinya untuk file terpusat seperti `en.json`, tetapi static rendering masih rusak ketika konten dibagi menjadi namespace seperti `en/shared.json`.

</Tab>
<Tab label="next-i18next" value="next-i18next">

**(Next I18next)** (`next-i18next@16.3.0`):

Mungkin opsi paling populer, karena termasuk yang pertama, dengan banyak plugin komunitas. Kekurangan utamanya sama dengan `next-intl`, dan `I18nProvider` dengan `useTranslation` berbobot 21.3 KB (~4.1× `next-intlayer`).

Format pesan juga berbeda: `next-intl` menggunakan ICU MessageFormat, sementara `i18next` menggunakan formatnya sendiri.

</Tab>
<Tab label="next-international" value="next-international">

**(Next International)** (`next-international@1.3.1`):

Tidak jauh berbeda dari `next-intl` atau `next-i18next`. Fungsi `scopedT()`, untuk terjemahan satu namespace, praktis tidak berdampak pada ukuran bundle.

</Tab>
<Tab label="lingui" value="lingui">

**(Lingui)** (`@lingui/core@6.6.0`):

Sering dipuji. Menurut saya workflow `lingui extract` / `lingui compile` lebih rumit daripada alternatifnya, tanpa keuntungan yang jelas. Sintaksnya yang tidak konsisten (`t()`, `t''`, `i18n.t()`, `<Trans>`) juga membingungkan AI.

</Tab>
</Tabs>

### 4 - Rekomendasi

<Tabs>

<Tab label="next-translate" value="next-translate">

**(Next Translate)** (`next-translate@3.2.0`):

Rekomendasi utama saya jika Anda menyukai API bergaya `t()`, dan salah satu library paling ringan (3.2 KB). `next-translate-plugin` memuat namespace melalui `getStaticProps`. Mendeklarasikannya per halaman di config lebih mudah dirawat daripada di `next-intl` atau `next-i18next`. Pada versi `3.1.2`, static rendering tidak berfungsi: Next.js beralih ke dynamic rendering.

</Tab>
<Tab label="next-intlayer" value="next-intlayer">

**(Intlayer)** (`next-intlayer@9.5.10`):

Ini solusi saya sendiri, jadi saya tidak akan mengulasnya.

</Tab>
</Tabs>

### Catatan pribadi

Catatan ini bersifat pribadi dan tidak memengaruhi hasil benchmark. Sebagian besar library i18n sepakat pada `const t = useTranslation('xx')` dan `<>{t('xx.xx')}</>`.

Di React, menyisipkan fungsi sebagai `ReactNode`, menurut saya, adalah anti-pattern. Ini menambah kompleksitas yang bisa dihindari dan sedikit eksekusi JavaScript, meskipun hampir tidak terasa.

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apa library i18n terbaik untuk Next.js App Router?">

Tergantung apa yang ingin Anda optimalkan. Dalam laporan Desember 2026, `next-intlayer` dan `next-translate` menghasilkan halaman paling ringan, hanya menambah 1 hingga 2 KB pada aplikasi yang sama tanpa i18n. `next-translate` adalah pilihan bagus untuk API bergaya `t()`. `next-intl` dan `next-i18next` populer, tetapi library-nya sekitar 2,6 dan 4,1 kali lebih berat daripada `next-intlayer`. Perlu dicatat bahwa saya adalah pembuat Intlayer.

</Question>

<Question title="Apa perbedaan antara next-intl dan next-i18next?">

Keduanya menyediakan fungsi `t()` dan bergantung pada namespace yang Anda deklarasikan per halaman untuk membatasi konten yang tidak terpakai. Perbedaan utamanya adalah format pesan dan ukurannya: `next-intl` memakai ICU MessageFormat, sedangkan `next-i18next` memakai format i18next. Provider dan hook-nya berukuran 13,2 KB untuk `next-intl` dan 21,3 KB untuk `next-i18next` dalam benchmark ini.

</Question>

<Question title="Mengapa halaman Next.js saya memuat terjemahan untuk semua bahasa?">

Next.js tidak memperlakukan `locale` sebagai konstanta saat build, bahkan dengan `[locale]/page.tsx` dan `generateStaticParams`, sehingga Webpack atau Turbopack bisa membundel semua bahasa ke setiap halaman. Muat pesan dengan dynamic import untuk locale saat ini, dengan biaya satu request tambahan. Dengan Intlayer, atur `dictionary.importMode` ke `'dynamic'` dan instal `@intlayer/swc`. Lihat [optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md).

</Question>

</FAQ>
