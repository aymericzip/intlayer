---
createdAt: 2024-08-14
updatedAt: 2026-12-23
priority: 8
title: "Mengapa Intlayer? Keunggulan dibanding library i18n lain"
description: Temukan manfaat dan keuntungan menggunakan Intlayer dalam proyek Anda. Pahami mengapa Intlayer menonjol di antara kerangka kerja lainnya.
keywords:
  - Manfaat
  - Keuntungan
  - Intlayer
  - Kerangka Kerja
  - Perbandingan
slugs:
  - doc
  - why
history:
  - version: 8.11.2
    date: 2026-05-31
    changes: "Tambahkan Mengapa Intlayer di atas bagian alternatif"
  - version: 7.3.1
    date: 2025-11-27
    changes: "Rilis Kompiler"
  - version: 5.8.0
    date: 2025-08-19
    changes: "Pembaruan tabel komparatif"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Riwayat awal"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1317s
---

# Mengapa Anda harus mempertimbangkan Intlayer?

<iframe title="Semua tentang i18n: Panduan lengkap internasionalisasi web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1317&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Apa itu Intlayer?

**Intlayer** adalah library internasionalisasi yang dirancang khusus untuk pengembang JavaScript. Ini memungkinkan deklarasi konten Anda di mana saja dalam kode Anda. Ini mengonversi deklarasi konten multibahasa menjadi kamus terstruktur untuk diintegrasikan dengan mudah dalam kode Anda. Menggunakan TypeScript, **Intlayer** membuat pengembangan Anda lebih kuat dan efisien.

## Mengapa Intlayer dibandingkan alternatif?

Dibandingkan dengan solusi utama seperti `next-intl` atau `i18next`, Intlayer adalah solusi yang hadir dengan pengoptimalan terintegrasi seperti:

<AccordionGroup>
<Accordion header="Ukuran bundle">

Daripada memuat file JSON berukuran besar ke halaman Anda, muat saja konten yang diperlukan. Intlayer membantu **mengurangi ukuran bundle dan halaman Anda hingga 50%**.

</Accordion>
<Accordion header="Kemampuan Pemeliharaan">

Mencakup konten aplikasi Anda **memfasilitasi pemeliharaan** untuk aplikasi berskala besar. Anda dapat menduplikasi atau menghapus satu folder fitur tanpa beban mental untuk meninjau seluruh basis kode konten Anda. Selain itu, Intlayer **fully typed** (memiliki type safety penuh) untuk memastikan keakuratan konten Anda.

</Accordion>
<Accordion header="Agen AI">

Menempatkan konten bersama **mengurangi konteks yang diperlukan** dengan Model Bahasa Besar (LLM). Intlayer juga dilengkapi dengan serangkaian alat, seperti **CLI** untuk menguji terjemahan yang hilang, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)**, dan **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)**, untuk menjadikan pengalaman pengembang (DX) lebih lancar bagi agen AI.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)

</Accordion>
<Accordion header="Fitur">

Intlayer menawarkan sejumlah fitur tambahan yang tidak dimiliki solusi i18n lainnya, seperti [Dukungan Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/markdown.md), [mengambil konten eksternal](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/function_fetching.md), [file pemuatan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/file.md), [pembaruan konten langsung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/live.md), [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md) dan banyak lagi.

- [Dukungan Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/markdown.md)
- [mengambil konten eksternal](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/function_fetching.md)
- [file pemuatan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/file.md)
- [pembaruan konten langsung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/live.md)
- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)

</Accordion>
<Accordion header="Otomatisasi">

Gunakan otomatisasi untuk menerjemahkan dalam pipeline CI/CD Anda menggunakan LLM pilihan Anda dengan biaya penyedia AI Anda. Intlayer juga menawarkan **compiler** untuk mengotomatiskan ekstraksi konten, sert[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md) untuk membantu **menerjemahkan di latar belakang**.

- [platform web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

</Accordion>
<Accordion header="Performa">

Menghubungkan file JSON berukuran besar ke komponen dapat menyebabkan masalah performa dan reaktivitas. Intlayer mengoptimalkan pemuatan konten Anda pada saat build.

</Accordion>
<Accordion header="Menskalakan tanpa pengembang">

Lebih dari sekedar solusi i18n, Intlayer menyediakan **[editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)** yang dihosting sendiri dan **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)** untuk membantu Anda mengelola konten multibahasa secara **real-time**, membuat kolaborasi dengan penerjemah, copywriter, dan anggota tim lainnya menjadi lancar. Konten dapat disimpan secara lokal dan/atau jarak jauh.

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

</Accordion>
<Accordion header="Desain lintas kerangka">

Jika Anda menggunakan kerangka kerja yang berbeda untuk bagian aplikasi yang berbeda (misalnya, React, React-native, Vue, Angular, Svelte, dll.), Intlayer menyediakan cara untuk **menggunakan sintaks umum dan implementasi di semua framework frontend utama**. Anda juga akan dapat membagikan deklarasi konten Anda ke seluruh sistem desain, aplikasi, backend, dll.

</Accordion>
</AccordionGroup>

## Mengapa Intlayer dibuat?

Intlayer dibuat untuk mengatasi masalah umum yang mempengaruhi semua library i18n populer seperti `next-intl`, `react-i18next`, `react-intl`, `next-i18next`, `react-intl`, dan `vue-i18n`.

Semua solusi ini mengadopsi pendekatan terpusat untuk mendaftar dan mengelola konten Anda. Contohnya:

```bash
.
├── locales
│   ├── en.json
│   ├── es.json
│   └── fr.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

Atau di sini menggunakan namespace:

```bash
.
├── locales
│   ├── en
│   │  ├── footer.json
│   │  └── navbar.json
│   ├── fr
│   │  ├── footer.json
│   │  └── navbar.json
│   └── es
│      ├── footer.json
│      └── navbar.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

Tipe arsitektur ini memperlambat proses pengembangan dan membuat codebase lebih kompleks untuk dipertahankan karena beberapa alasan:

1. **Untuk setiap komponen baru yang dibuat, Anda harus:**
   - Membuat resource/namespace baru di folder `locales`
   - Mengingat untuk mengimpor namespace baru di halaman Anda
   - Menerjemahkan konten Anda (sering dilakukan secara manual dengan copy/paste dari penyedia AI)

2. **Untuk setiap perubahan yang dilakukan pada komponen Anda, Anda harus:**
   - Mencari resource/namespace terkait (jauh dari komponen)
   - Menerjemahkan konten Anda
   - Memastikan konten Anda terbaru untuk setiap locale
   - Memverifikasi namespace Anda tidak mencakup key/value yang tidak digunakan
   - Memastikan struktur file JSON Anda sama untuk semua locale

Pada proyek profesional yang menggunakan solusi ini, platform lokalisasi sering digunakan untuk membantu mengelola terjemahan konten Anda. Namun, ini dapat dengan cepat menjadi mahal untuk proyek besar.

Untuk mengatasi masalah ini, Intlayer mengadopsi pendekatan yang membatasi konten Anda per-komponen dan menjaga konten Anda dekat dengan komponen Anda, seperti yang sering kita lakukan dengan CSS (`styled-components`), types, dokumentasi (`storybook`), atau unit tests (`jest`).

```bash codeFormat="typescript"
.
└── components
    └── MyComponent
        ├── index.content.ts
        ├── index.test.tsx
        ├── index.stories.tsx
        └── index.tsx
```

```bash codeFormat="commonjs"
.
└── components
    └── MyComponent
        ├── index.content.cjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```bash codeFormat="esm"
.
└── components
    └── MyComponent
        ├── index.content.mjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```tsx fileName="./components/MyComponent/index.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const componentExampleContent = {
  key: "component-example",
  content: {
    myTranslatedContent: t({
      id: "Halo Dunia",
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
    }),
  },
} satisfies Dictionary;

export default componentExampleContent;
```

```tsx fileName="./components/MyComponent/index.tsx" codeFormat={["typescript", "esm"]}
import { useIntlayer } from "react-intlayer";

export const ComponentExample = () => {
  const { myTranslatedContent } = useIntlayer("component-example");

  return <span>{myTranslatedContent}</span>;
};
```

Pendekatan ini memungkinkan Anda untuk:

1. **Meningkatkan kecepatan pengembangan**
   - File `.content.{ts|js|mjs|cjs|json|tsx|jsx|md|mdx|yaml|yml}` dapat dibuat menggunakan ekstensi VSCode
   - Alat AI autocompletion di IDE Anda (seperti GitHub Copilot) dapat membantu Anda mendeklarasikan konten Anda, mengurangi copy/paste

2. **Membersihkan codebase Anda**
   - Mengurangi kompleksitas
   - Meningkatkan maintainability

3. **Menduplikasi komponen Anda dan konten terkait dengan lebih mudah (Contoh: komponen login/register, dll.)**
   - Dengan membatasi risiko berdampak pada konten komponen lain
   - Dengan copy/paste konten Anda dari satu aplikasi ke aplikasi lain tanpa dependensi eksternal

4. **Hindari mengotori codebase Anda dengan key/value yang tidak digunakan untuk komponen yang tidak digunakan**
   - Jika Anda tidak menggunakan komponen, Intlayer tidak akan mengimpor konten terkaitnya
   - Jika Anda menghapus komponen, Anda akan lebih mudah mengingat untuk menghapus konten terkaitnya karena akan ada di folder yang sama

5. **Kurangi biaya reasoning untuk agen AI untuk mendeklarasikan konten multibahasa Anda**
   - Agen AI tidak akan harus memindai seluruh codebase Anda untuk mengetahui di mana harus mengimplementasikan konten Anda
   - Terjemahan dapat dilakukan dengan mudah oleh alat AI autocompletion di IDE Anda (seperti GitHub Copilot)

6. **Optimalkan kinerja loading**
   - Jika komponen di-lazy-load, konten terkaitnya akan dimuat pada saat yang sama

> Untuk memahami asal-usul pustaka-pustaka ini, baca sejarah i18n di JavaScript.

- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)

## Fitur Tambahan Intlayer

| Feature                                                                                                                         | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/frameworks.svg?raw=true)                                | **Dukungan Lintas Framework**<br><br>Intlayer kompatibel dengan semua framework dan library utama, termasuk Next.js, React, Vite, Vue.js, Nuxt, Preact, Express, dan lainnya.                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/content.svg?raw=true)                            | **Manajemen Konten Bertenaga JavaScript**<br><br>Manfaatkan fleksibilitas JavaScript untuk mendefinisikan dan mengelola konten Anda secara efisien. <br><br> - [Deklarasi konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                          |
| <img src="https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true" alt="Feature" width="700"> | **Compiler**<br><br>Intlayer Compiler mengekstrak konten secara otomatis dari komponen dan menghasilkan file kamus.<br><br> - [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/per-locale.svg?raw=true)                         | **File Deklarasi Konten Per-Locale**<br><br>Percepat pengembangan Anda dengan mendeklarasikan konten Anda sekali, sebelum pembuatan otomatis.<br><br> - [File Deklarasi Konten Per-Locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md)                                                                                                                                                                                                                                                                                                                                                         |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)                       | **Lingkungan Aman Tipe**<br><br>Manfaatkan TypeScript untuk memastikan definisi konten dan kode Anda bebas kesalahan, sambil juga menikmati autocompletion IDE.<br><br> - [Konfigurasi TypeScript](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                   |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/config.svg?raw=true)                             | **Penyiapan Disederhanakan**<br><br>Mulai dengan cepat dengan konfigurasi minimal. Sesuaikan pengaturan untuk internasionalisasi, routing, AI, build, dan penanganan konten dengan mudah. <br><br> - [Jelajahi integrasi Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                          |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/hook.svg?raw=true)                               | **Pengambilan Konten Disederhanakan**<br><br>Tidak perlu memanggil fungsi `t` Anda untuk setiap bagian konten. Ambil semua konten Anda secara langsung menggunakan satu hook.<br><br> - [Integrasi React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                           |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/server.svg?raw=true)                             | **Implementasi Komponen Server Konsisten**<br><br>Sangat cocok untuk komponen server Next.js, gunakan implementasi yang sama untuk komponen klien dan server, tidak perlu melewatkan fungsi `t` Anda di setiap komponen server. <br><br> - [Komponen Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                           |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)                              | **Codebase Terorganisir**<br><br>Jaga codebase Anda lebih terorganisir: 1 komponen = 1 kamus dalam folder yang sama. Terjemahan yang dekat dengan komponen mereka masing-masing meningkatkan kemudahan pemeliharaan dan kejelasan. <br><br> - [Cara Kerja Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/how_works_intlayer.md)                                                                                                                                                                                                                                                                             |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/routing.svg?raw=true)                            | **Routing Ditingkatkan**<br><br>Dukungan lengkap routing aplikasi, beradaptasi dengan mulus dengan struktur aplikasi yang kompleks, untuk Next.js, React, Vite, Vue.js, dll.<br><br> - [Jelajahi integrasi Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/markdown.svg?raw=true)                           | **Dukungan Markdown**<br><br>Impor dan interpretasikan file locale dan Markdown jarak jauh untuk konten multibahasa seperti kebijakan privasi, dokumentasi, dll. Interpretasikan dan buat metadata Markdown dapat diakses dalam kode Anda.<br><br> - [File konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/file.md)                                                                                                                                                                                                                                                                                 |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)                             | **Editor Visual & Intlayer Studio Gratis**<br><br>Editor visual dan Intlayer Studio gratis tersedia untuk penulis konten, menghilangkan kebutuhan akan platform lokalisasi. Jaga konten Anda tetap tersinkronisasi menggunakan Git, atau eksternalisasi sepenuhnya atau sebagian dengan Intlayer Studio.<br><br> - [Intlayer Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md) <br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)                                                                                             |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/bundle.webp?raw=true)                                   | **Konten Tree-shakable**<br><br>Konten tree-shakable, mengurangi ukuran bundle akhir. Memuat konten per komponen, mengecualikan konten yang tidak digunakan dari bundle Anda. Mendukung lazy loading untuk meningkatkan efisiensi loading aplikasi. <br><br> - [Optimasi build aplikasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/how_works_intlayer.md#app-build-optimization)                                                                                                                                                                                                                                 |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/static-rendering.svg?raw=true)                   | **Rendering Statis**<br><br>Tidak memblokir Rendering Statis. <br><br> - [Integrasi Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)                                 | **Terjemahan Bertenaga AI**<br><br>Ubah situs web Anda menjadi 231 bahasa dengan hanya satu klik menggunakan alat terjemahan bertenaga AI Intlayer yang canggih menggunakan penyedia/kunci API AI Anda sendiri. <br><br> - [Integrasi CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/CI_CD.md) <br> - [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md) <br> - [Isi Otomatis](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/autoFill.md)                                                                                                              |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/mcp.svg?raw=true)                                | **Integrasi MCP Server**<br><br>Menyediakan server MCP (Model Context Protocol) untuk otomasi IDE, memungkinkan manajemen konten dan alur kerja i18n yang mulus langsung dalam lingkungan pengembangan Anda. <br><br> - [MCP Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)                                                                                                                                                                                                                                                                                                                    |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)                             | **Ekstensi VSCode**<br><br>Intlayer menyediakan ekstensi VSCode untuk membantu Anda mengelola konten dan terjemahan, membangun kamus Anda, menerjemahkan konten Anda, dan lainnya. <br><br> - [Ekstensi VSCode](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                  |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/interoperability.svg?raw=true)                          | **Interoperabilitas**<br><br>Memungkinkan interoperabilitas dengan react-i18next, next-i18next, next-intl, dan react-intl. <br><br> - [Intlayer dan react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/intlayer_with_react-intl.md) <br> - [Intlayer dan next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/intlayer_with_next-intl.md) <br> - [Intlayer dan next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/intlayer_with_next-i18next.md) <br> - [Compat adapter Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md) |
| Testing Missing Translations (CLI/CI)                                                                                           | ✅ CLI: npx intlayer content test (audit ramah-CI)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |

## Perbandingan Intlayer dengan solusi lain

| Fitur                                               | `intlayer`                                                                                                                             | `react-i18next`                                                                                                     | `react-intl` (FormatJS)                                                                                                                    | `lingui`                                                          | `next-intl`                                                                                                         | `next-i18next`                                                                                                      | `vue-i18n`                                                 |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| **Terjemahan Dekat dengan Komponen**                | ✅ Ya, konten diletakkan bersama setiap komponen                                                                                       | ❌ Tidak                                                                                                            | ❌ Tidak                                                                                                                                   | ❌ Tidak                                                          | ❌ Tidak                                                                                                            | ❌ Tidak                                                                                                            | ✅ Ya - menggunakan `Single File Components` (SFCs)        |
| **Integrasi TypeScript**                            | ✅ Lanjutan, tipe yang ketat dan auto-generated                                                                                        | ⚠️ Dasar; konfigurasi tambahan untuk keamanan                                                                       | ✅ Baik, tetapi kurang ketat                                                                                                               | ⚠️ Typing, perlu konfigurasi                                      | ✅ Baik                                                                                                             | ⚠️ Dasar                                                                                                            | ✅ Baik (tipe tersedia; keamanan kunci perlu setup)        |
| **Deteksi Terjemahan Hilang**                       | ✅ Error TypeScript dan error/warning saat build-time                                                                                  | ⚠️ Sebagian besar fallback string saat runtime                                                                      | ⚠️ Fallback string                                                                                                                         | ⚠️ Perlu konfigurasi tambahan                                     | ⚠️ Fallback runtime                                                                                                 | ⚠️ Fallback runtime                                                                                                 | ⚠️ Fallback/peringatan runtime (dapat dikonfigurasi)       |
| **Konten Kaya (JSX/Markdown/komponen)**             | ✅ Dukungan langsung                                                                                                                   | ⚠️ Terbatas / interpolasi saja                                                                                      | ⚠️ Sintaks ICU, bukan JSX asli                                                                                                             | ⚠️ Terbatas                                                       | ❌ Tidak dirancang untuk node kaya                                                                                  | ⚠️ Terbatas                                                                                                         | ⚠️ Terbatas (komponen via `<i18n-t>`, Markdown via plugin) |
| **Terjemahan Bertenaga AI**                         | ✅ Ya, mendukung multiple AI provider. Dapat digunakan dengan API key Anda sendiri. Mempertimbangkan konteks aplikasi dan scope konten | ❌ Tidak                                                                                                            | ❌ Tidak                                                                                                                                   | ❌ Tidak                                                          | ❌ Tidak                                                                                                            | ❌ Tidak                                                                                                            | ❌ Tidak                                                   |
| **Editor Visual**                                   | ✅ Ya, Visual Editor lokal + Intlayer Studio opsional; dapat mengeksternal konten codebase; embeddable                                 | ❌ Tidak / tersedia via platform lokalisasi eksternal                                                               | ❌ Tidak / tersedia via platform lokalisasi eksternal                                                                                      | ❌ Tidak / tersedia via platform lokalisasi eksternal             | ❌ Tidak / tersedia via platform lokalisasi eksternal                                                               | ❌ Tidak / tersedia via platform lokalisasi eksternal                                                               | ❌ Tidak / tersedia via platform lokalisasi eksternal      |
| **Routing Terlokalisasi**                           | ✅ Ya, mendukung path terlokalisasi out of the box (bekerja dengan Next.js & Vite)                                                     | ⚠️ Tidak built-in, memerlukan plugin (mis. `next-i18next`) atau konfigurasi router custom                           | ❌ Tidak, hanya pemformatan pesan, routing harus manual                                                                                    | ⚠️ Tidak built-in, memerlukan plugin atau konfigurasi manual      | ✅ Built-in, App Router mendukung segmen `[locale]`                                                                 | ✅ Built-in                                                                                                         | ✅ Built-in                                                |
| **Generasi Rute Dinamis**                           | ✅ Ya                                                                                                                                  | ⚠️ Plugin/ekosistem atau setup manual                                                                               | ❌ Tidak disediakan                                                                                                                        | ⚠️ Plugin/manual                                                  | ✅ Ya                                                                                                               | ✅ Ya                                                                                                               | ❌ Tidak disediakan (Nuxt i18n menyediakan)                |
| **Pluralisasi**                                     | ✅ Pola berbasis enumerasi                                                                                                             | ✅ Dapat dikonfigurasi (plugin seperti i18next-icu)                                                                 | ✅ (ICU)                                                                                                                                   | ✅ (ICU/messageformat)                                            | ✅ Baik                                                                                                             | ✅ Baik                                                                                                             | ✅ Aturan plural built-in                                  |
| **Pemformatan (tanggal, angka, mata uang)**         | ✅ Formatter yang optimal (Intl under the hood)                                                                                        | ⚠️ Via plugin atau penggunaan Intl custom                                                                           | ✅ Formatter ICU                                                                                                                           | ✅ Pembantu ICU/CLI                                               | ✅ Baik (pembantu Intl)                                                                                             | ✅ Baik (pembantu Intl)                                                                                             | ✅ Formatter tanggal/angka built-in (Intl)                 |
| **Format Konten**                                   | ✅ .tsx, .ts, .js, .json, .md, .txt, (.yaml WIP)                                                                                       | ⚠️ .json                                                                                                            | ✅ .json, .js                                                                                                                              | ⚠️ .po, .json                                                     | ✅ .json, .js, .ts                                                                                                  | ⚠️ .json                                                                                                            | ✅ .json, .js                                              |
| **Dukungan ICU**                                    | ⚠️ WIP                                                                                                                                 | ⚠️ Via plugin (i18next-icu)                                                                                         | ✅ Ya                                                                                                                                      | ✅ Ya                                                             | ✅ Ya                                                                                                               | ⚠️ Via plugin (`i18next-icu`)                                                                                       | ⚠️ Via formatter/compiler custom                           |
| **Pembantu SEO (hreflang, sitemap)**                | ✅ Tool built-in: pembantu untuk sitemap, robots.txt, metadata                                                                         | ⚠️ Plugin komunitas/manual                                                                                          | ❌ Bukan core                                                                                                                              | ❌ Bukan core                                                     | ✅ Baik                                                                                                             | ✅ Baik                                                                                                             | ❌ Bukan core (Nuxt i18n menyediakan pembantu)             |
| **Ekosistem / Komunitas**                           | ⚠️ Lebih kecil tetapi berkembang cepat dan responsif                                                                                   | ✅ Terbesar dan matang                                                                                              | ✅ Besar                                                                                                                                   | ⚠️ Lebih kecil                                                    | ✅ Mid-size, fokus Next.js                                                                                          | ✅ Mid-size, fokus Next.js                                                                                          | ✅ Besar di ekosistem Vue                                  |
| **Server-side Rendering & Server Components**       | ✅ Ya, streamlined untuk SSR / React Server Components                                                                                 | ⚠️ Didukung di level halaman tetapi perlu melewatkan t-functions di component tree untuk children server components | ⚠️ Didukung di level halaman dengan setup tambahan, tetapi perlu melewatkan t-functions di component tree untuk children server components | ✅ Didukung, setup diperlukan                                     | ⚠️ Didukung di level halaman tetapi perlu melewatkan t-functions di component tree untuk children server components | ⚠️ Didukung di level halaman tetapi perlu melewatkan t-functions di component tree untuk children server components | ✅ SSR via Nuxt/Vue SSR (tidak ada RSC)                    |
| **Tree-shaking (muat hanya konten yang digunakan)** | ✅ Ya, per-komponen saat build time via plugin Babel/SWC                                                                               | ⚠️ Biasanya memuat semua (dapat ditingkatkan dengan namespace/code-splitting)                                       | ⚠️ Biasanya memuat semua                                                                                                                   | ❌ Bukan default                                                  | ⚠️ Parsial                                                                                                          | ⚠️ Parsial                                                                                                          | ⚠️ Parsial (dengan code-splitting/setup manual)            |
| **Lazy loading**                                    | ✅ Ya, per-locale / per-dictionary                                                                                                     | ✅ Ya (mis., backend/namespace on demand)                                                                           | ✅ Ya (split locale bundle)                                                                                                                | ✅ Ya (dynamic catalog import)                                    | ✅ Ya (per-route/per-locale), perlu manajemen namespace                                                             | ✅ Ya (per-route/per-locale), perlu manajemen namespace                                                             | ✅ Ya (async locale message)                               |
| **Hapus konten yang tidak digunakan**               | ✅ Ya, per-dictionary saat build time                                                                                                  | ❌ Tidak, hanya via segmentasi namespace manual                                                                     | ❌ Tidak, semua pesan yang dideklarasikan di-bundle                                                                                        | ✅ Ya, kunci yang tidak digunakan terdeteksi & dihapus saat build | ❌ Tidak, dapat dikelola manual dengan manajemen namespace                                                          | ❌ Tidak, dapat dikelola manual dengan manajemen namespace                                                          | ❌ Tidak, hanya mungkin via lazy-loading manual            |
| **Manajemen Proyek Besar**                          | ✅ Mendorong modular, cocok untuk design-system                                                                                        | ⚠️ Perlu disiplin file yang baik                                                                                    | ⚠️ Katalog pusat dapat membesar                                                                                                            | ⚠️ Mungkin menjadi kompleks                                       | ✅ Modular dengan setup                                                                                             | ✅ Modular dengan setup                                                                                             | ✅ Modular dengan setup Vue Router/Nuxt i18n               |

## Bintang GitHub

Bintang GitHub adalah indikator kuat dari popularitas proyek, kepercayaan komunitas, dan relevansi jangka panjang. Meskipun bukan ukuran langsung dari kualitas teknis, bintang-bintang tersebut mencerminkan berapa banyak pengembang yang menganggap proyek tersebut berguna, mengikuti kemajuannya, dan kemungkinan akan mengadopsinya. Untuk memperkirakan nilai suatu proyek, bintang membantu membandingkan daya tarik di berbagai alternatif dan memberikan wawasan tentang pertumbuhan ekosistem.

[![Star History Chart](https://api.star-history.com/chart?repos=aymericzip/intlayer%2Cformatjs/formatjs%2Ci18next/react-i18next%2Ci18next/i18next%2Ci18next/next-i18next%2Clingui/js-lingui%2Camannn/next-intl%2Cintlify/vue-i18n%2Ccodingcommons/typesafe-i18n%2Copral/paraglide-js&type=date&legend=top-left)](https://star-history.com/#aymericzip/intlayer&formatjs/formatjs&i18next/react-i18next&i18next/i18next&i18next/next-i18next&lingui/js-lingui&amannn/next-intl&intlify/vue-i18n&codingcommons/typesafe-i18n&opral/paraglide-js)

## Aktivitas commit

Bintang menunjukkan popularitas. Commit menunjukkan seberapa banyak kerja yang masuk ke sebuah proyek. Saat tulisan ini dibuat, Intlayer memiliki sekitar 7.500 commit, lebih banyak dari sebagian besar library yang dibandingkan di sini, dan sekitar 5 kali lebih banyak dari `next-intl` atau `next-i18next`.

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

> Intlayer adalah monorepo, jadi jumlah ini mencakup setiap paket framework, CLI, dan dokumentasi. Baca commit sebagai sinyal aktivitas, bukan kualitas.

## Unduhan npm

<NpmDownloads packages="intlayer,i18next,react-intl,@lingui/core,next-intl,vue-i18n,typesafe-i18n,@inlang/paraglide-js" period="last-6-months" />

Jumlah unduhan menghargai solusi yang paling lama, bukan yang terbaik. Library yang dirilis bertahun-tahun lalu masih diinstal oleh setiap proyek yang memilihnya saat itu, oleh setiap eksekusi CI, dan oleh setiap paket yang bergantung padanya. Angka ini lebih mengukur inersia daripada pilihan baru.

Asisten AI memperkuat efek ini. `next-intl`, `i18next`, dan `vue-i18n` ada di mana-mana dalam kode yang menjadi data latih mereka, sehingga mereka menyarankannya secara default tanpa membandingkan alternatif. Setiap saran menambah unduhan, yang kemudian mendorong saran berikutnya. Bandingkan berdasarkan benchmark, bukan jumlah unduhan.

## Interoperabilitas

`intlayer` juga dapat membantu mengelola namespace `react-intl`, `react-i18next`, `next-intl`, `next-i18next`, dan `vue-i18n` Anda.

Menggunakan `intlayer`, Anda dapat mendeklarasikan konten dalam format pustaka i18n favorit Anda, dan intlayer akan menghasilkan namespace Anda di lokasi pilihan Anda (contoh: `/messages/{{locale}}/{{namespace}}.json`).

Jika Anda ingin tetap menggunakan API pustaka i18n Anda saat ini, `intlayer` juga menyediakan **compat adapter**: paket yang mengekspos API yang persis sama dengan `react-i18next`, `next-intl`, `react-intl`, `vue-i18n`, dan lainnya, tetapi dilayani oleh kamus Intlayer. Ini memungkinkan Anda bermigrasi secara bertahap tanpa menulis ulang kode Anda. Lihat [dokumentasi Compat Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md).

- [dokumentasi Compat Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md)

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apa saja solusi berbeda yang tersedia untuk menginternasionalkan aplikasi JavaScript?">

Tiga generasi saling berdampingan:

- **Library katalog runtime**: `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate`.
- **Library pesan waktu kompilasi**: `Lingui`, `Paraglide`, `react-intl`, dan `next-intl`.
- **Library lapisan konten (Content layer)**: `Intlayer`. Deklarasi di sebelah komponen, tree-shaking, tipe TypeScript, terjemahan AI, dan editor visual.

</Question>
<Question title="Berapa banyak i18n menambah ukuran bundle saya?">

Jauh lebih sedikit daripada pengaturan berbasis namespace, karena halaman tidak pernah mengunduh katalog yang tidak di-render. Markup yang dirender di server menyelesaikan kontennya di server, dan kompilator build time mengganti panggilan `useIntlayer` dengan entri kamus persis yang digunakan komponen, sehingga kunci dan bahasa yang tidak digunakan dibuang. [Kamus dinamis](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/index.md) membagi sisanya per locale. Dibandingkan dengan alternatif konvensional, Intlayer mengurangi ukuran bundle dan halaman hingga 50%. Lihat [optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md) dan [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/index.md).

- [Kamus dinamis](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/index.md)
- [optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/index.md)

</Question>
<Question title="Bisakah saya bermigrasi dari i18next, next-intl atau react-i18next tanpa menulis ulang komponen saya?">

Ya, dan ada dua jalur. Anda dapat memigrasikan konten secara bertahap dengan [panduan migrasi i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_i18next_to_intlayer.md) atau [panduan migrasi next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_next-intl_to_intlayer.md). Atau Anda dapat mempertahankan API Anda saat ini sepenuhnya: [adapter kompatibilitas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md) mengekspos API yang sama persis dengan `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` dan `Lingui`, tetapi ditenagai oleh kamus Intlayer, sehingga hanya import yang berubah dan kode komponen tetap sama.

- [panduan migrasi i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_i18next_to_intlayer.md)
- [panduan migrasi next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_next-intl_to_intlayer.md)
- [adapter kompatibilitas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md)

</Question>
<Question title="Bisakah saya menyimpan file terjemahan JSON yang sudah ada?">

Ya. Plugin [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md) menjaga file `/messages/{locale}/{namespace}.json` Anda sebagai sumber kebenaran dan menghasilkan kamus Intlayer darinya, di kedua arah. Plugin [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-po.md) melakukan hal yang sama untuk katalog gettext, dan [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md) memungkinkan Anda membagi konten berdasarkan bahasa daripada mengelompokkan lokal dalam satu file.

- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-po.md)
- [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md)

</Question>
<Question title="Apakah saya harus memindahkan konten saya key by key?">

Tidak. Jalankan `npx intlayer extract` dan Intlayer membaca file sumber Anda, mengeluarkan string yang dihadapi pengguna, dan menulis file `.content` di sebelah masing-masing, sehingga Anda meninjau diff alih-alih menyalin string ke dalam katalog satu per satu. Lihat [perintah extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md).

- [perintah extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md)

Untuk alur kerja yang sepenuhnya otomatis, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md) melakukan hal yang sama saat build time pada kode JSX, TSX, Vue dan Svelte, menghasilkan kamus pada setiap perubahan sehingga tidak ada kunci yang perlu dikelola secara manual. Karena bekerja melalui analisis statis, string yang hanya ada di runtime berada di luar jangkauannya.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md)

</Question>
<Question title="Apa tooling editor dan agen AI yang tersedia?">

Lima bagian, semuanya opsional:

- **[Ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)**: lompat dari kunci `useIntlayer` ke file konten yang mendeklarasikannya, ekstrak konten dari komponen, dan jalankan build, fill, test, push dan pull dari command palette atau tab Intlayer.
- **[Server LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)**: kesadaran yang sama di editor mana pun yang mendukung LSP, dengan go to definition, hover preview dari nilai terjemahan, autocompletion kunci, dan peringatan ketika kunci tidak dideklarasikan di mana pun. Ini juga menyelesaikan panggilan `i18next`, `react-i18next`, `next-intl` dan `use-intl`.
- **[Server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)**: mengekspos dokumentasi Intlayer dan CLI ke Cursor, VS Code, Claude Desktop, Claude Code dan ChatGPT.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)**: keahlian terfokus seperti `intlayer-config`, `intlayer-cli` dan `intlayer-content`.
- **[Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/eslint.md)**: aturan `no-raw-text` menandai string hardcoded.

</Question>
<Question title="Apa perbedaan Intlayer dengan next-intl?">

`next-intl` adalah lapisan pesan untuk Next.js: Anda menyimpan file pesan JSON per locale dan membacanya melalui `useTranslations`. Intlayer adalah lapisan konten: deklarasi berada di samping komponen, diberi tipe dari deklarasi itu sendiri, dan dikompilasi per komponen sehingga sebuah halaman hanya mengirimkan apa yang direndernya. Intlayer juga mencakup hal-hal yang diserahkan `next-intl` kepada Anda, yaitu terjemahan AI, editor visual, Intlayer Studio, dan pemeriksaan terjemahan yang hilang di CI. Jika Anda ingin mempertahankan API `next-intl`, [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md) menyediakannya dari kamus Intlayer.

- [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md)

</Question>
<Question title="Apa perbedaan Intlayer dengan i18next dan react-i18next?">

`i18next` me-resolve kunci string terhadap namespace saat runtime, yang berarti kunci yang diganti namanya atau salah ketik akan gagal secara diam-diam dan setiap namespace yang digunakan halaman diunduh secara penuh. Intlayer me-resolve konten saat build terhadap tipe yang dihasilkan, sehingga kunci yang salah menjadi error kompilasi, dan hanya entri yang dirender komponen yang masuk ke bundle. `i18next` memiliki ekosistem plugin yang lebih besar dan rekam jejak yang lebih panjang; Intlayer unggul dalam typing, ukuran bundle, serta tooling pengeditan dan otomatisasi. Lihat [panduan migrasi i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_i18next_to_intlayer.md) atau [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md).

- [panduan migrasi i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_i18next_to_intlayer.md)
- [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md)

</Question>
<Question title="Apakah Intlayer lebih cepat atau lebih ringan dari alternatifnya?">

Terkait ukuran bundle dan halaman, ya: tidak memuat katalog yang tidak dirender halaman memotong ukuran bundle hingga 50%. Terkait performa runtime, pra-kompilasi menghilangkan biaya parsing di runtime. Lihat [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/index.md).

- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/index.md)
- [Solusi i18n terbaik untuk Next.js tahun 2027 - Laporan Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/nextjs.md)
- [Solusi i18n terbaik untuk TanStack Start: benchmark 2027](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md)
- [Solusi i18n Terbaik untuk Vue di Tahun 2027 - Laporan Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/vue.md)
- [Solusi i18n Terbaik untuk Svelte di Tahun 2027 - Laporan Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/svelte.md)

</Question>
<Question title="Apakah layak memigrasikan aplikasi yang sudah ada?">

Tergantung pada apa yang menjadi masalah saat ini. Jika masalah Anda adalah ukuran bundle, terjemahan yang hilang tanpa peringatan, atau penerjemah yang tidak dapat bekerja tanpa developer, migrasi akan sepadan. Jika katalog Anda kecil dan stabil, manfaatnya lebih kecil. Bagaimanapun juga, migrasi tidak harus berupa penulisan ulang: [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md) mempertahankan API Anda saat ini, dan [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md) menjaga file JSON yang ada sebagai sumber kebenaran selama kedua lapisan berjalan berdampingan.

- [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md)
- [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md)

</Question>
<Question title="Apa yang ditawarkan Intlayer yang tidak dimiliki library i18n lainnya?">

Dukungan [konten Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/markdown.md), pengambilan konten dari CMS, editor visual bawaan, terjemahan otomatis dengan AI menggunakan flag `--git-diff`, dan autocompletion TypeScript berdasarkan analisis komponen.

- [konten Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/markdown.md)
- [File deklarasi konten (.content.ts)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md)
- [intlayer live: sinkronkan konten CMS saat runtime](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/live.md)
- [Editor visual Intlayer: edit konten langsung di tempat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)
- [Intlayer Compiler | Ekstraksi Konten Otomatis untuk i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md)
- [Varian: uji A/B dan konten alternatif](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/variants.md)
- [Intlayer Analytics: paparan konten dan uji A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/analytics.md)
- [Server MCP Intlayer untuk asisten AI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)
- [Language server Intlayer (LSP) untuk IDE Anda](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)
- [Intlayer Agent Skills untuk agen coding AI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)

</Question>
<Question title="Bisakah saya menggunakan Intlayer hanya sebagai pengelola terjemahan dan mempertahankan library saya saat ini?">

Ya. Intlayer dapat menghasilkan namespace dalam format dan lokasi yang diharapkan oleh library Anda saat ini (misalnya `/messages/{locale}/{namespace}.json`), memungkinkan Anda menikmati CLI dan editor Intlayer tanpa mengubah kode aplikasi Anda.

</Question>
<Question title="Apakah Intlayer gratis dan open source?">

Ya, di bawah lisensi Apache 2.0, termasuk penggunaan komersial. Studio yang di-host adalah layanan opsional yang juga dapat [di-host sendiri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md).

- [di-host sendiri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md)

</Question>

</FAQ>
