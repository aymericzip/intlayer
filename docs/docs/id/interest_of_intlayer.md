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

Dibandingkan `next-intl` atau `i18next`, Intlayer sudah menyertakan optimasi berikut:

<AccordionGroup>
<Accordion header="Ukuran bundle">

Halaman hanya memuat konten yang dipakai, bukan seluruh file JSON. Ini **mengurangi ukuran bundle dan halaman hingga 50%**.

![JavaScript yang diunduh per halaman dengan 13 setup i18n Next.js, static dan scoped dynamic: dari 145.2 KB dengan next-intlayer hingga 281.4 KB dengan tolgee, dibandingkan 144.3 KB tanpa i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

</Accordion>
<Accordion header="Kemampuan Pemeliharaan">

Konten dipisahkan per fitur, sehingga **pemeliharaan** aplikasi besar **lebih mudah**: duplikasi atau hapus folder fitur tanpa meninjau seluruh konten. Intlayer juga **sepenuhnya bertipe**, sehingga konten tetap akurat.

</Accordion>
<Accordion header="Agen AI">

Konten yang berdekatan dengan komponen **mengurangi konteks** yang dibutuhkan Large Language Model (LLM). Agen AI juga mendapat **CLI** untuk menemukan terjemahan yang hilang, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)**, dan **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)**.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)

</Accordion>
<Accordion header="Fitur">

Fitur yang tidak dimiliki solusi i18n lain: [dukungan Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/markdown.md), [pengambilan konten eksternal](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/function_fetching.md), [pemuatan konten file](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/file.md), [pembaruan konten langsung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/live.md), [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md), dan lainnya.

- [Dukungan Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/markdown.md)
- [mengambil konten eksternal](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/function_fetching.md)
- [file pemuatan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/file.md)
- [pembaruan konten langsung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/live.md)
- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)

</Accordion>
<Accordion header="Otomatisasi">

Terjemahkan di pipeline CI/CD dengan LLM pilihan Anda, dengan harga dari penyedia AI Anda. **Compiler** mengekstrak konten secara otomatis, dan [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md) membantu **menerjemahkan di latar belakang**.

- [platform web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

</Accordion>
<Accordion header="Performa">

Menghubungkan file JSON besar ke komponen dapat menurunkan performa dan reaktivitas. Intlayer mengoptimalkan pemuatan konten saat build.

</Accordion>
<Accordion header="Menskalakan tanpa pengembang">

**[Editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)** self-hosted dan **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)** memungkinkan penerjemah, copywriter, dan rekan tim mengelola konten secara **real-time**. Konten disimpan lokal, remote, atau keduanya.

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

</Accordion>
<Accordion header="Desain lintas kerangka">

Memakai beberapa framework (React, React Native, Vue, Angular, Svelte, dll.)? Intlayer memberi **satu sintaks dan implementasi di framework frontend utama**, dan Anda dapat berbagi deklarasi konten antara design system, aplikasi, dan backend.

</Accordion>
</AccordionGroup>

## Mengapa Intlayer dibuat?

Intlayer memecahkan masalah umum pada library i18n seperti `next-intl`, `react-i18next`, `react-intl`, `next-i18next`, dan `vue-i18n`: konten dikelola di satu tempat terpusat. Contohnya:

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

Arsitektur ini memperlambat pengembangan dan membuat codebase lebih sulit dipelihara:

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

Proyek profesional sering menambahkan platform lokalisasi untuk mengelola terjemahan, yang makin mahal seiring proyek membesar.

Intlayer memisahkan konten per komponen dan menaruhnya di samping komponen tersebut, seperti yang sering kita lakukan dengan CSS (`styled-components`), tipe, dokumentasi (`storybook`), atau unit test (`jest`).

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

| Feature                                                                                                                         | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/frameworks.svg?raw=true)                                | **Dukungan Lintas Framework**<br><br>Bekerja dengan semua framework dan library utama, termasuk Next.js, React, Vite, Vue.js, Nuxt, Preact, Express, dan lainnya.                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/content.svg?raw=true)                            | **Manajemen Konten Bertenaga JavaScript**<br><br>Definisikan dan kelola konten dengan fleksibilitas JavaScript. <br><br> - [Deklarasi konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                                       |
| <img src="https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true" alt="Feature" width="700"> | **Compiler**<br><br>Mengekstrak konten dari komponen dan menghasilkan file kamus.<br><br> - [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/per-locale.svg?raw=true)                         | **File Deklarasi Konten Per-Locale**<br><br>Deklarasikan konten sekali, sebelum pembuatan otomatis, agar pengembangan lebih cepat.<br><br> - [File Deklarasi Konten Per-Locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md)                                                                                                                                                                                                                                                                                                                                             |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)                       | **Lingkungan Aman Tipe**<br><br>TypeScript menangkap kesalahan pada konten dan kode, dan IDE memberi autocomplete.<br><br> - [Konfigurasi TypeScript](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                                         |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/config.svg?raw=true)                             | **Penyiapan Disederhanakan**<br><br>Mulai dengan konfigurasi minimal. Internasionalisasi, routing, AI, build, dan penanganan konten dapat diatur. <br><br> - [Jelajahi integrasi Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                           |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/hook.svg?raw=true)                               | **Pengambilan Konten Disederhanakan**<br><br>Satu hook mengembalikan semua konten, tanpa memanggil `t` untuk tiap string.<br><br> - [Integrasi React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/server.svg?raw=true)                             | **Implementasi Komponen Server Konsisten**<br><br>Komponen klien dan server component Next.js memakai kode yang sama, tanpa meneruskan fungsi `t`. <br><br> - [Komponen Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                                                                 |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)                              | **Codebase Terorganisir**<br><br>1 komponen = 1 kamus di folder yang sama, sehingga terjemahan mudah ditemukan dan dipelihara. <br><br> - [Cara Kerja Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                                          |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/routing.svg?raw=true)                            | **Routing Ditingkatkan**<br><br>Dukungan routing penuh, termasuk struktur kompleks, untuk Next.js, React, Vite, Vue.js, dll.<br><br> - [Jelajahi integrasi Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                 |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/markdown.svg?raw=true)                           | **Dukungan Markdown**<br><br>Impor file lokal dan Markdown remote untuk halaman multibahasa seperti kebijakan privasi atau dokumentasi, dan baca metadata Markdown di kode.<br><br> - [File konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/file.md)                                                                                                                                                                                                                                                                                                                         |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)                             | **Editor Visual & Intlayer Studio Gratis**<br><br>Penulis konten memakai editor visual gratis dan Intlayer Studio, tanpa platform lokalisasi. Sinkronkan konten dengan Git, atau pindahkan sebagian atau seluruhnya ke Intlayer Studio.<br><br> - [Intlayer Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md) <br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)                                                                                                                                       |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/bundle.webp?raw=true)                                   | **Konten Tree-shakable**<br><br>Memuat konten per komponen dan tidak memasukkan konten tak terpakai ke bundle. Mendukung lazy loading. <br><br> - [Optimasi build aplikasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/how_works_intlayer.md#app-build-optimization)                                                                                                                                                                                                                                                                                                                       |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/static-rendering.svg?raw=true)                   | **Rendering Statis**<br><br>Tidak memblokir Rendering Statis. <br><br> - [Integrasi Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)                                 | **Terjemahan Bertenaga AI**<br><br>Terjemahkan website ke 231 bahasa dengan satu klik, memakai penyedia AI dan API key Anda sendiri. <br><br> - [Integrasi CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/CI_CD.md) <br> - [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md) <br> - [Isi Otomatis](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/autoFill.md)                                                                                                                                                                  |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/mcp.svg?raw=true)                                | **Integrasi MCP Server**<br><br>Server MCP (Model Context Protocol) untuk mengelola konten dan workflow i18n dari IDE. <br><br> - [MCP Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)                                                                                                                                                                                                                                                                                                                                                                                   |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)                             | **Ekstensi VSCode**<br><br>Kelola konten dan terjemahan, build kamus, terjemahkan, dan lainnya. <br><br> - [Ekstensi VSCode](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                                              |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/interoperability.svg?raw=true)                          | **Interoperabilitas**<br><br>Bekerja dengan react-i18next, next-i18next, next-intl, dan react-intl. <br><br> - [Intlayer dan react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/intlayer_with_react-intl.md) <br> - [Intlayer dan next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/intlayer_with_next-intl.md) <br> - [Intlayer dan next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/intlayer_with_next-i18next.md) <br> - [Compat adapter Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md) |
| Testing Missing Translations (CLI/CI)                                                                                           | ✅ CLI: npx intlayer content test (audit ramah-CI)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

## Perbandingan Intlayer dengan solusi lain

| Fitur                                               | `intlayer`                                                                                                                             | `react-i18next`                                                                                                     | `react-intl` (FormatJS)                                                                                                                    | `lingui`                                                          | `next-intl`                                                  | `next-i18next`                                                                                                      | `vue-i18n`                                                 |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| **Terjemahan Dekat dengan Komponen**                | ✅ Ya, konten diletakkan bersama setiap komponen                                                                                       | ❌ Tidak                                                                                                            | ❌ Tidak                                                                                                                                   | ❌ Tidak                                                          | ❌ Tidak                                                     | ❌ Tidak                                                                                                            | ✅ Ya - menggunakan `Single File Components` (SFCs)        |
| **Integrasi TypeScript**                            | ✅ Lanjutan, tipe yang ketat dan auto-generated                                                                                        | ⚠️ Dasar; konfigurasi tambahan untuk keamanan                                                                       | ✅ Baik, tetapi kurang ketat                                                                                                               | ⚠️ Typing, perlu konfigurasi                                      | ✅ Baik                                                      | ⚠️ Dasar                                                                                                            | ✅ Baik (tipe tersedia; keamanan kunci perlu setup)        |
| **Deteksi Terjemahan Hilang**                       | ✅ Error TypeScript dan error/warning saat build-time                                                                                  | ⚠️ Sebagian besar fallback string saat runtime                                                                      | ⚠️ Fallback string                                                                                                                         | ⚠️ Perlu konfigurasi tambahan                                     | ⚠️ Fallback runtime                                          | ⚠️ Fallback runtime                                                                                                 | ⚠️ Fallback/peringatan runtime (dapat dikonfigurasi)       |
| **Konten Kaya (JSX/Markdown/komponen)**             | ✅ Dukungan langsung                                                                                                                   | ⚠️ Terbatas / interpolasi saja                                                                                      | ⚠️ Sintaks ICU, bukan JSX asli                                                                                                             | ⚠️ Terbatas                                                       | ❌ Tidak dirancang untuk node kaya                           | ⚠️ Terbatas                                                                                                         | ⚠️ Terbatas (komponen via `<i18n-t>`, Markdown via plugin) |
| **Terjemahan Bertenaga AI**                         | ✅ Ya, mendukung multiple AI provider. Dapat digunakan dengan API key Anda sendiri. Mempertimbangkan konteks aplikasi dan scope konten | ❌ Tidak                                                                                                            | ❌ Tidak                                                                                                                                   | ❌ Tidak                                                          | ❌ Tidak                                                     | ❌ Tidak                                                                                                            | ❌ Tidak                                                   |
| **Editor Visual**                                   | ✅ Ya, Visual Editor lokal + Intlayer Studio opsional; dapat mengeksternal konten codebase; embeddable                                 | ❌ Tidak / tersedia via platform lokalisasi eksternal                                                               | ❌ Tidak / tersedia via platform lokalisasi eksternal                                                                                      | ❌ Tidak / tersedia via platform lokalisasi eksternal             | ❌ Tidak / tersedia via platform lokalisasi eksternal        | ❌ Tidak / tersedia via platform lokalisasi eksternal                                                               | ❌ Tidak / tersedia via platform lokalisasi eksternal      |
| **Routing Terlokalisasi**                           | ✅ Ya, mendukung path terlokalisasi out of the box (bekerja dengan Next.js & Vite)                                                     | ⚠️ Tidak built-in, memerlukan plugin (mis. `next-i18next`) atau konfigurasi router custom                           | ❌ Tidak, hanya pemformatan pesan, routing harus manual                                                                                    | ⚠️ Tidak built-in, memerlukan plugin atau konfigurasi manual      | ✅ Built-in, App Router mendukung segmen `[locale]`          | ✅ Built-in                                                                                                         | ❌ Tidak disediakan (Nuxt i18n menyediakan)                |
| **Generasi Rute Dinamis**                           | ✅ Ya                                                                                                                                  | ⚠️ Plugin/ekosistem atau setup manual                                                                               | ❌ Tidak disediakan                                                                                                                        | ⚠️ Plugin/manual                                                  | ✅ Ya                                                        | ✅ Ya                                                                                                               | ❌ Tidak disediakan (Nuxt i18n menyediakan)                |
| **Pluralisasi**                                     | ✅ `plural()` (CLDR), `enu()`                                                                                                          | ✅ Dapat dikonfigurasi (plugin seperti i18next-icu)                                                                 | ✅ (ICU)                                                                                                                                   | ✅ (ICU/messageformat)                                            | ✅ Baik                                                      | ✅ Baik                                                                                                             | ✅ Aturan plural built-in                                  |
| **Pemformatan (tanggal, angka, mata uang)**         | ✅ Formatter yang optimal (Intl under the hood)                                                                                        | ⚠️ Via plugin atau penggunaan Intl custom                                                                           | ✅ Formatter ICU                                                                                                                           | ✅ Pembantu ICU/CLI                                               | ✅ Baik (pembantu Intl)                                      | ✅ Baik (pembantu Intl)                                                                                             | ✅ Formatter tanggal/angka built-in (Intl)                 |
| **Format Konten**                                   | ✅ .tsx, .ts, .js, .json, .md, .txt, .yaml                                                                                             | ⚠️ .json                                                                                                            | ✅ .json, .js                                                                                                                              | ⚠️ .po, .json                                                     | ✅ .json, .js, .ts                                           | ⚠️ .json                                                                                                            | ✅ .json, .js                                              |
| **Dukungan ICU**                                    | ✅ `format: "icu"`, `"next-intl"`, `"react-intl"`                                                                                      | ⚠️ Via plugin (i18next-icu)                                                                                         | ✅ Ya                                                                                                                                      | ✅ Ya                                                             | ✅ Ya                                                        | ⚠️ Via plugin (`i18next-icu`)                                                                                       | ⚠️ Via formatter/compiler custom                           |
| **Pembantu SEO (hreflang, sitemap)**                | ✅ Tool built-in: pembantu untuk sitemap, robots.txt, metadata                                                                         | ⚠️ Plugin komunitas/manual                                                                                          | ❌ Bukan core                                                                                                                              | ❌ Bukan core                                                     | ✅ Baik                                                      | ✅ Baik                                                                                                             | ❌ Bukan core (Nuxt i18n menyediakan pembantu)             |
| **Ekosistem / Komunitas**                           | ⚠️ Lebih kecil tetapi berkembang cepat dan responsif                                                                                   | ✅ Terbesar dan matang                                                                                              | ✅ Besar                                                                                                                                   | ⚠️ Lebih kecil                                                    | ✅ Mid-size, fokus Next.js                                   | ✅ Mid-size, fokus Next.js                                                                                          | ✅ Besar di ekosistem Vue                                  |
| **Server-side Rendering & Server Components**       | ✅ Ya, streamlined untuk SSR / React Server Components                                                                                 | ⚠️ Didukung di level halaman tetapi perlu melewatkan t-functions di component tree untuk children server components | ⚠️ Didukung di level halaman dengan setup tambahan, tetapi perlu melewatkan t-functions di component tree untuk children server components | ✅ Didukung, setup diperlukan                                     | ✅ `useTranslations` / `getTranslations` (Server Components) | ⚠️ Didukung di level halaman tetapi perlu melewatkan t-functions di component tree untuk children server components | ✅ SSR via Nuxt/Vue SSR (tidak ada RSC)                    |
| **Tree-shaking (muat hanya konten yang digunakan)** | ✅ Ya, per-komponen saat build time via plugin Babel/SWC                                                                               | ⚠️ Biasanya memuat semua (dapat ditingkatkan dengan namespace/code-splitting)                                       | ⚠️ Biasanya memuat semua                                                                                                                   | ❌ Bukan default                                                  | ⚠️ Parsial                                                   | ⚠️ Parsial                                                                                                          | ⚠️ Parsial (dengan code-splitting/setup manual)            |
| **Lazy loading**                                    | ✅ Ya, per-locale / per-dictionary                                                                                                     | ✅ Ya (mis., backend/namespace on demand)                                                                           | ✅ Ya (split locale bundle)                                                                                                                | ✅ Ya (dynamic catalog import)                                    | ✅ Ya (per-route/per-locale), perlu manajemen namespace      | ✅ Ya (per-route/per-locale), perlu manajemen namespace                                                             | ✅ Ya (async locale message)                               |
| **Hapus konten yang tidak digunakan**               | ✅ Ya, per-dictionary saat build time                                                                                                  | ❌ Tidak, hanya via segmentasi namespace manual                                                                     | ❌ Tidak, semua pesan yang dideklarasikan di-bundle                                                                                        | ✅ Ya, kunci yang tidak digunakan terdeteksi & dihapus saat build | ❌ Tidak, dapat dikelola manual dengan manajemen namespace   | ❌ Tidak, dapat dikelola manual dengan manajemen namespace                                                          | ❌ Tidak, hanya mungkin via lazy-loading manual            |
| **Manajemen Proyek Besar**                          | ✅ Mendorong modular, cocok untuk design-system                                                                                        | ⚠️ Perlu disiplin file yang baik                                                                                    | ⚠️ Katalog pusat dapat membesar                                                                                                            | ⚠️ Mungkin menjadi kompleks                                       | ✅ Modular dengan setup                                      | ✅ Modular dengan setup                                                                                             | ✅ Modular dengan setup Vue Router/Nuxt i18n               |

## Bintang GitHub

Bintang GitHub menandakan popularitas, kepercayaan komunitas, dan relevansi jangka panjang. Bintang tidak mengukur kualitas teknis, tetapi menunjukkan berapa banyak developer yang menganggap proyek berguna, mengikutinya, dan mungkin mengadopsinya, sehingga membantu membandingkan daya tarik dan pertumbuhan ekosistem.

<GithubStars repositories="aymericzip/intlayer,formatjs/formatjs,i18next/react-i18next,i18next/i18next,i18next/next-i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

## Aktivitas commit

Bintang menunjukkan popularitas. Commit menunjukkan seberapa banyak kerja yang masuk ke sebuah proyek. Saat tulisan ini dibuat, Intlayer memiliki sekitar 7.500 commit, lebih banyak dari sebagian besar library yang dibandingkan di sini, dan sekitar 5 kali lebih banyak dari `next-intl` atau `next-i18next`.

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

> Intlayer adalah monorepo, jadi jumlah ini mencakup setiap paket framework, CLI, dan dokumentasi. Baca commit sebagai sinyal aktivitas, bukan kualitas.

## Unduhan npm

<NpmDownloads packages="intlayer,i18next,react-intl,@lingui/core,next-intl,vue-i18n,typesafe-i18n,@inlang/paraglide-js" period="last-6-months" />

Unduhan menguntungkan solusi tertua: library yang dirilis bertahun-tahun lalu masih diinstal oleh setiap proyek yang memilihnya saat itu, setiap CI run, dan setiap package yang bergantung padanya. Angka ini mengukur inersia lebih daripada pilihan baru.

Asisten AI memperkuatnya. `next-intl`, `i18next`, dan `vue-i18n` memenuhi kode latihnya, sehingga disarankan secara default tanpa membandingkan alternatif, dan tiap saran memicu saran berikutnya. Bandingkan lewat benchmark, bukan jumlah unduhan.

## Interoperabilitas

`intlayer` juga dapat mengelola namespace `react-intl`, `react-i18next`, `next-intl`, `next-i18next`, dan `vue-i18n` Anda: deklarasikan konten dalam format library Anda, dan Intlayer menghasilkan namespace di lokasi pilihan Anda (mis. `/messages/{{locale}}/{{namespace}}.json`).

Untuk mempertahankan API library saat ini, gunakan **compat adapters**: package dengan API yang sama seperti `react-i18next`, `next-intl`, `react-intl`, `vue-i18n`, dan lainnya, yang dilayani kamus Intlayer. Anda bermigrasi bertahap tanpa menulis ulang kode. Lihat [dokumentasi compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md).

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

Jauh lebih kecil daripada setup berbasis namespace: halaman tidak pernah mengunduh katalog yang tidak dirender. Markup yang dirender di server menyelesaikan kontennya di server, dan compiler mengganti panggilan `useIntlayer` saat build dengan entri kamus yang dipakai komponen, membuang key dan bahasa yang tak terpakai. [Kamus dinamis](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/index.md) memecah sisanya per locale. Dibanding alternatif umum, ukuran bundle dan halaman turun hingga 50%. Lihat [optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md) dan [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/index.md).

- [Kamus dinamis](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/index.md)
- [optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/index.md)

</Question>
<Question title="Bisakah saya bermigrasi dari i18next, next-intl atau react-i18next tanpa menulis ulang komponen saya?">

Ya, dengan dua cara. Migrasikan konten bertahap dengan [panduan migrasi i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_i18next_to_intlayer.md) atau [panduan migrasi next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_next-intl_to_intlayer.md). Atau pertahankan API Anda: [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md) menyamai `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n`, dan `Lingui`, dilayani kamus Intlayer. Import berubah, kode komponen tidak.

- [panduan migrasi i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_i18next_to_intlayer.md)
- [panduan migrasi next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_next-intl_to_intlayer.md)
- [adapter kompatibilitas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md)

</Question>
<Question title="Bisakah saya menyimpan file terjemahan JSON yang sudah ada?">

Ya. Arahkan sebuah [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) ke file tersebut, misalnya `content: { format: "i18next", content: "/messages/{{locale}}/{{key}}.json" }`. File Anda tetap menjadi sumber kebenaran, dan terjemahan ditulis kembali ke sana. Katalog gettext `.po` bekerja sama, dan [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md) memungkinkan Anda memisahkan konten per bahasa alih-alih mengumpulkan semua locale dalam satu file. [Plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md) dan [plugin sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-po.md) masih berfungsi di v10, tetapi sudah usang dan akan dihapus di versi mendatang.

- [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md)
- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-po.md)
- [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md)

</Question>
<Question title="Apakah saya harus memindahkan konten saya key by key?">

Tidak. `npx intlayer extract` mengambil string yang dilihat pengguna dari file sumber ke file `.content` di samping masing-masing, sehingga Anda meninjau diff, bukan menyalin string secara manual. Lihat [perintah extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md).

- [perintah extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md)

Untuk otomatisasi penuh, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md) melakukan hal yang sama saat build pada JSX, TSX, Vue, dan Svelte, membuat ulang kamus di setiap perubahan, tanpa key untuk dipelihara. Ia bergantung pada analisis statis, sehingga string yang hanya ada saat runtime tidak terjangkau, dan perlu beberapa anotasi untuk membedakan teks pengguna dari logika aplikasi.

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

`next-intl` adalah lapisan pesan untuk Next.js: file JSON per locale yang dibaca dengan `useTranslations`. Intlayer adalah lapisan konten: deklarasi berada di samping komponen, diberi tipe dari deklarasinya, dan dikompilasi per komponen, sehingga halaman hanya mengirim yang dirender. Intlayer juga mencakup yang diserahkan `next-intl` kepada Anda: terjemahan AI, editor visual, Intlayer Studio, dan pemeriksaan terjemahan hilang di CI. Untuk mempertahankan API `next-intl`, gunakan [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md).

- [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md)

</Question>
<Question title="Apa perbedaan Intlayer dengan i18next dan react-i18next?">

`i18next` menyelesaikan key string terhadap namespace saat runtime: key yang diganti nama atau salah eja gagal diam-diam, dan setiap namespace yang disentuh halaman diunduh penuh. Intlayer menyelesaikan konten saat build terhadap tipe yang dihasilkan: key salah adalah error kompilasi, dan hanya entri yang dirender masuk ke bundle. `i18next` punya ekosistem plugin lebih besar dan rekam jejak lebih panjang; Intlayer punya typing, ukuran bundle, serta tooling editing dan otomatisasi. Lihat [panduan migrasi i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_i18next_to_intlayer.md) atau [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md).

- [panduan migrasi i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_i18next_to_intlayer.md)
- [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md)

</Question>
<Question title="Apakah Intlayer lebih cepat atau lebih ringan dari alternatifnya?">

Untuk ukuran bundle dan halaman, ya: hingga 50% lebih kecil daripada setup berbasis namespace. [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/index.md) memublikasikan metode dan angka per framework, termasuk [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/nextjs.md), [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/vue.md), dan [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/svelte.md), sehingga Anda bisa mereproduksinya.

- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/index.md)
- [Solusi i18n terbaik untuk Next.js tahun 2027 - Laporan Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/nextjs.md)
- [Solusi i18n terbaik untuk TanStack Start: benchmark 2027](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md)
- [Solusi i18n Terbaik untuk Vue di Tahun 2027 - Laporan Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/vue.md)
- [Solusi i18n Terbaik untuk Svelte di Tahun 2027 - Laporan Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/svelte.md)

</Question>
<Question title="Apakah layak memigrasikan aplikasi yang sudah ada?">

Tergantung masalah Anda saat ini. Jika itu ukuran bundle, terjemahan hilang tanpa terdeteksi, atau penerjemah yang bergantung pada developer, migrasi sepadan. Jika katalog kecil dan stabil, manfaatnya lebih kecil. Tidak perlu menulis ulang: [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md) mempertahankan API Anda, dan [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) menjaga file JSON sebagai sumber kebenaran selama kedua lapisan berdampingan ([plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md) usang di v10).

- [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md)
- [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md)
- [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md)

</Question>
<Question title="Apa yang ditawarkan Intlayer yang tidak dimiliki library i18n lainnya?">

Dukungan [konten Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/markdown.md), pengambilan konten dari CMS, editor visual bawaan, terjemahan otomatis dengan AI menggunakan flag `--git-diff`, dan autocompletion TypeScript berdasarkan analisis komponen. Juga: pemuatan konten file, [pembaruan langsung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/live.md), [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md), [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md), [varian konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/variants.md) untuk A/B testing, [analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/analytics.md), [server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md), dan [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md).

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
