---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 9
title: "next-intl vs next-i18next vs Intlayer (Perbandingan 2027)"
description: "next-intl, next-i18next 16 dan Intlayer di Next.js 16 App Router: Server Components, proxy.ts, ukuran bundle, kebocoran konten, dan key bertipe."
keywords:
  - next-intl vs i18next
  - next-intl vs next-i18next
  - next-intl
  - next-i18next
  - Intlayer
  - i18n Next.js
  - Server Components
  - internasionalisasi
  - blog
  - Next.js
  - React
slugs:
  - blog
  - next-i18next-vs-next-intl-vs-intlayer
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1465s
---

# next-intl vs next-i18next vs Intlayer: library i18n Next.js mana di 2027?

![next-intl vs next-i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/compare/next-i18next_vs_next-intl_vs_intlayer.svg?raw=true)

Ketiga library ini bisa menerjemahkan aplikasi Next.js 16 App Router, termasuk Server Components dan `proxy.ts`. Bedanya ada pada lokasi konten, seberapa banyak konten yang sampai ke browser, dan seberapa banyak pengetikan dan pemecahan yang harus Anda atur sendiri.

Untuk setup lengkap, ikuti [tutorial next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/i18n_using_next-intl.md) atau [tutorial next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/i18n_using_next-i18next.md).

- [Tutorial next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/i18n_using_next-intl.md)
- [Tutorial next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/i18n_using_next-i18next.md)

<TOC/>

## Singkatnya

- **Sudah memakai next-i18next atau i18next**: tetap pakai next-i18next. Versi 16 mendukung App Router (`getT()` di Server Components, `useT()` di Client Components, `createProxy()` untuk `proxy.ts`) beserta seluruh ekosistem plugin i18next.
- **Aplikasi App Router baru, opsi dengan dokumentasi terlengkap**: next-intl. `useTranslations` miliknya berfungsi di Client Components dan di Server Components yang tidak async, dan library ini membaca pesan ICU secara native.
- **Banyak halaman dan locale, dan Anda peduli dengan apa yang diunduh setiap halaman**: Intlayer. Di benchmark Next.js, hanya `next-intlayer` dan dua adapter compat-nya yang menjaga setiap halaman tetap 0% konten dari halaman lain dan 0% dari locale lain tanpa memecah pesan secara manual. Dengan pesan yang dimuat di layout, next-intl dan next-i18next mengirim sekitar 90% konten milik halaman lain.
- **Key bertipe yang tidak perlu Anda pelihara**: Intlayer menghasilkan tipenya dari file konten. next-intl (melalui `AppConfig`) dan i18next (melalui `CustomTypeOptions`) memberi tipe pada key dari deklarasi yang harus Anda sinkronkan sendiri.
- **Terjemahan dikirim sebagai JSON ICU oleh TMS atau agensi**: next-intl. next-i18next membutuhkan plugin `i18next-icu`. Intlayer membaca ICU dengan `format: "icu"`, tetapi file per komponennya membutuhkan tooling sebelum penerjemah bisa menerima satu katalog.

Keterbatasan Intlayer: membutuhkan plugin build, ekosistemnya lebih kecil, dan konten yang tersebar di berbagai komponen lebih sulit diserahkan ke TMS. Adapter compat-nya mempertahankan API next-intl atau next-i18next, sehingga migrasi tidak dimulai dengan penulisan ulang (lihat FAQ).

## Perbandingan fitur

| Fitur                        | `next-intl`                                         | `next-i18next` 16              | Intlayer (`next-intlayer`)                               |
| :--------------------------- | :-------------------------------------------------- | :----------------------------- | :------------------------------------------------------- |
| Lokasi konten                | Satu JSON per locale                                | JSON per locale dan namespace  | `.content.ts` (atau JSON, Markdown) di samping komponen  |
| Server Components            | `useTranslations` (sync), `getTranslations` (async) | `getT()` (di-await)            | `useIntlayer` (sync)                                     |
| Client Components            | `useTranslations`                                   | `useT()`                       | `useIntlayer`, import yang sama seperti di server        |
| Routing locale di `proxy.ts` | `createMiddleware(routing)`                         | `createProxy(config)`          | `intlayerProxy`                                          |
| Pemuatan konten per halaman  | Manual: kirim sebagian pesan per route              | Manual: namespace per halaman  | Otomatis, dilakukan oleh plugin build                    |
| Key bertipe                  | Opsional (`AppConfig`)                              | Opsional (`CustomTypeOptions`) | Dihasilkan secara default                                |
| Terjemahan yang hilang       | Fallback saat runtime                               | Fallback saat runtime          | Peringatan saat build, `npx intlayer content test` di CI |
| Pesan ICU                    | Native                                              | Plugin `i18next-icu`           | `format: "icu"`                                          |
| Rich text                    | `t.rich`                                            | `<Trans>`                      | JSX, Markdown, dan HTML di dalam konten                  |
| hreflang / sitemap           | Header `Link` alternate, sitemap manual             | Manual                         | Helper `getMultilingualUrls`                             |
| Terjemahan AI                | Tidak bawaan                                        | Tidak bawaan                   | `intlayer fill` dengan API key Anda sendiri              |
| Pengeditan visual            | Melalui TMS eksternal                               | Melalui TMS eksternal          | Editor visual lokal, CMS opsional                        |
| Ekosistem                    | Besar                                               | Terbesar (i18next)             | Lebih kecil                                              |

## Ukuran bundle dan kebocoran konten

[Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/nextjs.md) membangun aplikasi App Router yang sama, 10 halaman dan 10 locale, dengan setiap library lalu mengukur apa yang diunduh sebuah halaman. Versi pada pengujian ini: Next.js 16.3.4, `next-intl` 4.14.2, `next-i18next` 16.3.0, Intlayer 9.5.10.

- [Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-i18next,next-intl,next-intlayer" vertical/>

Angka kunci (gzip):

| Setup                             | Ukuran library | Rata-rata JS halaman | Kebocoran locale lain | Kebocoran halaman lain | Rata-rata komponen |
| :-------------------------------- | -------------: | -------------------: | --------------------: | ---------------------: | -----------------: |
| Dasar (tanpa i18n)                |              - |             141.0 KB |                  0.0% |                   0.0% |             0.9 KB |
| `next-intl` (static)              |        14.7 KB |             153.6 KB |                  4.2% |                  89.8% |            21.8 KB |
| `next-intl` (dynamic)             |        14.7 KB |             153.6 KB |                  9.7% |                  89.9% |            21.8 KB |
| `@intlayer/next-intl` (compat)    |         8.0 KB |             148.7 KB |                  0.0% |                   0.0% |             8.1 KB |
| `next-i18next` (static)           |        19.7 KB |             218.5 KB |                  0.0% |                  89.8% |            78.5 KB |
| `next-i18next` (dynamic)          |        19.7 KB |             169.5 KB |                 50.0% |                  89.8% |            26.1 KB |
| `@intlayer/next-i18next` (compat) |         9.4 KB |             150.7 KB |                  0.0% |                   0.0% |             9.7 KB |
| `next-intlayer` (Intlayer native) |         5.5 KB |             141.3 KB |                  0.0% |                   0.0% |             6.9 KB |

"Kebocoran halaman lain" adalah porsi konten terjemahan di sebuah halaman yang milik route lain. "Kebocoran locale lain" adalah porsi yang ditulis dalam bahasa lain. Pada aplikasi 10 halaman dan 10 locale, mengirim semuanya berarti satu kunjungan mengunduh hingga 100 kali konten yang di-render.

![Kebocoran konten teoretis berdasarkan arsitektur](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

- **next-intl dan next-i18next**: dengan pesan yang dimuat di layout, sekitar 90% konten yang diterima sebuah halaman milik halaman lain. Pembatasan per route menghilangkannya (`pick` sebelum `NextIntlClientProvider`, namespace di next-i18next), tetapi tidak ada yang memaksanya. Komponen bersama yang membaca key `common` menjadikan `common` dependency dari setiap route.
- **next-i18next dengan dynamic loading** masih mengirim 50% konten dari locale lain pada pengujian ini. Di layout, panggil `getResources(i18n, namespaces, languages)` dengan argumen eksplisit: tanpa argumen itu, semua bahasa diserialisasi ke dalam HTML.
- **Intlayer** me-resolve konten per komponen saat build, sehingga sebuah halaman hanya membawa kontennya sendiri dalam locale-nya sendiri. Harganya adalah plugin build (`@intlayer/swc` atau `@intlayer/babel`) dan `importMode: "dynamic"` di config.

Hasil mentahnya ada di [repositori benchmark](https://github.com/intlayer-org/benchmark-i18n).

## Server Components dan proxy.ts

Ketiga library mendukung Server Components App Router secara native. Bedanya ada pada bentuk API-nya:

- **next-intl**: `useTranslations` berfungsi di Server Components yang tidak async. `getTranslations` menangani yang async dan `generateMetadata`.
- **next-i18next 16**: `getT()` dari `next-i18next/server` di-await di Server Components, dan `useT()` dari `next-i18next/client` melayani Client Components. Komponen yang dipakai di kedua tree harus memilih salah satu.
- **Intlayer**: `useIntlayer` bersifat sinkron di server. Sejak 9.4, import yang sama dari `next-intlayer` berfungsi di server component dan client component.

Server component yang sama di setiap library:

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```json fileName="messages/en.json"
{
  "about": {
    "counter": { "label": "Counter" }
  }
}
```

```tsx fileName="src/components/CounterLabel.tsx"
import { useTranslations } from "next-intl";

export const CounterLabel = () => {
  const t = useTranslations("about.counter");

  return <p>{t("label")}</p>;
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```json fileName="app/i18n/locales/en/about.json"
{
  "counter": { "label": "Counter" }
}
```

```tsx fileName="app/[lng]/about/CounterLabel.tsx"
import { getT } from "next-i18next/server";

export const CounterLabel = async () => {
  const { t } = await getT("about");

  return <p>{t("counter.label")}</p>;
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/components/CounterLabel/counter.content.ts"
import { t, type Dictionary } from "intlayer";

const counterContent = {
  key: "counter",
  content: {
    label: t({ id: "Penghitung", en: "Counter", fr: "Compteur" }),
  },
} satisfies Dictionary;

export default counterContent;
```

```tsx fileName="src/components/CounterLabel/index.tsx"
import { useIntlayer } from "next-intlayer";

export const CounterLabel = () => {
  const { label } = useIntlayer("counter");

  return <p>{label}</p>;
};
```

  </Tab>
</Tabs>

Next.js 16 mengganti nama `middleware.ts` menjadi `proxy.ts`. Deteksi locale dan redirect di setiap library:

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr"],
  defaultLocale: "en",
});
```

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```ts fileName="proxy.ts"
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";

export const proxy = createProxy(i18nConfig);

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/proxy.ts"
export { intlayerProxy as proxy } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|_next|.*\\..*).*)",
};
```

Locale dan mode routing diatur di `intlayer.config.ts`.

  </Tab>
</Tabs>

## Organisasi konten dan alur kerja TMS

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```bash
.
├── messages
│   ├── en.json
│   └── fr.json
└── src
    ├── proxy.ts
    ├── i18n
    │   ├── routing.ts
    │   └── request.ts
    └── app
        └── [locale]
            ├── layout.tsx
            └── about
                └── page.tsx
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```bash
.
├── i18n.config.ts
├── proxy.ts
└── app
    ├── i18n
    │   └── locales
    │       ├── en
    │       │   ├── common.json
    │       │   └── about.json
    │       └── fr
    │           ├── common.json
    │           └── about.json
    └── [lng]
        ├── layout.tsx
        └── about
            └── page.tsx
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```bash
.
├── intlayer.config.ts
└── src
    ├── proxy.ts
    ├── app
    │   └── [locale]
    │       ├── layout.tsx
    │       └── about
    │           ├── page.tsx
    │           └── page.content.ts
    └── components
        └── Navbar
            ├── index.tsx
            └── index.content.ts
```

  </Tab>
</Tabs>

Katalog terpusat (next-intl, next-i18next) mudah diekspor ke TMS seperti Crowdin, Phrase, atau Lokalise, dan integrasinya sudah ada. Biayanya terlihat saat aplikasi berkembang: satu file bersama per locale, key yang tidak berani dihapus siapa pun, dan pembatasan per route yang dipelihara secara manual.

Intlayer menaruh setiap dictionary di samping komponennya, sehingga konten ikut berpindah dan terhapus bersama kodenya. Kompromi ada di sisi TMS: tool yang mengharapkan satu JSON datar per locale membutuhkan langkah ekspor. Intlayer menangani alur kerja itu sendiri dengan `intlayer fill` (terjemahan AI dengan key Anda sendiri), editor visual, dan CLI yang melaporkan terjemahan yang hilang di CI.

## Popularitas dan aktivitas

[![Grafik Star History](https://api.star-history.com/chart?repos=i18next/next-i18next%2Camannn/next-intl%2Caymericzip/intlayer&type=date&legend=top-left)](https://star-history.com/#i18next/next-i18next&amannn/next-intl&aymericzip/intlayer)

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,aymericzip/intlayer" />

Intlayer adalah monorepo, jadi jumlah commit-nya mencakup setiap package framework, CLI, dan dokumentasi. Anggap itu sebagai tanda aktivitas, bukan kualitas.

<NpmDownloads packages="next-i18next,next-intl,next-intlayer" period="last-6-months" />

Jumlah unduhan menguntungkan library yang rilis lebih dulu: setiap proyek yang memilihnya bertahun-tahun lalu masih meng-install-nya di setiap run CI. Asisten AI ikut menambahnya, karena mereka menyarankan library yang paling sering mereka lihat saat training.

## Kesimpulan

Ketiga library mendukung App Router. next-i18next mempertahankan ekosistem i18next dan kebiasaan tim yang menyertainya. next-intl tetap menjadi pilihan paling sederhana dengan dokumentasi yang baik ketika aplikasinya kecil atau menengah dan katalognya terpusat. Intlayer menangani sendiri pemecahan per halaman, tipe key, dan pengecekan terjemahan yang hilang, dengan harga sebuah plugin build dan ekosistem yang lebih muda.

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="next-intl atau i18next untuk Next.js App Router?">

Keduanya berfungsi. next-intl dirancang untuk App Router: satu request config, `useTranslations` di kedua sisi, dan pesan ICU. i18next, melalui next-i18next 16, membawa ekosistem plugin yang lebih besar dan API yang sama dengan `react-i18next`. Pilih ini jika tim Anda atau aplikasi Anda yang lain sudah memakai i18next.

</Question>

<Question title="Apakah next-i18next mendukung Server Components?">

Ya, secara native sejak versi 16. Gunakan `getT()` dari `next-i18next/server` di Server Components, `useT()` dan `I18nProvider` dari `next-i18next/client` di Client Components, dan `createProxy()` dari `next-i18next/proxy` untuk routing. API Pages Router dipindahkan ke `next-i18next/pages`. Panduan yang ditulis sebelum versi 16 merangkai `i18next` dan `react-i18next` secara manual, yang kini tidak diperlukan lagi.

</Question>

<Question title="Mana yang bundle-nya paling kecil?">

Di benchmark di atas, runtime i18n berbobot 5.5 KB untuk `next-intlayer`, 14.7 KB untuk next-intl, dan 19.7 KB untuk next-i18next (gzip). Rata-rata halaman paling baik 141.3 KB, 153.6 KB, dan 169.5 KB, dibandingkan 141.0 KB tanpa i18n. Pembatasan konten lebih berpengaruh daripada ukuran runtime: periksa kolom kebocoran.

</Question>

<Question title="Bisakah saya migrasi dari next-intl atau next-i18next tanpa menulis ulang komponen?">

Sebagian besar bisa. `@intlayer/next-intl` mempertahankan `useTranslations` dan `getTranslations`, dan `@intlayer/next-i18next` mempertahankan `getT`, `useT`, dan `createProxy`. Keduanya membaca pesan Anda yang sudah ada, dan di benchmark keduanya mencapai kebocoran 0% dengan runtime yang lebih kecil daripada library aslinya.

- [Adapter compat `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/next-intl.md)
- [Adapter compat `@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/next-i18next.md)

</Question>

<Question title="Library mana yang mendukung proxy.ts Next.js 16?">

Ketiganya. `createMiddleware` dari next-intl diekspor apa adanya dari `proxy.ts`. next-i18next 16 menyediakan `createProxy`, dan mempertahankan `createMiddleware` untuk Next.js 15 dan versi sebelumnya. Intlayer mengekspor `intlayerProxy`.

</Question>

</FAQ>

## Lebih lanjut

<iframe title="Semua tentang i18n: Panduan lengkap internasionalisasi web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1465&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [Ikhtisar benchmark i18n, semua framework](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/index.md)
- [Setup Intlayer di Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/next-intl_vs_intlayer.md)
- [i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/i18next_vs_intlayer.md)
- [Cara memilih library i18n React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/how_to_pick_react_i18n_library.md)
- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)
