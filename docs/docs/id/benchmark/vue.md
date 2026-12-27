---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: Solusi i18n Terbaik untuk Vue di Tahun 2027 - Laporan Benchmark
description: Bandingkan pustaka internasionalisasi (i18n) Vue seperti vue-i18n, fluent-vue, Tolgee, dan Intlayer. Laporan performa mendetail tentang ukuran bundle, kebocoran, dan reaktivitas.
keywords:
  - benchmark
  - i18n
  - intl
  - vue
  - performa
  - intlayer
slugs:
  - doc
  - benchmark
  - vue
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n-vue-template
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "Pembaruan hasil benchmark"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Pembaruan hasil benchmark dan penambahan Tolgee"
  - version: 9.5.1
    date: 2026-09-11
    changes: "Pembaruan hasil benchmark"
  - version: 8.9.8
    date: 2026-05-18
    changes: "Tambahkan perbandingan bintang GitHub"
  - version: 8.7.12
    date: 2026-01-06
    changes: "Inisialisasi benchmark"
---

# Pustaka i18n Vue - Laporan Benchmark 2027

Saya membuat aplikasi Vue yang sama (10 halaman, 10 bahasa) dengan setiap library i18n, lalu mengukur apa yang diunduh browser.

## Daftar Isi

<Toc/>

## Benchmark Interaktif

<I18nBenchmark framework="vite-vue" vertical/>

## Referensi hasil:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_vue.md"
width="100%"
height="600px"
style="border:none;"
/>

- [Lihat data benchmark lengkap](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_vue.md)
- [Lihat repositori benchmark lengkap](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Pendahuluan

Solusi internasionalisasi adalah salah satu dependensi terberat dalam aplikasi Vue. Risiko utamanya adalah mengirimkan konten yang tidak perlu: terjemahan untuk halaman lain dan bahasa lain dalam satu bundle rute.

Seiring berkembangnya aplikasi Anda, masalah tersebut dapat dengan cepat membengkak JavaScript yang dikirim ke klien dan memperlambat navigasi.

Dalam praktiknya, untuk implementasi yang paling tidak dioptimalkan, halaman yang diinternasionalisasi bisa berakhir beberapa kali lebih berat daripada versi tanpa i18n.

Dampak lainnya adalah pada pengalaman pengembang (DX): bagaimana Anda mendeklarasikan konten, tipe data, organisasi namespace, pemuatan dinamis, dan reaktivitas saat bahasa berubah.

> Untuk memahami asal-usul pustaka-pustaka ini, baca sejarah i18n di JavaScript.

- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)

## TL;DR

- **Intlayer** (v9.5.10): library terkecil dalam laporan Desember (5.3 KB gzip), dengan scoping bawaan dan pemuatan dinamis.
- **Tolgee**: Pemuatan dinamis yang efektif tanpa kebocoran lokal dalam mode dinamis, tetapi lebih berat (~2.6× Intlayer) dan tidak memiliki type safety bawaan saat waktu kompilasi.
- **vue-i18n**: Standar industri dengan ekosistem yang kaya, tetapi bisa menjadi jauh lebih berat dan sulit dioptimalkan untuk code-splitting dalam aplikasi besar.
- **fluent-vue**: Organisasi pesan yang inovatif tetapi kurang dalam keamanan tipe (type-safety) dan ternyata merupakan solusi yang sangat berat.

## Uji aplikasi Anda

[Pemindai SEO i18n](https://intlayer.org/i18n-seo-scanner) gratis memeriksa masalah ini di halaman Anda sendiri.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## Masalahnya

Dua tuas sangat penting untuk membatasi biaya aplikasi multibahasa:

- Pisahkan konten berdasarkan halaman / namespace agar Anda tidak memuat seluruh kamus saat tidak dibutuhkan.
- Muat bahasa yang tepat secara dinamis, hanya saat dibutuhkan.

Memahami batasan teknis dari pendekatan ini:

**Pemuatan dinamis**

Tanpa pemuatan dinamis, sebagian besar solusi menyimpan pesan dalam memori sejak render pertama, yang menambah overhead signifikan untuk aplikasi dengan banyak rute dan bahasa.

Dengan pemuatan dinamis, Anda menerima kompromi: JS awal yang lebih sedikit, tetapi terkadang permintaan ekstra saat mengganti bahasa.

**Pemisahan konten (Splitting)**

Sintaks yang dibangun di sekitar `const { t } = useI18n()` + `t('a.b.c')` sangat nyaman tetapi sering kali mendorong penyimpanan objek JSON besar saat runtime. Model tersebut membuat tree-shaking sulit kecuali pustaka menawarkan strategi pemisahan per halaman yang nyata.

## Metodologi Penelitian

Untuk benchmark ini, kami membandingkan pustaka berikut:

- `Base App` (Tanpa pustaka i18n)
- [`vue-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/vue-intlayer/exports.md) (v9.5.10)
- [`@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/vue-i18n.md) (v9.5.10)
- [`vue-i18n`](https://github.com/intlify/vue-i18n) (v11.4.0)
- [`fluent-vue`](https://github.com/fluent-vue/fluent-vue) (v3.8.2)
- [`@tolgee/vue`](https://github.com/tolgee/tolgee-js) (v7.2.0)

Ini versi yang saya ulas. Laporan Desember mengukur versi yang lebih baru.

Framework yang digunakan adalah `Vue` dengan aplikasi multibahasa yang terdiri dari **10 halaman** dan **10 bahasa**.

Kami membandingkan **empat strategi pemuatan**:

| Strategi             | Tanpa namespace (global)                            | Dengan namespace (scoped)                                                        |
| :------------------- | :-------------------------------------------------- | :------------------------------------------------------------------------------- |
| **Pemuatan statis**  | **Static**: Segalanya di memori saat startup.       | **Scoped static**: Dipisah berdasarkan namespace; segalanya dimuat saat startup. |
| **Pemuatan dinamis** | **Dynamic**: Pemuatan sesuai permintaan per bahasa. | **Scoped dynamic**: Pemuatan granular per namespace dan bahasa.                  |

## Ringkasan strategi

- **Static**: Sederhana; tidak ada latensi jaringan setelah pemuatan awal. Kekurangan: ukuran bundle besar.
- **Dynamic**: Mengurangi beban awal (lazy-loading). Ideal bila Anda memiliki banyak bahasa.
- **Scoped static**: Menjaga kode tetap teratur (pemisahan logis) tanpa permintaan jaringan ekstra yang kompleks.
- **Scoped dynamic**: Pendekatan terbaik untuk _code splitting_ dan performa. Meminimalkan memori dengan hanya memuat apa yang dibutuhkan oleh tampilan saat ini dan bahasa yang aktif.

### Apa yang saya ukur:

Setiap halaman dibuka di browser sungguhan, dan ukurannya dalam gzip.

- **Ukuran pustaka internasionalisasi**: Setelah pembundelan, tree-shaking, dan minifikasi, ukuran pustaka i18n adalah ukuran kode provider + composable dalam komponen kosong. Ini tidak termasuk pemuatan file terjemahan.

- **JavaScript per halaman**: Untuk setiap rute benchmark, seberapa banyak skrip yang ditarik browser untuk kunjungan tersebut, dirata-ratakan di seluruh halaman dalam pengujian (dan di seluruh bahasa).

- **Kebocoran dari bahasa lain (Leakage)**: Ini adalah konten dari halaman yang sama tetapi dalam bahasa lain yang akan dimuat secara tidak sengaja di halaman yang sedang diaudit. Konten ini tidak perlu dan harus dihindari (misalnya: konten halaman `/fr/about` dalam bundle halaman `/en/about`).

- **Kebocoran dari rute lain**: Ide yang sama untuk **layar lain** dalam aplikasi: apakah teks mereka ikut terbawa saat Anda hanya membuka satu halaman (misalnya: konten halaman `/en/about` dalam bundle halaman `/en/contact`). Skor tinggi menandakan pemisahan yang lemah atau bundle yang terlalu luas.

- **Ukuran rata-rata bundle komponen**: Potongan UI umum diukur **satu per satu** alih-alih bersembunyi di dalam satu angka aplikasi raksasa. Ini menunjukkan apakah internasionalisasi secara diam-diam membengkakkan komponen sehari-hari. Misalnya, jika komponen Anda merender ulang, ia akan memuat semua data tersebut dari memori. Melampirkan JSON raksasa ke komponen mana pun seperti menghubungkan gudang besar data yang tidak terpakai yang akan memperlambat performa komponen Anda.

- **Responsivitas perpindahan bahasa**: Saya mengganti bahasa menggunakan kontrol aplikasi itu sendiri dan menghitung waktu hingga halaman benar-benar beralih, apa yang akan diperhatikan oleh pengunjung.

- **Pekerjaan rendering setelah perubahan bahasa**: Tindak lanjut yang lebih sempit: seberapa besar upaya antarmuka untuk menggambar ulang untuk bahasa baru setelah perpindahan dimulai. Berguna saat waktu yang "dirasakan" dan biaya framework berbeda.

- **Waktu pemuatan halaman awal**: Dari navigasi hingga browser menganggap halaman dimuat sepenuhnya untuk skenario yang saya uji. Bagus untuk membandingkan cold start.

- **Waktu hidrasi (Hydration)**: Waktu yang dihabiskan klien untuk mengubah HTML server menjadi antarmuka interaktif. Tanda hubung dalam tabel berarti implementasi tersebut tidak memberikan angka hidrasi yang andal dalam benchmark ini.

## Bintang GitHub

Bintang GitHub adalah indikator kuat dari popularitas proyek, kepercayaan komunitas, dan relevansi jangka panjang. Meskipun bukan ukuran langsung dari kualitas teknis, bintang-bintang tersebut mencerminkan berapa banyak pengembang yang menganggap proyek tersebut berguna, mengikuti kemajuannya, dan kemungkinan akan mengadopsinya.

<GithubStars repositories="intlify/vue-i18n,fluent-vue/fluent-vue,tolgee/tolgee-js,aymericzip/intlayer" />

## Aktivitas commit

Bintang menunjukkan popularitas. Commit menunjukkan seberapa banyak kerja yang masuk ke sebuah proyek. Saat tulisan ini dibuat, Intlayer memiliki sekitar 8.700 commit, lebih banyak dari sebagian besar library yang dibandingkan di sini, dan sekitar 5 kali lebih banyak dari `next-intl` atau `next-i18next`.

<GithubCommits repositories="intlify/vue-i18n,fluent-vue/fluent-vue,tolgee/tolgee-js,aymericzip/intlayer" />

> Intlayer adalah monorepo, jadi jumlah ini mencakup setiap paket framework, CLI, dan dokumentasi. Baca commit sebagai sinyal aktivitas, bukan kualitas.

## Unduhan npm

<NpmDownloads packages="vue-i18n,fluent-vue,@tolgee/vue,vue-intlayer" period="last-6-months" />

Jumlah unduhan menghargai solusi yang paling lama, bukan yang terbaik. Library yang dirilis bertahun-tahun lalu masih diinstal oleh setiap proyek yang memilihnya saat itu, oleh setiap eksekusi CI, dan oleh setiap paket yang bergantung padanya. Angka ini lebih mengukur inersia daripada pilihan baru.

Asisten AI memperkuat efek ini. `next-intl`, `i18next`, dan `vue-i18n` ada di mana-mana dalam kode yang menjadi data latih mereka, sehingga mereka menyarankannya secara default tanpa membandingkan alternatif. Setiap saran menambah unduhan, yang kemudian mendorong saran berikutnya. Bandingkan berdasarkan benchmark, bukan jumlah unduhan.

## Hasil secara mendetail

### 1 - Solusi yang harus dihindari

> Tidak ada solusi yang jelas untuk dihindari dalam ekosistem Vue.

### 2 - Solusi yang dapat diterima

<Tabs>

<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/vue@7.2.0`):

`Tolgee` mengatasi banyak masalah yang disebutkan sebelumnya, menawarkan pemuatan dinamis yang berhasil menghilangkan kebocoran lokal (mengurangi JS halaman menjadi sekitar 60.8kb; kebocoran halaman tetap 90%). Namun, ia tidak menyediakan keamanan tipe bawaan saat waktu kompilasi untuk kunci, sehingga menyulitkan pendeteksian kunci yang hilang. Selain itu, ukuran pustaka relatif berat (~13.7kb, yaitu sekitar 2.6× `vue-intlayer`).

</Tab>
<Tab label="vue-i18n" value="vue-i18n">

**(vue-i18n)** (`vue-i18n@11.4.0`):

- **vue-i18n** tanpa keraguan adalah pustaka i18n yang paling banyak digunakan untuk Vue, ia memiliki banyak fitur dan ekosistem yang besar. Namun di balik layar solusinya cukup berat. Meskipun vue-i18n mengintegrasikan lazy loading untuk pesan, ia melewatkan fitur scoping. Dalam kasus aplikasi Vue SPA klasik tidak ada masalah, tetapi untuk aplikasi Nuxt, menggunakan @nuxt/i18n, hal itu menyebabkan penyertaan pesan dari semua halaman ke dalam satu halaman. Untuk aplikasi Nuxt besar yang mencakup lebih dari 10 halaman, ini bisa menjadi sangat bermasalah.

Paketnya sangat berat (~27.3 kb, yang mana sekitar 5.2× `vue-intlayer`).

</Tab>
<Tab label="fluent-vue" value="fluent-vue">

**(fluent-vue)** (`fluent-vue@3.8.2`):

- **fluent-vue** menawarkan satu upaya inovasi melalui format .ftl. Organisasi pesan sangat bagus, lebih mudah untuk memulai. Namun dalam praktiknya, kurangnya keamanan tipe meningkatkan risiko kesalahan dan dapat dengan cepat memakan waktu untuk proses debug. Selain itu, solusi tersebut memuat pesan menggunakan plugin vite yang memaksa pemuatan semua konten dalam semua bahasa ke setiap halaman. Selain itu, ini adalah solusi yang sangat berat (~29.5kb, yang mana sekitar 5.6× `vue-intlayer`).

</Tab>
</Tabs>

### 3 - Rekomendasi

<Tabs>

<Tab label="vue-intlayer" value="vue-intlayer">

**(Intlayer)** (`vue-intlayer@9.5.10`):

Saya tidak akan menilai `vue-intlayer` secara pribadi demi objektivitas, karena ini adalah solusi saya sendiri.

</Tab>
</Tabs>

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apa library i18n terbaik untuk Vue 3?">

`vue-i18n` adalah opsi yang paling banyak dipakai, dengan banyak fitur dan ekosistem besar, tetapi library-nya berukuran sekitar 27,3 KB dalam benchmark ini. `vue-intlayer` paling ringan, sekitar 5,3 KB, dengan konten per komponen dan dynamic loading bawaan. Tolgee, sekitar 13,7 KB, cocok untuk tim yang menginginkan platform terjemahan. Perlu dicatat bahwa saya adalah pembuat Intlayer.

</Question>

<Question title="Bagaimana cara mengurangi ukuran bundle vue-i18n?">

Lazy load pesan per locale, sehingga pengunjung tidak mengunduh semua bahasa. `vue-i18n` tidak membatasi pesan per komponen, jadi memisahkannya per halaman menjadi tanggung jawab Anda, terutama di Nuxt, di mana pesan halaman bisa berakhir dalam satu file. Untuk mempertahankan API `vue-i18n` sambil beralih ke dictionary Intlayer, gunakan [adapter `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/vue-i18n.md).

</Question>

<Question title="Apakah lazy loading terjemahan di Vue menghapus semua konten yang tidak terpakai?">

Tidak. Memuat satu locale pada satu waktu menghapus bahasa lain, tetapi file tersebut masih bisa menyimpan teks semua halaman. Dalam benchmark ini, dynamic loading Tolgee menghilangkan locale leakage dan menurunkan JavaScript halaman menjadi sekitar 60,8 KB, namun page leakage 90% masih tersisa. Menghilangkan keduanya memerlukan pemisahan konten per halaman atau komponen dan memuatnya per locale.

</Question>

</FAQ>
