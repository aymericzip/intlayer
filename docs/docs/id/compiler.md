---
createdAt: 2025-09-09
updatedAt: 2026-12-19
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
    changes: "Memilih ke mana konten hasil ekstraksi pergi dengan aturan konten. `compiler.output`, `compiler.noMetadata`, dan `compiler.dictionaryKeyPrefix` digantikan. Ekstraksi berjalan tanpa path output, dan juga ke file pesan next-intl, i18next, vue-i18n, react-intl, atau Lingui"
  - version: 10.0.0
    date: 2026-12-19
    changes: 'Ekstraksi template Angular dan template Pug Vue, `translate="no"` dilewati, parsing file Flow, tambah `intlayer extract --check`'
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

**Intlayer Compiler** adalah alat yang kuat yang dirancang untuk mengotomatisasi proses internasionalisasi (i18n) dalam aplikasi Anda. Alat ini memindai kode sumber Anda (JSX, TSX, Vue, Svelte) untuk deklarasi konten, mengekstraknya, dan secara otomatis menghasilkan file kamus yang diperlukan. Ini memungkinkan Anda untuk menjaga konten tetap berdekatan dengan komponen Anda sementara Intlayer menangani manajemen dan sinkronisasi kamus Anda.

## Mengapa Menggunakan Intlayer Compiler?

- **Otomatisasi**: Menghilangkan penyalinan konten manual ke dalam kamus.

- **Kecepatan**: Ekstraksi konten yang dioptimalkan memastikan proses build Anda tetap cepat.

- **Developer Experience**: Jaga deklarasi konten tetap berada di tempat penggunaannya, meningkatkan maintainability.

- **Otomatisasi**: Menghilangkan penyalinan konten secara manual ke dalam kamus.
- **Kecepatan**: Ekstraksi konten yang dioptimalkan memastikan proses build Anda tetap cepat.
- **Pengalaman Pengembang**: Menjaga deklarasi konten tepat di tempat mereka digunakan, meningkatkan pemeliharaan.
- **Pembaruan Langsung**: Mendukung Hot Module Replacement (HMR) untuk umpan balik instan selama pengembangan.

Lihat posting blog [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/compiler_vs_declarative_i18n.md) untuk perbandingan yang lebih mendalam.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/compiler_vs_declarative_i18n.md)

## Mengapa Tidak Menggunakan Intlayer Compiler?

Meskipun compiler menawarkan pengalaman "langsung bekerja" yang sangat baik, compiler juga memperkenalkan beberapa kompromi yang harus Anda ketahui:

- **Ambiguitas heuristik**: Compiler harus menebak apa yang merupakan konten yang ditujukan untuk pengguna versus logika aplikasi (misalnya, `className="active"`, kode status, ID produk). Dalam codebase yang kompleks, ini dapat menyebabkan false positive atau string yang terlewat yang memerlukan anotasi manual dan pengecualian.
- **Ekstraksi hanya statis**: Ekstraksi berbasis compiler bergantung pada analisis statis. String yang hanya ada saat runtime (kode kesalahan API, field CMS, dll.) tidak dapat ditemukan atau diterjemahkan oleh compiler saja, jadi Anda masih memerlukan strategi i18n runtime yang melengkapi.

- **Ekstraksi statis saja**: Ekstraksi berbasis compiler mengandalkan analisis statis. String yang hanya ada saat runtime (kode error API, field CMS, dll.) tidak dapat ditemukan atau diterjemahkan oleh compiler saja, jadi Anda masih memerlukan strategi i18n runtime yang komplementer.

Untuk perbandingan arsitektur yang lebih mendalam, lihat posting blog [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/compiler_vs_declarative_i18n.md).

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/compiler_vs_declarative_i18n.md)

Sebagai alternatif, untuk mengotomatisasi proses i18n Anda sambil mempertahankan kontrol penuh atas konten Anda, Intlayer juga menyediakan perintah auto-ekstraksi `intlayer extract` (lihat [dokumentasi CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md)), atau perintah `Intlayer: extract content to Dictionary` dari ekstensi Intlayer VS Code (lihat [dokumentasi ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)).

- [dokumentasi CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md)
- [dokumentasi ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)

## Penggunaan

> Cara tercepat memasang compiler adalah `npx intlayer init --interactive`: saat ditanya bagaimana Anda mendeklarasikan konten, pilih sebuah layout dan perintah ini akan menulis aturan konten yang sesuai. Lihat [referensi perintah `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/init.md). Di Next.js dan Vite, compiler aktif begitu `compiler.enabled` diatur. Tanpa aturan, konten hasil ekstraksi ditulis ke `./{{fileName}}.content.ts` di sebelah setiap komponen.

<Tabs>
 <Tab value='vite'>

### Vite

Untuk aplikasi berbasis Vite (React, Vue, Svelte, dll.), cara termudah menggunakan compiler adalah melalui plugin `vite-intlayer`.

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

See complete tutorial: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+react.md)

#### Dukungan Framework

Plugin Vite secara otomatis mendeteksi dan menangani berbagai jenis file:

- **React / JSX / TSX**: Ditangani secara native.

- **Vue**: Ditangani oleh `@intlayer/vue-compiler`, yang disertakan dalam `vue-intlayer`.

- **Svelte**: Ditangani oleh `@intlayer/svelte-compiler`, yang disertakan dalam `svelte-intlayer`.

- **Vue dengan Pug** (`<template lang="pug">`): dibaca melalui paket `pug` yang sudah diinstal proyek Anda untuk mengompilasinya.

Tidak perlu paket tambahan: ekstraktor Vue dan Svelte sudah disertakan dalam `vue-intlayer` dan `svelte-intlayer`, yang sudah terpasang di proyek Anda.

 </Tab>
 <Tab value='nextjs'>

### Next.js

Di Next.js compiler berjalan sebagai bundler loader, `next-intlayer/extractor-loader`. `withIntlayer` mendaftarkannya untuk Anda di **kedua** Turbopack dan webpack, tidak ada `babel.config.js` yang perlu ditulis.

#### Instalasi

```bash
npm install @intlayer/babel
```

#### Konfigurasi

Tidak ada yang perlu dikonfigurasi. Selama `next.config.ts` Anda melalui `withIntlayer`, menginstal `@intlayer/babel` sudah cukup agar loader terdaftar:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

Loader berjalan pada file `.tsx` dan `.jsx`, mendahului `next-swc-loader`, sehingga membaca JSX asli Anda. Konten yang dideklarasikan dalam komponen Anda diekstrak ke file `.content` dan dibangun ke dalam `.intlayer` saat file dikompilasi.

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

Konfigurasi ini memastikan bahwa konten yang dideklarasikan dalam komponen Anda secara otomatis diekstraksi dan digunakan untuk menghasilkan kamus selama proses build Anda.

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
```

### Referensi Konfigurasi Kompiler

Properti berikut dapat dikonfigurasi dalam blok `compiler` pada file `intlayer.config.ts` Anda:

- **enabled**:
  - _Tipe_: `boolean | 'build-only'`
  - _Default_: `true`
  - _Deskripsi_: Menunjukkan apakah kompiler harus diaktifkan.

- **saveComponents**:
  - _Tipe_: `boolean`
  - _Default_: `false`
  - _Deskripsi_: Menunjukkan apakah komponen harus disimpan setelah ditransformasi.

- **extractAttributes**:
  - _Tipe_: `string[]`
  - _Default_: `undefined`
  - _Deskripsi_: Atribut yang diekstrak pada setiap elemen, selain atribut bawaan `title`, `description`, `placeholder`, `alt`, `aria-label`, dan `label`. Berlaku untuk komponen React, Vue, dan Svelte.
  - _Contoh_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _Tipe_: `boolean`
  - _Default_: `false`
  - _Deskripsi_: Juga mengekstrak props string komponen yang berupa teks, seperti `<SettingsRow hint="Shown in the sidebar" />`.
  - _Catatan_: Hanya berlaku untuk elemen berhuruf kapital (`SettingsRow`, `Menu.Item`) dan untuk nilai yang terdiri dari dua kata atau lebih. Props identifier dan gaya tidak pernah diekstrak: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _Tipe_: `boolean`
  - _Default_: `true`
  - _Deskripsi_: Menggunakan ulang hasil ekstraksi sebuah komponen jika kode sumbernya, konfigurasi compiler, maupun deklarasi kontennya tidak berubah sejak build terakhir, sehingga build kedua tidak mengekstrak ulang komponen yang sama. Hasilnya disimpan di `.intlayer/cache/compiler`.
  - _Catatan_: Mengedit sebuah komponen, atau file konten tempat ia diekstrak, hanya mengekstrak ulang komponen tersebut. Atur ke `false` untuk mengekstrak semua komponen pada setiap build.

### Atribut yang diekstrak

Di template JSX, Vue, dan Svelte, compiler mengekstrak nilai string dari atribut berikut pada setiap elemen: `title`, `description`, `placeholder`, `alt`, `aria-label`, dan `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

Tambahkan atribut lain dengan `compiler.extractAttributes`, atau biarkan compiler memilih props komponen Anda yang berupa teks dengan `compiler.extractComponentProps`. Untuk mengecualikan satu nilai dari kamus, tandai dengan `intlayer-ignore-next-line` (lihat di bawah).

### String yang dideklarasikan di tingkat modul

String yang dideklarasikan di luar komponen (konstanta, array konfigurasi) dibaca saat modul dimuat. Sebagai gantinya, compiler membaca kamusnya setiap kali diakses, sehingga string tersebut mengikuti pergantian bahasa:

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

Properti objek menjadi getter, dan fungsi membaca kamus saat dipanggil. Nilai yang dihitung sekali di tingkat modul, seperti `const LABEL = "Theme"` atau string di dalam array, tetap memakai bahasa saat itu. Build mencantumkan string-string ini dalam sebuah peringatan. Pindahkan string tersebut ke dalam komponen, fungsi, atau properti objek agar mengikuti bahasa yang aktif.

### Mengecualikan string dari ekstraksi

Compiler mengekstrak setiap string yang terlihat seperti teks untuk pengguna, termasuk kata tunggal seperti `Save`, `Settings`, atau `Counter`. Compiler tidak bisa membedakan label dari nama diri atau nama merek, jadi tandai keduanya dengan direktif komentar:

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

[ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md) menulis komentar ini untuk Anda: setiap baris yang berisi teks hardcode diakhiri dengan `Extract · Ignore`, di file React, Vue, Svelte, dan Angular.

- [ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)

Elemen yang ditandai `translate="no"` mempertahankan teks dan atributnya apa adanya, di template JSX, Vue, Svelte, dan Angular:

```html
<span translate="no">Intlayer</span>
```

Aturan ESLint `intlayer/no-raw-text` membaca direktif yang sama, sehingga string yang dilewati juga tidak dilaporkan.

### Isi terjemahan yang hilang

Intlayer menyediakan alat CLI untuk membantu Anda mengisi terjemahan yang hilang. Anda dapat menggunakan perintah `intlayer` untuk menguji dan mengisi terjemahan yang hilang dari kode Anda.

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

Intlayer menyediakan alat CLI untuk membantu Anda mengekstrak konten dari kode Anda. Anda dapat menggunakan perintah `intlayer extract` untuk mengekstrak konten dari kode Anda.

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

Di proyek Angular, `intlayer extract` menulis ulang setiap komponen beserta template-nya, inline (`template`) atau di file `templateUrl`. Class membaca kontennya lewat field signal, `content = useIntlayer('key')`: template dengan `content().title`, method dengan `this.content().title.value`. Field teks menjadi getter agar mengikuti locale; field yang di-assign ulang oleh kode mempertahankan teks locale saat field itu dibuat.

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
