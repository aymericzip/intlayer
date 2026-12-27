---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrasi dari next-intl ke Intlayer"
description: "Migrasikan aplikasi Next.js dari next-intl ke Intlayer langkah demi langkah, dimulai dengan adaptor @intlayer/next-intl agar tidak ada yang rusak."
keywords:
  - next-intl
  - intlayer
  - migration
  - internationalization
  - i18n
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - migration
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Membaca file pesan dengan aturan konten sebagai ganti plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrasi dari next-intl ke Intlayer

## Mengapa bermigrasi dari next-intl ke Intlayer?

<AccordionGroup>
<Accordion header="Ukuran bundle">

Muat hanya konten yang dibutuhkan tiap halaman, bukan seluruh file JSON. Pada build statis Next.js, library `next-intlayer` berukuran **5,2 KiB** gzip, dibandingkan 13,2 KiB untuk `next-intl` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/nextjs.md)).

![Ukuran library gzip pada build statis Next.js: next-intlayer 5,2 KiB, lingui 12,2, next-intl 13,2, next-i18next 21,3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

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

Gunakan automation untuk menerjemahkan di CI/CD pipeline Anda menggunakan LLM pilihan Anda dengan biaya dari penyedia AI Anda. Intlayer juga menawarkan **compiler** untuk mengotomatisasi ekstraksi konten, sert[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md) untuk membantu **menerjemahkan di latar belakang**.

- [web platform](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

</Accordion>
<Accordion header="Performance">

Menghubungkan file JSON besar ke komponen dapat menyebabkan masalah performance dan reactivity. Intlayer mengoptimalkan loading konten Anda saat build time.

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

Untuk aplikasi yang sudah ada, gunakan **compat adapter**. `@intlayer/next-intl` menyediakan **API yang persis sama** dengan `next-intl`, dan Intlayer mengerjakan terjemahannya di balik layar.

Pertahankan `useTranslations`, `getTranslations`, `NextIntlClientProvider`, dan lainnya: **hanya jalur impor yang berubah**, bukan signature pemanggilan, props, atau struktur komponen.

Nanti, Anda dapat memindahkan file satu per satu ke format `.content.ts` yang lebih kaya untuk mendapatkan visual editor, Intlayer Studio, dan konten per komponen. Ini opsional.

## Daftar Isi

<TOC/>

## Migrasi Cepat

Langkah-langkah berikut adalah minimum yang diperlukan untuk menjalankan aplikasi `next-intl` yang sudah ada di Intlayer tanpa perubahan kode sama sekali.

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

Perintah ini mendeteksi `next-intl` dan menghubungkan Intlayer di belakangnya, tanpa mengubah komponen Anda:

- menginstal Intlayer dan adapter `@intlayer/next-intl`
- memindahkan `next-intl` ke `devDependencies`, karena adapter menggantikan posisinya di bundle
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

Instal paket inti Intlayer dan adapter kompatibilitas `@intlayer/next-intl`:

```bash packageManager="npm"
npm install intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="bun"
bun add intlayer next-intlayer @intlayer/next-intl
```

> Biarkan `next-intl` terpasang: adapter mendeklarasikannya sebagai peer dependency dan memakai tipenya (`devDependencies` sudah cukup). Adapter juga menangani **routing URL** (`createNavigation`, `createMiddleware`, `Link`, `redirect`, `usePathname`, `useRouter`).

</Step>
<Step number={3} title="Konfigurasi Intlayer">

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
      // 'icu' cocok dengan sintaks placeholder ICU next-intl: {name}, {count, plural, ...}
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** memetakan locale ke file JSON-nya, dari root proyek. Intlayer memantau file-file ini saat development. `format: 'next-intl'` mem-parse placeholder ICU seperti `{name}` dan `{count, plural, one {# item} other {# items}}`.

> Untuk daftar lengkap opsi konfigurasi, lihat [dokumentasi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md).

- [dokumentasi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)

</Step>
<Step number={4} title="Tambahkan Plugin Intlayer ke Next.js">

Bungkus konfigurasi Next.js yang ada dengan `createNextIntlPlugin` dari `@intlayer/next-intl/plugin`. Wrapper ini mengomposisi `withIntlayer` **dan** mendaftarkan alias `next-intl` → `@intlayer/next-intl` untuk Anda:

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {/* opsi konfigurasi yang sudah ada */};

export default withIntlayer(nextConfig);
```

> `createNextIntlPlugin()` membungkus `withIntlayer`: mendeteksi **Webpack** atau **Turbopack**, memantau konten, mengompilasi dictionary, dan **menyuntikkan alias** yang saat build mengarahkan `import … from 'next-intl'` Anda, termasuk `/server`, `/routing`, `/navigation`, dan `/middleware`, ke `@intlayer/next-intl`. Tidak perlu mengubah source code.
>
> Dengan `withIntlayer` biasa dari `next-intlayer/server`, dictionary dikompilasi tetapi alias `next-intl` **tidak** ditambahkan: ganti sendiri nama impornya (Langkah 5).

> **Anda tidak lagi membutuhkan `getRequestConfig` atau `loadMessages`.** Intlayer mengompilasi semua dictionary pada **saat build**, jadi Anda dapat menghapus `src/i18n.ts` yang memuat bundle JSON di setiap request (pertahankan hanya bagian routing jika masih memakai `createNavigation`).

</Step>

</Steps>

Itu saja untuk migrasi cepat. Aplikasi Anda sekarang berjalan di Intlayer sambil mempertahankan setiap impor dan API `next-intl`.

> **Kunci terjemahan bertipe.** Setelah dictionary dikompilasi, impor `useTranslations` dari `@intlayer/next-intl` dan `getTranslations` dari `@intlayer/next-intl/server` (lihat Langkah 5) agar diberi tipe dari konten Anda: IDE melengkapi kunci otomatis, dan path yang salah menjadi error TypeScript saat build. Impor `next-intl` yang tidak diubah tetap memakai tipe pustaka aslinya. Tidak diperlukan pengaturan lain.
>
> ```tsx
> // Komponen klien, 'about' adalah kunci kamus yang terdaftar
> const t = useTranslations("about");
> t("counter.label"); // ✓ autocompleted
> t("does.not.exist"); // ✗ kesalahan TypeScript
>
> // Komponen server
> const t = await getTranslations("about");
> t("counter.label"); // ✓ diketik
> ```

## Migrasi Lengkap

Langkah-langkah di bawah ini bersifat opsional dan dapat dilakukan secara bertahap. Mereka membuka akses ke seluruh fitur Intlayer: visual editor, Intlayer Studio, typed content files, AI-powered translation, dan banyak lagi.

<Steps>
<Step number={5} title="Explicit import renaming (optional)" isOptional={true}>

`createNextIntlPlugin()` sudah membuat alias `next-intl` → `@intlayer/next-intl` di bundler. Agar dependensinya eksplisit di source (dan memakai plugin `withIntlayer` biasa), ganti nama impornya:

| Sebelum                                               | Sesudah                                                         |
| ----------------------------------------------------- | --------------------------------------------------------------- |
| `import { useTranslations } from 'next-intl'`         | `import { useTranslations } from '@intlayer/next-intl'`         |
| `import { useLocale } from 'next-intl'`               | `import { useLocale } from '@intlayer/next-intl'`               |
| `import { NextIntlClientProvider } from 'next-intl'`  | `import { NextIntlClientProvider } from '@intlayer/next-intl'`  |
| `import { getTranslations } from 'next-intl/server'`  | `import { getTranslations } from '@intlayer/next-intl/server'`  |
| `import { getLocale } from 'next-intl/server'`        | `import { getLocale } from '@intlayer/next-intl/server'`        |
| `import { setRequestLocale } from 'next-intl/server'` | `import { setRequestLocale } from '@intlayer/next-intl/server'` |
| `import { getMessages } from 'next-intl/server'`      | `import { getMessages } from '@intlayer/next-intl/server'`      |

> Impor routing juga punya versi adapter, ganti dengan cara yang sama. `createMiddleware` membaca locale dari `intlayer.config.ts` dan mengabaikan argumennya:
>
> ```ts
> // Versi adapter dari impor routing next-intl
> import { createNavigation } from "@intlayer/next-intl/navigation";
> import createMiddleware from "@intlayer/next-intl/middleware";
> import { defineRouting } from "@intlayer/next-intl/routing";
> ```
>
> `defineRouting` dari `@intlayer/next-intl/routing` otomatis menggabungkan konfigurasi locale dari `intlayer.config.ts` Anda.

</Step>
<Step number={6} title="Enable AI-Powered Translation Automation" isOptional={true}>

Setelah Intlayer terhubung, Anda dapat menggunakan CLI-nya untuk mengisi terjemahan yang hilang secara otomatis menggunakan LLM pilihan Anda:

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

Tambahkan `OPENAI_API_KEY` (atau kunci provider pilihan Anda) ke file `.env` Anda, kemudian perluas `intlayer.config.ts` Anda:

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
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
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

Setelah `@intlayer/next-intl` diterapkan, boilerplate `next-intl` berikut dapat dihapus:

| File / pattern                                    | Mengapa tidak lagi diperlukan                                                                                                                                       |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/i18n.ts` → `getRequestConfig` export         | Intlayer mengompilasi kamus pada waktu build; tidak ada pemuatan pesan per-request. Pertahankan file hanya jika juga mengekspor `createNavigation` routing helpers. |
| `loadMessages()` / `getMessages()` call in layout | `NextIntlClientProvider` dari `@intlayer/next-intl` membaca dari output yang dikompilasi; tidak ada props `messages` yang diperlukan.                               |
| `locales/{locale}/*.json` imports in layout       | Anda hanya memerlukan bundle JSON selama aturan konten membacanya. Setelah bermigrasi ke file `.content.ts`, Anda dapat menghapus folder JSON.                      |

Lebih jauh, Intlayer **menemukan semua file `.content.ts` dan `.content.json`** di codebase Anda (di mana saja dalam proyek, kecuali `node_modules` dan hasil build). Letakkan `about.content.ts` di samping `about/page.tsx` dan file itu terdeteksi saat build: tanpa konfigurasi, impor, registrasi, atau indeks pusat.

## Konfigurasi TypeScript

Intlayer menggunakan module augmentation untuk memberikan full TypeScript intellisense untuk translation keys Anda. Pastikan `tsconfig.json` Anda mencakup jenis yang di-generate secara otomatis:

```json5 fileName="tsconfig.json"
{
  // ... Konfigurasi TypeScript yang sudah ada
  "include": [
    // ... Konfigurasi TypeScript yang sudah ada
    ".intlayer/**/*.ts", // Sertakan jenis yang di-generate secara otomatis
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

<Question title="Apakah URL saya akan berubah ketika migrasi dari next-intl ke Intlayer?">

Bisa berubah. Middleware dan API navigasi adapter mengikuti `routing.mode` di `intlayer.config.ts`. Default-nya, `'prefix-no-default'`, setara dengan `localePrefix: 'as-needed'`. Default next-intl adalah `'always'`, jadi atur `mode: 'prefix-all'` untuk mempertahankan `/en/about`. Gunakan `'no-prefix'` untuk `'never'`.

</Question>

<Question title="Mengapa redirect locale next-intl berhenti berfungsi setelah menjalankan intlayer init?">

Pada konfigurasi baru untuk aplikasi yang sudah punya library i18n, `intlayer init` menulis `routing.enableProxy: false`. `createMiddleware` milik adapter memakai proxy Intlayer, yang kemudian meneruskan semua request begitu saja. Hapus baris tersebut, atau atur ke `true`:

```typescript fileName="intlayer.config.ts"
routing: {
  mode: "prefix-all",
  enableProxy: true,
},
```

</Question>

<Question title="Bagaimana cara memigrasikan localized pathnames dari next-intl?">

Pindahkan ke `routing.rewrite`. Adapter menerima `pathnames` demi kompatibilitas API tetapi tidak menerapkannya. Deklarasikan setiap path terjemahan dengan `nextjsRewrite` dari `intlayer/routing`, memakai segmen `[locale]` di pattern Anda. Lihat [custom URL rewrites](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/custom_url_rewrites.md).

</Question>

<Question title="Apakah pengunjung tetap menyimpan bahasa pilihannya setelah migrasi next-intl?">

Secara default tidak. next-intl menyimpan pilihan di cookie `NEXT_LOCALE`, sedangkan Intlayer membaca `INTLAYER_LOCALE`. Middleware adapter masih menulis `NEXT_LOCALE`, tetapi untuk membaca cookie yang sudah ada, sebutkan namanya di konfigurasi storage: `routing: { storage: [{ type: 'cookie', name: 'NEXT_LOCALE' }, 'header'] }`.

</Question>

</FAQ>

## Selanjutnya

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)
- [Intlayer with Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md)
