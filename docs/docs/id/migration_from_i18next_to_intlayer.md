---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrasi dari i18next ke Intlayer"
description: "Migrasikan aplikasi JavaScript atau TypeScript dari i18next ke Intlayer langkah demi langkah, dimulai dengan adaptor @intlayer/i18next agar tidak ada yang rusak."
keywords:
  - i18next
  - intlayer
  - migration
  - internationalization
  - i18n
  - JavaScript
  - Node.js
slugs:
  - doc
  - migration
  - i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Membaca file pesan dengan aturan konten sebagai ganti plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrasi dari i18next ke Intlayer

## Mengapa bermigrasi dari i18next ke Intlayer?

<AccordionGroup>
<Accordion header="Ukuran bundle">

Muat hanya konten yang dibutuhkan tiap halaman, bukan seluruh file JSON. Intlayer membantu **mengurangi ukuran bundle dan halaman Anda hingga 50%**.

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

Gunakan automation untuk menerjemahkan dalam CI/CD pipeline Anda menggunakan LLM pilihan Anda dengan biaya dari AI provider Anda. Intlayer juga menawarkan **compiler** untuk mengotomatisasi ekstraksi konten, sert[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md) untuk membantu **menerjemahkan di background**.

- [web platform](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

</Accordion>
<Accordion header="Performance">

Menghubungkan file JSON besar ke komponen dapat menyebabkan masalah performance dan reactivity. Intlayer mengoptimalkan content loading Anda pada build time.

</Accordion>
<Accordion header="Scaling with non-dev">

**[Visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md) self-hosted** dan **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)** memungkinkan penerjemah, copywriter, dan rekan tim mengelola konten multibahasa secara **real time**. Konten dapat disimpan secara lokal, remote, atau keduanya.

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> Untuk memahami asal-usul pustaka-pustaka ini, baca sejarah i18n di JavaScript.

- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)

## Strategi Migrasi

Ada dua strategi komplementer untuk migrasi dari `i18next` ke Intlayer:

1. **Compat adapter (direkomendasikan untuk aplikasi yang sudah ada)**: Install `@intlayer/i18next`. Package ini mengekspos **API yang sama persis** dengan `i18next` namun mendelegasikan semua pekerjaan terjemahan ke Intlayer di balik layar. Anda menyimpan panggilan `i18next.t()`, `i18next.changeLanguage()`, dan `createInstance()` yang sudah ada, satu-satunya perubahan adalah jalur import dan inisialisasi.

2. **Migrasi penuh**: Secara bertahap ganti API `i18next` dengan tools native Intlayer dan co-locate konten dalam file `.content.ts`.

Panduan ini mencakup **Strategi 1** terlebih dahulu (drop-in compat adapter), kemudian menjelaskan migrasi penuh yang bersifat opsional.

## Daftar Isi

<TOC/>

## Migrasi Cepat

Langkah-langkah berikut adalah minimum yang diperlukan untuk menjalankan aplikasi `i18next` yang sudah ada di Intlayer tanpa perubahan kode sama sekali.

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

Perintah ini mendeteksi `i18next` dan menghubungkan Intlayer di belakangnya, tanpa mengubah komponen Anda:

- menginstal Intlayer dan adapter `@intlayer/i18next`
- memindahkan `i18next` ke `devDependencies`, karena adapter menggantikan posisinya di bundle
- membuat `intlayer.config.ts` dengan [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) yang mengarah ke file pesan Anda yang sudah ada
- menambahkan `i18nextVitePlugin` ke `vite.config.ts`
- tidak mengubah route, provider, dan layout Anda

Dengan `--interactive`, Anda juga dapat menambahkan tool opsional: terjemahan AI, workflow GitHub Actions, skill untuk agent, server MCP, ekstensi VS Code, dan Studio.

> Agent AI dan job CI tidak dapat menjawab prompt: jalankan `npx intlayer init` tanpa `--interactive`.

Perintah ini melewati apa yang sudah disiapkan, jadi aman untuk dijalankan ulang. Lihat [referensi perintah `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/init.md) untuk semua opsi dan sub-perintah.

- [Referensi perintah `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/init.md)

Jika Anda menjalankan `init`, langkah 2 hingga 4 sudah selesai: periksa file yang dihasilkan untuk menyelesaikan migrasi cepat.

</Step>
<Step number={2} title="Instal paket Intlayer">

Install paket core Intlayer dan adapter kompatibilitas:

```bash packageManager="npm"
npm install intlayer @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer @intlayer/i18next
```

> Biarkan `i18next` terpasang: adapter mencantumkannya sebagai peer dependency dan memakai tipenya (`devDependencies` sudah cukup).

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
      // Tambahkan semua locale yang sudah ada di sini
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // cocok dengan sintaks placeholder i18next: {{name}}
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
<Step number={4} title="Update Bundler Aliases (Optional)">

Jika Anda menggunakan bundler (Vite, Webpack, esbuild), Anda dapat menyuntikkan alias modul sehingga `import ... from 'i18next'` secara otomatis diselesaikan ke `@intlayer/i18next`. Ini menghilangkan kebutuhan untuk mengubah impor apa pun di codebase Anda secara manual.

**Untuk Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import i18nextVitePlugin from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

> `i18nextVitePlugin()` membungkus plugin `intlayer()` dari `vite-intlayer` dan menambahkan alias `i18next` → `@intlayer/i18next` untuk Anda. Menggunakan plugin `intlayer()` biasa dari `vite-intlayer` mengompilasi kamus tetapi **tidak** menambahkan alias itu, Anda kemudian harus mengganti nama impor ke `@intlayer/i18next` secara manual (lihat langkah berikutnya).

</Step>

</Steps>

Itu saja untuk migrasi cepat. Aplikasi Anda sekarang berjalan di Intlayer sambil mempertahankan setiap impor dan API `i18next`.

## Migrasi Lengkap

Langkah-langkah di bawah ini bersifat opsional dan dapat dilakukan secara bertahap. Mereka membuka akses ke rangkaian fitur Intlayer yang lengkap: editor visual, Intlayer Studio, file konten yang diketik, terjemahan bertenaga AI, dan lainnya.

<Steps>
<Step number={5} title="Explicit import renaming (optional)" isOptional={true}>

Jika Anda lebih suka membuat dependensi eksplisit dalam file sumber Anda, atau jika Anda tidak menggunakan plugin bundler untuk alias imports, Anda dapat mengganti nama imports secara manual:

| Before                                     | After                                                |
| ------------------------------------------ | ---------------------------------------------------- |
| `import i18next from 'i18next'`            | `import i18next from '@intlayer/i18next'`            |
| `import { createInstance } from 'i18next'` | `import { createInstance } from '@intlayer/i18next'` |
| `import { t } from 'i18next'`              | `import { t } from '@intlayer/i18next'`              |

Ini adalah **drop-in replacements**, tidak ada perubahan yang diperlukan pada call signatures, arguments, atau return types.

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

## Apa yang dapat Anda hapus setelah migrasi

Setelah adapter kompatibilitas sudah tersedia, boilerplate `i18next` berikut dapat dihapus:

| File / pola                              | Mengapa tidak lagi diperlukan                                                                                                                                                                     |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `i18next.init()` calls                   | Intlayer menginisialisasi semuanya secara otomatis; tidak ada langkah pemuatan runtime. Pertahankan panggilan yang mengatur opsi seperti `defaultNS` atau `interpolation`: adapter menerapkannya. |
| `i18next.use(...)`                       | Intlayer tidak menggunakan plugin i18next, backend, atau pendeteksi bahasa.                                                                                                                       |
| JSON language bundles (`locales/*.json`) | Anda hanya memerlukan bundle JSON selama aturan konten membacanya. Setelah bermigrasi ke file `.content.ts`, Anda dapat menghapus folder JSON.                                                    |

Lebih jauh, Intlayer **menemukan semua file `.content.ts` dan `.content.json`** di codebase Anda (di mana saja dalam proyek, kecuali `node_modules` dan hasil build). Letakkan `my-component.content.ts` di samping `my-component.ts` dan file itu terdeteksi saat build: tanpa konfigurasi, impor, registrasi, atau indeks pusat.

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

Tambahkan direktori yang dihasilkan oleh Intlayer ke `.gitignore` Anda:

```plaintext fileName=".gitignore"
# Abaikan file yang dihasilkan oleh Intlayer
.intlayer
```

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apa pengganti i18next-browser-languagedetector dan i18next-http-backend setelah migrasi?">

Tidak ada yang perlu dimuat lewat HTTP: Intlayer mengompilasi dictionary Anda saat build. Deteksi bahasa berbeda. Instance `@intlayer/i18next` mulai dari `lng`, atau dari `defaultLocale` Anda, dan tidak menjalankan detector. Baca sendiri locale pengunjung lalu teruskan ke `i18next.changeLanguage()`.

</Question>

<Question title="Mengapa resources yang diteruskan ke i18next.init() diabaikan setelah migrasi?">

Adapter membaca pesan dari dictionary Intlayer yang sudah dikompilasi, sehingga `resources` yang diberikan ke `init()` atau `createInstance()` diabaikan dan sebuah peringatan ditampilkan. Arahkan content rule ke file JSON yang dulu mengisi `resources`, lalu hapus opsi tersebut. Pertahankan sisa pemanggilan `init()`, seperti `defaultNS` atau `interpolation`.

</Question>

<Question title="Bagaimana namespace i18next dipetakan ke dictionary Intlayer?">

Satu namespace menjadi satu dictionary, sehingga `t('common:title')` membaca field `title` dari dictionary `common`. Dengan satu file per namespace, gunakan path seperti `./src/locales/{{locale}}/{{key}}.json`. Jika semua namespace menjadi key tingkat pertama dalam satu file per locale, pertahankan `splitKeys: true`. Lihat [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md).

</Question>

<Question title="Bisakah saya migrasi backend Node.js dari i18next tanpa bundler?">

Bisa. Tidak ada bundler untuk meng-alias import, jadi ganti `from 'i18next'` menjadi `from '@intlayer/i18next'` di file server Anda, dan jalankan `npx intlayer build` sebelum menyalakan server agar dictionary tersedia. Di request handler, `i18next.getFixedT(locale)` membuat bahasa tetap terbatas pada satu request.

</Question>

</FAQ>

## Lanjutkan Lebih Jauh

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)
