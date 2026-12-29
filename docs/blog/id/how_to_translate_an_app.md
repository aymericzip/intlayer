---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 9
title: "Cara Menerjemahkan Aplikasi: Perbandingan 5 Solusi (2027)"
description: "Cara menerjemahkan aplikasi ke banyak bahasa: library i18n, compiler, coding agent, widget situs web, atau platform terjemahan. Kelebihan, batasan, dan langkahnya."
keywords:
  - cara menerjemahkan aplikasi saya
  - menerjemahkan aplikasi
  - menerjemahkan aplikasi ke banyak bahasa
  - membuat aplikasi multibahasa
  - menerjemahkan situs web
  - terjemahan aplikasi
  - terjemahan AI
  - React
  - Next.js
  - Vue
  - Intlayer
  - Internasionalisasi
slugs:
  - blog
  - how-to-translate-an-app
author: aymericzip
---

# Cara menerjemahkan aplikasi Anda ke banyak bahasa

Untuk menerjemahkan aplikasi, keluarkan teks dari kode, terjemahkan ke setiap bahasa, lalu tampilkan versi yang tepat kepada setiap pengguna. Untuk aplikasi web yang Anda kelola, gunakan library i18n dan biarkan AI menulis terjemahan awal. Jika kode tidak bisa diubah, gunakan widget terjemahan.

Dengan Intlayer, library open source yang saya kembangkan, aplikasi JavaScript yang sudah ada cukup memakai empat perintah:

```bash
npx intlayer init     # mendeteksi framework dan menginstal package
npx intlayer extract  # memindahkan teks hardcoded ke file konten
npx intlayer fill     # menerjemahkan yang belum ada dengan AI
npx intlayer test     # menampilkan terjemahan yang masih kurang
```

Jika aplikasi Anda sudah memakai `next-intl`, `i18next`, atau library i18n lain, Anda bisa [mempertahankannya dan menambahkan Intlayer di atasnya](#tambahkan-intlayer-di-atas-library-i18n-anda-saat-ini).

<TOC/>

## Solusi mana yang cocok untuk aplikasi Anda?

| Solusi                      | Contoh                                                             | Cocok untuk                             | Batasan utama                                         |
| :-------------------------- | :----------------------------------------------------------------- | :-------------------------------------- | :---------------------------------------------------- |
| Library i18n                | `i18next`, `next-intl`, `react-intl`, `vue-i18n`, Lingui, Intlayer | Aplikasi yang Anda kelola               | Teks harus keluar dari komponen                       |
| Compiler atau extractor     | Intlayer, Lingo.dev, `i18next-cli`                                 | Aplikasi lama yang penuh teks hardcoded | Deteksinya heuristik, jadi tinjau hasilnya            |
| Coding agent                | Claude Code, Cursor, Codex                                         | Mengerjakan penyiapan untuk Anda        | Bisa melewatkan string jika tidak ada pengecekan      |
| Widget atau proxy situs web | Weglot, Localize                                                   | Situs yang kodenya tidak bisa Anda ubah | Berlangganan, dan terjemahan berada di luar repo Anda |
| Platform terjemahan         | Crowdin, Lokalise, Phrase, Tolgee, Intlayer Studio                 | Tim dengan penerjemah                   | Tetap butuh library i18n di aplikasi                  |

Anda bisa menggabungkannya. Susunan yang umum adalah library i18n, AI untuk draf pertama, dan seseorang yang meninjau halaman penting.

Aplikasi mobile native punya format sendiri: String Catalogs di Xcode, `strings.xml` di Android, dan file ARB di Flutter. Untuk React Native, ikuti [panduan React Native dan Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_react_native+expo.md).

## Perlukah membuat solusi i18n sendiri?

Saya menyarankan memakai yang sudah ada. Satu file JSON per bahasa dan fungsi `t()` bisa selesai dalam satu sore, dan itu cara yang seru untuk belajar cara kerja i18n. Di produksi, Anda lalu harus memelihara semua yang menyusul:

- deteksi bahasa, cookie, dan redirect
- URL yang dilokalkan, `hreflang`, dan sitemap
- bentuk jamak, tanggal, angka, dan bahasa dari kanan ke kiri
- server rendering tanpa error hydration
- memuat bahasa yang aktif saja agar halaman tetap ringan
- menemukan terjemahan yang kurang sebelum pengguna Anda

Maintainer library i18n mengerjakan kasus-kasus ini selama bertahun-tahun. Saat pengguna lain melaporkan bug atau halaman yang lambat, Anda mendapat fix-nya di pembaruan berikutnya. Intlayer saja punya sekitar 9.000 commit (8.980 pada Desember 2026), dan [angka pengujian serta rilisnya](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/is_intlayer_stable.md) terbuka untuk publik. `i18next` dipelihara sejak 2011. Library mana pun yang Anda pilih, Anda memulai dari hasil kerja itu, tanpa mengulanginya.

## 1. Gunakan library i18n

Library i18n menyimpan setiap teks satu kali per bahasa dan menampilkan yang sesuai dengan pengguna. Library ini juga menangani bentuk jamak, tanggal, dan, tergantung library-nya, URL yang dilokalkan seperti `/fr/about`.

Pada kebanyakan library, Anda mengganti setiap teks dengan key dan menyimpan satu file JSON per bahasa. Dengan Intlayer, terjemahan berada di file di sebelah komponen:

```tsx fileName="src/Hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({
      id: "Selamat datang kembali",
      en: "Welcome back",
      fr: "Bon retour",
      es: "Te damos la bienvenida de nuevo",
    }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
```

Untuk memilih library sesuai framework Anda:

- [Cara memilih library i18n untuk React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/how_to_pick_react_i18n_library.md)
- [Cara memilih library i18n untuk Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/how_to_pick_vue_i18n_library.md)
- [Cara memilih library i18n untuk Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/how_to_pick_svelte_i18n_library.md)
- [Cara memilih library i18n untuk Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/how_to_pick_solid_i18n_library.md)
- [Perbandingan library i18n untuk Angular](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)

## 2. Ekstrak teks secara otomatis

Di aplikasi yang sudah ada, menemukan semua teks hardcoded lebih lama daripada menerjemahkannya. Dua jenis alat mengerjakan hal itu:

- Extractor menulis ulang kode Anda satu kali. `i18next-cli instrument` membungkus teks dengan panggilan `t()`, dan `intlayer extract` memindahkannya ke file konten.
- Compiler berjalan saat build, jadi Anda tetap menulis teks biasa di komponen. [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md) dan Lingo.dev bekerja seperti ini.

Keduanya menebak string mana yang terlihat oleh pengguna. Tinjau diff-nya, dan siapkan diri untuk menangani sendiri teks yang hanya muncul saat runtime, seperti error API.

- [Membuat aplikasi Next.js yang ada menjadi multibahasa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/transform_existing_nextjs_app_using_compiler.md)
- [Membuat aplikasi Vite dan React yang ada menjadi multibahasa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/transform_existing_vite_react_app_using_compiler.md)
- [i18n dengan compiler atau deklaratif](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/compiler_vs_declarative_i18n.md)

## 3. Minta bantuan coding agent

"Terjemahkan aplikasi saya" adalah prompt yang kabur. Sebutkan bahasanya, kata yang harus dipertahankan, dan pengecekan yang membuktikan pekerjaan sudah selesai:

```md
Translate this app into French, Spanish and German.

1. Run `npx intlayer init`, then add the three locales to `intlayer.config.ts`.
2. Run `npx intlayer extract -f <files>` on the components that contain
   hardcoded text, and review the diff.
3. Translate the content files. Do not translate the product name.
4. Run `npx intlayer test` and continue until no translation is missing.
5. Build the app and open one page per language.
```

Jika agent menerjemahkan file sendiri, Anda tidak perlu API key untuk `intlayer fill`. [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md) dan [server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md) memberinya dokumentasi terbaru.

- [Library i18n mana yang sebaiknya direkomendasikan AI agent?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/best_i18n_library_for_ai_agents.md)

## 4. Tambahkan widget terjemahan

Widget atau proxy menerjemahkan halaman yang sudah dirender, jadi kode hampir tidak berubah. Ini cocok untuk situs pemasaran di website builder, atau situs yang tidak bisa di-deploy ulang oleh siapa pun.

Periksa tiga hal sebelum berlangganan: bagaimana harga naik seiring jumlah kata dan bahasa, apakah setiap bahasa punya URL sendiri yang bisa diindeks mesin pencari, dan apa yang terjadi pada terjemahan Anda jika berhenti. Untuk halaman di balik login, periksa juga data apa yang dibaca layanan itu.

## 5. Bekerja dengan penerjemah di sebuah platform

Sistem manajemen terjemahan (TMS) memberi penerjemah antarmuka, tahap peninjauan, dan riwayat. Sistem ini tersinkron dengan file terjemahan aplikasi Anda tetapi tidak menampilkannya, jadi Anda tetap butuh solusi 1.

Ini berguna saat beberapa orang menyunting teks. Untuk proyek pribadi, file terjemahan di Git sudah cukup.

- [Apa itu sistem manajemen terjemahan?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/translation_management_system.md)
- [Alat lokalisasi untuk aplikasi JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/software_localization_tools.md)

## Tambahkan Intlayer di atas library i18n Anda saat ini

Anda tidak harus memilih antara library i18n Anda saat ini dan Intlayer. Ada dua cara memakai keduanya.

![Intlayer bekerja dengan library i18n yang sudah ada](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/interop.svg?raw=true)

**Pertahankan library dan gunakan Intlayer untuk menerjemahkan.** Arahkan Intlayer ke file pesan Anda dengan [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md). `intlayer fill` melengkapi file JSON atau PO Anda, `intlayer test` menemukan yang kurang, dan aplikasi Anda tetap berjalan dengan library aslinya.

**Pertahankan kode dan ganti mesinnya.** [Adapter compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md) menyediakan API library Anda dan menyajikan konten dari Intlayer. Panggilan `useTranslations()` atau `t()` dan file pesan Anda tetap ada, dan Anda bisa beralih ke `useIntlayer` satu komponen demi satu.

`npx intlayer init` mendeteksi library, menginstal adapter yang sesuai, dan menulis config. Untuk opsi pertama, ikuti panduan "tanpa adapter" untuk library Anda.

| Library Anda    | Tanpa adapter                                                                                           | Adapter compat                                                                                   |
| :-------------- | :------------------------------------------------------------------------------------------------------ | :----------------------------------------------------------------------------------------------- |
| `next-intl`     | [Panduan](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/intlayer_with_next-intl.md)     | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/next-intl.md)     |
| `next-i18next`  | [Panduan](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/intlayer_with_next-i18next.md)  | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/next-i18next.md)  |
| `react-i18next` | [Panduan](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/intlayer_with_react-i18next.md) | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/react-i18next.md) |
| `i18next`       | [Panduan](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/intlayer_with_i18next.md)       | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/i18next.md)       |
| `react-intl`    | [Panduan](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/intlayer_with_react-intl.md)    | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/react-intl.md)    |
| `vue-i18n`      | [Panduan](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/intlayer_with_vue-i18n.md)      | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/vue-i18n.md)      |
| `@nuxtjs/i18n`  |                                                                                                         | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/nuxtjs-i18n.md)   |
| Lingui          |                                                                                                         | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/lingui.md)        |
| `svelte-i18n`   |                                                                                                         | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/svelte-i18n.md)   |
| `ngx-translate` |                                                                                                         | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/ngx-translate.md) |

Paraglide tidak punya adapter, tetapi ada [panduan migrasi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/migrate_from_paraglide_to_intlayer.md). Widget seperti Weglot menyimpan terjemahan di layanannya sendiri, jadi adapter tidak bisa membacanya.

## Menerjemahkan aplikasi yang ada langkah demi langkah

<Steps>
<Step number={1} title="Siapkan proyek">

Jalankan ini di root proyek Anda:

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

Lalu tuliskan bahasa dan penyedia AI Anda:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    provider: "anthropic",
    apiKey: process.env.ANTHROPIC_API_KEY,
    applicationContext: "Invoicing app for freelancers. Friendly tone.",
  },
};

export default config;
```

`applicationContext` memberi tahu model apa fungsi aplikasi Anda, yang membantu untuk label pendek seperti "Save" atau "Home".

</Step>
<Step number={2} title="Ekstrak teks">

```bash
npx intlayer extract
```

Pilih komponen yang akan dikonversi. Mulailah dari satu halaman dan pastikan halaman itu masih dirender sebelum mengerjakan sisanya.

</Step>
<Step number={3} title="Terjemahkan">

```bash
npx intlayer fill
```

![Perintah npx intlayer fill menerjemahkan judul ke bahasa Inggris, Prancis, dan Spanyol](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

Perintah ini menerjemahkan konten yang kurang dan mempertahankan terjemahan yang ada. Anda membayar token ke penyedia AI Anda, atau menjalankan model lokal dengan Ollama.

</Step>
<Step number={4} title="Periksa hasilnya">

```bash
npx intlayer test
```

Minta penutur asli membaca halaman terpenting: beranda, harga, checkout, dan teks hukum. Cari juga tombol yang meluber, karena teks Jerman atau Prancis sering lebih panjang daripada Inggris.

</Step>
<Step number={5} title="Buat setiap bahasa mudah ditemukan pengguna dan mesin pencari">

Tambahkan pengalih bahasa, beri setiap bahasa URL sendiri, dan deklarasikan tautan `hreflang`. Panduan framework Anda menjelaskan kodenya.

- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md)
- [Vite dan React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_tanstack.md)
- [Vite dan Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nuxt.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_svelte_kit.md)
- [Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_angular_21.md)
- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_astro.md)
- [Panduan hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/hreflang_guide_multilingual_seo.md)

</Step>
</Steps>

## Pertanyaan yang sering diajukan

<FAQ>

<Question title="Bagaimana cara menerjemahkan aplikasi saya secara gratis?">

Gunakan library i18n open source dan tulis terjemahannya sendiri, atau serahkan ke coding agent yang sudah Anda bayar atau model lokal. Library dan CLI Intlayer gratis di bawah Apache 2.0, dan `intlayer fill` bekerja dengan Ollama, jadi Anda bisa menerjemahkan tanpa membayar API.

</Question>
<Question title="Bisakah saya menerjemahkan aplikasi tanpa menulis ulang kode?">

Bisa. Compiler mengekstrak teks saat build sementara Anda tetap menulis teks biasa di komponen. Widget hampir tidak menyentuh kode, tetapi terjemahan Anda jadi bergantung pada layanan eksternal.

</Question>
<Question title="Bisakah ChatGPT atau Claude menerjemahkan aplikasi saya?">

Bisa, keduanya dapat menerjemahkan file terjemahan Anda. Beri tahu model tujuan aplikasi dan daftar kata yang harus dipertahankan, lalu jalankan pengecekan seperti `intlayer test`, karena model bisa melewatkan string di file besar.

</Question>
<Question title="Sebaiknya membuat sistem terjemahan sendiri atau memakai library?">

Pakai library untuk apa pun yang Anda rilis. Fungsi lookup cepat ditulis, tetapi masalah muncul pada URL per bahasa, cookie, bentuk jamak, server rendering, dan SEO, dan library yang ada sudah menanganinya.

</Question>
<Question title="Bisakah saya memakai Intlayer dengan next-intl atau i18next?">

Bisa. Intlayer dapat melengkapi file pesan Anda sementara library Anda tetap menampilkannya, atau mengganti mesin di balik API yang sama dengan adapter compat. Panggilan terjemahan Anda tetap sama dalam kedua kasus.

</Question>
<Question title="Ke bahasa apa aplikasi saya sebaiknya diterjemahkan lebih dulu?">

Lihat negara dan bahasa browser di analytics Anda, lalu mulai dengan satu atau dua bahasa yang sudah mendatangkan pengguna. Menambah bahasa nanti hanya butuh satu baris di config dan menjalankan lagi `intlayer fill`.

</Question>

</FAQ>
