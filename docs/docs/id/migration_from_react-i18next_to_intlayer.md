---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrasi dari react-i18next ke Intlayer"
description: "Migrasikan aplikasi React atau Next.js dari react-i18next ke Intlayer langkah demi langkah, dimulai dengan adaptor kompatibilitas agar tidak ada yang rusak."
keywords:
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
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Membaca file pesan dengan aturan konten sebagai ganti plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Bermigrasi dari react-i18next / i18next ke Intlayer

## Mengapa bermigrasi dari react-i18next / i18next ke Intlayer?

<AccordionGroup>
<Accordion header="Ukuran bundle">

Muat hanya konten yang dibutuhkan tiap halaman, bukan seluruh file JSON. Pada build statis TanStack Start (React), library `react-intlayer` berukuran **4,8 KiB** gzip, dibandingkan 20,0 KiB untuk `react-i18next` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md)).

![Ukuran library di TanStack Start (React), gzip: 4,8 KiB untuk react-intlayer, 3,7 untuk lingui, 13,0 untuk use-intl, dan 20,0 untuk react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

</Accordion>
<Accordion header="Maintainability">

Konten yang di-scope **memudahkan pemeliharaan** aplikasi besar: duplikasi atau hapus folder fitur tanpa meninjau seluruh codebase konten Anda. Intlayer juga **sepenuhnya bertipe**, agar konten Anda tetap akurat.

Intlayer juga memiliki **pengembangan paling aktif** di ekosistem i18n: fix yang cepat, adapter framework baru secara berkala, dan core API yang disempurnakan dari umpan balik produksi.

</Accordion>
<Accordion header="AI Agent">

Konten yang ditempatkan berdampingan **mengurangi konteks** yang dibutuhkan LLM. **CLI** untuk menguji terjemahan yang hilang, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)**, dan **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)** juga meningkatkan pengalaman developer dengan AI agent.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)

</Accordion>
<Accordion header="Automation">

Gunakan automation untuk menerjemahkan di pipeline CI/CD Anda menggunakan LLM pilihan Anda dengan biaya dari penyedia AI Anda. Intlayer juga menawarkan **compiler** untuk mengotomasi ekstraksi konten, sert[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md) untuk membantu **menerjemahkan di latar belakang**.

- [web platform](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

</Accordion>
<Accordion header="Performance">

Menghubungkan file JSON besar ke komponen dapat menyebabkan masalah performance dan reactivity. Intlayer mengoptimalkan loading konten Anda pada waktu build.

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

Ada dua strategi komplementer untuk bermigrasi dari `react-i18next` / `i18next` ke Intlayer:

1. **Compat adapter (direkomendasikan untuk aplikasi yang sudah ada)**: Install `@intlayer/react-i18next` (untuk komponen React) dan/atau `@intlayer/i18next` (untuk instance `i18n` inti). Paket-paket ini mengekspos **API yang persis sama** dengan `react-i18next` / `i18next` tetapi mendelegasikan semua pekerjaan terjemahan ke Intlayer di balik layar. Anda tetap mempertahankan panggilan `useTranslation`, `Trans`, `withTranslation`, `i18next.t()` yang ada, satu-satunya perubahan adalah path impor.

2. **Migrasi penuh**: Secara bertahap gantikan API `react-i18next` dengan hook Intlayer native (`useIntlayer`, `IntlayerProvider`) dan co-locate konten di file `.content.ts` bersama komponen Anda.

Panduan ini mencakup **Strategi 1** terlebih dahulu (drop-in compat adapter), kemudian menjelaskan migrasi penuh yang opsional.

## Daftar Isi

<TOC/>

## Migrasi Cepat

Langkah-langkah berikut adalah yang minimal diperlukan untuk menjalankan aplikasi `react-i18next` yang ada pada Intlayer tanpa perubahan kode sama sekali.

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

Perintah ini mendeteksi `react-i18next` dan menghubungkan Intlayer di belakangnya, tanpa mengubah komponen Anda:

- menginstal Intlayer dan adapter `@intlayer/react-i18next` dan `@intlayer/i18next`
- memindahkan `react-i18next` ke `devDependencies`, karena adapter menggantikan posisinya di bundle
- membuat `intlayer.config.ts` dengan [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) yang mengarah ke file pesan Anda yang sudah ada
- menambahkan plugin adapter ke `vite.config.ts` atau `next.config.ts`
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
npm install intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

> Biarkan `react-i18next` dan `i18next` terpasang: adapter mencantumkannya sebagai peer dependency dan memakai tipenya (`devDependencies` sudah cukup).

</Step>
<Step number={3} title="Configure Intlayer">

Perintah `intlayer init` membuat `intlayer.config.ts` awal. Perbarui agar sesuai dengan locale Anda yang ada dan arahkan aturan konten ke file pesan Anda:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Tambahkan semua lokale yang ada di sini
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // cocok dengan sintaks placeholder react-i18next: {{name}}
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> **`content`** memetakan locale ke path file JSON-nya dari root proyek. Intlayer memantau file-file ini selama development. Opsi `format: 'i18next'` memastikan placeholder seperti `{{name}}` di-parse dengan benar.

</Step>
<Step number={4} title="Add the Intlayer Plugin to your Bundler">

Bungkus konfigurasi bundler yang ada dengan plugin kompatibilitas. Plugin ini menyusun plugin inti Intlayer, menghubungkan pemantauan konten, dan, yang penting, **menyuntikkan alias modul** sehingga pemanggilan `import … from 'react-i18next'` (dan `'i18next'`) yang ada secara transparan dialihkan ke `@intlayer/react-i18next` / `@intlayer/i18next` pada waktu build. Tidak ada perubahan file sumber yang diperlukan.

**For Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactI18nextVitePlugin } from "@intlayer/react-i18next/plugin";

export default defineConfig({
  plugins: [react(), reactI18nextVitePlugin()],
});
```

> `reactI18nextVitePlugin()` membungkus plugin `intlayer()` dari `vite-intlayer` dan menambahkan alias `react-i18next` / `i18next`. Menggunakan plugin `intlayer()` biasa dari `vite-intlayer` mengompilasi kamus tetapi **tidak** menambahkan alias tersebut, Anda kemudian harus mengganti nama impor ke `@intlayer/*` secara manual (lihat Langkah 5).

**For Next.js:**

Jika Anda menggunakan `next-i18next` (integrasi Pages Router), pasang `@intlayer/next-i18next` dan `next-intlayer`:

```bash packageManager="npm"
npm install @intlayer/next-i18next next-intlayer
```

Kemudian tambahkan plugin kompatibilitas ke `next.config.ts` Anda (plugin ini menyuntikkan alias `next-i18next` / `react-i18next` / `i18next`):

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {/* opsi Anda */};

export default withIntlayer(nextConfig);
```

> **Anda tidak lagi memerlukan `i18next.init()` atau penyetup penyedia manual.** Intlayer mengompilasi semua kamus pada **waktu build**, sehingga tidak ada langkah pemuatan runtime. Penyedia dengan alias menangani inisialisasi untuk Anda.

</Step>

</Steps>

Itu saja untuk migrasi cepat. Aplikasi Anda sekarang berjalan di Intlayer sambil mempertahankan setiap impor dan API `react-i18next`.

> **Kunci terjemahan bertipe.** Setelah dictionary dikompilasi, impor `useTranslation` dari `@intlayer/react-i18next` dan instance i18next Anda (untuk `getFixedT`) dari `@intlayer/i18next` (lihat Langkah 5) agar diberi tipe dari konten Anda: IDE melengkapi kunci otomatis, dan path yang salah menjadi error TypeScript saat build. Impor `react-i18next` / `i18next` yang tidak diubah tetap memakai tipe pustaka aslinya. Tidak diperlukan pengaturan lain.
>
> ```tsx
> // 'about' adalah kunci kamus terdaftar → t() hanya menerima jalur titik yang valid
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ dilengkapi
> t("does.not.exist"); // ✗ kesalahan TypeScript
>
> // Server-side (instance i18next)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ diketik
> ```

## Migrasi lengkap

Langkah-langkah di bawah ini bersifat opsional dan dapat dilakukan secara bertahap. Langkah-langkah ini membuka set fitur Intlayer yang lengkap: editor visual, Intlayer Studio, file konten yang diketik, terjemahan bertenaga AI, dan lainnya.

<Steps>
<Step number={5} title="Explicit import renaming (optional)" isOptional={true}>

Plugin Intlayer sudah menangani aliasing di tingkat bundler. Jika Anda lebih suka membuat dependensi eksplisit di file sumber Anda, Anda dapat mengganti nama impor secara manual:

| Before                                             | After                                                        |
| -------------------------------------------------- | ------------------------------------------------------------ |
| `import { useTranslation } from 'react-i18next'`   | `import { useTranslation } from '@intlayer/react-i18next'`   |
| `import { Trans } from 'react-i18next'`            | `import { Trans } from '@intlayer/react-i18next'`            |
| `import { withTranslation } from 'react-i18next'`  | `import { withTranslation } from '@intlayer/react-i18next'`  |
| `import { I18nextProvider } from 'react-i18next'`  | `import { I18nextProvider } from '@intlayer/react-i18next'`  |
| `import { initReactI18next } from 'react-i18next'` | `import { initReactI18next } from '@intlayer/react-i18next'` |
| `import i18next from 'i18next'`                    | `import i18next from '@intlayer/i18next'`                    |
| `import { createInstance } from 'i18next'`         | `import { createInstance } from '@intlayer/i18next'`         |
| `import { t } from 'i18next'`                      | `import { t } from '@intlayer/i18next'`                      |

Untuk Next.js (`next-i18next`):

| Before                                                                         | After                                                             |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |

</Step>
<Step number={6} title="Enable AI-Powered Translation Automation" isOptional={true}>

Setelah Intlayer terhubung, gunakan CLI-nya untuk mengisi terjemahan yang hilang secara otomatis:

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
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
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> Lihat [dokumentasi Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md) untuk semua opsi yang tersedia.

- [dokumentasi Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)

</Step>

</Steps>

## Yang dapat Anda hapus setelah migrasi

Setelah adapter kompatibilitas berada di tempat, boilerplate `react-i18next` / `i18next` berikut dapat dihapus:

| File / pattern                           | Mengapa sudah tidak diperlukan                                                                                                                 |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `i18next.init()` calls                   | Provider Intlayer menginisialisasi semuanya secara otomatis; tidak ada langkah loading runtime.                                                |
| `I18nextProvider` / `initReactI18next`   | Plugin Intlayer menangani injection dan bootstrapping di balik layar.                                                                          |
| JSON language bundles (`locales/*.json`) | Anda hanya memerlukan bundle JSON selama aturan konten membacanya. Setelah bermigrasi ke file `.content.ts`, Anda dapat menghapus folder JSON. |

Lebih jauh, Intlayer **menemukan semua file `.content.ts` dan `.content.json`** di codebase Anda (di mana saja dalam proyek, kecuali `node_modules` dan hasil build). Letakkan `my-component.content.ts` di samping `MyComponent.tsx` dan file itu terdeteksi saat build: tanpa konfigurasi, impor, registrasi, atau indeks pusat.

## Konfigurasi TypeScript

Intlayer menggunakan module augmentation untuk memberikan intellisense TypeScript penuh untuk kunci terjemahan Anda. Pastikan `tsconfig.json` Anda mencakup tipe yang dihasilkan secara otomatis:

```json5 fileName="tsconfig.json"
{
  // ... Konfigurasi TypeScript yang sudah ada
  "include": [
    // ... Konfigurasi TypeScript yang sudah ada
    ".intlayer/**/*.ts", // Sertakan tipe yang dihasilkan secara otomatis
  ],
}
```

## Konfigurasi Git

Tambahkan direktori yang dihasilkan oleh Intlayer ke `.gitignore` Anda:

```plaintext fileName=".gitignore"
# Abaikan file yang dihasilkan oleh Intlayer
.intlayer
```

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bagaimana cara lazy load terjemahan setelah migrasi dari react-i18next?">

Anda tidak lagi memerlukan `i18next-http-backend`, dan `loadNamespaces()` tidak melakukan apa-apa di adapter. Intlayer memisahkan konten per dictionary saat build. Untuk memuat setiap locale sesuai permintaan, atur `dictionary.importMode` ke `'dynamic'` di `intlayer.config.ts`. Mode dynamic bergantung pada Suspense, jadi pertahankan boundary `<Suspense>` di sekitar komponen yang diterjemahkan.

</Question>

<Question title="Bisakah saya memakai useIntlayer dan useTranslation dari react-i18next di aplikasi yang sama?">

Bisa. Setelah adapter terpasang, kedua hook membaca dictionary Intlayer, sehingga Anda bisa memigrasikan satu komponen demi satu. Komponen lama tetap memakai `useTranslation`, sementara komponen baru mendeklarasikan file `.content.ts` dan memanggil `useIntlayer` dari `react-intlayer`. Ketika Anda memindahkan sebuah namespace, hapus entri JSON-nya agar setiap key dideklarasikan oleh satu sumber saja.

</Question>

<Question title="Apakah terjemahan AI akan menimpa file JSON react-i18next saya?">

`intlayer fill` berjalan dalam mode `complete` secara default: ia menambahkan yang kurang dan membiarkan terjemahan yang sudah ada apa adanya. Ia menulis ke file JSON Anda dan mempertahankan urutan key, nesting, serta indentasinya. `--mode review` juga memeriksa ulang key yang sudah ada. Lihat [command `fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/fill.md).

</Question>

</FAQ>

## Pelajari Lebih Lanjut

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)
- [Intlayer with React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+react.md)
- [Intlayer with Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md)
