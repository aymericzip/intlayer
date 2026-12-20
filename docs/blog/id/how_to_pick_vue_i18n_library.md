---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "Library Vue i18n dan Nuxt i18n Terbaik di 2027"
description: "vue-i18n, @nuxtjs/i18n, fluent-vue, Tolgee, Paraglide dan Intlayer dibandingkan untuk Vue 3 dan Nuxt: ukuran bundle, tipe key, dan SSR, dengan data benchmark."
keywords:
  - library i18n vue terbaik
  - vue i18n
  - nuxt i18n
  - vue 3 i18n
  - internasionalisasi vue
  - vue-i18n
  - "@nuxtjs/i18n"
  - fluent-vue
  - Tolgee
  - Paraglide
  - Intlayer
  - perbandingan library i18n vue
slugs:
  - blog
  - how-to-pick-vue-i18n-library
author: aymericzip
---

# Library Vue i18n dan Nuxt i18n terbaik: cara memilih di 2027

"Vue i18n" adalah istilah umum sekaligus nama library yang di-install hampir semua orang. `vue-i18n` adalah pilihan default yang baik, tetapi bukan satu-satunya opsi, dan pertanyaan yang seharusnya menentukan pilihan (SSR atau tidak, berapa banyak halaman, siapa yang menulis terjemahan) jarang ditanyakan sebelum `npm install`.

Panduan ini membahas Vite + Vue 3 dan Nuxt. Angka-angkanya berasal dari [benchmark Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/vue.md) yang dijalankan pada 5 Desember 2026: aplikasi Vite + Vue 10 halaman yang sama, dibangun dengan setiap library.

- [Benchmark Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/vue.md)

## Jawaban singkat

Pilihan default ini mencakup sebagian besar proyek Vue dan Nuxt.

- **Aplikasi Vite + Vue 3 dengan beberapa locale**: `vue-i18n` dalam mode Composition API, dengan `@intlify/unplugin-vue-i18n` untuk build runtime-only. Ekosistemnya paling besar, dan lazy loading setiap locale dengan `import()` sudah cukup di skala ini.
- **Aplikasi Nuxt yang membutuhkan route terlokalisasi, `hreflang`, dan tag SEO**: `@nuxtjs/i18n`. Module ini membungkus `vue-i18n` dan menangani routing, deteksi bahasa, dan tag head tanpa kode.
- **Terjemahan Anda datang sebagai ICU dari TMS atau agensi**: Tolgee membaca ICU secara native. `vue-i18n` memakai sintaks plural sendiri dan membutuhkan message compiler kustom untuk ICU.
- **Anda ingin key bertipe tanpa memelihara schema**: Paraglide atau Intlayer. Keduanya men-generate tipe dari konten.
- **Konten Anda lebih dari sekadar label UI (markdown, link di dalam kalimat) atau diterjemahkan oleh AI**: Intlayer. Content node-nya menerima markdown dan HTML, dan `intlayer fill` menerjemahkan locale yang hilang dengan API key Anda sendiri.

## Daftar Isi

<TOC/>

## Enam pertanyaan yang harus dijawab sebelum membandingkan library

1. **SPA Vite + Vue 3 atau Nuxt?** Di SPA, biaya katalog adalah masalah bundle JS. Di Nuxt, ini juga masalah payload HTML, karena pesan diserialisasi ke dalam state SSR lalu di-hydrate. Sebagian besar laporan "vue-i18n lambat" berasal dari aplikasi Nuxt karena alasan ini.
2. **Siapa yang menulis terjemahan?** Developer, TMS, agensi yang mengirim string ICU, atau pipeline AI. `vue-i18n` memakai sintaks plural sendiri yang dipisahkan dengan pipe, bukan ICU. Ini penting jika string datang dari luar.
3. **Berapa banyak locale dan halaman?** Dua locale dan lima halaman bisa mengirim semuanya. Sepuluh locale dan empat puluh route tidak bisa, dan strategi pemuatan menjadi biaya utama.
4. **Apakah Anda membutuhkan tipe pada key?** `t("cart.totl")` tetap lolos kompilasi di `vue-i18n` kecuali Anda memberikan generic message schema, dan schema itu bertabrakan dengan katalog yang di-lazy load.
5. **Apa isi kontennya?** Hanya label UI, atau markdown, link di dalam kalimat, dan blok per locale. Konten kaya adalah titik di mana `t()` yang mengembalikan string menjadi canggung.
6. **Apakah CSP menjadi batasan?** Build default `vue-i18n` mengompilasi pesan di browser dengan `new Function`. Build runtime-only membutuhkan `@intlify/unplugin-vue-i18n` untuk melakukan precompile saat build.

Tuliskan jawabannya. Semua yang dibahas di bawah merujuk kembali ke jawaban tersebut.

## Lanskapnya dalam satu gambar

Ekosistem Vue memiliki lebih sedikit library i18n dibandingkan React, dan library-library itu berasal dari gelombang arsitektur yang berbeda.

![Sejarah library i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Dictionary runtime (2015 hingga 2019): vue-i18n, @nuxt/i18n">

`vue-i18n` muncul pada 2015 dan sejak itu menjadi pilihan default. `@nuxt/i18n` membungkusnya dengan routing locale, tag SEO, dan lazy loading per locale. Pesan dikompilasi menjadi render function, saat build jika Anda menambahkan unplugin, atau di browser jika tidak.

</Accordion>
<Accordion header="Format alternatif (2020): fluent-vue">

File `.ftl` Mozilla Fluent membawa sintaks pesan yang lebih ramah dengan varian yang memahami tata bahasa. Tanpa tipe key, dan plugin Vite-nya memuat setiap locale ke setiap halaman.

</Accordion>
<Accordion header="Compiler dan konten yang dikolokasi (2024 hingga 2026): Paraglide, Intlayer">

Paraglide men-generate satu fungsi per pesan dan membiarkan bundler melakukan tree-shaking pada sisanya. Intlayer mendeklarasikan konten per komponen di file `.content.ts` dan men-generate tipe darinya.

</Accordion>
</AccordionGroup>

[Sejarah i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md) membahas setiap gelombang secara detail.

- [Sejarah i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)

## Keputusan paling penting: di mana konten disimpan dan kapan dimuat

Dua pilihan struktural menjelaskan sebagian besar perbedaan bundle antar setup:

- **Konten terpusat atau terlingkup.** Satu `locales/en.json` untuk seluruh aplikasi, atau satu deklarasi per komponen.
- **Import statis atau dinamis.** Semuanya saat startup, atau locale aktif (dan idealnya route aktif) diambil sesuai kebutuhan.

Grafik ini memperkirakan payload untuk aplikasi teoretis dengan 1 hingga 10 halaman, diterjemahkan ke 1 hingga 10 locale, dengan sekitar 30 KB teks per halaman.

![Kebocoran konten teoretis berdasarkan arsitektur](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

`vue-i18n` mendukung sumbu dinamis: `setLocaleMessage` setelah `import()` berarti Anda berhenti mengirim sembilan locale yang tidak dibaca siapa pun. Yang tidak diberikannya adalah sumbu halaman. Katalog sebuah locale adalah satu objek, dan memuatnya berarti memuat teks semua halaman. Di SPA tidak ada yang menyadarinya. Di Nuxt, dengan `@nuxtjs/i18n` dan lebih dari sepuluh halaman, setiap route membawa string dari semua route lain, dua kali: di chunk JS dan di payload SSR.

[Benchmark Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/vue.md) mengukur ini sebagai "kebocoran dari route lain" dan "kebocoran dari locale lain". Jika jawaban Anda untuk pertanyaan 3 adalah "banyak halaman", bagian ini lebih penting daripada preferensi API apa pun. Artikel [i18n per komponen vs terpusat](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/per-component_vs_centralized_i18n.md) membahas sisi pemeliharaan dari kompromi yang sama.

- [Benchmark Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/vue.md)
- [i18n per komponen vs terpusat](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/per-component_vs_centralized_i18n.md)

## Para kandidat

![Ekosistem library i18n Vue](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Library        | Model konten                                            | Tipe key                          | Format pesan                              | Ukuran library (gzip)          |
| :------------- | :------------------------------------------------------ | :-------------------------------- | :---------------------------------------- | :----------------------------- |
| Paraglide      | Fungsi pesan yang di-generate                           | Di-generate                       | Milik sendiri                             | 59.2 KB                        |
| `fluent-vue`   | File `.ftl` (Mozilla Fluent)                            | Tidak                             | Fluent                                    | 29.5 KB                        |
| `vue-i18n`     | Katalog terpusat per locale, blok SFC `<i18n>` opsional | Opsional (generic schema)         | Milik sendiri (plural dengan pipe)        | 27.3 KB                        |
| `@nuxtjs/i18n` | Sama dengan `vue-i18n`, ditambah routing dan tag SEO    | Sama dengan `vue-i18n`            | Sama dengan `vue-i18n`                    | `vue-i18n` ditambah module-nya |
| `@tolgee/vue`  | Terpusat, pengeditan in-context                         | Tidak                             | ICU                                       | 13.7 KB                        |
| `vue-intlayer` | `.content.ts` per komponen                              | Di-generate, aktif secara default | Intlayer (+ ICU, vue-i18n lewat `format`) | 5.3 KB                         |

Ukuran library adalah plugin ditambah composable di komponen kosong, setelah bundling dan minifikasi. Baca angka Paraglide dengan hati-hati: kodenya di-generate ke repo Anda, sehingga batas antara library dan konten tidak sama dengan library lain.

Versi: `vue-i18n` 11.4.25, `fluent-vue` 3.8.3, `@tolgee/vue` 7.4.0, Paraglide 3.5.0, `vue-intlayer` 9.10.0. `@nuxtjs/i18n` tidak termasuk dalam benchmark.

### Apa yang sebenarnya dikirim sebuah halaman

Ukuran library sendiri tidak banyak berarti. Yang diunduh pengguna adalah library ditambah konten halaman. Pada pengujian yang sama, aplikasi tanpa i18n memuat 43.4 KB JavaScript per halaman (gzip).

- **`vue-i18n`**: 65.3 KB per halaman dengan namespace per route dan dynamic loading, dan 0% konten dari halaman lain maupun locale lain. Tanpa namespace, 90% konten terjemahan di bundle sebuah halaman milik halaman lain.
- **`@tolgee/vue`**: 60.8 KB dengan dynamic loading. Locale lain turun ke 0%, halaman lain tetap 90%.
- **`fluent-vue`**: 174.0 KB dengan setup default-nya, setiap locale dan setiap halaman ada di setiap bundle, halaman terberat dalam pengujian ini.
- **Intlayer**: build dynamic-nya terukur sama dengan build static-nya, 141.4 KB dengan semua halaman dan locale di-bundle, di keempat rilis yang diuji sejak September. Benchmark belum mengonfirmasi pemecahan per route di Vue, jadi ukur di aplikasi Anda sendiri.
- **Paraglide**: pengujian tidak lengkap, tidak ada angka per halaman.

Beberapa aplikasi Vue hanya berjalan sebagian, yang ditandai per metrik di [hasil mentah](https://github.com/intlayer-org/benchmark-i18n/tree/main).

- [Hasil mentah](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Aktivitas commit

Commit menunjukkan seberapa banyak pekerjaan yang masuk ke setiap proyek. Monorepo menghitung setiap package yang dirilisnya, jadi baca angka ini sebagai tanda aktivitas, bukan kualitas.

<GithubCommits repositories="intlify/vue-i18n,nuxt-modules/i18n,fluent-vue/fluent-vue,opral/paraglide-js,aymericzip/intlayer" />

## Unduhan npm

<NpmDownloads packages="vue-i18n,@nuxtjs/i18n,fluent-vue,@inlang/paraglide-js,vue-intlayer" period="last-6-months" />

Unduhan menguntungkan solusi tertua, bukan yang terbaik. Library yang dirilis bertahun-tahun lalu masih di-install oleh setiap proyek yang memilihnya dulu, oleh setiap run CI, dan oleh setiap package yang bergantung padanya. Angka ini lebih mengukur inersia daripada pilihan baru. Asisten AI ikut menambahnya: mereka menyarankan `vue-i18n` secara default karena library itu memenuhi kode yang menjadi bahan training mereka.

## Cocokkan jawaban Anda dengan library

<AccordionGroup>
<Accordion header="Vite SPA, tim kecil, sedikit locale">

`vue-i18n` dalam mode Composition (`legacy: false`), dengan `@intlify/unplugin-vue-i18n` untuk build runtime-only dan locale yang di-lazy load dengan `import()`. Blok SFC `<i18n>` menaruh pesan bersama komponen, tetapi tooling ekstraksi dan TMS di sekitarnya lebih minim dibandingkan katalog JSON, jadi putuskan sejak awal mana yang dipakai tim.

</Accordion>
<Accordion header="Terjemahan datang dari TMS atau agensi yang mengirim ICU">

Sintaks plural `vue-i18n` (`"no item | one item | {count} items"`) bukan ICU dan tidak portabel. Ekspor TMS tidak akan menghasilkannya, dan penerjemah perlu diberi tahu tentangnya. `vue-i18n` bisa membaca ICU melalui message compiler kustom, Tolgee membacanya secara native, dan Intlayer membaca string ICU atau `vue-i18n` melalui opsi `format`. Sepakati formatnya sebelum katalog pertama dibuat.

</Accordion>
<Accordion header="Aplikasi besar, banyak route, anggaran bundle atau payload SSR">

Rencanakan konten terlingkup dan dynamic loading sejak hari pertama. `vue-i18n` mencapai kebocoran 0% di benchmark, tetapi hanya dengan namespace per route yang Anda atur secara manual, dan tidak ada yang memaksanya: komponen bersama yang meng-import namespace global diam-diam membatalkan pemecahan itu. Intlayer mendeklarasikan konten per komponen sehingga sebuah route hanya meng-import dictionary yang dipakainya, meskipun benchmark Vue belum mengonfirmasinya. Paraglide mengandalkan tree-shaking dari fungsi yang di-generate dan tidak punya pemuatan per locale.

</Accordion>
<Accordion header="Type safety tidak bisa ditawar">

`vue-i18n` bisa diberi tipe dengan mengirim generic schema ke `createI18n`. Cara ini berfungsi, dan langsung rusak begitu katalog di-lazy load, karena schema menggambarkan pesan yang mungkin belum ada. Jika Anda tidak ingin memeliharanya, pilih library yang tipenya di-generate dari konten: Paraglide atau Intlayer. Artikel [mendeteksi terjemahan yang hilang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/detecting_missing_translations.md) membandingkan apa yang ditangkap masing-masing saat build.

- [Mendeteksi terjemahan yang hilang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/detecting_missing_translations.md)

</Accordion>
<Accordion header="Konten lebih dari sekadar label UI">

Halaman markdown, kalimat dengan `<RouterLink>` di tengahnya, komponen per locale. `vue-i18n` punya `<i18n-t>` untuk interpolasi komponen, yang berfungsi tetapi verbose. Content node Intlayer menerima markdown, HTML, dan objek bersarang secara langsung, yang lebih cocok saat aplikasinya kaya konten.

</Accordion>
<Accordion header="Terjemahan akan dihasilkan oleh AI">

Kalau begitu, JSON terpusat tidak lagi punya konsumen yang membenarkannya. Konten yang dikolokasi ditambah CLI yang mengisi locale yang hilang adalah jalan yang lebih pendek. Command `fill` Intlayer berjalan dengan API key Anda sendiri (OpenAI, Anthropic, Mistral, Gemini) dan hanya menerjemahkan ulang yang berubah.

</Accordion>
</AccordionGroup>

## Nuxt i18n: apa yang ditambahkan @nuxtjs/i18n

`@nuxtjs/i18n` adalah `vue-i18n` ditambah apa yang dibutuhkan situs Nuxt di sekitarnya:

- Route terlokalisasi: strategi routing (`prefix`, `prefix_except_default`, `prefix_and_default`, atau `no_prefix`) dan helper seperti `useLocalePath`, `useSwitchLocalePath`, dan `<NuxtLinkLocale>`.
- Deteksi bahasa dari browser, disimpan di cookie.
- Tag SEO: `useLocaleHead` menghasilkan link `hreflang`, `og:locale`, dan `<html lang>`.
- File locale dimuat per locale, bukan semuanya saat startup.

Itu saja sudah cukup membenarkan pemakaian module ini untuk situs konten dengan beberapa halaman. Module ini berbagi batasan yang sama dengan `vue-i18n`: satu katalog mencakup satu locale penuh, sehingga setelah sekitar sepuluh halaman, payload SSR membawa teks semua route. Memecahnya berarti merangkai pesan per route secara manual, atau beralih ke konten terlingkup.

Untuk mempertahankan API `@nuxtjs/i18n` sementara Intlayer menyajikan konten, [adapter compat `@intlayer/nuxt-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/nuxtjs-i18n.md) meniru composable routing-nya. [Panduan Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nuxt.md) membahas setup dari awal.

- [Adapter compat `@intlayer/nuxt-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/nuxtjs-i18n.md)
- [Panduan Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nuxt.md)

## Kelemahan setiap library

- **`vue-i18n`**: runtime berat, format plural sendiri, tipe bersifat opsional dan rapuh dengan lazy loading, tanpa pembatasan per route secara default, key mati menumpuk tanpa disadari. Membiarkan `legacy: true` di aplikasi Vue 3 mempertahankan lapisan kompatibilitas Vue 2 dan menghilangkan pengetikan `useI18n()`.
- **`fluent-vue`**: sintaks pesan yang bagus, tanpa tipe key, dan setup Vite default-nya mem-bundle setiap bahasa ke setiap halaman.
- **`@tolgee/vue`**: tanpa tipe key, dan pengeditan in-context adalah alasan utama memilihnya.
- **Paraglide**: file yang di-generate di-commit ke repo, regenerasi sebelum setiap push, dan locale di-resolve di setiap pemanggilan pesan alih-alih dibaca dari store reaktif. Proyek ini bergabung dengan General Translation pada November 2026.
- **Intlayer**: plugin build wajib, ekosistem lebih kecil, sintaks native-nya bukan ICU (ICU lewat opsi `format` atau adapter compat), pemecahan per route belum dikonfirmasi oleh benchmark Vue, dan konten yang memang tersebar di seluruh codebase, sehingga mengekspor satu JSON untuk penerjemah membutuhkan tooling.

## Seperti apa setiap opsi di dalam kode

Komponen yang sama, ringkasan keranjang dengan judul dan bentuk jamak, ditulis dengan setiap kandidat. Bagian yang menarik bukan template-nya, melainkan lokasi konten dan apa yang diketahui `vue-tsc` tentangnya.

<Tabs defaultTab="vue-i18n">
  <Tab label="vue-i18n" value="vue-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Inggris">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "no item | one item | {count} items"
  }
}
```

  </Tab>
  <Tab value="fr" label="Prancis">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "aucun article | un article | {count} articles"
  }
}
```

  </Tab>
  <Tab value="es" label="Spanyol">

```json fileName="src/locales/es.json"
{
  "cart": {
    "title": "Tu carrito",
    "items": "ningún artículo | un artículo | {count} artículos"
  }
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ count: number }>();
const { t } = useI18n();
</script>

<template>
  <section>
    <h2>{{ t("cart.title") }}</h2>
    <p>{{ t("cart.items", { count: props.count }, props.count) }}</p>
  </section>
</template>
```

Plural yang dipisahkan dengan pipe adalah format milik vue-i18n sendiri, bukan ICU, dan `{count}` adalah interpolasi bernama. Template juga bisa memanggil `$t` global. `t` menerima string apa pun kecuali Anda mengirim generic message schema ke `createI18n`.

  </Tab>
  <Tab label="fluent-vue" value="fluent-vue">

  <Tabs group="locale">
  <Tab value="en" label="Inggris">

```ftl fileName="src/locales/en.ftl"
cart-title = Your cart
cart-items = { $count ->
    [one] { $count } item
   *[other] { $count } items
}
```

  </Tab>
  <Tab value="fr" label="Prancis">

```ftl fileName="src/locales/fr.ftl"
cart-title = Votre panier
cart-items = { $count ->
    [one] { $count } article
   *[other] { $count } articles
}
```

  </Tab>
  <Tab value="es" label="Spanyol">

```ftl fileName="src/locales/es.ftl"
cart-title = Tu carrito
cart-items = { $count ->
    [one] { $count } artículo
   *[other] { $count } artículos
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useFluent } from "fluent-vue";

const props = defineProps<{ count: number }>();
const { $t } = useFluent();
</script>

<template>
  <section>
    <h2>{{ $t("cart-title") }}</h2>
    <p>{{ $t("cart-items", { count: props.count }) }}</p>
  </section>
</template>
```

Sintaks Fluent menangani bentuk jamak dan varian tata bahasa dengan baik. Message id adalah string tanpa tipe, dan plugin Vite-nya mem-bundle setiap locale ke setiap halaman.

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

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { m } from "../paraglide/messages.js";

const props = defineProps<{ count: number }>();
</script>

<template>
  <section>
    <h2>{{ m.cart_title() }}</h2>
    <p>{{ m.cart_items({ count: props.count }) }}</p>
  </section>
</template>
```

Setiap pesan adalah fungsi bertipe yang di-generate, jadi key yang hilang menjadi error import. Folder `paraglide/` di-generate ke repo Anda dan di-generate ulang di setiap perubahan.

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

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const props = defineProps<{ count: number }>();
const { title, items } = useIntlayer("cart-summary");
</script>

<template>
  <section>
    <h2><title /></h2>
    <p>{{ items(props.count) }}</p>
  </section>
</template>
```

Semua locale dalam satu file di samping komponen. Tipe di-generate saat build, sehingga `title` muncul di autocompletion dan salah ketik menggagalkan `vue-tsc`. `<title />` me-render node yang bisa ditarget oleh editor visual; `{{ items(props.count) }}` menghasilkan string biasa.

  </Tab>
</Tabs>

Sudah memakai `vue-i18n`? [Adapter compat `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/vue-i18n.md) membuat alias package di tingkat bundler, sehingga `useI18n()`, `$t`, plural dengan pipe, dan `v-t` tetap berfungsi sementara Intlayer menyajikan kontennya. [Panduan migrasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_vue-i18n_to_intlayer.md) membahas cara melepas adapter setelahnya, dan ada [panduan khusus Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_nuxtjs_i18n_to_intlayer.md).

- [Adapter compat `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/vue-i18n.md)
- [Panduan migrasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_vue-i18n_to_intlayer.md)
- [Panduan khusus Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_nuxtjs_i18n_to_intlayer.md)

## Sebelum Anda memutuskan

Tabel fitur memberi tahu apa yang dilakukan sebuah library hari ini. Poin-poin ini memberi tahu seperti apa hidup bersamanya nanti.

**Periksa aktivitas repository.**

Commit, waktu respons issue, dan apakah rilis minor terakhir terjadi tahun ini. Desain yang solid tanpa maintainer adalah migrasi yang tinggal menunggu waktu.

![Tier list library i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Tanyakan siapa yang membiayai maintainer, dan apa yang mereka jual.**

Beberapa library i18n Vue terkait dengan perusahaan yang menjual manajemen terjemahan:

- `vue-i18n`: Crowdin adalah sponsor GitHub dari maintainer-nya.
- `@tolgee/vue`: library-nya adalah pintu masuk ke platform Tolgee sendiri.
- Paraglide: bergabung dengan General Translation pada 16 November 2026, dan README-nya kini merekomendasikan GT untuk menerjemahkan file pesan.

Maintainer butuh pendanaan, dan sponsorship adalah cara sebagian besar open source bertahan. Tetap saja, hal itu membentuk roadmap: perusahaan yang menagih per kata yang di-hosting atau diproses tidak punya banyak alasan untuk membuat terjemahan gratis di dalam toolchain Anda. Intlayer tidak menagih per kata. `intlayer fill` memanggil model dengan key Anda sendiri, dan [CMS self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md) tidak punya batas seat, kata, atau proyek.

- [CMS self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md)

**Apakah siap untuk AI agent?**

Agent masih kesulitan dengan i18n: mereka melupakan locale, mengarang key, dan mencampur sintaks pesan. Apakah library menyediakan [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md) atau [server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md) agar agent bisa menampilkan, mengisi, dan menguji konten? Dan apakah pemuatan konten dioptimalkan secara default, atau harus ada yang meninjau namespace dan lazy import setiap kuartal?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)
- [Server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)

**Deteksi konten yang tidak terpakai.**

Katalog hanya terus bertambah. Build Intlayer membuang field yang tidak terpakai dan mencatatnya di log (`build.purge`). Paraglide mencapainya lewat arsitektur, karena fungsi pesan yang tidak dipanggil akan di-tree-shake. Opsi lainnya menyerahkan pembersihan kepada Anda.

**Developer experience.**

Cari [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md) atau [ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md) yang menampilkan terjemahan saat hover, [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md) untuk mengisi dan menguji konten, [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md) yang mengekstrak string hard-coded, dan cara bagi non-developer untuk mengedit konten ([editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md) atau [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)) tanpa pull request.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)
- [Ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)
- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md)
- [Editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apakah vue-i18n masih menjadi pilihan default yang tepat di 2027?">

Untuk sebagian besar aplikasi Vue, ya. Ekosistemnya paling besar, dokumentasinya lengkap, dan biayanya bisa diprediksi: runtime yang berat, format plural kustom, dan pembatasan per route yang harus Anda bangun dan jaga sendiri.

</Question>

<Question title="Versi vue-i18n mana yang berfungsi dengan Vue 3?">

Versi 9 ke atas ditujukan untuk Vue 3, versi 8 untuk Vue 2. Di Vue 3, gunakan Composition API (`legacy: false`) dan `useI18n()` di `<script setup>`.

</Question>

<Question title="Sebaiknya pakai @nuxtjs/i18n atau merangkai vue-i18n secara manual di Nuxt?">

Gunakan module-nya, kecuali routing Anda tidak biasa atau aplikasi Anda hanya punya sedikit halaman. Merangkai secara manual berarti membangun ulang sendiri route locale, middleware, `hreflang`, dan sitemap, dan semua itu lebih rumit daripada kelihatannya.

</Question>

<Question title="Apakah saya membutuhkan library berbasis compiler?">

Hanya jika ukuran bundle, payload SSR, tipe yang di-generate, atau pengecekan key yang hilang saat build benar-benar menjadi kebutuhan. Artikel [i18n compiler vs deklaratif](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/compiler_vs_declarative_i18n.md) menjelaskan apa yang diberikan compiler dan di mana ia bisa keliru.

- [i18n compiler vs deklaratif](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/compiler_vs_declarative_i18n.md)

</Question>

<Question title="Apakah pilihan library memengaruhi SEO?">

Secara tidak langsung. Crawler memperhatikan routing, `hreflang`, `<html lang>`, dan apakah teks ada di HTML yang di-render di server. Lihat [panduan hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/hreflang_guide_multilingual_seo.md).

- [Panduan hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Lebih lanjut

- [Benchmark i18n Vue: ukuran bundle, kebocoran, dan waktu pergantian locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/vue.md)
- [vue-i18n vs Intlayer, fitur demi fitur](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/vue-i18n_vs_intlayer.md)
- [Apakah vue-i18n sudah usang?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/is_vue-i18n_outdated.md)
- [Sejarah i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)
- [i18n compiler vs deklaratif](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/compiler_vs_declarative_i18n.md)
- [i18n per komponen vs terpusat](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/per-component_vs_centralized_i18n.md)
- [Setup i18n di aplikasi Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+vue.md)
- [Aplikasi Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nuxt.md)

Panduan yang sama untuk

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/how_to_pick_react_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/how_to_pick_solid_i18n_library.md)
