---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "Library i18n Terbaik untuk React di 2027: Cara Memilih"
description: "react-i18next, react-intl, use-intl, Lingui, Paraglide, Tolgee, dan Intlayer dibandingkan dari ukuran bundle, kebocoran konten, type safety, dan RSC, lengkap dengan data benchmark."
keywords:
  - library i18n terbaik untuk react
  - react i18n
  - react internationalization
  - react-i18next
  - react-intl
  - Lingui
  - use-intl
  - Paraglide
  - Intlayer
  - perbandingan library react i18n
slugs:
  - blog
  - how-to-pick-react-i18n-library
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2081s
---

# Library i18n terbaik untuk React: cara memilih di 2027

React tidak menyediakan primitif i18n bawaan. Library yang Anda pilih sejak hari pertama menentukan bagaimana terjemahan disimpan, bagaimana terjemahan masuk ke dalam bundle, dan seberapa banyak pekerjaan yang harus Anda tangani sendiri selama beberapa tahun ke depan. Sebagian besar tim memilih berdasarkan popularitas, lalu baru menyadari konsekuensi dan komprominya saat sudah mencapai 2.000 kunci.

Panduan ini berfokus pada React murni (Vite, React Router, TanStack Start). Next.js memiliki batasan dan karakteristik tersendiri, yang dibahas dalam [perbandingan Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/next-i18next_vs_next-intl_vs_intlayer.md). Angka-angkanya berasal dari [benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md) yang dijalankan pada 5 Desember 2026: aplikasi yang sama dengan 10 halaman dan 10 locale, dibangun dengan masing-masing library.

- [perbandingan Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/next-i18next_vs_next-intl_vs_intlayer.md)
- [benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md)

## Jawaban singkat

Library yang tepat bergantung pada proyek Anda. Pilihan default berikut mencakup sebagian besar kasus.

- **Anda sudah memakai `react-i18next` dan semuanya berjalan baik**: pertahankan. Ekosistemnya paling besar dan jawabannya paling banyak di internet. Rencanakan sendiri namespace, lazy loading, dan type untuk kunci, karena tidak satu pun aktif secara default.
- **Terjemahan Anda datang dalam format ICU dari TMS atau agensi**: `react-intl` atau `use-intl`. Keduanya membaca ICU secara native.
- **Anda ingin JavaScript sesedikit mungkin per halaman dan menerima langkah `extract` / `compile`**: Lingui. Library ini menambahkan 4.5 KB per halaman dibandingkan aplikasi tanpa i18n, yang terendah di antara semuanya.
- **Anda ingin kunci bertipe dan tidak ada konten yang bocor tanpa membagi namespace secara manual**: Intlayer. Dengan `importMode: "dynamic"`, Intlayer adalah satu-satunya library dengan 0% konten dari halaman lain dan 0% dari locale lain tanpa pekerjaan namespace apa pun.

## Daftar Isi

<TOC/>

## Enam pertanyaan yang harus dijawab sebelum membandingkan library

Tabel fitur tidak ada gunanya tanpa mengetahui baris mana yang penting bagi Anda. Evaluasi pertanyaan-pertanyaan ini terlebih dahulu.

1. **Bagaimana aplikasi dirender?** Hanya SPA, SSR dengan hydration, atau React Server Components. Hook berbasis konteks berfungsi di mana saja dalam SPA. Dengan RSC, sebuah hook memaksa `"use client"` pada setiap komponen yang merender teks, sehingga Anda juga akan memerlukan API sisi server.
2. **Siapa yang menulis terjemahan?** Developer, tim internal yang menggunakan TMS, agensi yang mengirimkan file ICU, atau pipeline AI. Hal ini menentukan format katalog lebih dari detail API mana pun.
3. **Berapa banyak locale dan halaman?** Dua locale dan lima halaman masih sanggup memuat semuanya sekaligus. Sepuluh locale dan lima puluh route tidak bisa, dan strategi pemuatan menjadi biaya utama.
4. **Apakah Anda memerlukan type safety pada kunci (keys)?** Typo pada `t("checkout.totl")` tetap ter-compile di setiap library berbasis kunci kecuali jika Anda menghubungkan type-nya sendiri. Tentukan apakah hal tersebut dapat diterima.
5. **Apa yang ada di dalam string?** Teks biasa, bentuk jamak (plurals), atau kalimat dengan `<Link>` di tengahnya. Konten kaya (rich content) adalah bagian di mana sebagian besar API mulai terasa canggung.
6. **Berapa lama proyek akan berjalan?** Prototipe tiga bulan dan produk lima tahun tidak memerlukan jumlah build tooling yang sama.

Tuliskan jawabannya. Semua pembahasan di bawah ini merujuk kembali ke jawaban-jawaban tersebut.

## Gambaran lanskap dalam satu gambar

Lima belas tahun JavaScript i18n terbagi dalam empat gelombang arsitektur, dan library React yang akan Anda bandingkan berasal dari gelombang yang berbeda.

![Sejarah library JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Kamus runtime (2011 hingga 2017): i18next, react-intl">

Katalog JSON dimuat dalam memori, `t("a.b")` dicari saat runtime, ICU atau sintaks kustom di-parse di browser. Ekosistem terbesar, runtime paling berat, type bersifat opsional (opt-in).

</Accordion>
<Accordion header="Makro waktu kompilasi (2018 hingga 2021): Lingui, typesafe-i18n">

Pesan diekstrak saat build, dikompilasi menjadi katalog yang ringkas, argumen bertipe. Langkah build tambahan (`extract`, `compile`) sebagai ganti bundle yang lebih kecil.

</Accordion>
<Accordion header="Mengutamakan server (2022 hingga 2024): use-intl / next-intl">

Dirancang untuk SSR dan Server Components. Render di server, hydrate hanya apa yang dibutuhkan klien. Masih berbasis kunci dan terpusat.

</Accordion>
<Accordion header="Compiler dan konten terkolokasi (2024 hingga 2026): Paraglide, Intlayer, wuchale">

Konten dikompilasi menjadi fungsi yang mendukung tree-shaking atau kamus per komponen. Type di-generate secara otomatis, terjemahan yang hilang menggagalkan build, dan terjemahan AI dijalankan langsung dari CLI.

</Accordion>
</AccordionGroup>

[Sejarah JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md) merinci bagaimana setiap gelombang menjawab masalah dari gelombang sebelumnya.

- [Sejarah JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)

## Keputusan yang paling penting: di mana konten berada dan kapan dimuat

Setiap library React i18n memiliki bentuk yang serupa: sebuah store, provider, dan hook. Apa pun yang diterima oleh provider akan berakhir di bundle klien atau dalam payload hydration. Jadi dua pilihan struktural utamanya adalah:

- **Konten terpusat (centralized) atau terlingkup (scoped).** Satu `en.json` untuk seluruh aplikasi, atau satu deklarasi per komponen (atau per namespace).
- **Static import atau dynamic import.** Semuanya di-bundle saat startup, atau locale aktif dan route diambil sesuai permintaan (on demand).

Grafik di bawah ini memperkirakan payload untuk aplikasi teoritis 1 hingga 10 halaman, diterjemahkan ke dalam 1 hingga 10 locale, dengan sekitar 30 KB teks per halaman.

![Kebocoran konten teoritis berdasarkan arsitektur](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

Konten terpusat dengan static import bertambah seiring kedua sumbu: 10 halaman dikali 10 locale berarti 300 KB teks di setiap halaman. Dynamic import menghilangkan sumbu locale. Scoping menghilangkan sumbu halaman. Hanya kombinasinya yang tetap stabil dan datar.

Ini bukan sekadar karakteristik library, melainkan masalah disiplin implementasi. `react-i18next` dapat di-scope dengan namespace dan backend lazy loading. `use-intl` dapat dipecah per route. Namun tidak ada yang memaksakannya, dan sebuah `<Button>` bersama yang mengakses `t("common:cta")` secara diam-diam menjadikan `common` sebagai dependensi dari setiap route. [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/index.md) mengukur ini sebagai "kebocoran dari route lain" dan "kebocoran dari locale lain", dan dari sinilah sebagian besar perbedaan performa antar library berasal.

- [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/index.md)

Jika jawaban Anda untuk pertanyaan 3 adalah "banyak locale, banyak halaman", pertimbangkan bagian ini lebih dari preferensi API apa pun. Artikel [i18n per komponen vs terpusat](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/per-component_vs_centralized_i18n.md) membahas lebih dalam mengenai sisi pemeliharaan dari pilihan yang sama.

- [i18n per komponen vs terpusat](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/per-component_vs_centralized_i18n.md)

## Para kandidat

<iframe title="Semua tentang i18n: Panduan lengkap internasionalisasi web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2081&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

![Ekosistem library React i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Library                 | Model konten                           | Type kunci                   | Format pesan                     | Ukuran library (gzip) |
| :---------------------- | :------------------------------------- | :--------------------------- | :------------------------------- | :-------------------- |
| `react-i18next`         | JSON terpusat, namespace               | Opt-in (`CustomTypeOptions`) | i18next (suffix plurals)         | 20.0 KB               |
| `react-intl` (FormatJS) | JSON terpusat, ICU                     | Opt-in (ekstraksi + union)   | ICU                              | 15.8 KB               |
| `@tolgee/react`         | Terpusat, in-context editing           | Tidak                        | ICU                              | 13.8 KB               |
| `use-intl`              | JSON terpusat, ICU                     | Opt-in (declaration merging) | ICU                              | 13.0 KB               |
| `react-intlayer`        | `.content.ts` per komponen             | Ter-generate, aktif default  | Intlayer (+ ICU melalui adapter) | 4.8 KB                |
| Lingui                  | Teks sumber di kode, katalog kompilasi | Dari compiler                | ICU via makro                    | 3.7 KB                |
| Paraglide               | Fungsi pesan ter-generate              | Ter-generate                 | Kustom                           | 1.7 KB                |

Ukuran library adalah provider ditambah hook dalam komponen kosong, setelah bundling dan minifikasi. Angka ini sendiri tidak banyak bercerita: runtime Paraglide kecil karena kodenya di-generate ke dalam repo Anda. Yang diunduh pengguna adalah library ditambah konten halaman, dan itulah yang diukur oleh tabel berikutnya.

### Apa yang sebenarnya dikirim sebuah halaman

Aplikasi yang sama, diukur per halaman. Aplikasi tanpa i18n berukuran 117.3 KB JavaScript (gzip). "JS tambahan" adalah hasil terbaik yang dicapai setiap library dari empat strategi loading. Dua kolom kebocoran menggunakan dynamic loading tanpa namespace, yaitu cara sebagian besar aplikasi memulai.

| Library         | JS tambahan per halaman (strategi terbaik) | Konten halaman lain (tanpa namespace) | Konten locale lain (tanpa namespace) |
| :-------------- | :----------------------------------------- | :------------------------------------ | :----------------------------------- |
| Lingui          | +4.5 KB                                    | 0%                                    | 9.3%                                 |
| Intlayer        | +10.5 KB                                   | 0%                                    | 0%                                   |
| `use-intl`      | +13.2 KB                                   | 89.8%                                 | 0%                                   |
| Paraglide       | +13.6 KB                                   | 0%                                    | 49.7% (tanpa mode dinamis)           |
| `react-intl`    | +15.6 KB                                   | 89.7%                                 | 0%                                   |
| `@tolgee/react` | +17.8 KB                                   | 90.0%                                 | 0%                                   |
| `react-i18next` | +19.7 KB                                   | 89.7%                                 | 23.0%                                |

Versi: `react-i18next` 18.0.3, `react-intl` 12.2.3, `use-intl` 4.15.1, `@tolgee/react` 7.4.0, Lingui 6.12.0, Paraglide 3.5.0, `react-intlayer` 9.10.0. [Hasil mentah](https://github.com/intlayer-org/benchmark-i18n/tree/main) mencakup setiap halaman dan locale.

- [Hasil mentah](https://github.com/intlayer-org/benchmark-i18n/tree/main)

`react-i18next`, `react-intl`, `use-intl`, dan Tolgee semuanya bisa mencapai kebocoran 0%, tetapi hanya setelah Anda membagi pesan ke dalam namespace per route dan memuatnya secara lazy. Lingui mengirim kode paling sedikit. Intlayer mencapai 0% di kedua sumbu karena konten sudah dideklarasikan per komponen. Paraglide tidak memiliki loading per locale, sehingga dengan 2 locale, setengah dari teks terjemahan di sebuah halaman tidak pernah ditampilkan.

Dua hal yang tidak ditampilkan tabel. Paraglide men-generate kode ke dalam repo Anda, yang berarti diperlukan langkah regenerasi sebelum setiap commit dan merge conflict pada file yang di-generate. Dan Intlayer memerlukan plugin bundler (`vite-intlayer` atau setara), sehingga tidak dapat berjalan dalam setup tanpa proses build.

## Aktivitas commit

Commit menunjukkan seberapa banyak pekerjaan yang masuk ke setiap proyek. Monorepo menghitung setiap paket yang dipublikasikannya, jadi baca angka ini sebagai sinyal aktivitas, bukan kualitas.

<GithubCommits repositories="i18next/react-i18next,formatjs/formatjs,amannn/next-intl,tolgee/tolgee-js,lingui/js-lingui,opral/paraglide-js,aymericzip/intlayer" />

## Unduhan npm

<NpmDownloads packages="react-i18next,react-intl,use-intl,@tolgee/react,@lingui/react,@inlang/paraglide-js,react-intlayer" period="last-6-months" />

Jumlah unduhan menghargai solusi yang paling lama, bukan yang terbaik. Library yang dirilis bertahun-tahun lalu masih diinstal oleh setiap proyek yang memilihnya saat itu, oleh setiap eksekusi CI, dan oleh setiap paket yang bergantung padanya. Angka ini lebih mengukur inersia daripada pilihan baru.

Asisten AI memperkuat efek ini. `next-intl`, `i18next`, dan `vue-i18n` ada di mana-mana dalam kode yang menjadi data latih mereka, sehingga mereka menyarankannya secara default tanpa membandingkan alternatif. Setiap saran menambah unduhan, yang kemudian mendorong saran berikutnya. Bandingkan berdasarkan benchmark, bukan jumlah unduhan.

## Cocokkan jawaban Anda dengan library

<AccordionGroup>
<Accordion header="Prototipe, tim kecil, sedikit locale">

Pilih opsi paling sederhana yang berfungsi dan jangan over-invest. `react-i18next` dengan satu JSON per locale sudah cukup, dan dokumentasi serta jawaban Stack Overflow selama satu dekade akan menghemat waktu Anda. Lewati namespace sampai Anda benar-benar membutuhkannya. Jika prototipe berkembang menjadi produk, siapkan rencana migrasi ke konten scoped; [adapter kompatibilitas react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/react-i18next.md) membuat proses tersebut bertahap.

- [adapter kompatibilitas react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/react-i18next.md)

</Accordion>
<Accordion header="Terjemahan berasal dari agensi atau TMS yang menggunakan ICU">

Format katalog Anda sudah ditentukan sejak awal. `react-intl` bersifat ICU-native dan alat ekstraksi FormatJS dibangun untuk pipeline tersebut. `use-intl` juga membaca format ICU. `react-i18next` memerlukan plugin ICU dan kunci jamak kustom jika tidak menggunakannya. Intlayer membaca ICU melalui adapter `react-intl` dan `next-intl` miliknya, yang mempertahankan katalog Anda apa adanya. Format `.content.ts` miliknya sendiri memakai sintaks jamak tersendiri, jadi pipeline ICU sebaiknya melewati adapter.

</Accordion>
<Accordion header="Aplikasi besar, banyak route, anggaran ukuran bundle penting">

Pilih konten terlingkup (scoped) dan dynamic loading secara default, bukan sekadar berdasarkan konvensi. `Lingui` mencapainya melalui kompilasi. Paraglide membagi per halaman, tetapi tidak per locale. Intlayer mencapainya melalui deklarasi per komponen: sebuah route hanya mengimpor dictionary yang digunakan oleh komponen-komponennya. Dengan `react-i18next` atau `use-intl`, rencanakan strategi namespace dan lazy-loading sejak hari pertama dan tegakkan dalam code review, karena tooling tidak akan memaksakannya untuk Anda.

</Accordion>
<Accordion header="Type safety adalah hal yang mutlak">

Setiap library berbasis kunci bisa diberi type, namun hampir tidak ada yang menyediakannya secara default. Jika Anda tidak ingin memelihara declaration merging yang harus bertahan di antara namespace yang dimuat secara lazy, pilih library di mana type di-generate langsung dari konten: `Lingui`, `Paraglide`, atau Intlayer. Artikel [mendeteksi terjemahan yang hilang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/detecting_missing_translations.md) membandingkan apa saja yang ditangkap oleh masing-masing library saat build.

- [mendeteksi terjemahan yang hilang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/detecting_missing_translations.md)

</Accordion>
<Accordion header="Banyak konten kaya: markdown, tautan di dalam kalimat, komponen per locale">

Node konten kaya adalah titik di mana fungsi `t()` yang mengembalikan string mulai menemui batasnya. `react-i18next` dan `Lingui` memiliki `<Trans>`, `react-intl` memiliki tag rich text, semuanya lebih rumit dibandingkan kasus string biasa. Node konten Intlayer menerima JSX, markdown, dan objek bersarang secara langsung, yang jauh lebih cocok jika konten Anda lebih kompleks daripada sekadar label antarmuka pengguna.

</Accordion>
<Accordion header="Terjemahan akan dihasilkan oleh AI, ditinjau oleh developer">

Maka JSON terpusat tidak lagi menjadi keharusan, karena tidak ada TMS eksternal yang perlu diimpor. Konten terkolokasi ditambah CLI yang mengisi locale yang hilang adalah jalur yang lebih ringkas. Perintah `fill` Intlayer berjalan dengan API key Anda sendiri (OpenAI, Anthropic, Mistral, Gemini) atau model lokal, dan hanya menerjemahkan bagian yang berubah. Tolgee dan Locize menjual terjemahan AI yang di-hosting, dan README Paraglide kini mengarahkan ke General Translation untuk pekerjaan yang sama.

</Accordion>
<Accordion header="Anda mungkin akan beralih ke Next.js App Router nanti">

React context tidak dapat melintasi batasan server/client. Library yang dibangun hanya berdasarkan hook klien (`react-i18next`, `react-intl`) akan memerlukan API server paralel saat Anda mengadopsi RSC. `use-intl` (sebagai `next-intl`) dan Intlayer (sebagai `next-intlayer`) sudah memiliki pemisahan tersebut. Baca artikel [i18n Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/next-i18next_vs_next-intl_vs_intlayer.md) sebelum membakukan suatu pola arsitektur.

- [i18n Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/next-i18next_vs_next-intl_vs_intlayer.md)

</Accordion>
</AccordionGroup>

## Di mana letak kekurangan setiap library

Batasan realistis, karena setiap opsi pasti memilikinya.

- **`react-i18next`**: paling berat di antara semuanya, format plural sendiri, konfigurasi type harus Anda pelihara sendiri, dan dead keys menumpuk tanpa disadari.
- **`react-intl`**: DX cukup bertele-tele (`useIntl()` lalu `formatMessage({ id })`), instance global terikat pada banyak node.
- **`use-intl`**: mudah untuk memulai, cukup rumit saat dioptimalkan. Menggabungkan namespace, dynamic loading, dan typing secara bersamaan cukup memperlambat alur pengembangan.
- **`Lingui`**: langkah build tambahan `extract` / `compile`, beberapa sintaks yang tumpang tindih (`t()`, tagged template, `i18n.t()`, `<Trans>`) yang membingungkan manusia maupun asisten AI.
- **`Paraglide`**: file ter-generate di dalam repo, setiap pesan dikirim beserta semua locale-nya, dan locale ditentukan ulang di setiap pemanggilan alih-alih dibaca dari store. Sejak November 2026, proyek ini dimiliki oleh General Translation.
- **`Tolgee`**: tidak ada typing pada kunci, onboarding lebih sulit, in-context editing adalah nilai jual utamanya.
- **`Intlayer`**: wajib menggunakan plugin build, ekosistem lebih kecil, ICU hanya melalui compat adapter, konten tersebar di seluruh codebase secara sengaja sehingga mengekspor satu file JSON untuk penerjemah memerlukan tooling tambahan.
- **`gt-react`, `lingo.dev`**: tidak direkomendasikan dalam benchmark: error kuota saat build, keterikatan vendor (vendor lock-in), dan masalah reaktivitas yang mengharuskan re-render paksa pada provider.

## Gambaran masing-masing opsi dalam kode

Komponen yang sama, ringkasan keranjang belanja (cart summary) dengan judul dan bentuk jamak (plural), ditulis dengan setiap kandidat. Bagian yang menarik bukanlah komponennya, melainkan di mana konten berada dan apa yang diketahui oleh type checker tentang konten tersebut.

<Tabs defaultTab="react-i18next">
  <Tab label="react-i18next" value="react-i18next">

  <Tabs group="locale">
  <Tab value="en" label="Inggris">

```json fileName="public/locales/en/cart.json"
{
  "title": "Your cart",
  "items_one": "{{count}} item",
  "items_other": "{{count}} items"
}
```

  </Tab>
  <Tab value="fr" label="Prancis">

```json fileName="public/locales/fr/cart.json"
{
  "title": "Votre panier",
  "items_one": "{{count}} article",
  "items_other": "{{count}} articles"
}
```

  </Tab>
  <Tab value="es" label="Spanyol">

```json fileName="public/locales/es/cart.json"
{
  "title": "Tu carrito",
  "items_one": "{{count}} artículo",
  "items_other": "{{count}} artículos"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useTranslation } from "react-i18next";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const { t } = useTranslation("cart");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("items", { count })}</p>
    </section>
  );
};
```

Bentuk jamak (plurals) adalah kunci berakhiran sufiks yang diselesaikan melalui `Intl.PluralRules`. `t` bertipe `(key: string) => string` kecuali jika Anda mendeklarasikan `CustomTypeOptions`, sehingga `t("titel")` tetap lolos kompilasi.

  </Tab>
  <Tab label="react-intl" value="react-intl">

  <Tabs group="locale">
  <Tab value="en" label="Inggris">

```json fileName="src/locales/en.json"
{
  "cart.title": "Your cart",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

  </Tab>
  <Tab value="fr" label="Prancis">

```json fileName="src/locales/fr.json"
{
  "cart.title": "Votre panier",
  "cart.items": "{count, plural, one {# article} other {# articles}}"
}
```

  </Tab>
  <Tab value="es" label="Spanyol">

```json fileName="src/locales/es.json"
{
  "cart.title": "Tu carrito",
  "cart.items": "{count, plural, one {# artículo} other {# artículos}}"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { FormattedMessage, useIntl } from "react-intl";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const intl = useIntl();

  return (
    <section>
      <h2>
        <FormattedMessage id="cart.title" />
      </h2>
      <p>{intl.formatMessage({ id: "cart.items" }, { count })}</p>
    </section>
  );
};
```

ICU dari ujung ke ujung, yang merupakan format standar yang diekspor oleh sebagian besar platform TMS. Type pada `id` berasal dari langkah ekstraksi `formatjs` ditambah generated union, bukan tersedia langsung secara instan (out of the box).

  </Tab>
  <Tab label="use-intl" value="use-intl">

  <Tabs group="locale">
  <Tab value="en" label="Inggris">

```json fileName="messages/en.json"
{
  "Cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="Prancis">

```json fileName="messages/fr.json"
{
  "Cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  <Tab value="es" label="Spanyol">

```json fileName="messages/es.json"
{
  "Cart": {
    "title": "Tu carrito",
    "items": "{count, plural, one {# artículo} other {# artículos}}"
  }
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useTranslations } from "use-intl";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const t = useTranslations("Cart");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("items", { count })}</p>
    </section>
  );
};
```

Struktur yang sama dengan `next-intl` tanpa binding khusus Next.js. Kunci memiliki type setelah Anda memperluas `AppConfig` dengan type pesan; pembagian namespace harus Anda kelola sendiri.

  </Tab>
  <Tab label="Lingui" value="lingui">

  <Tabs group="locale">
  <Tab value="en" label="Inggris">

```po fileName="src/locales/en/messages.po"
msgid "Your cart"
msgstr "Your cart"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# item} other {# items}}"
```

  </Tab>
  <Tab value="fr" label="Prancis">

```po fileName="src/locales/fr/messages.po"
msgid "Your cart"
msgstr "Votre panier"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# article} other {# articles}}"
```

  </Tab>
  <Tab value="es" label="Spanyol">

```po fileName="src/locales/es/messages.po"
msgid "Your cart"
msgstr "Tu carrito"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# artículo} other {# artículos}}"
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { Plural, Trans } from "@lingui/react/macro";

export const CartSummary: FC<{ count: number }> = ({ count }) => (
  <section>
    <h2>
      <Trans>Your cart</Trans>
    </h2>
    <p>
      <Plural value={count} one="# item" other="# items" />
    </p>
  </section>
);
```

Bahasa sumber berada di dalam komponen; locale lain berada di dalam file `.po` di bawah hash ID setelah menjalankan `lingui extract`. Jika lupa menjalankan `extract` atau `compile`, aplikasi akan diam-diam fallback ke bahasa Inggris.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

  <Tabs group="locale">
  <Tab value="en" label="Inggris">

```json fileName="messages/en.json"
{
  "cart_title": "Your cart",
  "cart_items": "{count} items"
}
```

  </Tab>
  <Tab value="fr" label="Prancis">

```json fileName="messages/fr.json"
{
  "cart_title": "Votre panier",
  "cart_items": "{count} articles"
}
```

  </Tab>
  <Tab value="es" label="Spanyol">

```json fileName="messages/es.json"
{
  "cart_title": "Tu carrito",
  "cart_items": "{count} artículos"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { m } from "../paraglide/messages.js";

export const CartSummary: FC<{ count: number }> = ({ count }) => (
  <section>
    <h2>{m.cart_title()}</h2>
    <p>{m.cart_items({ count })}</p>
  </section>
);
```

Setiap pesan adalah fungsi bertipe yang di-generate, sehingga kunci yang hilang langsung memicu error impor. Folder `paraglide/` di-generate ke dalam repositori Anda dan di-regenerate pada setiap perubahan.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({
      id: "Keranjang Anda",
      en: "Your cart",
      fr: "Votre panier",
      es: "Tu carrito",
    }),
    items: t({
      id: plural({ one: "{{count}} item", other: "{{count}} item" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
      es: plural({ one: "{{count}} artículo", other: "{{count}} artículos" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const { title, items } = useIntlayer("cart-summary");

  return (
    <section>
      <h2>{title}</h2>
      <p>{items(count)}</p>
    </section>
  );
};
```

Semua locale dalam satu file di samping komponen. Type di-generate saat build, sehingga `title` memiliki autocomplete dan kesalahan ketik (typo) langsung menggagalkan `tsc` tanpa memerlukan declaration merging manual. Menghapus folder otomatis menghapus string terkait.

  </Tab>
</Tabs>

Sudah menggunakan `react-i18next`, `react-intl`, atau `Lingui`? Adapter kompatibilitas ([react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/react-i18next.md), [react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/react-intl.md), [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/lingui.md)) melakukan alias pada import di level bundler sehingga API yang ada tetap berfungsi saat Anda bermigrasi komponen demi komponen. [Panduan migrasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_react-i18next_to_intlayer.md) mencakup langkah-langkah lainnya.

- [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/react-i18next.md)
- [react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/react-intl.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/lingui.md)
- [Panduan migrasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_react-i18next_to_intlayer.md)

## Sebelum Anda memutuskan

Tabel fitur menunjukkan apa yang bisa dilakukan library hari ini. Poin-poin berikut memberi tahu Anda seperti apa pengalaman menggunakannya dalam jangka panjang.

**Periksa aktivitas repositori.**

Commit, waktu respons issue, dan apakah rilis minor terakhir dilakukan tahun ini. Desain yang baik tanpa pengelola aktif adalah awal dari migrasi terpaksa di kemudian hari.

**Jangan memilih hanya berdasarkan unduhan npm.**

Library yang paling banyak diunduh adalah yang dirilis paling awal, bukan yang paling cocok untuk codebase React tahun 2027. Jumlah unduhan mengukur riwayat masa lalu, bukan kecocokan saat ini.

![Tier list library JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Ketahui siapa yang mendanai pengelola, dan apa yang mereka jual.**

Sebagian besar library i18n populer didanai oleh perusahaan yang menjual manajemen terjemahan:

- `i18next`: README-nya menyebut Locize sebagai "the official service by i18next's creators", dan `i18next-cli localize` menghubungkan proyek baru ke layanan tersebut.
- Lingui: README-nya memuat logo partner Crowdin, dan committer paling aktif kedua adalah engineering lead di Crowdin.
- `next-intl` / `use-intl`: README-nya menampilkan Crowdin sebagai partner hingga versi 4.15.
- Paraglide: bergabung dengan General Translation pada 16 November 2026, dan README-nya kini merekomendasikan GT untuk menerjemahkan file pesan.
- Tolgee: library-nya adalah pintu masuk ke platform milik Tolgee sendiri.

Maintainer membutuhkan pendanaan, dan sponsorship adalah cara sebagian besar proyek open source bertahan. Meski begitu, hal ini tetap memengaruhi roadmap: perusahaan yang menagih per kata yang di-hosting atau per kata yang diproses punya sedikit alasan untuk membuat terjemahan gratis di dalam toolchain Anda. Intlayer tidak menagih per kata. `intlayer fill` memanggil model dengan key Anda sendiri, dan [CMS self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md) tidak memiliki batas seat, kata, atau proyek.

- [CMS self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md)

**Apakah siap untuk AI Agent?**

Agent AI masih sering kesulitan dengan i18n: lupa menyertakan locale, membuat kunci fiktif, dan mencampur aduk sintaks pesan. Apakah library menyediakan [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md) atau [server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md) agar agent dapat menampilkan daftar, mengisi, dan menguji konten? Dan apakah pemuatan konten dioptimalkan secara default, atau seseorang harus meninjau namespace dan lazy import setiap kuartal?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)
- [server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)

**Type safety bawaan.**

Bukan sekadar "bisa diberi type dengan konfigurasi manual tambahan", melainkan "kunci yang salah langsung menggagalkan `tsc` pada instalasi baru". Periksa apa yang terjadi jika ada kunci yang tidak ada, atau jika sebuah locale kekurangan satu terjemahan.

**Deteksi konten yang tidak digunakan.**

Katalog terjemahan cenderung terus bertambah. Build Intlayer membersihkan field yang tidak digunakan dan mencatatnya (`build.purge`). Paraglide mencapainya melalui arsitektur, karena fungsi pesan yang tidak dipanggil akan di-tree-shake. Opsi lainnya menyerahkan pembersihan ini sepenuhnya kepada Anda.

**Pengalaman pengembang (Developer Experience).**

Waktu setup hingga string terjemahan pertama berfungsi, [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md) atau [ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md) yang menampilkan terjemahan saat kursor diarahkan (hover) dan melompat langsung ke deklarasi, [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md) untuk fill, test, dan push, [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md) atau ekstraktor yang mengambil string hard-coded dari komponen Anda sehingga tidak perlu mengelola setiap string satu per satu berdasarkan kunci, serta cara bagi non-developer untuk mengedit konten ([editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md) atau [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)) tanpa perlu membuka pull request.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)
- [ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)
- [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md)
- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apakah react-i18next masih menjadi pilihan default yang baik di tahun 2027?">

Ya untuk sebagian besar tim. Library ini memiliki ekosistem terbesar dan jawaban paling banyak di internet. Konsekuensinya nyata namun dapat diprediksi: runtime paling berat, format plural kustom, serta type safety dan scoping yang harus Anda konfigurasi dan jaga sendiri.

</Question>

<Question title="Library React i18n mana yang bundle-nya paling kecil?">

Dalam benchmark TanStack Start Desember 2026, Lingui menambahkan JavaScript paling sedikit per halaman (+4.5 KB di atas aplikasi tanpa i18n), disusul Intlayer (+10.5 KB), `use-intl` (+13.2 KB), dan Paraglide (+13.6 KB). `react-i18next` menambahkan paling banyak (+19.7 KB). Ini adalah angka kasus terbaik: tanpa namespace, sebagian besar library juga mengirim konten dari semua halaman lain.

</Question>

<Question title="Library React i18n apa yang paling banyak digunakan?">

`react-i18next`, dengan selisih yang jauh dalam jumlah unduhan npm. Unduhan mencerminkan apa yang dipilih bertahun-tahun lalu dan apa yang disarankan asisten AI secara default, jadi angka ini tidak banyak menunjukkan kecocokan untuk proyek baru.

</Question>

<Question title="Apakah saya memerlukan library berbasis compiler?">

Hanya jika ukuran bundle, generated types, atau pemeriksaan kunci yang hilang saat waktu build termasuk dalam kebutuhan Anda. Untuk aplikasi kecil dengan dua locale, library runtime lebih sederhana. Artikel [i18n compiler vs deklaratif](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/compiler_vs_declarative_i18n.md) menjelaskan apa yang diberikan oleh compiler dan apa potensi kekurangannya.

- [i18n compiler vs deklaratif](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/compiler_vs_declarative_i18n.md)

</Question>

<Question title="Bisakah saya beralih library nanti tanpa menulis ulang setiap komponen?">

Sebagian bisa. Library berbasis kunci memiliki pola yang cukup mirip sehingga adapter kompatibilitas dapat membuat alias dari satu API ke API lainnya, seperti cara kerja adapter Intlayer. Format pesan (ICU vs i18next vs helper bawaan) tidak terkonversi secara otomatis, jadi bentuk jamak (plurals) dan interpolasi adalah bagian yang perlu Anda ubah secara manual.

</Question>

<Question title="Apakah pilihan library memengaruhi SEO?">

Secara tidak langsung. Apa yang dilihat oleh web crawler ditentukan oleh routing, `hreflang`, `<html lang>`, dan apakah teks ada dalam HTML yang dirender di server. Beberapa library menyediakan helper untuk hal tersebut, namun sebagian besar menyerahkannya kepada Anda. Lihat [panduan hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/hreflang_guide_multilingual_seo.md).

- [panduan hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Langkah selanjutnya

<iframe title="Solusi i18n terbaik untuk Vite dan React? Temukan Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [Benchmark library i18n: ukuran bundle, kebocoran, dan waktu peralihan locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/index.md)
- [laporan TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md)
- [react-i18next vs react-intl vs Intlayer, fitur demi fitur](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/react-i18next_vs_react-intl_vs_intlayer.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/next-i18next_vs_next-intl_vs_intlayer.md)
- [Sejarah JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)
- [i18n Compiler vs deklaratif](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/compiler_vs_declarative_i18n.md)
- [i18n per komponen vs terpusat](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/per-component_vs_centralized_i18n.md)
- [Cara kerja optimasi bundle pada waktu build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md)
- [Menyiapkan i18n dalam aplikasi Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+react.md)
- [Paraglide diakuisisi GT: perlukah migrasi?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/migrate_from_paraglide_to_intlayer.md)
- [Alternatif Crowdin open source untuk aplikasi JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/l10n_platform_alternative/crowdin.md)

Panduan yang sama untuk

- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/how_to_pick_vue_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/how_to_pick_solid_i18n_library.md)
