---
createdAt: 2025-11-25
updatedAt: 2026-12-26
priority: 8
title: Optimasi Ukuran Bundle & Performa i18n
description: Kurangi ukuran bundle aplikasi Anda dengan mengoptimalkan konten internasionalisasi (i18n). Pelajari cara memanfaatkan tree shaking dan lazy loading untuk kamus menggunakan Intlayer.
keywords:
  - Bundle Optimisation
  - Content Automation
  - Dynamic Content
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - bundle-optimization
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "Lakukan await pada `getIntlayer` agar mode import juga berlaku untuk konten yang dibaca di luar komponen"
  - version: 9.10.0
    date: 2026-12-03
    changes: "Menambahkan tautan optimasi pemuatan pada bagian mode dinamis"
  - version: 9.2.1
    date: 2026-08-09
    changes: "`purge` dan `minify` kini bekerja di Next.js melalui `@intlayer/swc`, tidak perlu `babel.config.js`"
  - version: 8.12.0
    date: 2026-06-24
    changes: "Mencantumkan plugin Babel dalam urutan pipeline yang diperlukan (extract → purge → minify → optimize) pada tabel referensi. Menambahkan `intlayerPurgeBabelPlugin` dan `intlayerMinifyBabelPlugin` untuk Babel/Webpack; menjelaskan pipeline plugin"
  - version: 8.7.0
    date: 2026-04-08
    changes: "Menambahkan opsi `minify` dan `purge` ke konfigurasi build"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=260s
---

# Optimasi Ukuran Bundle & Performa i18n

<iframe title="Semua tentang i18n: Panduan lengkap internasionalisasi web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=260&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Pada library i18n berbasis file JSON, kecuali Anda memecah konten ke dalam namespace secara manual, pengguna sering mengunduh terjemahan semua halaman, bahkan semua bahasa, hanya untuk melihat satu halaman.

**Intlayer menyelesaikan ini saat build.** Ia mendeteksi dictionary mana yang dipakai tiap komponen dan hanya menyuntikkan konten tersebut ke bundle Anda.

## Daftar Isi

<TOC />

## Masalah yang perlu diperhatikan

Solusi i18n menambah ukuran bundle Anda melalui lima cara. Intlayer menangani masing-masing masalah tersebut:

1. **Kode library.** Fungsi Intlayer berukuran kecil, berbagi logika, dan tree-shakable: bundler membuang yang tidak Anda pakai.

2. **Konten dari halaman dan locale lain.** Rata-rata library i18n berukuran 5 KB hingga 25 KB, sedangkan konten teks dari sebuah halaman dalam JS chunk berukuran 20 KB hingga 60 KB. Biaya sebenarnya adalah kebocoran konten (content leakage): aplikasi dengan 10 halaman dalam 10 bahasa dapat mengirimkan konten 100 halaman padahal yang dibutuhkan hanyalah **satu** halaman. Saat build (plugin Babel / SWC / Vite), Intlayer hanya memuat konten halaman saat ini, dan dengan import mode `dynamic`, hanya locale saat ini.

   ![Kebocoran konten teoretis berdasarkan arsitektur](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

   Grafik memperkirakan biaya tersebut untuk 1 hingga 10 halaman dalam 1 hingga 10 bahasa, dengan sekitar 30 KB teks per halaman. Dynamic import menghilangkan sumbu bahasa, konten per komponen menghilangkan sumbu halaman, dan hanya kombinasi keduanya yang menjaga payload tetap datar.

3. **Fitur yang tidak dipakai.** Cookie, local storage, prefix URL, fallback konten, format pesan ICU: masing-masing menambah logika. Alih-alih meng-generate kode ke codebase Anda (seperti Paraglide), Intlayer menyuntikkan environment variable dari konfigurasi saat build, sehingga bundler menghapus fitur yang tidak Anda pakai.

4. **Konten yang tidak dipakai dan boros.** Pada Vite dan Next.js, Intlayer dapat melakukan [purge](#purging-penghapusan-field-konten-tak-terpakai) pada field dictionary yang tidak pernah dibaca kode Anda dan [minify](#minifikasi-penggantian-nama-kunci-filefield) key yang tersisa.

5. **Konten duplikat.** Kamus yang berbagi kunci yang sama, baik yang berasal dari beberapa file `.content` maupun dari sumber lokal dan jarak jauh ([Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)), akan digabungkan menjadi satu kamus tunggal.

## Bagaimana cara kerjanya

Intlayer menggunakan pendekatan **per komponen (per-component)**. Berbeda dengan file JSON global, konten Anda didefinisikan bersamaan dengan atau di dalam komponen Anda. Selama proses build, Intlayer akan:

1. **Menganalisis** kode Anda untuk menemukan pemanggilan `useIntlayer`.
2. **Mem-build** konten kamus yang bersesuaian.
3. **Mengganti** pemanggilan `useIntlayer` dengan kode yang sudah dioptimalkan berdasarkan konfigurasi Anda.

Hal ini memastikan bahwa:

- Jika komponen tidak diimpor, kontennya tidak disertakan dalam bundle (Dead Code Elimination).
- Jika komponen dimuat secara lazy (lazy-loaded), kontennya juga dimuat secara lazy.

## Setup berdasarkan Platform

<Tabs>
 <Tab value="nextjs">

### Next.js

Next.js memerlukan plugin `@intlayer/swc`, karena Next.js menggunakan SWC untuk build. Sejak **v9.2.1**, satu paket ini mencakup seluruh pipeline, optimasi (penulisan ulang import), purge, dan minify.

> Plugin ini tidak terpasang secara default karena plugin SWC masih berada pada tahap eksperimental untuk Next.js. Hal ini dapat berubah di masa yang akan datang.

> **Diperlukan Next.js 14.2.x, atau 15.2.0 dan yang lebih baru.** Plugin Wasm hanya dapat dimuat di versi Next.js yang SWC-nya memahami formatnya, sehingga `@intlayer/swc` menyertakan satu build untuk tiap rentang versi dan `withIntlayer` memilih yang tepat. Pada versi lain (di bawah 14.2, 15.0, dan 15.1), plugin tidak didaftarkan. Build tersebut tetap berhasil, hanya tanpa optimasi bundle.

<Tabs>
 <Tab value="npm">

```bash packageManager="npm"
npm install -D @intlayer/swc
```

```bash packageManager="yarn"
yarn add -D @intlayer/swc
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/swc
```

```bash packageManager="bun"
bun add -d @intlayer/swc
```

 </Tab>
 <Tab value="Crates.io (rust)">

```toml fileName="Cargo.toml"
[dependencies]
intlayer-swc-plugin = "*"
```

[View on Crates.io](https://crates.io/crates/intlayer-swc-plugin)

 </Tab>
</Tabs>

Setelah dipasang, Intlayer akan mendeteksi dan menggunakan plugin ini secara otomatis.

Tahap **purge dan minify** (penghapusan dan penggantian nama bidang) tidak memerlukan paket tambahan maupun `babel.config.js`. Bungkus konfigurasi Anda dengan `withIntlayer` dan aktifkan flag di `intlayer.config.ts`:

```typescript fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {/* konfigurasi Anda */};

export default withIntlayer(nextConfig);
```

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // menghapus bidang konten yang tidak terpakai dari JSON yang dibundel
    minify: true, // mengganti nama kunci bidang konten menjadi alias pendek
  },
};

export default config;
```

Selama `next build`, `withIntlayer` menganalisis sumber Anda, menulis ulang kamus yang telah dikompilasi, dan meneruskan tabel penggantian nama bidang yang dihasilkan ke `@intlayer/swc`, yang memperbarui akses properti yang sesuai di kode Anda.

> Gunakan `withIntlayer` yang asinkron, bukan `withIntlayerSync`. Varian sinkron tidak menjalankan pipeline analisis, jadi purge dan minify tidak berpengaruh dengannya.

> Purge dan minify hanya berjalan pada `next build`, pipeline optimasi dimatikan selama `next dev`.

**Versi sebelumnya (sebelum 9.2.1)** memerlukan `@intlayer/babel` dan sebuah `babel.config.js` yang mendeklarasikan `intlayerPurgeBabelPlugin` dan `intlayerMinifyBabelPlugin`. Berkas itu tidak lagi diperlukan dan dapat dihapus.

 </Tab>
 <Tab value="vite">

### Vite

Vite memakai `@intlayer/babel`, dependensi dari `vite-intlayer`, jadi tidak ada plugin yang perlu didaftarkan. Penulisan ulang import berjalan secara default pada build production. Purge dan minify tetap nonaktif sampai Anda mengaktifkannya.

Aktifkan purge dan minify dengan menetapkan flag terkait di `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // hapus field konten tak terpakai dari JSON yang dibundel
    minify: true, // ubah kunci field konten ke alias yang pendek
  },
};

export default config;
```

 </Tab>
 <Tab value="webpack">

### Webpack (dan Next.js dengan Babel)

Instal `@intlayer/babel`:

```bash packageManager="npm"
npm install -D @intlayer/babel
```

```bash packageManager="yarn"
yarn add -D @intlayer/babel
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/babel
```

```bash packageManager="bun"
bun add -d @intlayer/babel
```

Tambahkan keempat plugin ke dalam `babel.config.js` secara berurutan:

```javascript fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerPurgeBabelPlugin,
  intlayerMinifyBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getPurgePluginOptions,
  getMinifyPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  plugins: [
    // Extract: pindahkan konten hardcoded ke dictionary (jika compiler.enabled)
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],

    // Purge: menghapus field tidak terpakai dari .intlayer/**/*.json
    //    (membaca nilai flag build.purge di intlayer.config.ts)
    [intlayerPurgeBabelPlugin, getPurgePluginOptions()],

    // Minify: mengganti field keys di JSON + source code
    //    (membaca nilai flag build.minify di intlayer.config.ts)
    [intlayerMinifyBabelPlugin, getMinifyPluginOptions()],

    // Optimize: menulis ulang useIntlayer('key') → useDictionary(hash)
    //    Harus ditempatkan paling akhir karena akan menghapus dictionary key.
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

 </Tab>
</Tabs>

## Referensi Plugin

Optimasi build dari Intlayer terbagi menjadi beberapa plugin terpisah yang masing-masing memiliki satu tanggung jawab saja. Memahami apa yang dilakukan oleh setiap plugin akan mencegah kebingungan saat mengonfigurasikannya.

### Plugin Babel (`@intlayer/babel`)

Plugin-plugin ini digunakan secara langsung di dalam `babel.config.js` untuk setup berbasis Webpack (Next.js dengan Babel, CRA, kustom Webpack, dll).

Tabel di bawah ini mencantumkannya dalam urutan pipeline yang diperlukan (urutan yang sama seperti yang harus muncul di `babel.config.js`):

| Plugin                        | Apa yang dilakukannya                                                                                                                       |
| :---------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------ |
| `intlayerExtractBabelPlugin`  | Compiler: mengekstrak konten hardcoded dari komponen ke dictionary (hanya jika `compiler.enabled` diatur)                                   |
| `intlayerPurgeBabelPlugin`    | Memindai semua file source, menghapus **field konten yang tidak terpakai** dari file kamus `.intlayer/**/*.json`                            |
| `intlayerMinifyBabelPlugin`   | **Mengganti nama key field konten** menjadi alias alfabet pendek (`title` → `a`) di source code (pass purge yang menggantinya di file JSON) |
| `intlayerOptimizeBabelPlugin` | Menulis ulang `useIntlayer('key')` menjadi `useDictionary(hash)` dan menyuntikkan (injects) `import` kamus yang sesuai                      |

> **Urutan plugin sangat penting.** Di dalam `babel.config.js`, plugin purge dan minify harus ditempatkan **sebelum** plugin optimize. Langkah optimize menggantikan `useIntlayer('key')` dengan pemanggilan `useDictionary(hash)` yang menyembunyikan informasi 'key' dari kamus. Informasi 'key' ini sangat diperlukan oleh tahap purge dan minify untuk mengidentifikasi field mana yang dipakai.

Setiap plugin Babel memiliki "options helper" yang berhubungan untuk membaca `intlayer.config.ts` Anda hanya sekali pada saat memuat konfigurasi, lalu mengembalikan nilai-nilai (values) yang sudah diselesaikan (resolved):

| Options helper               | Digunakan dengan              |
| :--------------------------- | :---------------------------- |
| `getExtractPluginOptions()`  | `intlayerExtractBabelPlugin`  |
| `getPurgePluginOptions()`    | `intlayerPurgeBabelPlugin`    |
| `getMinifyPluginOptions()`   | `intlayerMinifyBabelPlugin`   |
| `getOptimizePluginOptions()` | `intlayerOptimizeBabelPlugin` |

### Plugin Vite (`vite-intlayer`)

Pengguna Vite **tidak pernah mengonfigurasi ini secara langsung**. Plugin ini terpasang secara otomatis ketika Anda memanggil `intlayer()` di dalam `vite.config.ts`. Flag (penanda) `build.purge` dan `build.minify` di `intlayer.config.ts` dapat menghidupkan/mematikan perilakunya tanpa perlu me-register plugin tambahan apa pun.

| Plugin Vite Internal | Perilaku ekuivalen                                                                                  |
| :------------------- | :-------------------------------------------------------------------------------------------------- |
| Usage analyzer       | Sama seperti pass analisis (analyse) dari `intlayerPurgeBabelPlugin`                                |
| Dictionary prune     | Sama seperti pass penulisan JSON dari `intlayerPurgeBabelPlugin`                                    |
| Dictionary minify    | Sama dengan pass rename JSON pada `intlayerPurgeBabelPlugin`                                        |
| Babel transform      | Sama seperti penggantian nama kode dari `intlayerMinifyBabelPlugin` + `intlayerOptimizeBabelPlugin` |

### Plugin SWC (`@intlayer/swc`)

Pengguna Next.js juga **tidak pernah mengonfigurasi ini secara langsung**. Sejak **v9.2.1**, `withIntlayer()` di `next.config.ts` menjalankan seluruh pipeline (purge, minify, dan penulisan ulang import) hanya berdasarkan flag `build.purge` dan `build.minify`.

Pekerjaan dibagi menjadi dua, karena plugin Wasm SWC mentransformasi satu berkas dalam satu waktu dan tidak memiliki akses ke sistem berkas:

| Tahap                                           | Di mana dijalankan              | Apa yang dilakukan                                                                                              |
| :---------------------------------------------- | :------------------------------ | :-------------------------------------------------------------------------------------------------------------- |
| Analisis penggunaan + purge/minify JSON         | Node, di dalam `withIntlayer()` | Membaca setiap berkas sumber komponen, menulis ulang `.intlayer/**/*.json`, menghasilkan tabel penggantian nama |
| Penulisan ulang sumber (`content.title` → `.a`) | `@intlayer/swc` (Wasm)          | Menerapkan tabel penggantian nama pada akses properti yang sesuai di kode Anda                                  |
| Penulisan ulang import (`useIntlayer` → dict)   | `@intlayer/swc` (Wasm)          | Sama seperti `intlayerOptimizeBabelPlugin`                                                                      |

Menentukan _bidang mana_ yang tidak terpakai dan _alias apa_ yang diterima masing-masing memerlukan status lintas berkas dan I/O berkas, sehingga separuh itu berjalan di Node; plugin SWC hanya menerima tabel hasilnya.

## Konfigurasi

Anda dapat mengontrol cara Intlayer mengoptimalkan bundle Anda menggunakan properti `build` di file `intlayer.config.ts` Anda.

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.INDONESIAN],
    defaultLocale: Locales.ENGLISH,
  },
  dictionary: {
    importMode: "dynamic",
  },
  build: {
    // Mengganti pemanggilan useIntlayer() secara langsung dengan dictionary import pada saat build.
    // undefined = auto (aktif di mode produksi), true = always, false = never.
    optimize: undefined,

    // Mengganti field keys dari kamus hasil kompilasi ke nama alias alfabet
    // yang lebih singkat (contoh title → a). Memperkecil ukuran JSON; butuh opsi optimize.
    minify: true,

    // Menghapus field konten yang sama sekali tidak dipanggil secara eksplisit di source code.
    // Membutuhkan opsi optimize.
    purge: true,
  },
};

export default config;
```

> Anda sangat disarankan untuk tetap menggunakan nilai default (`undefined`) pada pengaturan `optimize` di sebagian besar kasus.

> Lihat referensi konfigurasi secara menyeluruh untuk melihat semua opsi yang tersedia: [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)

- [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)

### Opsi Build

| Properti       | Tipe                  | Default     | Deskripsi                                                                                                                                                                                                                |
| :------------- | :-------------------- | :---------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`optimize`** | `boolean / undefined` | `undefined` | Mengaktifkan tahap import rewrite (menulis ulang impor). `undefined` = hanya aktif di dalam build produksi. Setel ke `false` untuk mematikan semua opsi purge dan minify.                                                |
| **`minify`**   | `boolean`             | `false`     | Mengganti field keys di file JSON yang sudah terkompilasi menggunakan alias pendek. Juga menulis ulang segala property access yang setara di source code Anda. Tidak akan berefek apabila `optimize` disetel ke `false`. |
| **`purge`**    | `boolean`             | `false`     | Menghapus semua field konten di file JSON yang tidak memiliki jejak pemanggilan/akses (property access) di dalam source code Anda secara statik. Tidak akan berefek apabila `optimize` disetel ke `false`.               |

### Minifikasi (penggantian nama kunci file/field)

Perintah `build.minify` **tidak** akan melakukan proses minifikasi file JavaScript di bundle Anda, hal itu masih dipegang oleh bundler Anda. Opsi ini difungsikan untuk memperkecil ukuran file kamus JSON dengan menggantikan kunci field buatan pengguna (user-defined keys) menjadi alias huruf abjad yang jauh lebih ringkas:

```
// Sebelum minifikasi
{ "title": "Halo", "subtitle": "Dunia" }

// Sesudah minifikasi
{ "a": "Halo", "b": "Dunia" }
```

Hal ini akan berlaku sama persis pada struktur pengaksesan kode (property access) di dalam source code, jadi panggilan `content.title` akan berubah menjadi `content.a` di kode kompilasinya. Perilaku eksekusinya tetap sama 100%.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    minify: true,
  },
};

export default config;
```

> Minifikasi akan dilewati bila `optimize` disetel menjadi `false`. Ketika `editor.enabled` bernilai `true`, proses ini tetap berjalan, tetapi tanpa langkah penggantian nama field, Visual editor menyelesaikan pengeditan melalui `keyPath`, sehingga nama field asli harus tetap dipertahankan.

> Di Next.js, minifikasi juga dilewati ketika `@intlayer/swc` tidak terpasang atau tidak dapat dimuat (Next.js < 14.2, 15.0, 15.1). Plugin inilah separuh yang menulis ulang akses di kode sumber, sehingga mengganti nama kamus tanpa plugin tersebut akan membuat kode Anda membaca nama bidang yang sudah tidak ada.

> Proses minifikasi ini juga akan dihiraukan jika file kamus dipanggil lewat `importMode: 'fetch'` karena file JSON tersebut dikirim dari API terpencil menggunakan nama struktur kunci originalnya. Apabila client mencoba melakukan minifikasi maka jembatan kontrak server/client akan rusak.

### Purging (penghapusan field konten tak terpakai)

Fungsi `build.purge` digunakan untuk menyeleksi mana saja field di dalam konten Anda yang diakses langsung oleh source code. Seluruh data konten lain akan langsung dibersihkan dan dihapus dari kumpulan data kamus JSON.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true,
  },
};

export default config;
```

**Contoh:** Ada sebuah kamus dengan lima field, namun hanya dua yang digunakan:

```
// Sebelum proses purge
{ "title": "…", "subtitle": "…", "cta": "…", "footer": "…", "badge": "…" }

// Setelah proses purge (hanya title dan subtitle yang dipertahankan)
{ "title": "…", "subtitle": "…" }
```

> Purge akan dilewati ketika `optimize` bernilai `false`. Proses ini tetap aktif ketika `editor.enabled` bernilai `true`, field yang telah dipangkas tidak dibaca oleh komponen mana pun, sehingga editor tidak akan pernah merendernya. Pada Next.js, purge juga dilewati jika `@intlayer/swc` tidak tersedia. Caller dari compat adapter tidak menonaktifkannya.

> Secara konservatif, proses purge tidak akan dilaksanakan jika file asal (source file) gagal dipindai, atau pemanggilan `useIntlayer` disimpan di variabel untuk lalu disebarluaskan di mana proses pindaian statik tak mampu melacak jejaknya (contoh lewat spread function atau pengiriman prop secara untuh). Jika skenario ini terjadi, file kamus tak akan disentuh.

### Mode Import

Dengan banyak halaman dan locale, JSON bisa menjadi bagian besar dari bundle Anda. Opsi `importMode` mengatur cara dictionary dimuat.

### Pengaturan Global

Metode pemanggilan `importMode` bisa dikonfigurasi melalui scope global via file `intlayer.config.ts`.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic", // Default-nya adalah 'static'
  },
};

export default config;
```

### Definisi spesifik (Per-dictionary)

Anda juga bisa melakukan pengeditan secara individu dengan mencabut pengaturan global untuk diganti secara lekat (override) langsung via properti `.content.{{ts|tsx|js|jsx|mjs|cjs|json|jsonc|json5|md|mdx|yaml|yml}}`.

```ts
import { type Dictionary, t } from "intlayer";

const appContent: Dictionary = {
  key: "app",
  importMode: "dynamic", // Melampaui batasan importMode global (Override)
  content: {
    // ...
  },
};

export default appContent;
```

| Properti         | Tipe                               | Default    | Deskripsi                                |
| :--------------- | :--------------------------------- | :--------- | :--------------------------------------- |
| **`importMode`** | `'static'`, `'dynamic'`, `'fetch'` | `'static'` | Opsi untuk memilih cara pendistribusian. |

`importMode` menentukan bagaimana konten dictionary sampai ke komponen Anda. Atur secara global di bawah `dictionary` pada `intlayer.config.ts`, atau per dictionary di file `.content`-nya.

### 1. Mode Static (Static Mode - `default`)

Dengan metode ini, Intlayer akan mengganti tulisan `useIntlayer` menjadi `useDictionary` lalu melakukan penanaman langsung semua data konten tersebut secara murni tanpa jeda ke dalam bundle aplikasi.

- **Kelebihan (Pros):** Rendersi secara instan (synchronous), nol jaringan interupsi saat proses hidrasi (hydration).
- **Kekurangan (Cons):** Bundle Anda akan menyimpan paket bahasa utuh di komponen tersebut **sepenuhnya**.
- **Peruntukan (Best for):** Single Page Applications (SPA).

**Contoh kode usai transformasi:**

```tsx
// Kode asli Anda
const content = useIntlayer("my-key");

// Ilustrasi kode seusai transformasi optimasi (Static)
// Kode di bawah hanyalah ilustrasi semata
const content = useDictionary({
  key: "my-key",
  content: {
    $t: {
      en: "My title",
      id: "Judul saya",
    },
  },
});
```

### 2. Mode Dinamis (Dynamic Mode)

Lewat fungsi dynamic, Intlayer me-rewrite instruksi `useIntlayer` memakai `useDictionaryDynamic`. Konsepnya menyalin sistem kerja `import()` (hampir sama seperti React Suspense), ini menjamin setiap file dictionary JSON hanya akan dijalankan berdasar rute letak wilayah spesifik Anda berada (locale).

- **Kelebihan (Pros):** **Penerapan locale-level tree shaking.** Pengguna yang membuka tampilan bahasa Inggris akan men-download file bahasa Inggrisnya saja _tanpa_ membawa konten bahasa Indonesianya. File Bahasa Indonesia tidak akan dimuat.
- **Kekurangan:** Satu request network per dictionary saat hydration (Vite mengelompokkannya per bagian halaman).
- **Peruntukan (Best for):** Blog atau teks naratif artikel besar, aplikasi berat dan masif yang butuh penanganan optimasi total pada bobot bundle file.

**Contoh kode usai transformasi:**

```tsx
// Kode asli Anda
const content = useIntlayer("my-key");

// Ilustrasi kode seusai transformasi optimasi (Dynamic)
// Kode di bawah hanyalah ilustrasi semata
const content = useDictionaryDynamic(
  {
    en: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/en.json").then(
        (mod) => mod.default
      ),
    id: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/id.json").then(
        (mod) => mod.default
      ),
  },
  "my-key"
);
```

> Pada build produksi, Intlayer memulai unduhan lebih awal dan menunggunya selesai sebelum menampilkan halaman. Jadi, mode dinamis dirender tanpa fallback pemuatan. Pengecualiannya adalah Next.js 14, dan Next.js 15 dengan Turbopack. Lihat [Optimasi Pemuatan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/load_optimization.md).

> Catatan: Apabila `importMode: 'dynamic'` diaplikasikan pada 100 tempat penggunaan `useIntlayer` di sebuah halamannya secara terpisah, hal itu dapat menimbulkan "waterfall" di mana browser memicu 100 pendistribusian network secara parsial. Solusinya, Anda dapat mengelompokkan panggilan dictionary itu di bawah satu nama (dengan me-mergenya jadi satu kelompok besar) ketimbang membaginya menjadi objek komponen terkecil demi keseimbangan loading time Anda.

### 3. Mode Fetch (Fetch Mode)

Sifat eksekusinya sama persis seperti fungsi Dinamis (Dynamic) namun bedanya metode ini mengumpulkan aset datanya via penarikan melalui API Intlayer Live Content. Jikalau rute pemanggilan datanya gagal atau memang fiturnya diposisikan mati, program akan me-refresh kondisinya menggunakan teknik dynamic import standar.

**Contoh kode usai transformasi:**

```tsx
// Kode asli Anda
const content = useIntlayer("my-key");

// Ilustrasi kode seusai transformasi optimasi (Fetch)
const content = useDictionaryDynamic(
  {
    en: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/en"
      ).then((res) => res.json()),
    id: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/id"
      ).then((res) => res.json()),
  },
  "my-key"
);
```

> Lihat panduan Studio untuk petunjuk spesifikasinya: [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

> Mode fetch tidak melakukan purge atau rename pada JSON yang disajikan API remote, yang tetap memakai nama field aslinya.

### Membaca konten di luar komponen

Untuk mengoptimalkan konten yang dimuat oleh fungsi sisi klien, ubah `getIntlayer("my-key", locale)` menjadi panggilan async, `await getIntlayer("my-key", locale)`. Dalam mode `dynamic` dan `fetch`, hanya konten yang dibutuhkan yang kemudian dimuat.

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/intlayer/getIntlayer.md#melakukan-await-pada-konten)

## Kesimpulan: Static vs Dinamis (Dynamic)

| Fitur                              | Mode Static (Statis)                               | Mode Dinamis (Dynamic)                   |
| :--------------------------------- | :------------------------------------------------- | :--------------------------------------- |
| **Ukuran Bundle JS**               | Lebih besar (berisi utuh seisi bahasa komponennya) | Amat kecil (murni skrip, tiada data)     |
| **Loading Awal (Init)**            | Cepat (Lengkap sepaket dengan bundle)              | Butuh jeda kecil (harus me-load JSON)    |
| **Ketergantungan Network**         | 0 penarikan tambahan (bebas jaringan)              | 1 penarikan per satuan key dictionary    |
| **Pemotongan file (Tree Shaking)** | Hanya di ranah komponen                            | Menyortir per komponen + wilayah lokal   |
| **Skema Target Terbaik**           | Tombol navigasi (UI), Situs SPA Kecil              | Artikel berat/banyak, Beragam terjemahan |

## Analisis bundle Anda

Bundle analyzer menggambar treemap dari kode hasil kompilasi Anda. Ia menunjukkan file JSON mana yang berat, library mana yang paling memakan ruang, dan di mana kode bisa dipecah.

<Tabs>
 <Tab value="vite">

### Vite / Rollup

Vite menggunakan Rollup di balik layar. Plugin `rollup-plugin-visualizer` menghasilkan file HTML interaktif yang menunjukkan ukuran setiap modul dalam graf Anda.

```bash
npm install -D rollup-plugin-visualizer
```

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig({
  plugins: [
    visualizer({
      open: true, // Buka laporan secara otomatis di browser Anda
      filename: "stats.html",
      gzipSize: true,
      brotliSize: true,
    }),
  ],
});
```

 </Tab>
 <Tab value="nextjs (turbopack)">

### Next.js (Turbopack)

Untuk proyek yang menggunakan App Router dan Turbopack, Next.js menyediakan analyzer eksperimental bawaan yang tidak memerlukan dependensi ekstra.

```bash packageManager='npm'
npx next experimental-analyze
```

```bash packageManager='yarn'
yarn next experimental-analyze
```

```bash packageManager='pnpm'
pnpm next experimental-analyze
```

```bash packageManager='bun'
bun next experimental-analyze
```

 </Tab>
 <Tab value="nextjs (Webpack)">

### Next.js (Webpack)

Jika Anda mem-build Next.js dengan Webpack, gunakan bundle analyzer resmi, yang diaktifkan lewat environment variable saat build.

```bash packageManager='npm'
npm install -D @next/bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D @next/bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D @next/bundle-analyzer
```

```bash packageManager='bun'
bun add -d @next/bundle-analyzer
```

```javascript fileName="next.config.js"
const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
});

module.exports = withBundleAnalyzer({
  // Konfigurasi Next.js Anda
});
```

**Penggunaan:**

```bash
ANALYZE=true npm run build
```

 </Tab>
 <Tab value="Webpack (CRA / Angular / etc)">

### Standard Webpack

Untuk Create React App (ejected), Angular, atau setup kustom Webpack, gunakan standar industri `webpack-bundle-analyzer`.

```bash packageManager='npm'
npm install -D webpack-bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D webpack-bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D webpack-bundle-analyzer
```

```bash packageManager='bun'
bun add -d webpack-bundle-analyzer
```

```typescript fileName="webpack.config.ts"
import { BundleAnalyzerPlugin } from "webpack-bundle-analyzer";

export default {
  plugins: [
    new BundleAnalyzerPlugin({
      analyzerMode: "static",
      reportFilename: "bundle-analyzer.html",
      openAnalyzer: false,
    }),
  ],
};
```

 </Tab>
</Tabs>

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bagaimana cara tree-shake file JSON terjemahan?">

Bundler tidak bisa membuang key yang tidak terpakai dari file JSON yang dibaca lewat lookup string. Intlayer bekerja saat build: setiap pemanggilan `useIntlayer('key')` diganti dengan import dictionary itu saja, sehingga komponen yang tidak Anda import tidak membawa konten apa pun. Atur `build.purge: true` untuk juga menghapus field yang tidak terpakai, dan `dictionary.importMode: 'dynamic'` untuk memuat satu locale pada satu waktu.

</Question>

<Question title="Mengapa field terjemahan yang tidak terpakai masih ada di bundle setelah purge diaktifkan?">

Pastikan Anda melihat production build dan `build.optimize` tidak bernilai `false`. Di Next.js, instal `@intlayer/swc` dan gunakan `withIntlayer`, bukan `withIntlayerSync`. Purge juga mempertahankan seluruh dictionary ketika sebuah source file tidak bisa di-parse, atau ketika hasil `useIntlayer` diteruskan dengan cara yang tidak bisa diikuti analisis statis, misalnya di-spread ke dalam objek.

</Question>

<Question title="Bagaimana cara memeriksa apakah bundle saya mengirim terjemahan yang tidak dibutuhkan?">

Lakukan build untuk production, lalu buka bundle analyzer: `rollup-plugin-visualizer` untuk Vite, `next experimental-analyze` untuk Turbopack, atau `@next/bundle-analyzer` dan `webpack-bundle-analyzer` untuk Webpack. Kemudian cari di chunk yang dimuat satu halaman sebuah kalimat dari halaman lain, dan sebuah terjemahan dalam bahasa lain. Menemukan salah satunya berarti konten bocor.

</Question>

</FAQ>
