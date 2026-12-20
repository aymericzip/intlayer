---
createdAt: 2026-11-27
updatedAt: 2026-12-01
title: "i18n T3 Code: 370 KB Sebelum Piksel Pertama"
description: "T3 Code menyatakan performa adalah satu hal yang tak pernah dikompromikan. Lalu mereka merilis terjemahan. Saya membongkar bundle produksinya: 370 KB i18n sebelum piksel pertama muncul untuk pengguna Prancis, 63% katalog untuk layar yang belum mereka buka, setiap string dikirim dua kali, 18.000 panggilan ke library, dan sebuah tautan investor yang tak pernah disebut siapa pun."
keywords:
  - T3 Code
  - General Translation
  - gt-react
  - gt-react-native
  - i18next
  - Internasionalisasi
  - i18n
  - Ukuran bundle
  - Blog
slugs:
  - blog
  - t3code-i18n-reverse-engineered
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=F47ebkFwBKE
---

# Kami Membongkar i18n T3 Code: Kualitas Tak Lagi Sekadar Janji

Kurang dari seminggu lalu, semua orang menyoroti telemetri T3 Code ([ringkasan yang bagus di sini](https://news.sulat.com/2026/11/25/t3-code-telemetry/)). T3 Code adalah aplikasi open source milik Theo Browne untuk coding agent. Persoalan telemetri itu tentang data yang keluar dari mesin Anda. Jadi saya ikut menggali kodenya. Tulisan ini membahas data yang masuk.

Pada 12 November, T3 Code me-merge [#31313](https://github.com/pingdotgg/t3code/pull/31313) dan [#33169](https://github.com/pingdotgg/t3code/pull/33169) lalu menjadi multibahasa: web, desktop, dan mobile. Dua minggu kemudian: 10 bahasa dan 10.298 string. Saya membangun bundle produksinya dan membongkarnya.

<iframe title="Kami Membongkar i18n T3 Code: Kualitas Tak Lagi Sekadar Janji" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/F47ebkFwBKE?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Yang diterima pengguna Prancis:

- **370 KB** i18n (gzip) sebelum piksel pertama muncul: runtime 39 KB ditambah katalog 331 KB.
- **Lebih dari separuhnya** untuk layar yang belum mereka buka.
- **Setiap string dua kali**: sekali dalam bahasa Inggris, sekali dalam bahasa Prancis.
- Runtime i18n **38 KB**, dua kali react-i18next, termasuk untuk pengguna berbahasa Inggris.
- Komponen `<T>` yang menelusuri, men-serialisasi, meng-hash, dan membangun ulang JSX-nya saat render: **sekitar 29 kali** biaya JSX biasa. Ditambah **tiga patch tulisan tangan** pada kode terkompilasi library tersebut, dalam dua minggu, untuk menghentikan panggilan lain agar tidak meng-hash dan mem-parse ulang string di setiap render.
- **18.000 panggilan** ke library di seluruh codebase, dikunci oleh hash yang rusak ketika seseorang memperbaiki typo.
- Di mobile, **kesembilan bahasa** ada di setiap instalasi (3,6 MB bytecode). Kurang dramatis, tetapi tetap beban mati.

Theo juga salah satu investor perusahaan di balik library itu. Saya akan membahasnya nanti.

> "Lots of apps have gotten bogged down with bad tech decisions and 'slop'. We have not, and we're proud of the performance of T3 Code."
>
> `AGENTS.md` milik T3 Code, di bagian "Performance without compromise"

[![AGENTS.md milik T3 Code, disorot: "the things we can never compromise on", "2. Performance without compromise", "We have not, and we're proud of the performance of T3 Code", "Make sure all changes are considerate of performance impact"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_performance.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L33)

Itu klaim yang berani untuk ditulis di repo. Performa masuk daftar hal yang "can never compromise on" oleh T3 Code. Jadi saya menganggapnya serius.

Theo juga meninggalkan satu aturan di file yang sama:

[![Catatan dari Theo di AGENTS.md milik T3 Code, disorot: Channel both "measure twice, cut once" and "yagni"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_note_from_theo.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L15)

Ukur dua kali, potong sekali. Maka mari kita ukur.

> **Disclaimer:** Saya membangun [Intlayer](https://intlayer.org), library i18n pesaing. Bacalah tulisan ini sebagai catatan kompetitif, BUKAN ulasan netral.

<TOC/>

## Library yang dipilih T3 Code: GT

T3 Code memilih [General Translation](https://github.com/generaltranslation/gt) (GT): `gt-react` di web dan desktop, `gt-react-native` di mobile.

GT lebih merupakan sebuah perusahaan daripada sebuah library. SDK-nya berlisensi MIT dan gratis. Uangnya ada di terjemahan AI: `gt translate` mengirim string Anda ke server GT dan menyajikannya kembali dari CDN GT. SDK adalah pintu masuknya.

Pitch-nya adalah "tanpa key": teks bahasa Inggris _adalah_ key-nya. Anda membungkus JSX dengan `<T>`, string dengan `gt()`, konstanta dengan `msg()`:

```tsx
const gt = useGT();

<button title={gt("Discard draft")}>…</button>

<T>Clone <Var>{repo}</Var> and bring the local files git does not track.</T>
```

Lalu `gt generate` meng-hash setiap string bahasa Inggris dan menulis satu katalog besar per bahasa, dengan hash tersebut sebagai key:

```json
{
  "6c6e16b9488f8b91": "Faites défiler pour tout lire.",
  "4bcfa3b976a421cf": "Discussion annexe"
}
```

T3 Code sama sekali tidak memakai layanan terjemahan GT. _"There is no GT cloud"_, kata panduan i18n mereka sendiri. Tim menulis terjemahannya langsung ke dalam JSON. Ingat ini untuk bagian tentang lock-in.

## #1 Runtime: 38 KB, semua orang membayar

Runtime dikirim ke setiap pengguna, di setiap pemuatan halaman. Library i18n mendeteksi bahasa, memuat terjemahan yang tepat, melakukan fallback saat ada yang hilang, dan memformat plural, tanggal, serta angka. Library arus utama melakukannya dalam **5 hingga 20 KB gzip**.

GT menaruh tujuh paket di jalur startup T3 Code: **117 KB minified, sekitar 39 KB gzip**. Termasuk untuk pengguna berbahasa Inggris.

| Paket                            | Minified |
| -------------------------------- | -------: |
| `@generaltranslation/react-core` |  23.4 KB |
| `gt-i18n`                        |  23.4 KB |
| `@generaltranslation/icu`        |  20.1 KB |
| `generaltranslation`             |  16.2 KB |
| `@generaltranslation/format`     |  15.9 KB |
| `@generaltranslation/api`        |  12.4 KB |
| `gt-react`                       |   5.7 KB |

`@generaltranslation/api` adalah klien untuk cloud GT, lengkap dengan endpoint-nya. T3 Code tidak memakai cloud itu, tetapi kliennya tetap dikirim saat startup.

Ini runtime terberat di benchmark: dua kali react-i18next, lebih dari sepuluh kali Lingui.

[![Biaya runtime library i18n saja (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_library_size.webp?raw=true)](https://github.com/intlayer-org/benchmark-i18n)

### Teksnya lebih berat daripada library

Library yang lebih besar belum tentu lebih lengkap. Lagi pula, library jarang menjadi bagian yang berat.

Ambil aplikasi apa pun. Library i18n yang umum beratnya sekitar 20 KB. Teks yang tampil di satu halaman, sekitar 30 KB. Sekarang tumpuk teks yang sama untuk setiap bahasa: 30 untuk Inggris, 30 untuk Prancis, 30 untuk Spanyol, dan seterusnya. Tumpukan inilah yang membuat berat.

Di T3 Code, kesenjangannya lebih lebar lagi: 39 KB library melawan 331 KB teks Prancis. Ingat hal ini untuk bagian berikutnya.

### Tim sudah tahu

Tim sudah tahu. PR aslinya menyebut angkanya:

[![PR #31313 T3 Code: "gt-react adds 35.7 kB gzip (109 kB raw) to the startup closure"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_pr_31313_cost.webp?raw=true)](https://github.com/pingdotgg/t3code/pull/31313)

Mereka mengukurnya dan menerimanya. Baiklah. Katalog adalah cerita lain.

## #2 Katalog: 331 KB sebelum piksel pertama

PR yang sama juga mengukur katalognya: _"loaded with a lazy `import()` per locale (3.6 kB each)"_. Benar pada saat itu, ketika hanya halaman pengaturan yang diterjemahkan.

Dua minggu dan 10.000 string kemudian, setiap locale menjadi satu chunk sebesar **705 KB hingga 1,16 MB**. Bahasa Prancis **842 KB mentah, 331 KB gzip**. Anda tak mungkin melewatkannya di bundle analyzer: sepuluh blok raksasa (diberi garis merah) bukan fitur, melainkan bahasa.

![Treemap build web T3 Code, dengan sepuluh katalog bahasa diberi garis tepi](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_gt_treemap.webp?raw=true)

Dan aplikasi tidak akan merender apa pun sampai katalog masuk:

```ts fileName="apps/web/src/main.tsx"
export const startup = Promise.all([
  managedAuthShellModule?.then((module) => module.default) ?? null,
  // Chained so settings have usually hydrated; English resolves without a chunk load.
  router.load().then(whenLocaleReady),
]);
```

Niatnya baik: tak seorang pun ingin melihat kilasan bahasa Inggris. Tetapi sebelum frame pertama, pengguna berbahasa Inggris mengunduh 39 KB i18n. Pengguna Prancis: **370 KB**.

![JavaScript i18n yang diunduh sebelum first paint, aplikasi web (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_first_paint.webp?raw=true)

Itu **+18% JavaScript gzip sebelum frame pertama** untuk pengguna Prancis.

Di desktop, Electron membacanya dari disk, jadi tak ada yang menyadarinya. Di web, semua orang merasakannya: app.t3.codes, ditambah setiap browser yang terhubung ke server T3 lewat Tailscale atau tunnel T3 Connect, yang oleh proyek ini disebut "core to the product". Sering kali dari ponsel, melalui jaringan.

### 63% darinya untuk layar lain

Jadi apa isi 331 KB itu? Saya mencocokkan setiap dari 10.298 entri Prancis dengan chunk JavaScript yang memuat sumber bahasa Inggrisnya:

![Siapa yang membutuhkan 10.298 string dalam katalog Prancis T3 Code?](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_catalog_usage.webp?raw=true)

**Hanya 35% yang dipakai saat startup. 63% untuk layar yang belum Anda buka**: tampilan thread (1.014 string), kontrol tata letak panel (630), pengaturan koneksi (510), dialog "add provider" (392)… Dan 177 string sama sekali tidak dipakai oleh klien.

Agar adil, banyak framework aplikasi memuat awal sebuah halaman begitu Anda mengarahkan kursor ke tautannya. Router T3 Code (TanStack Router, dengan `defaultPreload: "intent"`) melakukannya untuk chunk route, dan sidebar pengaturan memuat awal bagiannya dengan cara yang sama. Jadi bahkan dengan teks per halaman, sebagian akan tetap Anda unduh, tetapi di latar belakang, setelah frame pertama, dan hanya untuk halaman yang Anda arahkan. Di sini, semuanya memblokir first paint.

Itulah jebakan dari satu katalog per bahasa. Ia adalah penyimpanan global raksasa, terhubung ke setiap komponen. Setiap `<T>` dan `gt()` membaca dari objek yang sama, sehingga tak ada halaman yang bisa memuat hanya teksnya sendiri. Untuk menampilkan satu halaman, Anda memuat semuanya.

### Mereka sudah diperingatkan pada bulan Januari

Pada bulan Januari, Theo men-tweet bahwa General Translation membuat internasionalisasi berubah dari "f\*\*\* this" menjadi "trivial". Kami membalas bahwa keajaiban itu ada harganya: file JSON masif, dimuat di setiap halaman.

[![Thread Theo bulan Januari 2026 yang memuji General Translation, balasan kami soal JSON yang dimuat di setiap halaman, dan jawaban GT](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_tweet_thread_jan_2026.webp?raw=true)](https://x.com/aymericzip/status/2008882180194492774)

Jawaban GT: _"Actually this doesn't happen (zero json loads) when you visit English pages, and we put a lot of work into optimizing translated pages too!"_

Nol pemuatan JSON di halaman berbahasa Inggris. Benar. Banyak kerja untuk mengoptimalkan halaman terjemahan? Sepuluh bulan kemudian, pengguna Prancis masih mengunduh 331 KB sebelum piksel pertama.

### Setiap string, dua kali

GT menemukan terjemahan dengan meng-hash bahasa Inggris, saat runtime. Jadi bahasa Inggrisnya juga harus ikut dikirim:

```tsx
// What the component contains (English, inside the JS):
<button>{gt("Discard draft")}</button>

// What the runtime does: hash("Discard draft") → "4bcfa3b9…" → look it up in fr.json
<button>Abandonner le brouillon</button>
```

Pengguna Prancis mengunduh setiap string dua kali: dalam bahasa Inggris di dalam komponen, dalam bahasa Prancis di dalam katalog.

![Konten vs library vs parser ICU, startup web (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_icu_share.webp?raw=true)

**39 KB bahasa Inggris** untuk semua orang saat startup (162 KB mentah). **331 KB bahasa Prancis** di atasnya. Dibandingkan itu, seluruh sisa library hanya 32 KB. Bobotnya ada di konten.

## #3 Di-patch di setiap render

Ukuran bukan satu-satunya biaya. Dua belas hari setelah mengadopsi GT, sebuah PR performa ([#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f), "thread switches paint the timeline in their first frame") harus mem-patch file `dist/` terkompilasi milik GT. Komentar di patch menjelaskan alasannya.

Di `patches/gt-i18n@1.0.40.patch`:

> `// T3 patch: msg() hashes its template on every render; the hash ignores variable values.`

> `// T3 patch: text without ICU syntax formats to itself, so skip parsing it on every render.`

Di `patches/@generaltranslation__format@0.1.9.patch`:

> `// T3 patch: validity is a pure function of the locale and mapping, and useGT asks on every render.`

Sampai T3 Code mem-patch-nya, GT melakukan hashing, parsing, dan validasi di setiap render. (Patch keempat, dari [#38982](https://github.com/pingdotgg/t3code/pull/38982), memperbaiki setter locale `gt-react-native` di Android.)

Patch-patch itu dipaku pada versi yang persis, dan GT merilis dengan cepat: **694 versi `gt-react` sejak Juli 2024**, 20 dalam sebulan terakhir, v12 sudah dalam pra-rilis. Setiap upgrade, seseorang mengerjakannya ulang secara manual.

### Apa yang dilakukan `<T>` saat render

Saat `<T>Clone <Var>{repo}</Var> and bring the local files.</T>` dirender, komponen harus:

<Steps spacing="xs">
<Step number={1} title="Menelusuri">

Menelusuri pohon JSX yang Anda berikan.

</Step>
<Step number={2} title="Men-serialisasi">

Men-serialisasi-nya ke JSON (`["Clone ", { k: "repo" }, …]`).

</Step>
<Step number={3} title="Meng-hash">

Meng-hash JSON itu (kecuali `$_hash` yang sudah dihitung sebelumnya diberikan).

</Step>
<Step number={4} title="Mencari">

Mencari hash tersebut di katalog.

</Step>
<Step number={5} title="Membangun ulang">

Membangun ulang salinan elemen Anda yang sudah diterjemahkan dengan `cloneElement`.

</Step>
</Steps>

Setiap kali children-nya berubah.

Saya membenchmark-nya: 2.000 paragraf dirender dengan `react-dom/server`, hasil Prancis yang sama di kedua cara.

![Merender 2.000 paragraf terjemahan: JSX biasa 1,1 ms vs komponen T 32 ms](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_t_render_cost.webp?raw=true)

Sekitar **16 µs per `<T>`, hampir 30 kali JSX biasa.** Ini tidak katastropik: `<T>` melakukan memoisasi berdasarkan locale, params, dan children, T3 Code dibangun dengan React Compiler yang melewati sebagian pekerjaannya, dan aplikasi tetap bisa dipakai. Ini adalah batas atas: render pertama, atau render ulang saat children berubah.

Intlayer, Paraglide, dan i18next melewatkan pekerjaan ini. Anda mendeklarasikan konten di awal, dan komponen membacanya tanpa menelusuri pohon atau melakukan hashing.

### ICU: sebuah standar, tapi berat

Kenapa perlu parser? Katalog hanyalah JSON: teks, tanpa logika. Harus ada yang mengubah bentuk jamak yang ditulis sebagai `{count, plural, one {# file} other {# files}}` menjadi sesuatu yang bisa dijalankan SDK, sehingga `t.myKey({ count: 2 })` mengembalikan "2 files". Itulah peran parser: menjembatani format pesan dan logika SDK.

Parser di balik pesan-pesan itu adalah ICU MessageFormat. Ya, ICU menjadi standar. Tetapi ia berat: `@generaltranslation/icu` sekitar **7 KB gzip** (20 KB minified) di build T3 Code. Dan ia dirancang untuk Java dan C (ICU4J, ICU4C), bukan untuk aplikasi JavaScript yang mengirim kodenya melintasi jaringan seluruh dunia. Berat, dan belum tentu efisien: karena itu beberapa library lain (i18next, vue-i18n, Paraglide, Intlayer) memilih format pesan mereka sendiri. Saya telah menulis lebih banyak tentang ini:

- [ICU adalah pilihan yang keliru untuk JavaScript sisi klien](https://intlayer.org/blog/why-icu-is-not-made-for-js)

Ketika sebuah tim membutuhkan tiga patch dalam dua minggu untuk menghentikan library i18n-nya membakar CPU, masalahnya ada di desain library itu.

## Mobile: sembilan bahasa di saku Anda (dan itu sebagian besar tidak masalah)

Di mobile, katalog di-"require on demand":

```ts fileName="apps/mobile/src/i18n/I18nProvider.tsx"
// Required on demand: Metro runs every statically imported module at startup, and only one
// locale's catalog is ever used.
const CATALOGS = {
  es: () => require("./translations/es.json"),
  zh: () => require("./translations/zh.json"),
  // …7 more
};
```

`require()` yang lazy menunda kapan katalog itu _dijalankan_, tetapi katalog tetap _dikirim_: Metro tidak memecah kode, jadi kesembilan katalog ada di dalam aplikasi.

![Katalog terjemahan di dalam bundle iOS T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_mobile_catalogs.webp?raw=true)

- **21,7% bundle JavaScript** (4,86 MB dari 22,4 MB) adalah terjemahan.
- Sebagai bytecode Hermes, **+3,61 MB** (28,53 → 32,14 MB). Saya membangunnya dengan dan tanpa untuk memastikan.
- Pengguna berbahasa Inggris tidak membaca satu pun darinya. Yang lain membaca sepersembilan.

Di mobile, ini masalah kecil. Aplikasi dipasang sekali dan semuanya sudah ada di perangkat, jadi tak ada yang memblokir frame pertama, dan berganti bahasa itu instan. Lazy loading per halaman juga tidak banyak mengubah, karena Metro tetap mengirim satu bundle.

Satu-satunya biaya nyata adalah ukuran: 3,6 MB lebih besar di setiap instalasi, dan di setiap pembaruan over-the-air (`expo-updates`, `frequentUpdates: true`). Menjengkelkan, bukan skandal. Banyak aplikasi seluler multibahasa punya masalah yang sama.

Salah satu solusi: **biarkan pengguna mengunduh bahasanya di dalam aplikasi dan menyimpannya secara lokal**.

Lalu ada Hermes, yang tidak punya `Intl.Locale`, `Intl.DisplayNames`, dan `Intl.PluralRules`. GT membutuhkannya, maka masuklah polyfill FormatJS. Runtime ditambah polyfill: **609 KB minified, 178 KB gzip**. `@formatjs/intl-getcanonicallocales` saja 162 KB.

## #4 Terkunci: 18.000 panggilan

### "Tanpa key" bukan berarti tanpa kerja

`<T>` hanya menerjemahkan [teks yang ditulis langsung di antara tag-nya](https://github.com/generaltranslation/gt). Setiap placeholder, label, toast, dan pesan error membutuhkan panggilan fungsinya sendiri:

```tsx
const gt = useGT();
<input placeholder={gt("Search threads")} />
<button aria-label={gt("Close panel")} />
toast(gt("Copied to clipboard"));
throw new Error(msg("Connection lost"));
<T>Clone <Var>{repo}</Var> locally</T>
```

Saya menghitungnya: **18.087 panggilan ke GT di 1.279 file**, tersebar di web (11.576), mobile (4.934), serta paket bersama plus desktop (1.577). Itu **8.954 `gt()`, 6.888 `msg()`, dan 2.245 `<T>`**, ditambah aturan lint khusus untuk menangkap yang terlupakan.

### Perbaiki satu typo, kehilangan sembilan terjemahan

Lalu, pemeliharaan. Panduan i18n T3 Code sendiri punya peringatannya:

> "The English text in the source must not change by one character: the hash is the key, and tests assert on it."

> "A re-export through a local module hides every string behind it, and the next `gt generate` deletes their keys."

Bahasa Inggris adalah key-nya. Perbaiki "recieve", dan hash berubah. Terjemahan Prancis hilang, dan delapan lainnya ikut hilang. Tanpa error atau peringatan: aplikasi fallback ke bahasa Inggris.

### Key mati

Key mati menumpuk juga. CLI memindai seluruh folder, alih-alih mengikuti apa yang diimpor aplikasi. Dua minggu berjalan, **177 entri (1,7%)** milik kode yang tidak pernah dikirim aplikasi web, seperti "Enter a project path." Semua orang mengunduhnya, di setiap bahasa. Saya akan memeriksa lagi enam bulan lagi. Saya berani bertaruh bahwa 5 hingga 10% konten yang dimuat akan menjadi konten yatim.

### Sulit ditinggalkan

Ingat: T3 Code tidak memakai cloud GT. Ia melewatkan satu-satunya hal yang dijual GT. Yang tersisa adalah bagian yang paling tidak dibutuhkan: runtime terberat dalam perbandingan, dibungkus di sekitar **18.000 titik panggilan**.

Dan meninggalkannya tidak akan murah. Katalog dikunci oleh fungsi hash milik GT sendiri, dan kodenya penuh dengan `<T>`, `gt()`, dan `msg()`.

## Ikuti uangnya

Jadi mengapa GT?

Pada bulan Februari, General Translation [mensponsori sebuah video](https://www.youtube.com/watch?v=RYWrK2hsIB8) di kanal Theo ("Never mind (OpenAI won again)", 6 Februari 2026: _"Thank you General Translation for sponsoring!"_).

[![Situs General Translation di segmen sponsor video Theo](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/theo_gt_sponsored_video.webp?raw=true)](https://youtu.be/RYWrK2hsIB8?t=100)

Pada 10 November, GT [mengumumkan pendanaan $27 juta](https://slator.com/general-translation-raises-27-million/) (Seed dan Series A, Series A dipimpin a16z). Enam hari kemudian, mereka mengumumkan di blognya bahwa Paraglide JS "is now part of General Translation". Pengguna Paraglide diarahkan ke jalan yang sama: GT menjanjikan "new, optional paths to GT inference", dan paraglidejs.com kini merekomendasikan GT untuk menerjemahkan pesan.

`gt-react` naik dari 3.300 unduhan mingguan setahun lalu menjadi **443.000** pekan lalu:

[![Unduhan npm mingguan gt-react](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_npm_downloads.webp?raw=true)](https://www.npmjs.com/package/gt-react)

Model bisnisnya? Menjual terjemahan AI. Dan CLI mereka hanya menerima key GT (`GT_API_KEY`). Tidak bisa membawa key OpenAI atau Anthropic sendiri.

Tetapi lihat gambaran besarnya. Dalam dua belas bulan terakhir, react-i18next diunduh hampir **700 juta** kali. `gt-react`: **3,4 juta**. Dua ratus kali lebih sedikit.

![Unduhan npm dalam 12 bulan terakhir](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/i18n_npm_downloads_yearly.webp?raw=true)

Pendanaan adalah taruhan pada layanan terjemahan. Apakah SDK-nya bisa diandalkan adalah pertanyaan yang berbeda. T3 Code adalah jawaban publik terbesar sejauh ini.

Sekarang, bagian yang saya singgung tadi. Pengumuman pendanaan yang sama berterima kasih kepada angel investor GT, dan **Theo Browne** ada dalam daftar. Theo tidak menulis PR yang membawa GT ke T3 Code, seorang anggota tim yang melakukannya, dan postingan itu tidak menyebut kapan ia berinvestasi. Tetapi ini aplikasinya, aturannya ("measure twice"), dan uangnya ada di GT.

Jadi, apakah ada yang mengukurnya dalam skala penuh sebelum merilisnya?

## Haruskah Anda menghindari General Translation?

Kemungkinan besar ya. Melewatkan penamaan key itu menggoda, tetapi di T3 Code tagihannya mencakup:

<AccordionGroup>
<Accordion header="Runtime terberat">

Runtime terberat yang pernah saya ukur: 38 KB gzip, dengan klien cloud yang tidak dipakai aplikasi.

</Accordion>
<Accordion header="Kerja di setiap render">

Hashing dan parsing di setiap render, di-patch manual dalam dua minggu.

</Accordion>
<Accordion header="Katalog yang memblokir first paint">

Katalog 331 KB yang memblokir first paint, sebagian besar untuk layar yang belum Anda buka.

</Accordion>
<Accordion header="Teks dikirim dua kali">

Setiap string dikirim dua kali untuk pengguna non-Inggris.

</Accordion>
<Accordion header="18.000 panggilan manual">

18.000 panggilan manual.

</Accordion>
<Accordion header="Terjemahan hilang karena salah ketik">

Terjemahan yang lenyap karena satu typo.

</Accordion>
<Accordion header="Sulit ditinggalkan">

Codebase yang sulit ditinggalkan, terpateri pada hash GT.

</Accordion>
<Accordion header="Biaya di perangkat mobile">

Di mobile, biaya lebih kecil: +3,6 MB bytecode untuk bahasa yang tidak Anda baca, plus polyfill Intl.

</Accordion>
</AccordionGroup>

GT tidak tak berguna. Melewatkan penamaan key menghemat waktu, ICU adalah standar yang nyata, dan terjemahan terkelola itu praktis jika Anda membelinya. Tetapi GT membuang key dan mempertahankan kerja manual. Sebuah compiler bisa mengekstrak teks itu saat build, dan mengirim ke setiap halaman hanya kontennya sendiri, dalam bahasanya sendiri. Itu memang memakan waktu build. Saya lebih memilih membayar di mesin build daripada di browser setiap pengguna.

Omong-omong, memakai teks sumber sebagai key bukan hal baru. Lingui juga melakukannya, tetapi meng-hash dan mengompilasi saat build, dengan runtime 3,4 KB. GT melakukan pekerjaan itu di browser, saat render.

Ketiga pendekatan berdampingan:

|                      | i18next (+ react-i18next)                         | GT (gt-react)                                           | Intlayer (react-intlayer)                                                                                    |
| -------------------- | ------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Menandai string      | Ganti satu per satu dengan `t("key")`, tulis JSON | Bungkus masing-masing dengan `<T>`, `gt()` atau `msg()` | Tidak perlu apa pun dengan compiler, yang mengekstrak teks JSX biasa saat build. Atau `useIntlayer("key")`   |
| Key                  | Nama yang Anda pilih: `t("thread.scrollHint")`    | Hash dari teks bahasa Inggris                           | Compiler membuatnya dari beberapa kata pertama, dapat diedit setelah compiler menulisnya ke source           |
| Tata letak katalog   | Namespace, yang bisa dimuat per route             | Satu file per locale, dihasilkan oleh CLI               | Satu dictionary per komponen, per locale; yang dipakai bersama dikelompokkan menurut halaman yang memakainya |
| Format pesan         | Sintaks `{{var}}` sendiri, ICU lewat plugin       | ICU MessageFormat, di-parse saat runtime                | Fungsi konten bertipe (`insert`, `enu`, `cond`…), ICU opsional                                               |
| Biaya runtime (gzip) | 18,3 KB                                           | 38,0 KB                                                 | 4,8 KB                                                                                                       |
| Kerja saat render    | Membaca sebuah key                                | Menelusuri, men-serialisasi, dan meng-hash JSX          | Membaca sebuah key                                                                                           |
| Terjemahan otomatis  | Tidak ada bawaan: pakai alat atau TMS apa pun     | Layanan GT                                              | CLI memakai API key provider AI Anda sendiri. Jalankan secara lokal atau di CI                               |
| Kematangan           | Sejak 2012                                        | Muda, didukung vendor terjemahan                        | Sejak 2024                                                                                                   |
| Commit (30 Nov 2026) | 2.804 + 2.085 (dua repo)                          | 4.053 (monorepo `generaltranslation/gt`)                | 8.040 (monorepo `aymericzip/intlayer`)                                                                       |

T3 Code memang mengukur GT. Sekali, pada halaman pengaturan, dengan katalog 3,6 kB. Tak ada yang mengukur lagi setelah seluruh aplikasi diterjemahkan. Pengukuran kedua itulah bagian "measure twice".

## Siapa yang menulis kodenya sekarang?

Panduan T3 Code sendiri mengatakan sebagian besar kontribusi kini berasal dari T3 Code itu sendiri:

> "Of note: Most T3 Code contributions will come from T3 Code itself, often controlled remotely."
>
> `AGENTS.md` milik T3 Code, "A note from Theo"

Artinya coding agent. Apakah tim masih secermat dulu terhadap kodenya, atau kode buatan AI dan uang VC membuat perangkat lunak makin buruk?

Pada 2026, apakah Anda ingin perusahaan yang didukung VC memegang kendali atas terjemahan Anda?

## Aplikasi yang sama, di Intlayer (hasil awal)

Jadi saya memigrasikan aplikasi web T3 Code ke Intlayer, di atas commit yang sama: [`030974a`](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3).

Diukur dengan Intlayer 9.9.4, dalam bahasa Inggris (locale lain belum diisi). Singkatnya:

<AccordionGroup>
<Accordion header="Ukuran runtime">

Runtime 6× lebih ringan dengan Intlayer.

</Accordion>
<Accordion header="i18n sebelum frame pertama">

Sebelum frame pertama, pengguna berbahasa Inggris mengunduh 44 KB i18n dengan Intlayer, dibandingkan 78 KB dengan GT. Pengguna Prancis: tetap 44 KB, dibandingkan 409 KB.

</Accordion>
<Accordion header="Bobot halaman dan waktu render">

Setiap halaman mengunduh lebih sedikit JavaScript (2,0 hingga 2,1 MB, dibandingkan 2,2 MB). Tetapi dalam bahasa Inggris, GT masih merender lebih dulu: layar utama siap dalam 578 ms dibandingkan 948 ms, halaman pengaturan 4 hingga 17% lebih cepat. Dugaan saya: kamus yang dimuat Intlayer saat startup terdiri dari 19 file terpisah, sedangkan bahasa Inggris GT ada langsung di dalam komponen.

</Accordion>
<Accordion header="Waktu build">

Build memakan waktu 33 detik dengan compiler Intlayer, dibandingkan 19 detik dengan GT. Itulah langkah tambahannya: di setiap build, compiler mem-parse setiap komponen, mengekstrak teksnya, dan menyuntikkan panggilan `useIntlayer()`, di memori. (Opsi `compiler.saveComponents` justru menuliskan transformasi itu kembali ke file sumber. Jalankan sekali, atau sesekali saat ada teks baru: komponen diubah secara permanen, dan langkah tambahan itu hilang.)

</Accordion>
</AccordionGroup>

<Columns>
  <Column className="flex flex-col justify-between">

[![Byte i18n sebelum first paint, aplikasi web (gzip): General Translation vs. Intlayer, pengguna Inggris dan Prancis](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_first_paint_by_language.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_Byte i18n sebelum first paint, aplikasi web (gzip)_

  </Column>
  <Column className="flex flex-col justify-between">

[![Treemap build web T3 Code di Intlayer, dengan chunk dictionary yang dimuat saat startup diberi garis tepi](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_intlayer_treemap.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_Intlayer: chunk dictionary yang dimuat saat startup_

  </Column>
</Columns>

> **Catatan:** Angka Prancis untuk Intlayer memakai ulang pengukuran bahasa Inggris. Di Intlayer, bahasa Inggris adalah satu dictionary di antara yang lain, tanpa lapisan terjemahan di atasnya, sehingga pengguna Prancis memuat dictionary Prancis persis seperti pengguna Inggris memuat dictionary Inggris.

## Kesimpulan

Intlayer juga tidak sempurna. Setelah bertahun-tahun ngoprek masalah ini, saya yakin tidak ada cara sempurna untuk melakukan i18n di web per Des 2026. Anda selalu membayar di suatu tempat: lewat request dan pekerjaan tambahan saat runtime, atau lewat waktu build tambahan untuk memproses ulang semuanya. Intlayer kebanyakan membayar di mesin build.

Tapi GT adalah salah satu implementasi terburuk yang pernah saya lihat. GT mengingatkan saya pada [Lingo.dev](https://github.com/lingodotdev/lingo.dev), vendor terjemahan lain dengan SDK buatan AI sebagai pintu masuk. Lingo.dev masih merilis fix, tapi tampaknya mulai meredup: package `lingo.dev` sekarang memperingatkan di setiap eksekusi bahwa package itu sedang digantikan, dan dukungannya berakhir pada akhir 2026.

Agar adil, GT masih muda. Dengan uang baru, dan dengan apa yang sedang diubah AI, SDK-nya bisa membaik. Dari sisi bisnis, $27 juta itu mengesankan, salah satu putaran terbesar di perangkat lokalisasi:

![Putaran pendanaan di perangkat lokalisasi: Smartling $160 juta, Lokalise $50 juta, Weglot €45 juta, Smartcat $43 juta, General Translation $27 juta, Lingo.dev $4,2 juta](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/localization_funding_rounds.webp?raw=true)

Menurut saya GT menaruh uang di atas SDK. Dan menjual terjemahan adalah model bisnis yang aneh saat ini, ketika model AI mana pun bisa menerjemahkan string Anda (sekali lagi, CLI Intlayer berjalan dengan API key provider AI Anda sendiri).

Ya, sebagian artikel ini adalah pesaing yang frustrasi mengkritik library yang salah memahami tantangannya.

Bagian lainnya menyasar Theo, dan bagian itu lebih sulit ditulis. Selama bertahun-tahun dia menjadi panutan saya. Sekarang kami peduli pada hal yang berbeda: dia merilis makin banyak video, mengejar views dan pendapatan makin besar, dan makin kurang memperhatikan kualitas dari apa yang dia rilis. i18n T3 Code adalah contoh paling jelas yang saya temukan.

**Disclaimer:** saya belum pernah memakai aplikasi web GT untuk mengelola terjemahan. Dari luar, aplikasinya terlihat dibuat dengan baik.

## Sumber

- PR T3 Code: [#31313](https://github.com/pingdotgg/t3code/pull/31313) (i18n web), [#33169](https://github.com/pingdotgg/t3code/pull/33169) (i18n mobile), [#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f) (patch GT)
- Dokumentasi T3 Code: [`AGENTS.md`](https://github.com/pingdotgg/t3code/blob/09f27413eb7832f01aba8dfac8cbbf9ae611cfa1/AGENTS.md), `docs/internals/14_i18n.md`, `docs/user/telemetry.md`
- Telemetri: [Ringkasan Sulat](https://news.sulat.com/2026/11/25/t3-code-telemetry/)
- [Kode sumber SDK General Translation](https://github.com/generaltranslation/gt)
- Thread Theo tentang GT dan balasannya, 5–7 Januari 2026 (X)
- Video sponsor: ["Never mind (OpenAI won again)"](https://youtu.be/RYWrK2hsIB8?si=yAXU1jjkDuHzuWuh&t=100), Theo - t3.gg, 2026-02-06
- Pendanaan GT: blog GT, "Raising $27m to localize the world's best companies" (2026-11-10), [Slator](https://slator.com/general-translation-raises-27-million/)
- Unduhan npm: [api.npmjs.org](https://api.npmjs.org/downloads/range/2025-11-27:2026-11-26/gt-react), [gt-react di npm](https://www.npmjs.com/package/gt-react)
- Lingo.dev: pemberitahuan penggantian di [lingodotdev/lingo.dev#2272](https://github.com/lingodotdev/lingo.dev/pull/2272)
- [Benchmark library i18n](https://github.com/intlayer-org/benchmark-i18n)
- [Pengukuran Intlayer pada T3 Code](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)
