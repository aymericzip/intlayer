---
createdAt: 2025-09-09
updatedAt: 2026-12-26
priority: 8
title: Intlayer Compiler | Ekstraksi Konten Otomatis untuk i18n
description: "Ekstrak konten dari komponen secara otomatis dengan compiler Intlayer untuk i18n yang lebih cepat di Vite, Next.js, dan lainnya."
keywords:
  - Intlayer
  - Compiler
  - Internasionalisasi
  - i18n
  - Otomatisasi
  - Ekstraksi
  - Kecepatan
  - Vite
  - Next.js
  - React
  - Vue
  - Svelte
slugs:
  - doc
  - compiler
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: 'Memilih ke mana konten hasil ekstraksi pergi dengan aturan konten. `compiler.output`, `compiler.noMetadata`, dan `compiler.dictionaryKeyPrefix` digantikan. Ekstraksi berjalan tanpa path output, dan juga ke file pesan next-intl, i18next, vue-i18n, react-intl, atau Lingui. Ekstraksi template Angular dan template Pug Vue, `translate="no"` dilewati, parsing file Flow, tambah `intlayer extract --check`'
  - version: 9.11.0
    date: 2026-12-09
    changes: "Perbaikan petunjuk penyiapan compiler dengan `intlayer init --interactive`"
  - version: 9.9.7
    date: 2026-12-02
    changes: "Ekstrak `description` secara default, tambah `extractAttributes`, `extractComponentProps` dan `cache`, dokumentasikan string tingkat modul setelah pergantian bahasa"
  - version: 9.7.4
    date: 2026-11-12
    changes: "Extract single capitalized words, add intlayer-ignore comment directives"
  - version: 8.2.0
    date: 2026-03-09
    changes: "Perbarui opsi kompiler, tambah dukungan FilePathPattern"
  - version: 8.1.7
    date: 2026-02-25
    changes: "Perbarui opsi kompiler"
  - version: 7.3.1
    date: 2025-11-27
    changes: "Rilis Compiler"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# Intlayer Compiler: Ekstraksi Konten Otomatis untuk i18n

<iframe title="Semua tentang i18n: Panduan lengkap internasionalisasi web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Apa itu Intlayer Compiler?

**Intlayer Compiler** mengotomatiskan internasionalisasi (i18n). Ia memindai kode sumber Anda (JSX, TSX, JS, TS, Vue, Svelte, Astro, serta template Angular melalui `intlayer extract`), mengekstrak konten, dan menghasilkan file kamus. Konten tetap berada di samping komponen, dan Intlayer menjaga kamus tetap sinkron.

![Intlayer Compiler mengubah teks Home.tsx menjadi file home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true)

## Mengapa Menggunakan Intlayer Compiler?

- **Otomatisasi**: Menghilangkan penyalinan konten secara manual ke dalam kamus.
- **Kecepatan**: Ekstraksi konten yang dioptimalkan memastikan proses build Anda tetap cepat.
- **Pengalaman Pengembang**: Menjaga deklarasi konten tepat di tempat mereka digunakan, meningkatkan pemeliharaan.
- **Pembaruan Langsung**: Terhubung ke Hot Module Replacement (HMR), sehingga komponen yang diedit diekstrak ulang selama pengembangan.

Lihat posting blog [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/compiler_vs_declarative_i18n.md) untuk perbandingan yang lebih mendalam.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/compiler_vs_declarative_i18n.md)

## Mengapa Tidak Menggunakan Intlayer Compiler?

Compiler langsung bisa dipakai, tetapi ada kompromi:

- **Ambiguitas heuristik**: Compiler harus menebak mana konten yang dilihat pengguna dan mana logika aplikasi (`className="active"`, kode status, ID produk). Dalam codebase yang kompleks, akan ada false positive atau string yang terlewat, yang diperbaiki dengan anotasi dan pengecualian.
- **Ekstraksi hanya statis**: Ekstraksi mengandalkan analisis statis. String yang hanya ada saat runtime (kode error API, field CMS, dll.) tidak dapat ditemukan atau diterjemahkan, sehingga Anda tetap memerlukan strategi i18n runtime untuknya.

Untuk perbandingan arsitektur yang lebih mendalam, lihat posting blog [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/compiler_vs_declarative_i18n.md).

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/compiler_vs_declarative_i18n.md)

Untuk mengotomatiskan i18n sambil tetap memegang kendali penuh atas konten, Anda dapat menjalankan perintah `intlayer extract` (lihat [dokumentasi CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md)), atau perintah `Intlayer: extract content to Dictionary` dari ekstensi Intlayer untuk VS Code (lihat [dokumentasi ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)).

- [dokumentasi CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md)
- [dokumentasi ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)

## Penggunaan

> Cara tercepat memasang compiler adalah `npx intlayer init --interactive`: saat ditanya bagaimana Anda mendeklarasikan konten, pilih sebuah layout dan perintah ini akan menulis aturan konten yang sesuai. Lihat [referensi perintah `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/init.md). Di Next.js dan Vite, compiler aktif begitu `compiler.enabled` diatur. Tanpa aturan, konten hasil ekstraksi ditulis ke `./{{fileName}}.content.ts` di sebelah setiap komponen.

<Tabs>
 <Tab value='vite'>

### Vite

Pada aplikasi Vite (React, Vue, Svelte, dll.), compiler sudah menjadi bagian dari plugin `intlayer()` milik `vite-intlayer`. Tidak ada plugin terpisah yang perlu didaftarkan.

#### Instalasi

```bash
npm install vite-intlayer
```

#### Konfigurasi

Plugin `intlayer()` sudah menyertakan compiler. Compiler aktif begitu `compiler.enabled` diatur di `intlayer.config.ts` (lihat [Konfigurasi kustom](#konfigurasi-kustom) di bawah):

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> Plugin `intlayerCompiler()` standalone masih diekspor untuk setup lanjutan. Mendaftarkannya bersama `intlayer()` aman, compiler melakukan deduplikasi dirinya sendiri dan berjalan hanya sekali.

Lihat tutorial lengkap: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+react.md)

#### Dukungan Framework

Plugin Vite secara otomatis mendeteksi dan menangani berbagai jenis file:

- **React / JSX / TSX**: Ditangani secara native.

- **Vue**: Ditangani oleh `@intlayer/vue-compiler`, yang disertakan dalam `vue-intlayer`.

- **Svelte**: Ditangani oleh `@intlayer/svelte-compiler`, yang disertakan dalam `svelte-intlayer`.

- **Vue dengan Pug** (`<template lang="pug">`): dibaca melalui paket `pug` yang sudah diinstal proyek Anda untuk mengompilasinya.

Tidak perlu paket tambahan: kedua extractor disertakan dalam paket framework yang sudah Anda instal.

 </Tab>
 <Tab value='nextjs'>

### Next.js

Di Next.js, compiler berjalan sebagai loader bundler, `next-intlayer/extractor-loader`. `withIntlayer` mendaftarkannya pada **Turbopack maupun** webpack, jadi tidak ada `babel.config.js` yang perlu ditulis.

#### Instalasi

```bash
npm install @intlayer/babel
```

#### Konfigurasi

Instal `@intlayer/babel` lalu bungkus `next.config.ts` dengan `withIntlayer`, yang kemudian mendaftarkan loader:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

Loader berjalan pada file `.tsx`, `.jsx`, dan `.js` (hanya `.tsx` dan `.jsx` pada Turbopack sebelum Next.js 16), tidak pada `.ts`. Loader berjalan sebelum `next-swc-loader`, sehingga membaca JSX asli Anda. Saat setiap file dikompilasi, kontennya diekstrak ke file `.content` dan di-build ke `.intlayer`.

</Tab>

 <Tab value="Babel">

### Babel

Untuk Next.js atau aplikasi berbasis Webpack lainnya yang menggunakan Babel, Anda dapat mengonfigurasi compiler menggunakan plugin `@intlayer/babel`.

#### Instalasi

```bash
npm install @intlayer/babel
```

#### Konfigurasi

Perbarui `babel.config.js` Anda (atau `babel.config.json`) untuk menyertakan plugin ekstraksi. Kami menyediakan helper `getExtractPluginOptions` untuk memuat konfigurasi Intlayer Anda secara otomatis.

```js fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  presets: ["next/babel"],
  plugins: [
    // Ekstrak konten dari komponen ke dalam kamus
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],
    // Optimalkan impor dengan mengganti useIntlayer dengan impor kamus langsung
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

Konten komponen Anda kemudian diekstrak ke kamus selama build.

 </Tab>
</Tabs>

### Konfigurasi kustom

Untuk menyesuaikan perilaku compiler, perbarui file `intlayer.config.ts` di root proyek Anda. Ke mana konten setiap komponen pergi, kunci kamusnya, dan format targetnya diatur dengan [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md). Jalankan `npx intlayer config explain <component>` untuk melihat aturan yang diterapkan pada sebuah komponen.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  /**
   * Ke mana konten hasil ekstraksi ditulis: glob `code` yang paling presisi yang menang.
   * Tanpa aturan: `./{{fileName}}.content.ts` di sebelah setiap komponen.
   */
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // Halaman ditulis ke file pesan next-intl, satu kunci per komponen
      code: "src/app/**/*.tsx",
      format: "next-intl",
    },
  ],

  compiler: {
    /**
     * Menunjukkan apakah kompiler harus diaktifkan.
     * Atur ke 'build-only' untuk melewatkan kompiler selama pengembangan dan mempercepat waktu mulai.
     */
    enabled: true,

    /**
     * Menunjukkan apakah komponen harus disimpan setelah ditransformasi.
     * Dengan begitu, kompiler hanya perlu dijalankan sekali untuk mentransformasi aplikasi, lalu dapat dihapus.
     */
    saveComponents: false,

    /**
     * Atribut yang diekstrak pada setiap elemen, selain atribut bawaan
     * `title`, `description`, `placeholder`, `alt`, `aria-label`, dan `label`.
     */
    extractAttributes: ["subtitle", "tooltip"],

    /**
     * Ekstrak juga props string komponen yang berupa teks
     * (`<SettingsRow hint="Shown in the sidebar" />`).
     */
    extractComponentProps: false,

    /**
     * Gunakan ulang hasil ekstraksi komponen yang tidak berubah antar-build.
     */
    cache: true,
  },
};

export default config;
```

### Referensi Konfigurasi Kompiler

Atur opsi berikut di blok `compiler` pada `intlayer.config.ts`:

- **enabled**:
  - _Tipe_: `boolean | 'build-only'`
  - _Default_: `false`
  - _Deskripsi_: Menunjukkan apakah kompiler harus diaktifkan.

- **saveComponents**:
  - _Tipe_: `boolean`
  - _Default_: `false`
  - _Deskripsi_: Menunjukkan apakah komponen harus disimpan setelah ditransformasi.
    - Jika `true`, compiler menulis ulang file komponen di disk. Perubahannya permanen, sehingga setelah itu compiler bisa dilepas.
    - Jika `false`, compiler menyisipkan pemanggilan `useIntlayer()` hanya pada output build, di memori. File sumber Anda tetap utuh.

- **extractAttributes**:
  - _Tipe_: `string[]`
  - _Default_: `undefined`
  - _Deskripsi_: Atribut yang diekstrak pada setiap elemen, di luar atribut bawaan `title`, `description`, `placeholder`, `alt`, `aria-label`, dan `label`. Berlaku untuk komponen React, Vue, Svelte, dan Angular.
  - _Contoh_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _Tipe_: `boolean`
  - _Default_: `false`
  - _Deskripsi_: Juga mengekstrak props string komponen yang berupa teks, seperti `<SettingsRow hint="Shown in the sidebar" />`.
  - _Catatan_: Hanya berlaku untuk elemen berhuruf kapital (`SettingsRow`, `Menu.Item`) dan untuk nilai yang terdiri dari dua kata atau lebih. Props identifier dan gaya tidak pernah diekstrak: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _Tipe_: `boolean`
  - _Default_: `true`
  - _Deskripsi_: Menggunakan kembali hasil ekstraksi komponen jika sumbernya, konfigurasi compiler, dan deklarasi kontennya tidak berubah sejak build terakhir. Hasil disimpan di `.intlayer/cache/compiler`.
  - _Catatan_: Mengedit sebuah komponen, atau file konten tempat ia diekstrak, hanya mengekstrak ulang komponen tersebut. Atur ke `false` untuk mengekstrak semua komponen pada setiap build.

### Atribut yang diekstrak

Pada template JSX, Vue, Svelte, dan Angular, compiler mengekstrak nilai string dari atribut berikut pada setiap elemen: `title`, `description`, `placeholder`, `alt`, `aria-label`, dan `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

Tambahkan atribut lain dengan `compiler.extractAttributes`, atau biarkan compiler memilih props komponen Anda yang berupa teks dengan `compiler.extractComponentProps`. Untuk mengecualikan satu nilai dari kamus, tandai dengan `intlayer-ignore-next-line` (lihat di bawah).

### String yang dideklarasikan di tingkat modul

String yang dideklarasikan di luar komponen (konstanta, array konfigurasi) hanya dibaca sekali, saat modul dimuat. Karena itu compiler membaca kamusnya setiap kali diakses, sehingga mengikuti pergantian locale:

```ts fileName="src/settings/labels.ts"
export const SETTINGS = [{ id: "theme", label: "Theme" }];

// Compiled to:
const content = () => getIntlayer("labels");
export const SETTINGS = [
  {
    id: "theme",
    get label() {
      return content().theme;
    },
  },
];
```

Properti objek menjadi getter, dan fungsi membaca kamus saat dipanggil. Nilai yang dihitung sekali di level modul (`const LABEL = "Theme"`, atau string di dalam array) mempertahankan locale saat itu, dan build mencantumkannya dalam peringatan. Pindahkan ke komponen, fungsi, atau properti objek agar mengikuti locale.

### Mengecualikan string dari ekstraksi

Compiler mengekstrak setiap string yang tampak seperti teks untuk pengguna, bahkan satu kata (`Save`, `Settings`, `Counter`). Ia tidak dapat membedakan label dari nama diri atau nama merek, jadi tandai dengan direktif komentar:

- `intlayer-ignore-next-line`: melewati string pada baris berikutnya. Jika diletakkan di atas elemen JSX, Vue, atau Svelte, direktif ini juga melewati teks dan atribut elemen tersebut.
- `intlayer-ignore-line`: melewati string pada barisnya sendiri.
- `intlayer-ignore-file`: melewati seluruh file. Letakkan di bagian atas file.

```tsx fileName="src/components/Author.tsx"
export const Author = () => {
  const brand = "Intlayer"; // intlayer-ignore-line

  return (
    <div>
      {/* intlayer-ignore-next-line */}
      <p title="John Doe">John Doe</p>
      <p>Written with {brand}</p>
    </div>
  );
};
```

Di template Vue, Svelte, dan Angular, gunakan komentar HTML: `<!-- intlayer-ignore-next-line -->`. Di template Pug, gunakan `//- intlayer-ignore-next-line`.

[Ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md) menuliskan komentar ini untuk Anda: pada file React, Vue, Svelte, dan Angular, setiap baris berisi teks hardcoded diakhiri `Extract · Ignore` (`Ignore` muncul saat compiler diaktifkan).

- [ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)

Elemen yang ditandai `translate="no"` mempertahankan teks dan atributnya apa adanya, di template JSX, Vue, Svelte, dan Angular:

```html
<span translate="no">Intlayer</span>
```

Aturan ESLint `intlayer/no-raw-text` membaca direktif yang sama, sehingga string yang dilewati juga tidak dilaporkan.

### Isi terjemahan yang hilang

Gunakan CLI untuk menemukan terjemahan yang hilang, lalu lengkapi:

```bash packageManager="npm"
npx intlayer test         # Uji apakah ada terjemahan yang hilang
```

```bash packageManager="yarn"
yarn intlayer test         # Uji apakah ada terjemahan yang hilang
```

```bash packageManager="pnpm"
pnpm intlayer test         # Uji apakah ada terjemahan yang hilang
```

```bash packageManager="bun"
bun x intlayer test         # Uji apakah ada terjemahan yang hilang
```

```bash packageManager="npm"
npx intlayer fill         # Isi terjemahan yang hilang
```

```bash packageManager="yarn"
yarn intlayer fill         # Isi terjemahan yang hilang
```

```bash packageManager="pnpm"
pnpm intlayer fill         # Isi terjemahan yang hilang
```

```bash packageManager="bun"
bun x intlayer fill         # Isi terjemahan yang hilang
```

### Ekstraksi

Untuk mengekstrak konten dari kode Anda, jalankan:

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

Pada proyek Angular, `intlayer extract` menulis ulang setiap komponen beserta templatenya, inline (`template`) atau di file `templateUrl`. Class membaca kontennya melalui field signal, `content = useIntlayer('key')`: `content().title` di template, `this.content().title.value` di method. Field teks menjadi getter agar mengikuti locale; field yang di-assign oleh kode mempertahankan locale saat ia dibuat.

### Pemeriksaan di CI

`intlayer extract --check` mengekstrak semua komponen di memori dan tidak menulis apa pun. Perintah ini keluar dengan kode 1 jika sebuah teks tidak ada di dictionary-nya (ekstraksi saat build), atau jika sebuah komponen masih berisi teks yang perlu diekstrak (`compiler.saveComponents`).

```bash packageManager="npm"
npx intlayer extract --check
```

```bash packageManager="yarn"
yarn intlayer extract --check
```

```bash packageManager="pnpm"
pnpm intlayer extract --check
```

```bash packageManager="bun"
bun x intlayer extract --check
```

> Untuk rincian lebih lanjut, silakan merujuk ke [dokumentasi CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)

- [dokumentasi CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bagaimana cara mengekstrak string hardcoded ke file terjemahan secara otomatis?">

Jalankan `npx intlayer extract` untuk memindahkan teks komponen Anda ke content file sekali saja. Untuk melakukannya pada setiap build, atur `compiler.enabled: true` di `intlayer.config.ts`: di Vite, plugin `intlayer()` kemudian menangani ekstraksi, dan di Next.js `withIntlayer` yang melakukannya, setelah `@intlayer/babel` terinstal. Secara default, setiap komponen mendapat file `.content.ts` di sebelahnya.

</Question>

<Question title="Mengapa sebagian teks hardcoded tidak diekstrak oleh Intlayer Compiler?">

Ekstraksi bergantung pada analisis statis, sehingga teks yang hanya ada saat runtime, seperti pesan error dari API, tidak bisa ditemukan. Atribut kustom memerlukan `compiler.extractAttributes`, dan teks yang diteruskan sebagai prop komponen mungkin memerlukan `compiler.extractComponentProps`. Periksa juga apakah ada `translate="no"` atau komentar `intlayer-ignore`. Di Next.js, loader tidak memproses file `.ts`.

</Question>

<Question title="Apakah Intlayer Compiler menerjemahkan konten saya?">

Ekstraksi dan terjemahan adalah dua langkah. Compiler memindahkan teks Anda ke dictionary, dalam bahasa yang Anda tulis. Untuk menambahkan locale lain, jalankan `npx intlayer test` untuk mendaftar terjemahan yang belum ada, lalu [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/fill.md) untuk menerjemahkannya dengan AI. Review terjemahan yang dihasilkan seperti perubahan kode lainnya.

</Question>

<Question title="Bisakah Intlayer Compiler menulis ke file JSON next-intl atau i18next?">

Bisa. Content rule dengan `format` mengirim teks yang diekstrak ke file pesan next-intl, i18next, vue-i18n, react-intl, atau Lingui, bukan ke file `.content.ts`. Anda mencocokkan komponen dengan glob `code`, sehingga Anda bisa mempertahankan susunan file saat ini untuk sebagian aplikasi. Lihat [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md).

</Question>

</FAQ>
