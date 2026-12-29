---
createdAt: 2025-01-16
updatedAt: 2026-12-29
priority: 9
title: "Arti i18n: Apa Itu Internasionalisasi? (vs l10n)"
description: "i18n adalah singkatan dari internationalization: i, 18 huruf, n. Cakupannya, bedanya dengan l10n, g11n dan t9n, contoh kode dan jebakan yang umum."
keywords:
  - arti i18n
  - kepanjangan i18n
  - apa itu i18n
  - i18n
  - i18n vs l10n
  - l10n
  - internasionalisasi
  - lokalisasi
  - blog
  - pengembangan web
  - multibahasa
  - JavaScript
slugs:
  - blog
  - what-is-internationalization
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us
---

# Arti i18n: apa itu internasionalisasi dan bedanya dengan l10n

**i18n** adalah singkatan dari internationalization (internasionalisasi): huruf pertama i, huruf terakhir n, dan 18 huruf di antaranya. Artinya membangun software agar bisa disesuaikan dengan bahasa dan wilayah mana pun (teks, tanggal, angka, mata uang, arah teks) tanpa mengubah kodenya.

<iframe title="Semua tentang i18n: Panduan lengkap internasionalisasi web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Daftar Isi

<TOC/>

## Apa arti i18n?

"i18n" adalah numeronim: kata yang dipendekkan menjadi huruf pertamanya, jumlah huruf yang dihilangkan, dan huruf terakhirnya. Developer memakainya karena kata lengkapnya panjang untuk diketik. Contoh lain yang umum adalah l10n (localization) dan a11y (accessibility).

Dalam praktiknya, aplikasi yang sudah diinternasionalisasi memisahkan teks dan format dari kode. Alih-alih label yang di-hardcode:

```jsx
<button>Submit</button>
```

komponen membaca sebuah key, dan aplikasi memuat kamus yang sesuai dengan bahasa pengguna:

```jsx
<button>{t("submit_button")}</button>
```

Untuk menambahkan bahasa Jepang, Anda cukup menambahkan kamus bahasa Jepang tanpa mengubah komponennya.

## i18n vs l10n, g11n dan t9n

| Istilah | Singkatan dari       | Cakupannya                                                                                                  | Contoh                                                                 |
| :------ | :------------------- | :---------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------- |
| i18n    | internationalization | Menyiapkan kode untuk locale apa pun: string yang diekstrak, format sesuai locale, tata letak kanan-ke-kiri | Mengganti `<button>Submit</button>` dengan `t("submit_button")`        |
| l10n    | localization         | Menyesuaikan produk untuk satu locale: teks terjemahan, format lokal, gambar, konten hukum                  | Merilis versi Prancis dengan "Envoyer" dan tanggal hari/bulan/tahun    |
| g11n    | globalization        | Strategi keseluruhan untuk berjualan di beberapa pasar, yang menggabungkan i18n dan l10n                    | Memutuskan untuk masuk ke Jerman dan Jepang, lalu mengerjakan keduanya |
| t9n     | translation          | Mengubah teks dari satu bahasa ke bahasa lain. Ini salah satu bagian dari l10n                              | Menerjemahkan "Submit" menjadi "Envoyer"                               |

i18n dikerjakan sekali, sebagian besar oleh developer. l10n diulang untuk setiap locale baru, sering kali oleh penerjemah. Bayangkan i18n sebagai membangun mobil yang setirnya bisa dipasang di sisi mana saja, dan l10n sebagai memindahkan setir ke kanan untuk menjual mobil itu di Inggris.

## Seperti apa i18n di dalam kode

Versi minimal, tanpa library:

```js
const messages = {
  en: { greeting: "Hello, {name}!" },
  fr: { greeting: "Bonjour, {name} !" },
};

const t = (locale, key, params = {}) =>
  messages[locale][key].replace(/\{(\w+)\}/g, (_, name) => params[name]);

t("fr", "greeting", { name: "Ada" }); // "Bonjour, Ada !"

new Intl.DateTimeFormat("fr-FR").format(new Date(2026, 11, 25)); // "25/12/2026"
new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(
  1000.5
); // "1.000,50 €"
```

Aplikasi nyata butuh lebih dari ini: bentuk jamak, lazy loading per halaman dan per locale, key yang bertipe, routing per locale. Itulah yang ditangani library i18n. Untuk memilih library sesuai stack Anda:

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/how_to_pick_react_i18n_library.md)
- [Vue dan Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/how_to_pick_vue_i18n_library.md)
- [Svelte dan SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/how_to_pick_solid_i18n_library.md)
- [Next.js: next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/next-i18next_vs_next-intl_vs_intlayer.md)
- [Angular: ngx-translate vs Angular i18n vs Transloco vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)
- [Cara menerjemahkan aplikasi Anda ke banyak bahasa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/how_to_translate_an_app.md)

## Apa saja yang perlu diinternasionalisasi?

1. Teks: judul, isi, tombol, placeholder.
2. Pesan error: "Invalid email address" menjadi "Adresse e-mail non valide" dalam bahasa Prancis.
3. Email dan notifikasi: reset kata sandi, konfirmasi pesanan, push notification.
4. Label aksesibilitas: teks `alt` dan nilai `aria-label`, agar screen reader berbicara dalam bahasa pengguna.
5. Angka: "1,000.50" di AS, "1.000,50" di Jerman.
6. Mata uang: simbol, posisinya, dan pemisahnya berubah ("$1,000.50" vs "1.000,50 €"). Mengonversi nominalnya sendiri adalah keputusan harga, di luar cakupan i18n.
7. Satuan: 68°F untuk pengguna di AS, 20°C untuk kebanyakan pengguna lain.
8. Arah teks: bahasa Arab dan Ibrani dibaca dari kanan ke kiri, jadi tata letaknya harus dicerminkan.
9. Tanggal dan waktu: "12/25/2026, 3:00 PM" di AS, "25/12/2026 15:00" di Prancis.
10. Zona waktu: webinar pukul 3:00 PM EST berarti pukul 8:00 PM GMT bagi penonton di London.

## Mengapa i18n penting

Orang yang tidak bisa membaca bahasa Inggris hanya bisa memakai produk Anda jika produk itu berbicara dalam bahasa mereka, dan tanggal, harga, serta satuan dalam format mereka sendiri lebih mudah dibaca dengan benar. Mesin pencari juga bisa memberi peringkat setiap versi bahasa di pasarnya masing-masing, asalkan URL, tag `hreflang`, dan `<html lang>` diatur dengan benar. Lihat [SEO dan i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/internationalization_and_SEO.md) dan [panduan hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/hreflang_guide_multilingual_seo.md).

- [SEO dan i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/internationalization_and_SEO.md)
- [Panduan hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/hreflang_guide_multilingual_seo.md)

## Tantangan umum i18n

![ilustrasi tantangan i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/pain_i18n.svg)

- Pemeliharaan: setiap perubahan konten harus sampai ke semua bahasa, kalau tidak versi-versinya akan berbeda satu sama lain.
- Penggabungan string: `"Hello, " + username + "!"` rusak di bahasa dengan urutan kata yang berbeda. Gunakan placeholder seperti `Hello, {username}!`.
- Bentuk jamak: bahasa Inggris punya dua bentuk, bahasa Arab enam, bahasa Jepang satu. Gunakan ICU MessageFormat atau API plural dari library Anda. Lihat [ICU message format](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/icu_message_format.md).
- Panjang teks: string bahasa Jerman sering lebih panjang daripada bahasa Inggris, sehingga tombol dengan lebar tetap jadi meluap.
- Encoding: gunakan UTF-8 di mana saja, atau aksara non-Latin akan menjadi teks yang rusak.
- Pergantian bahasa: pengguna ingin mengganti bahasa tanpa memuat ulang aplikasi atau login ulang.
- Dukungan kanan-ke-kiri: menambahkan RTL belakangan berarti merombak tata letak.
- Makna budaya: ikon, warna, dan gestur tidak bermakna sama di semua tempat.

- [ICU message format](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/icu_message_format.md)

## Praktik terbaik

- Rencanakan i18n sejak commit pertama. Menambahkannya belakangan berarti memburu string yang di-hardcode di seluruh codebase.
- Gunakan library. Bentuk jamak, interpolasi, dan format adalah masalah yang sudah terpecahkan.
- Jangan ada teks yang di-hardcode di komponen. Aturan lint bisa memaksakannya.
- Gunakan API `Intl` untuk tanggal, angka, mata uang, dan daftar, alih-alih memformat secara manual. Lihat [format tanggal, waktu, dan angka](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/date_time_number_formatting_locales.md).
- Tangkap terjemahan yang hilang di CI, sebelum sampai ke pengguna. Lihat [mendeteksi terjemahan yang hilang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/detecting_missing_translations.md).
- Beri penerjemah konteks: screenshot, editor visual, atau lingkungan preview mencegah terjemahan yang tidak pas dengan UI.

- [Format tanggal, waktu, dan angka](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/date_time_number_formatting_locales.md)
- [Mendeteksi terjemahan yang hilang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/detecting_missing_translations.md)

## File terjemahan vs CMS

Untuk blog atau situs marketing, CMS seperti WordPress, Wix, atau Drupal biasanya sudah menangani banyak bahasa secara bawaan. Untuk aplikasi dengan logika bisnis, konten cenderung disimpan di file terjemahan di dalam codebase, dikelola oleh library i18n.

File terjemahan punya satu kekurangan: perubahan konten membutuhkan perubahan kode dan deploy. Memindahkan konten ke headless CMS menyelesaikan masalah itu, tetapi membawa biayanya sendiri:

- Tidak semua CMS mendukung banyak bahasa dengan baik, sehingga plugin dan solusi tambalan menumpuk.
- Locale dikonfigurasi dua kali, sekali di CMS dan sekali di aplikasi.
- Konten yang terbagi antara CMS dan kode lebih sulit dijaga konsistensinya.
- Paket CMS premium dan add-on i18n berbayar.

Pilih berdasarkan siapa yang mengedit konten. Jika developer, file di repo sudah cukup. Jika tim konten, rencanakan CMS atau editor yang terhubung ke file terjemahan Anda.

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apa kepanjangan dari i18n?">

Internationalization (internasionalisasi). Angka "18" menggantikan 18 huruf di antara "i" pertama dan "n" terakhir.

</Question>

<Question title="Bagaimana cara melafalkan i18n?">

Biasanya dibaca "i-eighteen-n" (i-delapan belas-n). Sebagian orang langsung menyebut "internationalization".

</Question>

<Question title="Apa perbedaan antara i18n dan l10n?">

i18n menyiapkan kode agar mendukung locale apa pun. l10n (localization) menyesuaikan produk untuk satu locale tertentu, dengan menerjemahkan teks dan menerapkan format lokal.

</Question>

<Question title="Apakah i18n sama dengan terjemahan?">

Tidak. Terjemahan (t9n) hanya mencakup teks. i18n juga mencakup bentuk jamak, tanggal, angka, mata uang, arah teks, dan struktur kode yang membuat semua itu bisa ditukar.

</Question>

<Question title="Bisakah i18n ditambahkan ke aplikasi yang sudah ada?">

Bisa, tetapi biayanya lebih besar daripada memulainya sejak awal: setiap string yang di-hardcode harus dicari dan diekstrak, dan tata letak yang dibuat untuk satu bahasa sering perlu dirombak untuk teks yang lebih panjang atau aksara kanan-ke-kiri.

</Question>

</FAQ>
