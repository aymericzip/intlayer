---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrasi dari next-i18next ke Intlayer"
description: "Migrasikan aplikasi Next.js dari next-i18next ke Intlayer langkah demi langkah, dimulai dengan adaptor @intlayer/next-i18next agar tidak ada yang rusak."
keywords:
  - next-i18next
  - react-i18next
  - i18next
  - intlayer
  - migration
  - internationalization
  - i18n
  - Next.js
  - React
  - JavaScript
slugs:
  - doc
  - migration
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Membaca file pesan dengan aturan konten sebagai ganti plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Bermigrasi dari next-i18next ke Intlayer

## Mengapa migrasi dari next-i18next ke Intlayer?

<AccordionGroup>
<Accordion header="Ukuran bundle">

Muat hanya konten yang dibutuhkan tiap halaman, bukan seluruh file JSON. Pada build statis Next.js, library `next-intlayer` berukuran **5,2 KiB** gzip, dibandingkan 21,3 KiB untuk `next-i18next` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/nextjs.md)).

![Ukuran library gzip pada build statis Next.js: next-intlayer 5,2 KiB, lingui 12,2, next-intl 13,2, next-i18next 21,3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="Kemudahan pemeliharaan">

Konten yang di-scope **memudahkan pemeliharaan** aplikasi besar: duplikasi atau hapus folder fitur tanpa meninjau seluruh codebase konten Anda. Intlayer juga **sepenuhnya bertipe**, agar konten Anda tetap akurat.

Intlayer juga memiliki **pengembangan paling aktif** di ekosistem i18n: fix yang cepat, adapter framework baru secara berkala, dan core API yang disempurnakan dari umpan balik produksi.

</Accordion>
<Accordion header="AI Agent">

Konten yang ditempatkan berdampingan **mengurangi konteks** yang dibutuhkan LLM. **CLI** untuk menguji terjemahan yang hilang, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)**, dan **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)** juga meningkatkan pengalaman developer dengan AI agent.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)

</Accordion>
<Accordion header="Otomasi">

Gunakan otomasi untuk menerjemahkan di pipeline CI/CD Anda menggunakan LLM pilihan Anda dengan biaya penyedia AI Anda. Intlayer juga menawarkan **compiler** untuk mengotomatisasi ekstraksi konten, sert[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md) untuk membantu **menerjemahkan di latar belakang**.

- [platform web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

</Accordion>
<Accordion header="Performa">

Menghubungkan file JSON besar ke komponen dapat menyebabkan masalah performa dan reaktivitas. Intlayer mengoptimalkan pemuatan konten Anda saat build time.

</Accordion>
<Accordion header="Scaling dengan non-dev">

**[Visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md) self-hosted** dan **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)** memungkinkan penerjemah, copywriter, dan rekan tim mengelola konten multibahasa secara **real time**. Konten dapat disimpan secara lokal, remote, atau keduanya.

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> Untuk memahami asal-usul pustaka-pustaka ini, baca sejarah i18n di JavaScript.

- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)

## Strategi Migrasi

Karena `next-i18next` membungkus `react-i18next` dan `i18next` di bawah tenda, ada dua strategi pelengkap untuk migrasi ke Intlayer:

1. **Compat adapter (direkomendasikan untuk aplikasi yang sudah ada)**: Instal `@intlayer/next-i18next`, `@intlayer/react-i18next`, dan `@intlayer/i18next`. Paket-paket ini mengekspos **API yang persis sama** seperti rekan-rekan mereka tetapi mendelegasikan semua pekerjaan terjemahan ke Intlayer di bawah tenda. Anda menjaga panggilan `useTranslation`, `appWithTranslation`, `serverSideTranslations` yang ada, dan routing Next.js Pages tetap tidak berubah, satu-satunya perubahan adalah inisialisasi.

2. **Migrasi penuh**: Secara bertahap ganti API `next-i18next` dengan hook Intlayer native (`useIntlayer`) dan co-locate content dalam file `.content.ts` bersama komponen Anda.

Panduan ini mencakup **Strategi 1** terlebih dahulu (drop-in compat adapter), kemudian memandu melalui migrasi penuh opsional.

## Daftar Isi

<TOC/>

## Migrasi Cepat

Langkah-langkah berikut adalah persyaratan minimum untuk menjalankan aplikasi Next.js Pages Router Anda yang sudah ada di Intlayer tanpa perubahan kode di halaman dan komponen Anda.

<Steps>
<Step number={1} title="Penyiapan cepat dengan `intlayer init`">

Jalankan perintah `init` di root proyek Anda:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

Perintah ini mendeteksi `next-i18next` dan menghubungkan Intlayer di belakangnya, tanpa mengubah komponen Anda:

- menginstal Intlayer dan adapter `@intlayer/next-i18next`, `@intlayer/react-i18next`, dan `@intlayer/i18next`
- memindahkan `next-i18next` ke `devDependencies`, karena adapter menggantikan posisinya di bundle
- membuat `intlayer.config.ts` dengan [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) yang mengarah ke file pesan Anda yang sudah ada
- membungkus `next.config.ts` dengan plugin adapter
- tidak mengubah route, provider, dan layout Anda

Dengan `--interactive`, Anda juga dapat menambahkan tool opsional: terjemahan AI, workflow GitHub Actions, skill untuk agent, server MCP, ekstensi VS Code, dan Studio.

> Agent AI dan job CI tidak dapat menjawab prompt: jalankan `npx intlayer init` tanpa `--interactive`.

Perintah ini melewati apa yang sudah disiapkan, jadi aman untuk dijalankan ulang. Lihat [referensi perintah `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/init.md) untuk semua opsi dan sub-perintah.

- [Referensi perintah `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/init.md)

Jika Anda menjalankan `init`, langkah 2 hingga 4 sudah selesai: periksa file yang dihasilkan untuk menyelesaikan migrasi cepat.

</Step>
<Step number={2} title="Instal paket Intlayer">

Pasang paket inti Intlayer dan adapter kompatibilitas:

```bash packageManager="npm"
npm install intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

> Biarkan `next-i18next`, `react-i18next` dan `i18next` terpasang: adapter mencantumkannya sebagai peer dependency dan memakai tipenya (`devDependencies` sudah cukup).

</Step>
<Step number={3} title="Configure Intlayer">

Perintah `intlayer init` membuat `intlayer.config.ts` awal. Perbarui agar sesuai dengan locale Anda yang ada dan arahkan aturan konten ke file pesan `next-i18next` Anda (biasanya di `public/locales`):

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Tambahkan semua lokal yang sudah ada di sini
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // cocok dengan sintaks placeholder i18next: {{name}}
      format: "i18next",
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> **`content`** memetakan locale dan namespace (`key`) ke path file JSON-nya dari root proyek. Intlayer memantau file-file ini selama development. Opsi `format: 'i18next'` memastikan placeholder `next-i18next` di-parse dengan benar.

</Step>
<Step number={4} title="Update Next.js Configuration">

Bungkus `next.config.ts` (atau `.js`) yang sudah ada dengan `createNextI18nPlugin` dari `@intlayer/next-i18next/plugin`. Wrapper ini membuat `withIntlayer` **dan** menyuntikkan alias `next-i18next` / `react-i18next` / `i18next` → `@intlayer/*`, sehingga panggilan `import { useTranslation } from 'next-i18next'` yang sudah ada dialihkan secara transparan saat build. Tidak ada perubahan file sumber yang diperlukan.

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";
// Pages Router: pertahankan blok i18n bawaan yang mengatur routing locale
import { i18n } from "./next-i18next.config";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = { i18n };

export default withIntlayer(nextConfig);
```

> **Pertahankan `next-i18next.config.js` selama `next.config.ts` mengimpor blok `i18n` darinya**: Pages Router melakukan routing locale dengannya, dan plugin membaca `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator`, dan `interpolation.escapeValue` dari file tersebut. Pemuatan kamus tidak memerlukan konfigurasi: Intlayer mengkompilasi semua kamus pada **waktu build**.
>
> Lebih suka `withIntlayer` biasa dari `next-intlayer/server`? Ini mengkompilasi kamus Anda tetapi **tidak** menambahkan alias `next-i18next` / `react-i18next` / `i18next`, Anda kemudian dapat mengganti nama impor ke `@intlayer/*` secara manual (lihat Langkah 5).

</Step>

</Steps>

Itulah migrasi cepat. Aplikasi Next.js Anda sekarang berjalan di Intlayer sambil menjaga setiap panggilan `useTranslation`, `serverSideTranslations`, dan `appWithTranslation` tetap utuh.

> **Kunci terjemahan bertipe.** Setelah dictionary dikompilasi, impor `useTranslation` dari `@intlayer/next-i18next` dan instance i18next Anda (untuk `getFixedT`) dari `@intlayer/i18next` (lihat Langkah 5) agar diberi tipe dari konten Anda: IDE melengkapi kunci otomatis, dan path yang salah menjadi error TypeScript saat build. Impor `next-i18next` / `react-i18next` / `i18next` yang tidak diubah tetap memakai tipe pustaka aslinya. Tidak diperlukan pengaturan lain.
>
> ```tsx
> // Pages Router, 'about' adalah kunci kamus yang terdaftar
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ autocompleted
> t("does.not.exist"); // ✗ TypeScript error
>
> // getStaticProps / getServerSideProps (instans i18next)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ typed
> ```

## Migrasi Lengkap

Langkah-langkah di bawah ini bersifat opsional dan dapat dilakukan secara bertahap. Langkah-langkah ini membuka fitur Intlayer lengkap: visual editor, Intlayer Studio, typed content files, AI-powered translation, dan banyak lagi.

<Steps>
<Step number={5} title="Explicit import renaming (optional)" isOptional={true}>

Plugin Intlayer sudah menangani aliasing di tingkat bundler. Jika Anda lebih suka membuat dependensi eksplisit di file sumber Anda, Anda dapat mengganti nama import secara manual:

| Sebelum                                                                        | Sesudah                                                           |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |
| `import { useTranslation } from 'react-i18next'`                               | `import { useTranslation } from '@intlayer/react-i18next'`        |

Ini adalah **drop-in replacements**, tidak ada perubahan yang diperlukan pada call signatures, arguments, atau return types.

</Step>
<Step number={6} title="Enable AI-Powered Translation Automation" isOptional={true}>

Setelah Intlayer terhubung, gunakan CLI-nya untuk mengisi terjemahan yang hilang secara otomatis:

```bash packageManager="npm"
# Test untuk terjemahan yang hilang (tambahkan ke CI)
npx intlayer test

# Isi terjemahan yang hilang dengan AI
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

Tambahkan konfigurasi AI ke `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    apiKey: process.env.OPENAI_API_KEY,
    provider: "openai",
    model: "gpt-5.6-terra",
  },
  content: [
    {
      format: "i18next",
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> Lihat [dokumentasi Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md) untuk semua opsi yang tersedia.

- [dokumentasi Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)

</Step>

</Steps>

## Apa yang dapat Anda hapus setelah migrasi

Setelah adapter kompatibilitas sudah diterapkan, boilerplate `next-i18next` berikut dapat dihapus:

| File / pola                                     | Mengapa sudah tidak diperlukan                                                                                                                 |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `next-i18next.config.js`                        | Pemuatan kamus pindah ke `intlayer.config.ts`. Pertahankan file ini untuk blok routing `i18n` atau opsi runtime seperti `fallbackNS`.          |
| `next-i18next` dari `package.json`              | Pindahkan ke `devDependencies`: `@intlayer/next-i18next` mengambil tempatnya di bundle, tetapi masih mencantumkannya sebagai peer dependency.  |
| JSON language bundles (`public/locales/*.json`) | Anda hanya memerlukan bundle JSON selama aturan konten membacanya. Setelah bermigrasi ke file `.content.ts`, Anda dapat menghapus folder JSON. |

Lebih jauh, Intlayer **menemukan semua file `.content.ts` dan `.content.json`** di codebase Anda (di mana saja dalam proyek, kecuali `node_modules` dan hasil build). Letakkan `my-component.content.ts` di samping `MyComponent.tsx` dan file itu terdeteksi saat build: tanpa konfigurasi, impor, registrasi, atau indeks pusat.

## Konfigurasi TypeScript

Intlayer menggunakan module augmentation untuk memberikan intellisense TypeScript lengkap untuk kunci terjemahan Anda. Pastikan `tsconfig.json` Anda menyertakan tipe yang dibuat secara otomatis:

```json5 fileName="tsconfig.json"
{
  // ... Konfigurasi TypeScript yang sudah ada
  "include": [
    // ... Konfigurasi TypeScript yang sudah ada
    ".intlayer/**/*.ts", // Sertakan tipe yang dibuat secara otomatis
  ],
}
```

## Konfigurasi Git

Tambahkan direktori yang dihasilkan Intlayer ke `.gitignore` Anda:

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bisakah saya migrasi dari next-i18next tanpa pindah ke App Router?">

Bisa. Pertahankan Pages Router, `getStaticProps`, dan `appWithTranslation` Anda, lalu bungkus `next.config.ts` dengan `createNextI18nPlugin()`. URL locale Anda tetap sama karena blok `i18n` bawaan Next.js masih me-route-nya. Migrasi App Router adalah proyek terpisah yang bisa direncanakan nanti.

</Question>

<Question title="Apakah saya masih perlu serverSideTranslations setelah migrasi dari next-i18next?">

Anda bisa membiarkan pemanggilannya. Versi adapter tidak lagi memuat file JSON: ia mengembalikan bentuk props yang diharapkan `appWithTranslation`, dan menerapkan config override jika Anda meneruskannya. Saat development ia mencatat bahwa pemanggilan ini tidak berguna dengan Intlayer. Halaman baru tidak memerlukannya untuk mendapatkan dictionary.

</Question>

<Question title="Apakah next-i18next.config.js masih berfungsi setelah migrasi ke Intlayer?">

Sebagian. Plugin membaca `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator`, dan `interpolation.escapeValue` darinya, dan Pages Router masih memakai blok `i18n`-nya. Pemuatan pesan pindah ke `intlayer.config.ts`, jadi deklarasikan locale yang sama di sana dan arahkan content rule ke `public/locales`.

</Question>

</FAQ>

## Selanjutnya

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)
- [Intlayer with Next.js (Pages Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_page_router.md)
