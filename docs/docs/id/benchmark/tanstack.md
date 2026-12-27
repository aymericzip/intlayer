---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: "Solusi i18n terbaik untuk TanStack Start: benchmark 2027"
description: Bandingkan library internasionalisasi TanStack Start seperti react-i18next, use-intl, dan Intlayer. Laporan performa terperinci tentang ukuran bundle, kebocoran, dan reaktivitas.
keywords:
  - benchmark
  - i18n
  - intl
  - tanstack
  - performa
  - intlayer
slugs:
  - doc
  - benchmark
  - tanstack
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n-tanstack-start-template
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

# Library i18n TanStack Start - Laporan Benchmark 2027

Saya membuat aplikasi TanStack Start yang sama (10 halaman, 10 bahasa) dengan setiap library i18n, lalu mengukur apa yang diunduh browser.

## Daftar Isi

<Toc/>

## Benchmark Interaktif

<I18nBenchmark framework="tanstack" vertical/>

## Referensi hasil:

<ClickToOpenIframe
  src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-tanstack.md"
  width="100%"
  height="600px"
  style="border:none;"
/>

- [Lihat data benchmark lengkap](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-tanstack.md)
- [Lihat repositori benchmark lengkap](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Pendahuluan

Solusi internasionalisasi adalah salah satu dependensi terberat dalam aplikasi React. Pada TanStack Start, risiko utamanya adalah mengirimkan konten yang tidak perlu: terjemahan untuk halaman lain dan lokal lain dalam bundle rute tunggal.

Seiring berkembangnya aplikasi Anda, masalah tersebut dapat dengan cepat meledakkan JavaScript yang dikirim ke klien dan memperlambat navigasi.

Pada setup yang paling tidak dioptimalkan, halaman yang diinternasionalisasi lebih dari dua kali lebih berat daripada tanpa i18n.

Dampak lainnya adalah pada pengalaman pengembang (DX): bagaimana Anda mendeklarasikan konten, tipe, organisasi namespace, pemuatan dinamis, dan reaktivitas saat lokal berubah.

> Untuk memahami asal-usul pustaka-pustaka ini, baca sejarah i18n di JavaScript.

- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)

## TL;DR

- **Intlayer** (v9.5.10): performa terbaik di TanStack Start, dan halaman paling ringan (127,8 KB) dengan fitur setara, tanpa kebocoran dari halaman atau locale lain. Tiga setup yang lebih ringan kurang lengkap atau ada harga yang dibayar di sisi lain: `lingo.dev` melewatkan hampir 40% konten, `wuchale` masih mengirim konten halaman lain, dan `lingui` butuh 42,1 ms untuk berganti bahasa, dibandingkan 6,0 ms.
- **react-i18next** & **use-intl**: Alternatif matang dengan ekosistem besar, tetapi secara signifikan lebih berat dan lebih kompleks untuk dioptimalkan.
- **Paraglide**: Ide tree-shaking inovatif yang tidak berjalan dalam praktiknya. DX yang kompleks dan overhead reaktivitas di TanStack Start.
- **Hindari**: **General Translation (GT)** dan **Lingo.dev** karena masalah performa yang serius, batas kuota AI, dan vendor lock-in.

![JavaScript yang diunduh per halaman dengan 13 setup i18n TanStack Start, static dan scoped dynamic: dari 120.8 KB dengan lingo.dev hingga 199.3 KB dengan @intlayer/use-intl, dibandingkan 117.3 KB tanpa i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_tanstack.svg?raw=true)

## Uji aplikasi Anda

[Pemindai SEO i18n](https://intlayer.org/i18n-seo-scanner) gratis memeriksa masalah ini di halaman Anda sendiri.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## Masalah

Dua pengungkit sangat penting untuk membatasi biaya aplikasi multibahasa:

- Memisahkan konten per halaman / namespace sehingga Anda tidak memuat seluruh kamus saat tidak membutuhkannya.
- Memuat lokal yang tepat secara dinamis, hanya saat dibutuhkan.

Memahami batasan teknis dari pendekatan ini:

**Pemuatan dinamis**

Tanpa pemuatan dinamis, sebagian besar solusi menyimpan pesan dalam memori sejak render pertama, yang menambah overhead signifikan untuk aplikasi dengan banyak rute dan lokal.

Dengan pemuatan dinamis, Anda menerima trade-off: JS awal yang lebih sedikit, tetapi terkadang permintaan ekstra saat mengganti bahasa.

**Pemisahan konten (Content splitting)**

Sintaksis yang dibangun di sekitar `const t = useTranslation()` + `t('a.b.c')` sangat nyaman tetapi seringkali mendorong penyimpanan objek JSON besar pada saat runtime. Model tersebut membuat tree-shaking sulit kecuali library menawarkan strategi pemisahan per halaman yang nyata.

## Metodologi

Untuk benchmark ini, kami membandingkan library berikut:

- `Base App` (Tanpa library i18n)
- [`react-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/react-intlayer/exports.md) (v9.5.10)
- [`@intlayer/use-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/next-intl.md) (v9.5.10)
- [`@intlayer/lingui`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/lingui.md) (v9.5.10)
- [`@intlayer/react-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/react-i18next.md) (v9.5.10)
- [`react-i18next`](https://github.com/i18next/react-i18next) (v17.0.13)
- [`use-intl`](https://github.com/amannn/next-intl/tree/main/packages/use-intl) (v4.14.2)
- [`@lingui/core`](https://github.com/lingui/js-lingui) (v6.6.0)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.15.1)
- [`@tolgee/react`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`react-intl`](https://github.com/formatjs/formatjs) (v10.1.26)
- [`wuchale`](https://github.com/wuchalejs/wuchale) (v0.26.6)
- [`gt-react`](https://github.com/generaltranslation/gt) (v10.18.3)
- [`lingo.dev`](https://github.com/lingodotdev/lingo.dev) (v0.138.7)

Ini versi yang saya ulas. Laporan Desember mengukur versi yang lebih baru.

Framework yang digunakan adalah `TanStack Start` dengan aplikasi multibahasa yang terdiri dari **10 halaman** dan **10 bahasa**.

Kami membandingkan **empat strategi pemuatan**:

| Strategi             | Tanpa namespace (global)                     | Dengan namespace (terlingkup/scoped)                                    |
| :------------------- | :------------------------------------------- | :---------------------------------------------------------------------- |
| **Pemuatu statis**   | **Static**: Semuanya di memori saat startup. | **Scoped static**: Dipisah per namespace; semuanya dimuat saat startup. |
| **Pemuatan dinamis** | **Dynamic**: Pemuatan on-demand per lokal.   | **Scoped dynamic**: Pemuatan granular per namespace dan lokal.          |

## Ringkasan strategi

- **Static**: Sederhana; tidak ada latensi jaringan setelah pemuatan awal. Kekurangannya: ukuran bundle yang besar.
- **Dynamic**: Mengurangi beban awal (lazy-loading). Ideal bila Anda memiliki banyak lokal.
- **Scoped static**: Menjaga kode tetap teratur (pemisahan logis) tanpa permintaan jaringan ekstra yang kompleks.
- **Scoped dynamic**: Pendekatan terbaik untuk _code splitting_ dan performa. Meminimalkan memori dengan memuat hanya apa yang dibutuhkan tampilan saat ini dan lokal yang aktif.

### Apa yang saya ukur:

Setiap halaman dibuka di browser sungguhan, dan ukurannya dalam gzip.

- **Ukuran library internasionalisasi**: Setelah pemaketan, tree-shaking, dan minifikasi, ukuran library i18n adalah ukuran kode provider (misalnya `NextIntlClientProvider`) + hook (misalnya `useTranslations`) dalam komponen kosong. Ini tidak termasuk pemuatan file terjemahan.

- **JavaScript per halaman**: Untuk setiap rute benchmark, berapa banyak skrip yang ditarik browser untuk kunjungan tersebut, dirata-ratakan di seluruh halaman dalam suite (dan di seluruh lokal di mana laporan menggabungkannya).

- **Leakage dari locale lain**: Ini adalah konten halaman yang sama tetapi dalam bahasa lain yang akan dimuat secara tidak sengaja di halaman yang diaudit. Konten ini tidak perlu dan harus dihindari. (misalnya konten halaman `/fr/about` dalam bundle halaman `/en/about`)

- **Leakage dari rute lain**: Ide yang sama untuk **layar lain** di aplikasi: apakah copy mereka berjalan ketika Anda hanya membuka satu halaman. (misalnya konten halaman `/en/about` dalam bundle halaman `/en/contact`). Skor tinggi mengisyaratkan pemisahan yang lemah atau bundle yang terlalu luas.

- **Ukuran bundle komponen rata-rata**: Piece UI umum diukur **satu per satu** daripada bersembunyi di dalam satu angka aplikasi raksasa. Ini menunjukkan apakah internationalization secara diam-diam menginflasi komponen sehari-hari. Misalnya, jika komponen Anda merender ulang, akan memuat semua data itu dari memori. Melampirkan JSON besar ke komponen apa pun seperti menghubungkan toko besar data yang tidak digunakan yang akan memperlambat performa komponen Anda.

- **Responsivitas switch bahasa**: Saya membalik bahasa menggunakan kontrol aplikasi sendiri dan mengukur berapa lama hingga halaman telah jelas berubah, apa yang akan diperhatikan pengunjung, bukan langkah mikro lab.

- **Rendering work setelah perubahan bahasa**: Follow-up yang lebih sempit: berapa banyak effort yang dibutuhkan interface untuk mengecat ulang untuk bahasa baru setelah switch sedang berlangsung. Berguna ketika waktu "felt" dan biaya framework berbeda.

- **Waktu loading halaman awal**: Dari navigasi ke browser yang menganggap halaman sepenuhnya dimuat untuk skenario yang saya uji. Bagus untuk membandingkan cold starts.

- **Hydration time**: Ketika aplikasi memamerkannya, berapa lama klien menghabiskan waktu mengubah server HTML menjadi sesuatu yang benar-benar bisa Anda klik. Dash dalam tabel berarti implementasi itu tidak memberikan angka hydration yang dapat diandalkan dalam benchmark ini.

## Bintang GitHub

Bintang GitHub adalah indikator kuat dari popularitas proyek, kepercayaan komunitas, dan relevansi jangka panjang. Meskipun bukan ukuran langsung dari kualitas teknis, bintang-bintang tersebut mencerminkan berapa banyak pengembang yang menganggap proyek tersebut berguna, mengikuti kemajuannya, dan kemungkinan akan mengadopsinya.

<GithubStars repositories="formatjs/formatjs,i18next/react-i18next,lingui/js-lingui,amannn/next-intl,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

## Aktivitas commit

Bintang menunjukkan popularitas. Commit menunjukkan seberapa banyak kerja yang masuk ke sebuah proyek. Saat tulisan ini dibuat, Intlayer memiliki sekitar 8.700 commit, lebih banyak dari sebagian besar library yang dibandingkan di sini, dan sekitar 5 kali lebih banyak dari `next-intl` atau `next-i18next`.

<GithubCommits repositories="formatjs/formatjs,i18next/react-i18next,lingui/js-lingui,amannn/next-intl,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

> Intlayer adalah monorepo, jadi jumlah ini mencakup setiap paket framework, CLI, dan dokumentasi. Baca commit sebagai sinyal aktivitas, bukan kualitas.

## Unduhan npm

<NpmDownloads packages="react-intl,react-i18next,@lingui/react,use-intl,@inlang/paraglide-js,@tolgee/react,gt-react,lingo.dev,wuchale,react-intlayer" period="last-6-months" />

Jumlah unduhan menghargai solusi yang paling lama, bukan yang terbaik. Library yang dirilis bertahun-tahun lalu masih diinstal oleh setiap proyek yang memilihnya saat itu, oleh setiap eksekusi CI, dan oleh setiap paket yang bergantung padanya. Angka ini lebih mengukur inersia daripada pilihan baru.

Asisten AI memperkuat efek ini. `next-intl`, `i18next`, dan `vue-i18n` ada di mana-mana dalam kode yang menjadi data latih mereka, sehingga mereka menyarankannya secara default tanpa membandingkan alternatif. Setiap saran menambah unduhan, yang kemudian mendorong saran berikutnya. Bandingkan berdasarkan benchmark, bukan jumlah unduhan.

## Hasil secara terperinci

### 1 - Solusi yang harus dihindari

Beberapa solusi, seperti `gt-react` atau `lingo.dev`, jelas merupakan solusi yang sebaiknya dihindari. Mereka menggabungkan ketergantungan pada vendor (vendor lock-in) dengan pengotoran basis kode Anda. Lebih buruk lagi: meskipun menghabiskan banyak waktu mencoba menerapkannya, saya tidak pernah berhasil membuatnya bekerja dengan benar di TanStack Start (mirip dengan Next.js dengan `gt-next`).

Masalah yang ditemui:

<Tabs>

<Tab label="gt-react" value="gt-react">

**(General Translation)** (`gt-react@10.18.3`):

- Ia menambahkan sekitar 64 KB ke halaman 117 KB (pemuatan statis), sekitar 3.6× dari 18 KB yang ditambahkan `react-intlayer`. Ada masalah kualitas serius dari sisi developer experience.
- `Quota Exceeded, please upgrade your plan` pada build pertama dengan General Translation.
- Terjemahan tidak dirender; saya mendapatkan error `Error: <T> used on the client-side outside of <GTProvider>`, yang tampaknya merupakan bug pada library tersebut.
- Saat menerapkan **gt-tanstack-start-react**, saya juga menemukan [masalah](https://github.com/generaltranslation/gt/issues/1210#event-24510646961) dengan library tersebut: `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`, yang membuat aplikasi rusak. Setelah melaporkan masalah ini, pengelola memperbaikinya dalam waktu 24 jam.
- Library ini menggunakan anti-pattern melalui fungsi `initializeGT()`, yang memblokir bundle dari tree-shaking secara bersih.

</Tab>
<Tab label="lingo.dev" value="lingo.dev">

**(Lingo.dev)** (`lingo.dev@0.138.7`):

- Kuota AI terlampaui (atau memblokir dependensi server), membuat build / produksi berisiko tanpa membayar.
- Kompilator melewatkan hampir 40% konten yang diterjemahkan. Saya harus menulis ulang semua `.map` menjadi blok komponen datar agar dapat berfungsi.
- CLI mereka penuh bug dan sering mereset file config tanpa alasan.
- Saat build, library ini menghapus total JSON yang dihasilkan ketika ada konten baru ditambahkan. Akibatnya, Anda bisa berakhir dengan hanya beberapa kunci yang menghapus ratusan kunci yang ada.
- Saya menemui masalah reaktivitas dengan library tersebut di TanStack Start: saat lokal berubah saya harus memaksa perenderan ulang provider agar berfungsi.

</Tab>
</Tabs>

### 2 - Solusi eksperimental

<Tabs>

<Tab label="wuchale" value="wuchale">

**(Wuchale)** (`wuchale@0.26.6`):

Ide di balik `Wuchale` menarik tetapi belum menjadi solusi yang layak. Saya menemui masalah reaktivitas dengan library tersebut dan harus memaksa perenderan ulang provider untuk menjalankan aplikasi di TanStack Start. Dokumentasinya juga cukup tidak jelas, yang membuat adopsi lebih sulit.

</Tab>
</Tabs>

### 3 - Solusi yang dapat diterima

<Tabs>

<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.15.1`):

`Paraglide` menawarkan pendekatan yang inovatif dan terencana dengan baik. Meskipun demikian, dalam benchmark ini tree-shaking yang diiklankan perusahaan mereka tidak berfungsi untuk implementasi Next.js saya atau untuk TanStack Start. Alur kerja dan DX-nya juga lebih kompleks daripada opsi lainnya. Secara pribadi saya bukan penggemar keharusan untuk membuat ulang file JS sebelum setiap push, yang menciptakan risiko konflik merge yang konstan bagi pengembang melalui PR.
Tidak ada store (seperti React context) untuk locale saat ini. Setiap node membacanya dari cookie atau localStorage, pekerjaan tidak perlu yang merugikan reaktivitas komponen.

> Catatan tentang paraglide: solusi ini menyuntikkan kode ke dalam basis kode Anda untuk impor; akibatnya, metrik 'lib size' dalam laporan benchmark hampir 0. Pembuatan kode (Code generation) adalah hal yang baik, karena fungsi yang digunakan hanya akan menyertakan logika yang diperlukan (awalan di mana-mana vs tanpa awalan, cookie vs penyimpanan, dll.). Sebagai perbandingan, Intlayer melakukan pemfilteran ini melalui injeksi variabel lingkungan dalam build untuk memaksa pemaket (bundler) melakukan tree-shake pada konten tergantung pada logikanya. Berkat ini, paraglide dan intlayer akhirnya menjadi solusi yang 2.7 hingga 12 kali lebih ringan daripada react-i18next atau use-intl.

</Tab>
<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/react@7.2.0`):

`Tolgee` mengatasi banyak masalah yang disebutkan sebelumnya. Saya merasa lebih sulit untuk memulai adopsi Tolgee dibandingkan alat lain dengan pendekatan serupa. Ia tidak memberikan type safety, yang juga membuat pendeteksian kunci yang hilang saat compile time jauh lebih sulit. Saya harus membungkus API Tolgee dengan API saya sendiri untuk menambahkan deteksi kunci yang hilang.

Package ini cukup berat (~13.8 kb, yang merupakan lebih dari 2.9× `react-intlayer`).

Pada TanStack Start saya juga memiliki masalah reaktivitas: saat lokal berubah, saya harus memaksa provider untuk me-render ulang dan berlangganan ke event perubahan lokal sehingga pemuatan dalam bahasa lain berperilaku dengan benar.

</Tab>
<Tab label="use-intl" value="use-intl">

**(use-intl)** (`use-intl@4.14.2`):

`use-intl` adalah bagian "intl" paling modis di ekosistem React (keluarga yang sama dengan `next-intl`) dan sering didorong oleh agen AI, tetapi menurut pandangan saya itu salah dalam pengaturan yang mementingkan performa. Memulainya cukup sederhana. Dalam praktiknya, proses untuk mengoptimalkan dan membatasi kebocoran cukup kompleks. Demikian juga, menggabungkan pemuatan dinamis + namespacing + tipe TypeScript sangat memperlambat pengembangan. Package ini juga cukup berat (~13.0 kb, sekitar 2.7× `react-intlayer`).

Pada TanStack Start Anda menghindari jebakan khusus Next.js (`setRequestLocale`, rendering statis), tetapi masalah intinya sama: tanpa disiplin yang ketat, bundle dengan cepat membawa terlalu banyak pesan dan pemeliharaan namespace per rute menjadi menyakitkan.

</Tab>
<Tab label="react-i18next" value="react-i18next">

**(react-i18next)** (`react-i18next@17.0.13`):

`react-i18next` mungkin adalah opsi yang paling populer karena merupakan salah satu yang pertama melayani kebutuhan i18n aplikasi JavaScript. Ia juga memiliki serangkaian plugin komunitas yang luas untuk masalah tertentu.

Namun, ia memiliki kelemahan utama yang sama dengan stack yang dibangun di atas `t('a.b.c')`: optimasi dimungkinkan tetapi sangat memakan waktu, dan proyek besar berisiko jatuh ke dalam praktik buruk (namespace + pemuatan dinamis + tipe).

Paket ini sangat berat (~20.0kb, yang merupakan sekitar 4.2× `react-intlayer`).

Format pesan juga berbeda: `use-intl` menggunakan ICU MessageFormat, sementara `i18next` menggunakan formatnya sendiri-yang memperumit tooling atau migrasi jika Anda mencampurnya.

</Tab>
<Tab label="lingui" value="lingui">

**(Lingui)** (`@lingui/core@6.6.0`):

`Lingui` sering dipuji. Secara pribadi saya merasa alur kerja di sekitar `lingui extract` / `lingui compile` lebih kompleks daripada pendekatan lain, tanpa keunggulan yang jelas dalam benchmark TanStack Start ini. Saya juga menyadari sintaksis yang tidak konsisten yang membingungkan AI (misalnya `t()`, `t''`, `i18n.t()`, `<Trans>`).

</Tab>
<Tab label="react-intl" value="react-intl">

**(react-intl)** (`react-intl@10.1.26`):

`react-intl` adalah implementasi performa dari tim Format.js. DX-nya tetap verbose: `const intl = useIntl()` + `intl.formatMessage({ id: "xx.xx" })` menambah kompleksitas, kerja JavaScript ekstra, dan mengikat instance i18n global ke banyak node di tree React.

Package juga cukup berat (~15.8kb, yang sekitar 3.3× `react-intlayer`).

</Tab>
</Tabs>

### 4 - Rekomendasi

Benchmark TanStack Start ini tidak memiliki padanan langsung untuk `next-translate` (plugin Next.js + `getStaticProps`). Bagi tim yang benar-benar menginginkan API `t()` dengan ekosistem yang matang, `react-i18next` dan `use-intl` tetap menjadi pilihan yang "masuk akal", tetapi bersiaplah untuk menghabiskan banyak waktu mengoptimalkan untuk menghindari kebocoran.

<Tabs>

<Tab label="react-intlayer" value="react-intlayer">

**(Intlayer)** (`react-intlayer@9.5.10`):

Saya tidak akan secara pribadi menilai `react-intlayer` demi objektivitas, karena itu adalah solusi saya sendiri.

</Tab>
</Tabs>

### Catatan pribadi

Catatan ini bersifat pribadi dan tidak memengaruhi hasil benchmark. Namun, di dunia i18n Anda sering melihat konsensus seputar pola seperti `const t = useTranslation('xx')` + `<>{t('xx.xx')}</>` untuk konten terjemahan.

Dalam aplikasi React, menyuntikkan fungsi sebagai `ReactNode` adalah, dalam pandangan saya, sebuah anti-pattern. Ini juga menambah kompleksitas yang dapat dihindari dan overhead eksekusi JavaScript (meskipun hampir tidak terlihat).

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Library i18n mana yang sebaiknya saya gunakan dengan TanStack Start?">

Dalam laporan Desember 2026, dengan konten yang dipisah per halaman dan per bahasa, halaman berukuran 127,8 KB dengan `react-intlayer`, 130,5 KB dengan `use-intl`, dan 137,0 KB dengan `react-i18next`, dibandingkan 117,3 KB tanpa i18n. `react-i18next` dan `use-intl` adalah pilihan matang dengan ekosistem besar, tetapi butuh lebih banyak usaha untuk dioptimalkan. `react-intlayer` adalah library saya sendiri, jadi pertimbangkan rekomendasi saya sesuai dengan itu.

</Question>

<Question title="Apa perbedaan antara react-i18next dan use-intl di TanStack Start?">

`use-intl` memakai ICU MessageFormat, sedangkan `react-i18next` memakai format i18next, dan ini penting jika Anda bermigrasi di antara keduanya. `use-intl` juga lebih ringan: sekitar 13,0 KB dibandingkan 20,0 KB untuk library-nya. Keduanya memakai fungsi `t()` dan membutuhkan namespace serta dynamic loading, yang dipelihara manual, agar halaman dan locale lain tidak masuk ke bundle sebuah route.

</Question>

<Question title="Bagaimana cara lazy load terjemahan per locale di TanStack Start?">

Dengan Intlayer, atur `dictionary.importMode` ke `'dynamic'` di `intlayer.config.ts`. Setiap dictionary kemudian dimuat hanya untuk locale saat ini. Dengan library bergaya `t()`, pisahkan pesan menjadi satu file per locale dan namespace, lalu import secara dinamis untuk setiap route.

```ts
dictionary: {
  importMode: "dynamic";
}
```

Lihat [optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md).

</Question>

</FAQ>
