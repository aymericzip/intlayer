---
createdAt: 2026-12-03
updatedAt: 2026-12-23
priority: 8
title: "Optimasi Pemuatan - Render Terjemahan Dinamis Tanpa Menunggu"
description: "Pelajari cara Intlayer memuat kamus dinamis lebih awal agar teks langsung tampil saat pemuatan pertama, navigasi klien, dan pergantian locale, tanpa fallback pemuatan."
keywords:
  - Optimasi Pemuatan
  - Kamus Dinamis
  - Suspense
  - Hidrasi
  - Preload
  - Intlayer
  - Next.js
  - TanStack Start
  - React Router
  - Nuxt
  - SolidStart
  - Vite
  - React
slugs:
  - doc
  - concept
  - load-optimization
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Halaman Svelte, Lit, vanilla, dan Solid menunggu kamusnya sebelum hidrasi; koleksi dan varian di-preload"
  - version: 9.10.0
    date: 2026-12-03
    changes: "Menambahkan preload chunk yang diumumkan server untuk TanStack Start, React Router, Nuxt, dan SolidStart. Dokumen awal: pengelompokan chunk, preload awal, penantian navigasi, dan transfer server ke klien Next.js"
author: aymericzip
---

# Optimasi Pemuatan: Render Terjemahan Dinamis Tanpa Menunggu

[Optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md) menentukan **apa** yang diunduh pengguna: hanya konten halaman saat ini dalam locale saat ini. Optimasi pemuatan menentukan **kapan** konten tiba agar halaman tidak perlu menunggu.

- [Optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md)

**Tidak perlu konfigurasi.** Semua yang dijelaskan berlaku otomatis pada build produksi. Tetap gunakan pemanggilan `useIntlayer` dari import yang sama, tanpa mendaftar kamus yang dibutuhkan halaman.

## Daftar Isi

<TOC />

## Mengapa pemuatan penting dalam mode dinamis

Dengan `importMode: 'static'` (default), konten komponen disisipkan dalam chunk JavaScript-nya. Teks sudah tersedia saat render.

Dengan `importMode: 'dynamic'`, setiap kamus dipecah menjadi chunk JSON kecil per locale. Pengunjung berbahasa Inggris tidak mengunduh konten Prancis. Sebagai gantinya, chunk harus diunduh sebelum komponen menampilkan teks.

Tanpa optimasi, unduhan baru dimulai saat komponen dirender. Halaman melewati langkah berikut:

<Steps spacing="sm">
<Step number={1}>

JavaScript rute diunduh dan dijalankan.

</Step>
<Step number={2}>

Komponen dirender dan meminta kamusnya.

</Step>
<Step number={3}>

Kamus belum tersedia: komponen ditangguhkan dan fallback pemuatan (atau tidak ada apa pun) ditampilkan.

</Step>
<Step number={4}>

Kamus tiba, lalu komponen dirender lagi dengan teksnya.

</Step>
</Steps>

Langkah 3 terlihat oleh pengguna. Pada React 19, biayanya minimal **300 ms**: setelah fallback Suspense muncul, React menunda penampilan konten selama 300 ms agar tidak berkedip, meskipun kamus tiba 10 ms kemudian.

Penantian ini dapat terjadi pada tiga momen:

| Momen                                | Tanpa optimasi pemuatan                                                                                                                       |
| :----------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------- |
| **Pemuatan pertama (SSR + hidrasi)** | Server sudah merender teks dalam HTML, tetapi browser baru menemukan kamus setelah JavaScript-nya berjalan, lalu menunggunya sebelum hidrasi. |
| **Navigasi klien**                   | Klik tautan merender halaman baru sebelum kamus tiba, sehingga fallback muncul.                                                               |
| **Pergantian locale**                | Kamus locale baru harus diunduh sebelum teks berubah.                                                                                         |

Optimasi menghilangkan dua penantian pertama dan mempersingkat yang ketiga semaksimal mungkin.

![Tanpa optimasi pemuatan, dictionary diunduh setelah komponen dirender, di balik fallback. Dengan optimasi, dictionary diunduh bersamaan dengan JavaScript route dan tidak ada fallback](https://github.com/aymericzip/intlayer/blob/main/docs/assets/how_works/load_timeline.svg?raw=true)

## Yang dilakukan Intlayer

Pada framework apa pun, Intlayer menerapkan tiga prinsip:

1. **Mulai unduhan lebih awal**, saat kode yang membutuhkan kamus dimuat, bukan saat komponen dirender.
2. **Tunggu konten sebelum menampilkan halaman**, agar halaman selalu dirender dengan teks.
3. **Manfaatkan yang diketahui server**: server merender halaman, sehingga dapat mengirim kamus yang dibacanya (Next.js) atau memberi tahu browser kamus mana yang harus segera diunduh (framework server Vite).

Dasarnya adalah file yang dihasilkan per kamus dinamis: satu JSON per locale dan file entri yang memetakan setiap locale ke loader-nya.

```js fileName=".intlayer/dynamic_dictionary/about-page.mjs (generated, simplified)"
const content = {
  en: () =>
    import("./json/about-page/en.json").then((module) => module.default),
  fr: () =>
    import("./json/about-page/fr.json").then((module) => module.default),
};

export default content;
```

Saat build, pemanggilan `useIntlayer` ditulis ulang untuk membaca entri tersebut:

```tsx
// Your code
const content = useIntlayer("about-page");

// After the build (simplified)
import aboutPage from ".intlayer/dynamic_dictionary/about-page.mjs";

const content = useDictionaryDynamic(aboutPage, "about-page");
```

Framework menentukan kapan loader dipanggil dan halaman dirender. Di sinilah pendekatannya berbeda.

<Tabs>
 <Tab label="Vite" value="vite">

### Vite (aplikasi satu halaman)

Berlaku untuk aplikasi React, Vue, Svelte, Solid, Preact, Lit, dan vanilla berbasis Vite.

**1. Satu permintaan per bagian halaman.** Saat build, kamus tiap halaman yang dimuat secara lazy dikelompokkan menjadi satu chunk per locale. Kamus bersama masuk ke chunk utama atau chunk khusus halaman yang menggunakannya. Tidak ada halaman yang mengunduh konten halaman lain.

```bash
# Without grouping: one request per dictionary
assets/about-page.en-a1b2.js
assets/about-hero.en-c3d4.js
assets/about-team.en-e5f6.js

# With grouping: one request for the whole page
assets/about.en-g7h8.js
```

**2. Unduhan dimulai bersama kode halaman.** Setiap entri kamus memuat locale pengunjung segera setelah dievaluasi:

```js fileName="about-page.mjs (after the Intlayer build, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// Starts loading the current locale now, without blocking the module
registerDictionaryPreload(import.meta.url, content);

export default content;
```

**3. Router menunggu konten.** Intlayer membungkus `import()` aplikasi: memuat halaman juga memuat kamus dan baru menyelesaikan Promise setelah kamus berada di memori:

```tsx
// Your code
const AboutPage = lazy(() => import("./pages/AboutPage"));

// After the build (simplified)
const AboutPage = lazy(() =>
  awaitDictionaryPreloads(
    import("./pages/AboutPage"), // the page code
    aboutPageDictionaryChunks // its dictionary chunks, per locale
  )
);
```

Chunk kamus diminta bersamaan dengan kode halaman. Halaman dirender saat keduanya siap, tanpa fallback. Jika router melakukan prefetch saat hover, kamus juga ikut diambil.

**4. Halaman pertama di-preload dari HTML.** Intlayer menambahkan script kecil pada `index.html` yang mendeteksi locale dan memuat kamus awal secara paralel dengan JavaScript utama:

```html fileName="dist/index.html (simplified)"
<script>
  // Resolves the locale (URL, cookie, browser language), then:
  // <link rel="modulepreload" href="/assets/home.fr-k9l0.js">
</script>
<script type="module" src="/assets/index-m1n2.js"></script>
```

**5. Svelte, Lit, vanilla, dan Solid menunggu sebelum render pertama.** React, Preact, dan Vue mempertahankan teks dari server di layar selama kamus dimuat. Framework lain akan mengosongkannya, jadi file utama Anda menunggu kamus halaman pertama, yang sudah diminta oleh HTML:

```js fileName="src/main.ts (after the Intlayer build, simplified)"
await awaitStartupDictionaries(); // dictionaries of the first page

mount(App, { target: document.getElementById("app") });
```

Penantian ini memakai `await` tingkat atas, yang didukung `build.target` bawaan Vite. Dengan target yang lebih lama (misalnya `es2020`), halaman langsung dirender dan teksnya muncul saat kamus tiba.

**6. Koleksi dan varian juga di-preload.** Setiap entri punya chunk sendiri. Di aplikasi Svelte, Lit, vanilla, dan Solid, Intlayer melakukan preload entri yang disebut dalam kode Anda, seperti `useIntlayer("hero", { variant: "promo" })`. Jika selektor baru diketahui saat runtime, seperti `() => ({ variant })`, yang di-preload adalah:

- varian `default`, jika ada;
- jika tidak, semua varian, paling banyak lima;
- tidak ada untuk item koleksi, agar satu item tidak pernah mengunduh seluruh koleksi.

 </Tab>
 <Tab label="TanStack Start" value="tanstack-start">

### TanStack Start

TanStack Start berbasis Vite dan mendapat optimasi yang sama dengan tab **Vite**: pengelompokan, unduhan bersama kode, dan `import()` yang menunggu kamus.

TanStack Router memisahkan rute menjadi chunk tersendiri dan memuatnya lewat `import()`. Intlayer membungkus panggilan ini agar rute baru selesai dimuat setelah kamus siap:

```tsx fileName="src/routes/{-$locale}/about.tsx"
export const Route = createFileRoute("/{-$locale}/about")({
  component: AboutPage,
});

const AboutPage = () => {
  const content = useIntlayer("about-page"); // read synchronously, no Suspense
  return <h1>{content.title}</h1>;
};
```

```tsx fileName="Generated by the router, after the Intlayer build (simplified)"
const AboutPage = lazyRouteComponent(() =>
  awaitDictionaryPreloads(
    import("./about.tsx?tsr-split=component"),
    aboutRouteDictionaryChunks
  )
);
```

**Navigasi klien.** Dengan `defaultPreload: "intent"`, hover pada tautan memuat kode rute dan kamus lebih awal. Klik langsung menampilkan halaman.

```tsx fileName="src/router.tsx"
export const getRouter = () =>
  createRouter({
    routeTree,
    defaultPreload: "intent", // preloads code and dictionaries on hover
  });
```

**Pemuatan pertama.** Server merender halaman dengan teksnya, dan mengumumkan chunk kamus yang dibaca halaman, dalam locale pengunjung, di `<head>`:

```html fileName="HTML sent by the server (simplified)"
<head>
  <link
    rel="modulepreload"
    href="/assets/intlayer-about-194f8g-fr-Cm4jlUiY.js"
  />
  <link
    rel="modulepreload"
    href="/assets/index-ntXB9wJr.js"
    fetchpriority="low"
  />
</head>
```

Browser mengunduhnya bersamaan dengan kode route, sehingga hydration sudah menemukannya: tanpa round trip tambahan, tanpa fallback. Biayanya satu tag HTML per chunk, tanpa JavaScript di browser.

 </Tab>
 <Tab label="React Router, Nuxt, SolidStart" value="vite-ssr">

### React Router, Nuxt, SolidStart

Framework ini berbasis Vite, sehingga mendapat optimasi build yang sama dengan tab **Vite**: pengelompokan, dan unduhan yang dimulai segera setelah kode halaman dimuat.

**Pemuatan pertama.** Seperti TanStack Start, server mengumumkan chunk kamus yang dibaca halaman, dalam locale pengunjung, melalui head milik framework:

| Framework        | Saluran                                                      |
| :--------------- | :----------------------------------------------------------- |
| **React Router** | `preloadModule` React 19, dipindahkan ke `<head>`            |
| **Nuxt**         | Pengelola head Nuxt, dengan `cdnURL` atau `app.baseURL` Anda |
| **SolidStart**   | Aset server Solid, disisipkan di `<head>`                    |

Browser mengunduh chunk bersama JavaScript halaman, sehingga hidrasi tidak perlu menunggunya.

**Navigasi klien.** Nuxt dan SolidStart memuat setiap halaman dengan `import()` yang dibungkus Intlayer, sehingga halaman dirender bersama dictionary-nya. React Router memuat modul route dari runtime-nya sendiri, sehingga dictionary diminta saat modul route berjalan. Ini menambah satu round trip, selama itu halaman sebelumnya tetap di layar: tanpa fallback.

> Astro mem-build server sebelum klien, sehingga server tidak dapat mengetahui nama chunk klien: halamannya terhidrasi seperti sebelumnya, mengunduh kamus setelah kode island berjalan. SvelteKit belum memiliki pengumuman dari sisi server, tetapi halamannya menunggu kamus sebelum hidrasi: ini menambah satu round trip, dan teks tetap ada di layar.

 </Tab>
 <Tab label="Next.js" value="nextjs">

### Next.js

`withIntlayer` menyiapkan semuanya. Tidak perlu menambahkan apa pun pada komponen atau layout.

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({/* your config */});
```

**1. Navigasi klien.** Hanya pada bundle browser, Intlayer membuat setiap entri kamus menunggu locale saat ini sebelum selesai dimuat:

```js fileName="about-page.mjs (browser bundle, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// The module finishes loading once the current locale is in memory
await awaitDynamicEntry(content, "about-page");

export default content;
```

Next.js menunggu modul halaman berikutnya sebelum menampilkannya, termasuk prefetch. Halaman dirender dengan teks, tanpa fallback. Prefetch `<Link>` mengunduh kamus sebelum klik.

**2. Pemuatan pertama (transfer server ke klien).** Server membaca kamus komponen klien untuk menghasilkan HTML. Intlayer mengirimkannya dalam aliran HTML agar browser tidak mengunduh ulang:

1. Saat render server, Intlayer mencatat kamus dinamis yang dibaca komponen klien untuk locale saat ini.
2. Menuliskannya dalam script inline kecil sebelum markup yang menggunakannya.
3. Di browser, komponen membaca konten dari script. Hidrasi dimulai tanpa permintaan kamus.

```html fileName="HTML sent by the server (simplified)"
<script>
  (self.__INTLAYER_DICTIONARIES__ ||= []).push({
    "about-page.fr": { title: "À propos", description: "..." },
  });
</script>
<h1>À propos</h1>
```

Script hanya berisi konten yang benar-benar dibaca halaman pada locale saat ini. Kamus komponen server tidak disertakan karena teksnya sudah ada di HTML. Yang dihemat adalah permintaan, bukan byte.

> Optimasi ini memerlukan Next.js 15 dengan webpack, atau Next.js 16 dengan webpack atau Turbopack. Next.js 14, dan Next.js 15 dengan Turbopack, tidak mendapatkan satu pun.

 </Tab>
</Tabs>

## Dukungan framework

| Framework                                                  | Pengelompokan | Unduhan awal | Navigasi tanpa fallback | Pemuatan pertama tanpa menunggu |
| :--------------------------------------------------------- | :-----------: | :----------: | :---------------------: | :-----------------------------: |
| **Vite** (React, Vue, Svelte, Solid, Preact, Lit, vanilla) |      ✅       |      ✅      |           ✅            |               ➖                |
| **TanStack Start**                                         |      ✅       |      ✅      |           ✅            |       ✅ (preload chunk)        |
| **React Router**                                           |      ✅       |      ✅      |   ✅ (+1 round trip)    |       ✅ (preload chunk)        |
| **Nuxt**                                                   |      ✅       |      ✅      |           ✅            |       ✅ (preload chunk)        |
| **SolidStart**                                             |      ✅       |      ✅      |           ✅            |       ✅ (preload chunk)        |
| **Astro**                                                  |      ✅       |      ✅      |           ➖            |               ❌                |
| **Next.js 16** (Turbopack dan webpack)                     |      ➖       |      ✅      |           ✅            |     ✅ (konten dalam HTML)      |
| **Next.js 15** (webpack)                                   |      ➖       |      ✅      |           ✅            |     ✅ (konten dalam HTML)      |
| **Next.js 14**, dan **15** dengan Turbopack                |      ➖       |      ❌      |           ❌            |               ❌                |

- ➖: tidak berlaku. SPA Vite tidak memiliki render server, situs Astro bernavigasi antarhalaman penuh, sedangkan Next.js mengelompokkan chunk sendiri.
- SvelteKit mendapat optimasi build dari tab **Vite**, dan halamannya terhidrasi setelah kamusnya ada di memori. Waktu yang dibutuhkan belum diukur.
- **Preload chunk**: server mengumumkan chunk kamus halaman, yang diunduh browser bersama JavaScript halaman. **Konten dalam HTML**: server mengirim kontennya langsung, sehingga browser tidak membuat permintaan sama sekali.

## Hasil pengukuran

Diukur pada build produksi dengan latensi jaringan 50 ms:

| Skenario                        | Sebelum                          | Sesudah                   |
| :------------------------------ | :------------------------------- | :------------------------ |
| Next.js 16, navigasi klien      | 307 ms, dengan fallback          | 4–10 ms, tanpa fallback   |
| Next.js 16, hidrasi halaman SSR | ~345 ms, dengan permintaan kamus | ~262 ms, tanpa permintaan |
| SPA Vite, navigasi klien        | 361 ms, dengan fallback          | 58 ms, tanpa fallback     |
| TanStack Start, hidrasi         | 210 ms                           | 168 ms (statis: 170 ms)   |
| React Router, hidrasi           | 181 ms                           | 137 ms (statis: 135 ms)   |
| Nuxt, hidrasi                   | 241 ms                           | 185 ms (statis: 184 ms)   |
| SolidStart, hidrasi             | 192 ms                           | 133 ms (statis: 128 ms)   |

Hidrasi framework server Vite diukur melalui HTTP/2. Biaya runtime sekitar **100 hingga 170 byte** JavaScript per halaman dalam mode dinamis dan **nol** dalam mode statis. Preload chunk pada framework server Vite tidak menambah JavaScript sama sekali, hanya satu tag `<link>` per chunk di HTML.

## Pergantian locale

Saat pengunjung mengganti locale, Intlayer mengunduh kamus locale baru untuk halaman saat ini, satu permintaan per bagian, lalu memperbarui teks.

Locale lain tidak di-preload. Kebanyakan pengunjung tidak pernah mengganti bahasa. Memuat semuanya akan menghapus manfaat utama mode dinamis: hanya mengunduh locale pengunjung.

Pada Next.js, konten yang ditransfer untuk locale sebelumnya tetap ada di HTML tetapi tidak pernah ditampilkan: setiap dictionary disimpan di bawah key **dan** locale-nya (`about-page.fr`, `about-page.es`), sehingga komponen berbahasa Spanyol hanya membaca konten Spanyol.

## Praktik terbaik

- **Kelompokkan per bagian halaman, bukan komponen kecil.** Satu kamus per bagian (header, tabel harga, FAQ) mengurangi permintaan dan menghasilkan chunk yang bermakna. File `.content` dengan key sama digabungkan.
- **Pertahankan konten kecil yang umum dalam mode statis.** Navigasi dan footer bersama tidak banyak mendapat manfaat dari mode dinamis. Gunakan `importMode: 'static'` untuk itu dan `'dynamic'` untuk konten panjang atau banyak locale.
- **Izinkan router melakukan prefetch.** Prefetch saat hover atau saat terlihat juga mengunduh kamus, sehingga klik langsung merender.
- **Periksa tab jaringan.** Pada produksi, chunk kamus harus diunduh bersama JavaScript saat navigasi. Halaman Next.js hasil render server harus terhidrasi tanpa permintaan kamus, dan halaman TanStack Start, React Router, Nuxt, atau SolidStart harus mencantumkan chunk kamusnya sebagai `<link rel="modulepreload">` di HTML.
- **Sajikan melalui HTTP/2.** Pada HTTP/1.1, browser membuka enam koneksi per host. Halaman yang sudah me-preload enam script (seperti yang sering terjadi pada Nuxt) menunda permintaan ketujuh, apa pun itu, sebanyak satu round trip.

## FAQ

<FAQ>

<Question title="Perlukah mengubah kode atau konfigurasi?">

Tidak. Tetap panggil `useIntlayer` dari package yang sama. Pada Next.js cukup bungkus konfigurasi dengan `withIntlayer` untuk memasang semua yang dijelaskan.

</Question>
<Question title="Apakah berlaku saat pengembangan?">

Tidak. Optimasi berlaku pada build produksi. Dalam pengembangan, kamus dimuat sesuai permintaan agar rebuild tetap cepat.

</Question>
<Question title="Apakah transfer server ke klien memperbesar HTML?">

Sedikit, sebesar konten yang tetap harus diunduh browser. Hanya kamus dinamis locale saat ini yang dibaca komponen klien saat render server yang disertakan. Kamus komponen server Next.js tidak disertakan karena teksnya sudah di HTML.

</Question>
<Question title="Mengapa halaman Nuxt atau TanStack Start saya masih meminta kamusnya saat pemuatan pertama?">

Server mengumumkannya tetapi tidak mengirim isinya. Dictionary diunduh bersamaan dengan JavaScript halaman, sehingga hydration tidak menunggunya. Mengirim konten dalam HTML, seperti Next.js, mengharuskan server memiliki chunk yang persis sama dengan yang dibaca browser, sedangkan build server Vite membaca dictionary lengkap.

</Question>
<Question title="Apakah sama dengan `getStaticProps`?">

Prinsipnya sama: server menyerahkan data yang digunakan ke browser agar tidak diambil ulang. Namun Anda tidak perlu menulis kode. Intlayer mendeteksi kamus yang dibaca saat render dan hanya mengirimkannya.

</Question>
<Question title="Apakah membantu mode statis?">

Mode statis tidak membutuhkannya: konten sudah berada di JavaScript komponen, tanpa penantian. Optimasi membuat mode dinamis tampil seperti mode statis sambil mempertahankan unduhan yang lebih kecil.

</Question>

</FAQ>
