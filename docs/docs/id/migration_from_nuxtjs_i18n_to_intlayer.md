---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrasi dari @nuxtjs/i18n ke Intlayer"
description: "Migrasikan aplikasi Nuxt dari @nuxtjs/i18n ke Intlayer langkah demi langkah, dimulai dengan adaptor @intlayer/nuxtjs-i18n agar tidak ada yang rusak."
keywords:
  - "@nuxtjs/i18n"
  - vue-i18n
  - intlayer
  - migration
  - internationalization
  - i18n
  - Nuxt
  - Vue
  - JavaScript
slugs:
  - doc
  - migration
  - nuxtjs-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Membaca file pesan dengan aturan konten sebagai ganti plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrasi dari @nuxtjs/i18n ke Intlayer

## Mengapa bermigrasi dari @nuxtjs/i18n ke Intlayer?

<AccordionGroup>
<Accordion header="Ukuran bundle">

Muat hanya konten yang dibutuhkan tiap halaman, bukan seluruh file JSON. Intlayer membantu **mengurangi ukuran bundle dan halaman hingga 50%**.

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

Gunakan otomasi untuk menerjemahkan di pipeline CI/CD Anda menggunakan LLM pilihan Anda dengan biaya dari penyedia AI Anda. Intlayer juga menawarkan **compiler** untuk mengotomatisasi ekstraksi konten, sert[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md) untuk membantu **menerjemahkan di latar belakang**.

- [platform web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

</Accordion>
<Accordion header="Performa">

Menghubungkan file JSON besar ke komponen dapat menyebabkan masalah performa dan reaktivitas. Intlayer mengoptimalkan pemuatan konten Anda pada waktu build.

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

Karena `@nuxtjs/i18n` didukung oleh `vue-i18n` di balik layar, ada dua strategi pelengkap untuk migrasi ke Intlayer:

1. **Compat adapter (direkomendasikan untuk aplikasi yang sudah ada)**: Instal `@intlayer/nuxtjs-i18n`, yang menyertakan `@intlayer/vue-i18n` dan `nuxt-intlayer`. Ia menyediakan **API yang sama** dengan `@nuxtjs/i18n`, tetapi menerjemahkan dengan Intlayer. `$t`, `useI18n()`, dan routing Nuxt Anda tetap sama; hanya modulnya yang berubah.

2. **Migrasi penuh**: Secara bertahap ganti API `@nuxtjs/i18n` dengan hooks Intlayer asli (`useIntlayer`) dan co-locate konten dalam file `.content.ts` bersama komponen Anda.

Panduan ini mencakup **Strategi 1** terlebih dahulu (drop-in compat adapter), kemudian menjelaskan migrasi penuh opsional.

## Daftar Isi

<TOC/>

## Migrasi cepat

Langkah-langkah berikut adalah persyaratan minimum untuk menjalankan aplikasi Nuxt Anda yang sudah ada di Intlayer tanpa perubahan kode di komponen Anda.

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

Perintah ini mendeteksi `@nuxtjs/i18n` dan menghubungkan Intlayer di belakangnya, tanpa mengubah komponen Anda:

- menginstal Intlayer dan adapter `@intlayer/nuxtjs-i18n`
- memindahkan `@nuxtjs/i18n` ke `devDependencies`, karena adapter menggantikan posisinya di bundle
- membuat `intlayer.config.ts` dengan [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) yang mengarah ke file pesan Anda yang sudah ada
- menambahkan modul `@intlayer/nuxtjs-i18n` ke `nuxt.config.ts`
- tidak mengubah route, provider, dan layout Anda

Dengan `--interactive`, Anda juga dapat menambahkan tool opsional: terjemahan AI, workflow GitHub Actions, skill untuk agent, server MCP, ekstensi VS Code, dan Studio.

> Agent AI dan job CI tidak dapat menjawab prompt: jalankan `npx intlayer init` tanpa `--interactive`.

Perintah ini melewati apa yang sudah disiapkan, jadi aman untuk dijalankan ulang. Lihat [referensi perintah `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/init.md) untuk semua opsi dan sub-perintah.

- [Referensi perintah `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/init.md)

Jika Anda menjalankan `init`, langkah 2 hingga 4 sudah selesai: periksa file yang dihasilkan untuk menyelesaikan migrasi cepat.

</Step>
<Step number={2} title="Instal paket Intlayer">

Install paket inti Intlayer dan adapter kompatibilitas:

```bash packageManager="npm"
npm install intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

> `@intlayer/nuxtjs-i18n` menyertakan `nuxt-intlayer` dan `@intlayer/vue-i18n`. `@nuxtjs/i18n` boleh tetap terinstal (`devDependencies`) setelah Anda menghapusnya dari konfigurasi Nuxt.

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
      // Tambahkan semua locale yang ada di sini
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // cocok dengan sintaks placeholder vue-i18n: {name}
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** memetakan locale ke path file JSON-nya dari root proyek. Intlayer memantau file-file ini selama development. Opsi `format: 'vue-i18n'` memastikan placeholder `vue-i18n` di-parse dengan benar.

</Step>
<Step number={4} title="Update Nuxt Configuration">

Ganti modul `@nuxtjs/i18n` dengan `@intlayer/nuxtjs-i18n` di `nuxt.config.ts`. Modul ini memasang `nuxt-intlayer`, menyediakan `$t` dan `<NuxtLinkLocale>`, mengimpor otomatis `useI18n()`, `useLocalePath()`, dan composable lainnya, serta membuat alias `#i18n`.

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  // Menggantikan "@nuxtjs/i18n"
  modules: ["@intlayer/nuxtjs-i18n"],
});
```

> **Tidak ada konfigurasi i18n yang perlu dipelihara.** Kamus dikompilasi saat **build time**. Locale, locale default, dan routing berasal dari `intlayer.config.ts` (`routing.mode` menggantikan `strategy`); key `i18n` yang tersisa diabaikan.

</Step>

</Steps>

Itulah semua untuk migrasi cepat. Aplikasi Nuxt Anda sekarang berjalan di Intlayer sambil menjaga setiap `$t` dan `useI18n()` tetap utuh.

## Migrasi Lengkap

Langkah-langkah di bawah ini bersifat opsional dan dapat dilakukan secara bertahap. Langkah-langkah ini membuka akses ke set fitur Intlayer lengkap: visual editor, Intlayer Studio, typed content files, AI-powered translation, dan banyak lagi.

<Steps>
<Step number={5} title="Explicit import renaming (optional)" isOptional={true}>

Modul membuat alias `#i18n` dan mengimpor otomatis `useI18n()`, tetapi **tidak** membuat alias untuk `vue-i18n`. Jika kode Anda mengimpor dari `vue-i18n`, ganti nama impor tersebut:

| Sebelum                              | Sesudah                                        |
| ------------------------------------ | ---------------------------------------------- |
| `import { useI18n } from 'vue-i18n'` | `import { useI18n } from '@intlayer/vue-i18n'` |

Ini adalah **drop-in replacements**, tidak ada perubahan pada tanda tangan panggilan, argumen, atau jenis pengembalian yang diperlukan.

</Step>
<Step number={6} title="Enable AI-Powered Translation Automation" isOptional={true}>

Setelah Intlayer terhubung, gunakan CLI-nya untuk mengisi terjemahan yang hilang secara otomatis:

```bash packageManager="npm"
# Uji terjemahan yang hilang (tambahkan ke CI)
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
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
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

Setelah adapter kompatibilitas sudah disiapkan, boilerplate berikut dapat dihapus:

| File / pattern                            | Mengapa tidak lagi diperlukan                                                                                                                  |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `i18n` configurations in `nuxt.config.ts` | Modul mengabaikannya: locale, locale default, dan routing berasal dari `intlayer.config.ts`.                                                   |
| `@nuxtjs/i18n` from `package.json`        | Digantikan oleh `@intlayer/nuxtjs-i18n`. Hanya peer dependency opsional, untuk tipenya.                                                        |
| JSON language bundles (`locales/*.json`)  | Anda hanya memerlukan bundle JSON selama aturan konten membacanya. Setelah bermigrasi ke file `.content.ts`, Anda dapat menghapus folder JSON. |

Lebih jauh, Intlayer **menemukan semua file `.content.ts` dan `.content.json`** di codebase Anda (secara default di mana saja dalam proyek, kecuali `node_modules` dan hasil build). Letakkan `my-component.content.ts` di samping `MyComponent.vue` dan file itu terdeteksi saat build: tanpa konfigurasi, impor, registrasi, atau indeks pusat.

## Konfigurasi TypeScript

Intlayer menggunakan module augmentation untuk memberikan intellisense TypeScript lengkap untuk kunci terjemahan Anda. Pastikan `tsconfig.json` Anda menyertakan tipe yang di-generate otomatis:

```json5 fileName="tsconfig.json"
{
  // ... Konfigurasi TypeScript yang sudah ada
  "include": [
    // ... Konfigurasi TypeScript yang sudah ada
    ".intlayer/**/*.ts", // Sertakan tipe yang di-generate otomatis
  ],
}
```

Modul Nuxt sudah menambahkannya ke tsconfig yang dibuat Nuxt.

## Konfigurasi Git

Tambahkan direktori yang dihasilkan oleh Intlayer ke `.gitignore` Anda:

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bagaimana cara mengonversi opsi strategy @nuxtjs/i18n ke Intlayer?">

Atur `routing.mode` di `intlayer.config.ts`: `prefix_except_default` menjadi `'prefix-no-default'` (default), `prefix` menjadi `'prefix-all'`, dan `no_prefix` menjadi `'no-prefix'`. Tidak ada padanan untuk `prefix_and_default`, jadi rencanakan redirect jika Anda bergantung padanya.

</Question>

<Question title="Apakah pengunjung tetap menyimpan preferensi bahasanya setelah meninggalkan @nuxtjs/i18n?">

Secara default tidak. `@nuxtjs/i18n` biasanya menyimpannya di cookie `i18n_redirected`, dan Intlayer membaca `INTLAYER_LOCALE`. Untuk menghormati cookie yang sudah ada, sebutkan namanya di konfigurasi: `routing: { storage: [{ type: 'cookie', name: 'i18n_redirected' }, 'header'] }`. Gunakan nama Anda sendiri jika Anda dulu mengubah `cookieKey`.

</Question>

<Question title="Apakah saya harus mengubah import #i18n dan vue-i18n di Nuxt?">

Import `#i18n` tetap berfungsi: module meng-alias-nya, serta meng-auto-import `useI18n()`, `useLocalePath()`, dan `useSwitchLocalePath()`. Module tidak meng-alias `vue-i18n`, jadi ganti setiap import langsung dari `vue-i18n` menjadi `@intlayer/vue-i18n`.

</Question>

</FAQ>

## Langkah Selanjutnya

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)
- [Intlayer with Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nuxt.md)
- [Intlayer with Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+vue.md)
