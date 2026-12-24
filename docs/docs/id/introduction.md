---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 10
title: "Mulai dengan Intlayer: i18n untuk framework apa pun"
description: "Terjemahkan aplikasi Next.js, React, Vue, Svelte, Angular, Astro, atau backend Node.js dengan Intlayer. Lihat seperti apa kodenya, lalu buka panduan untuk framework Anda."
keywords:
  - Pengenalan
  - Memulai
  - Intlayer
  - Aplikasi
  - Paket
slugs:
  - doc
  - get-started
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Init history"
author: aymericzip
---

# Mulai dengan Intlayer: i18n untuk framework apa pun

Intlayer adalah library internasionalisasi (i18n) open source untuk aplikasi JavaScript dan TypeScript. Anda mendeklarasikan teks sebuah komponen di file di sebelahnya, dalam semua bahasa, lalu membacanya dengan satu hook.

## Contoh Penggunaan

![Folder Home yang berisi komponen Home.tsx dan file kontennya home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

Deklarasikan teks komponen:

```tsx fileName="src/components/Home/home.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      id: "Halo Dunia",
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

```json fileName="src/components/Home/home.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home",
  "content": {
    "title": {
      "$t": {
        "id": "Halo Dunia",
        "en": "Hello World",
        "fr": "Bonjour le monde",
        "es": "Hola Mundo"
      }
    }
  }
}
```

Lalu baca dengan `useIntlayer`:

```tsx fileName="src/components/Home/Home.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const Home: FC = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

Saat build, Intlayer mengompilasi file konten menjadi dictionary bertipe, sehingga editor Anda melengkapi setiap field secara otomatis. Detailnya ada di [cara kerja Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/how_works_intlayer.md).

## Pilih framework Anda

Setiap panduan membawa Anda dari instalasi hingga aplikasi multibahasa yang berfungsi.

### Next.js

- [Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md)
- [Next.js 15](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_15.md)
- [Next.js 14 (App Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_14.md)
- [Next.js Page Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_page_router.md)
- [vinext](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vinext.md)

### React

- [Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_tanstack.md)
- [React Router v7](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_react_router_v7.md)
- [Create React App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_create_react_app.md)
- [React Native + Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_react_native+expo.md)
- [Lynx + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_lynx+react.md)

### Vue, Svelte, Angular, Solid

- [Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nuxt.md)
- [Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+svelte.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_svelte_kit.md)
- [Angular 22](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_angular_21.md)
- [Angular 19](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_angular_19.md)
- [Analog](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_analog.md)
- [Vite + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+solid.md)
- [SolidStart](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_solid_start.md)
- [TanStack Start + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_tanstack+solid.md)

### Astro

- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_astro.md)
- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_astro_svelte.md)
- [Astro + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_astro_solid.md)
- [Astro + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_astro_preact.md)
- [Astro + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_astro_lit.md)

### Setup front-end lainnya

- [Remix 3](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_remix_3.md)
- [Vite + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+preact.md)
- [Vite + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+lit.md)
- [Vite + Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+vanilla.md)
- [Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vanilla.md)
- [htmx](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_htmx.md)
- [Storybook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_storybook.md)

### Backend

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_express.md)
- [NestJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nestjs.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_hono.md)
- [AdonisJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_adonisjs.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_elysia.md)

## Mengapa Intlayer daripada alternatif lain?

Dengan katalog JSON terpusat, sebuah halaman sering mengunduh teks dari halaman lain dan bahasa lain. Intlayer mengompilasi konten per komponen: halaman menerima teks dari komponen yang dipakainya, dan [dictionary dinamis](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/index.md) membatasinya pada bahasa saat ini. Anda juga bisa memindahkan atau menghapus folder fitur beserta teksnya, dan agen AI menemukan keduanya di tempat yang sama.

![Ukuran library di Next.js, gzip: 5,2 KiB untuk next-intlayer, 12,2 untuk lingui, 13,2 untuk next-intl, dan 21,3 untuk next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

Lihat [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/index.md) untuk framework lainnya, dan [mengapa Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/interest_of_intlayer.md) untuk perbandingan fitur demi fitur.

## Fitur Utama

| Anda ingin                                                       | Gunakan                                                                                                                                                                                       |
| :--------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Membiarkan penerjemah mengedit teks langsung di aplikasi         | [Editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)                                                                                      |
| Mengubah konten tanpa deployment baru                            | [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)                                                                                           |
| Menerjemahkan konten yang belum ada dengan LLM pilihan Anda      | [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/fill.md)                                                                                              |
| Menemukan terjemahan yang hilang, secara lokal atau di CI        | [`npx intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/testing.md)                                                                                               |
| Mengekstrak teks dari komponen yang sudah ada                    | [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md), [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md) |
| Mempertahankan API `i18next`, `next-intl`, atau `vue-i18n`       | [Adapter compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md)                                                                                               |
| Membuka file konten dan melihat pratinjau terjemahan di IDE Anda | [Ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)           |
| Memberi agen AI Anda dokumentasi dan perintah                    | [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md), [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)             |
| Menemukan teks hardcoded                                         | [Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/eslint.md)                                                                                                      |
| Mengatur locale dan routing, mencari perintah                    | [Konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md), [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)              |

| Editor visual                                                                                                                                                                                                         | `npx intlayer fill`                                                                                                                                                            |
| :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Editor visual: teks yang dipilih di aplikasi, dengan nilainya dalam bahasa Inggris, Prancis, dan Spanyol di panel samping](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true) | ![Perintah npx intlayer fill menerjemahkan judul ke bahasa Inggris, Prancis, dan Spanyol](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true) |

## Jenis konten

Sebuah field dalam [file konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md) bisa berisi lebih dari sekadar terjemahan:

- [Memulai](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md)
- [Terjemahan (Translation)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/translation.md)
- [Jamak (Plural)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/plurial.md)
- [Pilihan (Select)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/select.md)
- [Pencacahan (Enumeration)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/enumeration.md)
- [Kondisi (Condition)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/condition.md)
- [Gender](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/gender.md)
- [Penyisipan (Insertion)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/insertion.md)
- [Penyematan File (File Embeddings)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/file.md)
- [Bersarang (Nesting)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/nesting.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/markdown.md)
- [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/html.md)
- [Pengambilan Fungsi (Function Fetching)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/function_fetching.md)
- [Validasi Skema (Schema)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/schema.md)

## Kontribusi & Umpan Balik

Menemukan kesalahan atau panduan yang belum ada? Buka issue atau pull request di [GitHub](https://github.com/aymericzip/intlayer).

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Seberapa besar i18n menambah ukuran bundle saya?">

Di Next.js, library ini berukuran 5,2 KB (gzip), dibanding 13,2 KB untuk `next-intl` dan 21,3 KB untuk `next-i18next` ([benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/nextjs.md)). Sisanya adalah teks Anda: muat satu bahasa saja dengan [dictionary dinamis](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/index.md), dan hapus field yang tidak dipakai dengan opsi `purge` ([optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md)).

</Question>
<Question title="Bisakah saya bermigrasi dari i18next, next-intl atau react-i18next tanpa menulis ulang komponen saya?">

Ya. [Adapter compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md) menyediakan API yang sama dengan `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n`, dan `Lingui`, tetapi membaca dictionary Intlayer. Komponen Anda tetap seperti semula. Untuk beralih ke `useIntlayer` secara bertahap, ikuti [panduan migrasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration.md).

</Question>
<Question title="Bisakah saya menyimpan file terjemahan JSON yang sudah ada?">

Ya. Arahkan [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) ke file JSON atau gettext PO Anda, dan Intlayer membaca serta menulisnya di tempat. Di v9, gunakan plugin [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md) dan [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-po.md). File `.content` juga bisa dipisah [per bahasa](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md).

</Question>
<Question title="Apakah saya harus memindahkan konten saya key demi key?">

Tidak. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md) mengambil teks dari komponen Anda dan menulis file `.content` di sebelah masing-masing. [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md) melakukan hal yang sama di setiap build. Teks yang hanya ada saat runtime, seperti pesan dari API, tetap harus dideklarasikan.

</Question>
<Question title="Apa saja solusi berbeda yang tersedia untuk menginternasionalkan aplikasi JavaScript?">

| Pendekatan             | Library                                                                 | Kompromi                                                                                                             |
| :--------------------- | :---------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------- |
| Katalog runtime        | `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate` | Matang, tetapi secara default tanpa tipe dan dimuat per namespace utuh                                               |
| Pesan yang dikompilasi | `Lingui`, `Paraglide`, `react-intl`, `next-intl`                        | Bundle lebih ringan dan sebagian bertipe, tetapi katalog tetap terpusat. `next-intl` memerlukan langkah ekstraksinya |
| Konten per komponen    | `Intlayer`                                                              | Tipe, tree shaking, dan alat edit memakai file konten yang sama                                                      |

Lihat [mengapa Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/interest_of_intlayer.md) untuk perbandingan lengkapnya.

</Question>
<Question title="Bagaimana cara menerjemahkan aplikasi saya secara otomatis dengan AI?">

Jalankan [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/fill.md). Perintah ini menerjemahkan konten yang belum ada dengan penyedia AI dan API key Anda sendiri. Di [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/CI_CD.md), tambahkan `--git-diff` untuk menerjemahkan hanya yang berubah di branch.

</Question>
<Question title="Bagaimana cara menemukan terjemahan yang hilang?">

Jalankan `npx intlayer test`. Perintah ini gagal jika ada bahasa yang belum lengkap, sehingga CI Anda bisa memblokir merge. Lihat [menguji konten Anda](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/testing.md).

</Question>
<Question title="Apakah saya harus mencantumkan locale di URL?">

Tidak. `routing.mode` menerima `"prefix-no-default"` (default: `/about` dan `/fr/about`), `"prefix-all"`, `"no-prefix"`, dan `"search-params"`. Setiap bahasa juga bisa memiliki [domainnya sendiri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/custom_domains.md). Apa pun pilihannya, `getMultilingualUrls` membuat tautan `hreflang`. Lihat [konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md).

</Question>
<Question title="Bagaimana penerjemah dan editor konten dapat bekerja tanpa menyentuh kode?">

Di [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md), mereka mengklik teks di aplikasi yang sedang berjalan, dan perubahannya ditulis ke file konten Anda. Di [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md), konten dikelola di luar kode, dan [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/live-sync.md) memperbarui aplikasi tanpa deployment.

</Question>
<Question title="Apakah Intlayer gratis dan open source?">

Ya, dengan lisensi Apache 2.0, termasuk untuk proyek komersial. Ini mencakup library, CLI, compiler, dan editor visual. Intlayer Studio versi hosted adalah layanan berbayar opsional, dan Anda bisa [menghostingnya sendiri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md).

</Question>

</FAQ>
