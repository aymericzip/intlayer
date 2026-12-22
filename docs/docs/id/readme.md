<p align="center">
  <a href="https://intlayer.org" rel="">
    <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/cover.webp" width="60%" alt="Logo Intlayer" />
  </a>
</p>

<h1 align="center">
  <strong>i18n per komponen</strong>
</h1>
<h2 align="center">
  <strong>Terjemahan bertenaga AI. Editor visual. Intlayer Studio.</strong>
</h2>

<br />

<p align="center">
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md" rel="">Docs</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md" rel="">Next.js</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+react.md" rel="">React + Vite</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md" rel="">Studio</a> •
  <a href="https://discord.gg/7uxamYVeCk" rel="noopener noreferrer nofollow">Discord</a>
</p>
<p align="center" style="margin-top:15px;">
  <a href="https://www.npmjs.com/package/intlayer" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/npm/v/intlayer?style=for-the-badge&labelColor=FFFFFF&color=000000&logoColor=FFFFFF" alt="versi npm" height="24"/></a>
  <a href="https://github.com/aymericzip/intlayer/stargazers" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/stars/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logo=github&logoColor=FFD700" alt="Bintang GitHub" height="24"/></a>
  <a href="https://www.npmjs.org/package/intlayer" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/npm/dm/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="unduhan bulanan" height="24"/></a>
  <a href="https://github.com/aymericzip/intlayer/blob/main/LICENSE" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/license/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="lisensi"/></a>
  <a href="https://github.com/aymericzip/intlayer/commits/main" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/last-commit/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="commit terakhir"/>
  </a>
</p>

![Tonton videonya](https://github.com/aymericzip/intlayer/blob/main/docs/assets/demo_video.gif)

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md" rel="">
  <img src="https://img.shields.io/badge/Mulai-FFFFFF?style=for-the-badge&logo=rocket&logoColor=black" />
</a>

## Apa itu Intlayer?

Sebagian besar library i18n terlalu kompleks, terlalu kaku, atau tidak dibuat untuk framework modern.

Intlayer adalah **solusi i18n modern** untuk aplikasi web dan mobile.  
Intlayer mendukung berbagai framework serta menyediakan **terjemahan AI** dan **editor visual** gratis.

Dengan **file konten per-locale**, **autocompletion TypeScript**, **kamus tree-shakable**, dan **integrasi CI/CD**, Intlayer membuat internasionalisasi menjadi **lebih cepat, lebih bersih, dan lebih cerdas**.

## Manfaat utama Intlayer:

| Fitur                                                                                                                                         | Deskripsi                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/frameworks.svg" alt="Fitur" width="1100">             | **Dukungan Lintas-Framework**<br><br>Intlayer kompatibel dengan semua framework dan pustaka utama, termasuk Next.js, React, Solid, Remix, Vue.js, Nuxt, Preact, Express, dan lainnya.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/content.svg" alt="Fitur" width="1100">                | **Manajemen Konten Berbasis JavaScript**<br><br>Manfaatkan fleksibilitas JavaScript untuk mendefinisikan dan mengelola konten Anda secara efisien. <br><br> - [Deklarasi konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/compiler.svg" alt="Fitur" width="1100">               | **Compiler**<br><br>Intlayer Compiler mengekstrak konten secara otomatis dari komponen dan menghasilkan file kamus.<br><br> - [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/autocomplete.svg" alt="Fitur" width="1100">           | **Lingkungan Aman-Tipe**<br><br>Manfaatkan TypeScript untuk memastikan definisi konten dan kode Anda bebas dari kesalahan, sekaligus mendapatkan keuntungan dari autocompletion IDE.<br><br> - [Konfigurasi TypeScript](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                                                                                                                            |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/config.svg" alt="Fitur" width="1100">                 | **Pengaturan yang Disederhanakan**<br><br>Mulai dengan cepat menggunakan konfigurasi minimal. Sesuaikan pengaturan untuk internasionalisasi, routing, AI, build, dan penanganan konten dengan mudah.<br><br> - [Jelajahi integrasi Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                              |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/hook.svg" alt="Fitur" width="1100">                   | **Pengambilan Konten yang Disederhanakan**<br><br>Tidak perlu memanggil fungsi `t` Anda untuk setiap potongan konten. Ambil semua konten Anda langsung menggunakan satu hook.<br><br> - [Integrasi React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/server.svg" alt="Fitur" width="1100">                 | **Implementasi Komponen Server yang Konsisten**<br><br>Sangat cocok untuk komponen server Next.js, gunakan implementasi yang sama untuk komponen klien dan server, tidak perlu meneruskan fungsi `t` Anda ke setiap komponen server. <br><br> - [Komponen Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                                                                                                                                    |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/files.svg" alt="Fitur" width="1100">                  | **Codebase yang Terorganisir**<br><br>Jaga agar codebase Anda lebih terorganisir: 1 komponen = 1 kamus dalam folder yang sama. Terjemahan dekat dengan komponen masing-masing, meningkatkan pemeliharaan dan kejelasan. <br><br> - [Cara Kerja Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                                                                                                      |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/routing.svg" alt="Fitur" width="1100">                | **Routing yang Ditingkatkan**<br><br>Dukungan penuh untuk routing aplikasi, menyesuaikan dengan mulus pada struktur aplikasi yang kompleks, untuk Next.js, React, Vite, Vue.js, dll.<br><br> - [Jelajahi integrasi Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/markdown.svg" alt="Fitur" width="1100">               | **Dukungan Markdown**<br><br>Impor dan interpretasi, file locale dan Markdown jarak jauh untuk konten multibahasa seperti kebijakan privasi, dokumentasi, dll. Interpretasikan dan buat metadata Markdown dapat diakses dalam kode Anda.<br><br> - [File konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/file.md)                                                                                                                                                                                                                                                                                                                                                                                                                 |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/editor.svg" alt="Feature" width="1100">               | **Editor visual gratis**<br><br>Klik teks di aplikasi untuk menyunting terjemahannya sesuai konteks. Simpan perubahan di file konten dan tinjau di Git.<br><br> - [Editor Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/studio.svg" alt="Intlayer Studio" width="1100">       | **Intlayer Studio**<br><br>Kelola database multibahasa, otomatiskan terjemahan, jalankan pengujian A/B, dan pantau konversi per bahasa. Gunakan layanan Studio yang dikelola Intlayer atau host sendiri.<br><br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md) <br> - [Database (pratinjau)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_database.md) <br> - [Pengujian A/B (pratinjau)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/ab_testing.md) <br> - [Analitik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/analytics.md)                                                                                                             |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/self-hosting.svg" alt="Hosting mandiri" width="1100"> | **Hosting mandiri**<br><br>Jalankan Studio dan API-nya di infrastruktur Anda menggunakan Docker atau Docker Compose tanpa perlu akun Intlayer Cloud.<br><br> - [Panduan penyiapan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md) <br> - [`intlayer init infra`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/infra.md)                                                                                                                                                                                                                                                                                                                                                                                       |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/ai.svg" alt="Fitur" width="1100">                     | **Terjemahan Berbasis AI**<br><br>Hubungkan agen AI pilihan Anda untuk menerjemahkan konten ke 231 bahasa. Dengan kunci API sendiri, Anda hanya membayar biaya token sesuai tarif penyedia. Intlayer tidak mengenakan biaya terjemahan tambahan.<br><br> - [Integrasi CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/CI_CD.md) <br> - [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md) <br> - [Pengisian otomatis](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/autoFill.md)                                                                                                                                                                                                      |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/mcp.svg" alt="Fitur" width="1100">                    | **Dirancang untuk agen AI**<br><br>Skill Intlayer memandu agen seperti Claude Code saat menyiapkan proyek. Dengan server MCP, agen dapat membangun kamus dan melengkapi terjemahan yang belum tersedia. Dengan plugin LSP, Claude Code dapat menemukan definisi setiap kunci dan tempat penggunaannya.<br><br> - [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md) <br> - [Server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md) <br> - [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)                                                                                                                                                                 |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/vscode.svg" alt="Fitur" width="1100">                 | **Ekstensi VS Code**<br><br>Letakkan kursor pada kunci kamus atau kolom lalu tekan `F12` untuk membuka definisinya di file `.content.ts`.<br><br> - [Ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/interop.svg" alt="Fitur" width="1100">                | **Interoperabilitas**<br><br>Memungkinkan interoperabilitas dengan react-i18next, next-i18next, next-intl, react-intl, vue-i18n. <br><br> - [Intlayer dan react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/intlayer_with_react-intl.md) <br> - [Intlayer dan next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/intlayer_with_next-intl.md) <br> - [Intlayer dan next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/intlayer_with_next-i18next.md) <br> - [Intlayer dan vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/intlayer_with_vue-i18n.md) <br> - [Compat adapter Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md) |

| Bundle ringan                                                                                                                                                                                                                                                                                                                  | Performa dan benchmark                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle.svg" alt="Next.js · Gzip (KiB)" width="1100">                                                                                                                                                                                   | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark.svg" alt="Next.js · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle-react.svg" alt="TanStack Start (React) · Gzip (KiB)" width="1100">                                                                                                                                                              | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark-react.svg" alt="TanStack Start (React) · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle-vue.svg" alt="Vue · Gzip (KiB)" width="1100">                                                                                                                                                                                   | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark-vue.svg" alt="Vue · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle-svelte.svg" alt="Svelte · Gzip (KiB)" width="1100">                                                                                                                                                                             | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark-svelte.svg" alt="Svelte · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Intlayer memuat terjemahan per komponen dan mengecualikan kamus yang tidak digunakan dari bundle.<br><br> - [Optimasi build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/how_works_intlayer.md#optimasi-build-aplikasi) <br> - [intlayer-org/benchmark-i18n](https://github.com/intlayer-org/benchmark-i18n) | Bandingkan waktu pemuatan halaman dan pergantian bahasa pada empat pustaka i18n untuk setiap framework.<br><br> - [Semua benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/index.md) <br> - [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/nextjs.md) · [TanStack Start (React)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md) · [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/vue.md) · [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/solid.md) · [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/svelte.md) |

## 📦 Instalasi

Mulailah perjalanan Anda dengan Intlayer hari ini dan rasakan pendekatan internasionalisasi yang lebih lancar dan lebih kuat.

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md" rel="">
  <img src="https://img.shields.io/badge/Mulai-FFFFFF?style=for-the-badge&logo=rocket&logoColor=black" />
</a>

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

⚡ Mulai Cepat (React)

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```ts fileName="app/home.content.ts"
import { t, type Dictionary } from "intlayer";

const content = {
  key: "home",
  content: {
    title: t({
      en: "Home",
      fr: "Accueil",
      es: "Inicio",
    }),
  },
} satisfies Dictionary;

export default content;
```

```tsx fileName="app/page.tsx"
import { useIntlayer } from "react-intlayer";

const HomePage = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+react.md"> Dapatkan panduan lengkap → </a>

## 🎥 Tutorial langsung di YouTube

[![Cara Menginternasionalisasi aplikasi Anda menggunakan Intlayer](https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/tutorial.svg)](https://youtu.be/e_PPG7PTqGU?si=GyU_KpVhr61razRw)

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md" rel="">
  <img src="https://img.shields.io/badge/Mulai-FFFFFF?style=for-the-badge&logo=rocket&logoColor=black" />
</a>

## Daftar Isi

Jelajahi dokumentasi lengkap kami untuk memulai dengan Intlayer dan pelajari cara mengintegrasikannya ke dalam proyek Anda.

<details open>
<summary style="font-size:16px; font-weight:bold;">📘 Memulai</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/interest_of_intlayer.md" rel=''>Mengapa Intlayer?</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/introduction.md" rel=''>Pendahuluan</a></li>
</ul>
</details>

<details open>
<summary style="font-size:16px; font-weight:bold;">🧩 Produk Intlayer</summary>
<ul>
  <li><a href="https://intlayer.org/id/tms" rel=''>TMS</a></li>
  <li><a href="https://intlayer.org/id/ab-testing" rel=''>Tes A/B</a></li>
  <li><a href="https://intlayer.org/id/database" rel=''>Database</a></li>
  <li><a href="https://intlayer.org/id" rel=''>Pustaka i18n</a></li>
  <li><a href="https://intlayer.org/id/translate" rel=''>CLI</a></li>
  <li><a href="https://intlayer.org/id/markdown" rel=''>Markdown</a></li>
</ul>
</details>

<details>
<summary style="font-size:16px; font-weight:bold;">⚙️ Konsep</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/how_works_intlayer.md" rel=''>Cara Kerja Intlayer</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md" rel=''>Konfigurasi</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md" rel=''>Intlayer CLI</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md" rel=''>Compiler</a></li>

  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md" rel=''>Intlayer Editor</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md" rel=''>Intlayer Studio</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md">Hosting mandiri</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md" rel=''>Kamus</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md" rel=''>File Deklarasi Konten Per-Locale</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/translation.md" rel=''>Terjemahan</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/enumeration.md" rel=''>Enumerasi</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/condition.md" rel=''>Kondisi</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/nesting.md" rel=''>Nesting</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/markdown.md" rel=''>Markdown</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/function_fetching.md" rel=''>Pengambilan Fungsi</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/insertion.md" rel=''>Penyisipan</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/file.md" rel=''>File</a></li>
    </ul>
  </li>
</ul>
</details>

<details open>
<summary style="font-size:16px; font-weight:bold;">🌐 Lingkungan</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md" rel=''>Intlayer dengan Next.js 16</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_15.md" rel=''>Next.js 15</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_14.md" rel=''>Next.js 14 (App Router)</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_page_router.md" rel=''>Next.js Page Router</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md" rel=''>Next.js menggunakan compiler</a></li>
    </ul>
  </li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_create_react_app.md" rel=''>React CRA</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+react.md" rel=''>Vite + React</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+react.md" rel=''>Vite + React menggunakan compiler</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_react_router_v7.md" rel=''>React-router-v7</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_remix_3.md" rel=''>Remix 3</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_tanstack.md" rel=''>Tanstack start</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_tanstack+solid.md" rel=''>Solid</a></li>
    </ul>
  </li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_astro.md" rel=''>Astro</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_astro_react.md" rel=''>React</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_astro_vue.md" rel=''>Vue</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_astro_svelte.md" rel=''>Svelte</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_astro_solid.md" rel=''>Solid</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_astro_lit.md" rel=''>Lit</a></li>
    </ul>
  </li>

  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_react_native+expo.md" rel=''>React Native</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+svelte.md" rel=''>Vite + Svelte</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_svelte_kit.md" rel=''>SvelteKit</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+preact.md" rel=''>Vite + Preact</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+vue.md" rel=''>Vite + Vue</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nuxt.md" rel=''>Vite + Nuxt</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+solid.md" rel=''>Vite + Solid</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_solid_start.md" rel=''>Solid Start</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_angular_21.md" rel=''>Angular</a></li>  <li>
     <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_express.md" rel=''>Backend</a>
     <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_express.md" rel=''>Express</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nestjs.md" rel=''>NestJS</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_fastify.md" rel=''>Fastify</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_adonisjs.md" rel=''>AdonisJS</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_hono.md" rel=''>Hono</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_elysia.md" rel=''>Elysia</a></li>
    </ul>
  </li>
</ul>
</details>

<details>
<summary style="font-size:16px; font-weight:bold;">📊 Benchmark</summary>
<table>
  <tr>
    <th width="50%">Bundle ringan</th>
    <th width="50%">Performa dan benchmark</th>
  </tr>
  <tr>
    <td valign="top"><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/how_works_intlayer.md#optimasi-build-aplikasi">Optimasi build</a><br><a href="https://github.com/intlayer-org/benchmark-i18n">intlayer-org/benchmark-i18n</a></td>
    <td valign="top"><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/index.md">Semua benchmark</a><br><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/nextjs.md">Next.js</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md">TanStack Start (React)</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/vue.md">Vue</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/solid.md">Solid</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/svelte.md">Svelte</a></td>
  </tr>
</table>
</details>

<details>
<summary style="font-size:16px; font-weight:bold;">📰 Blog</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/what_is_internationalization.md" rel=''>Apa itu i18n ?</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/internationalization_and_SEO.md" rel=''>i18n dan SEO</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/intlayer_with_next-i18next.md" rel=''>Intlayer dan i18next</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/intlayer_with_react-i18next.md" rel=''>Intlayer dan react-intl</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/intlayer_with_next-intl.md" rel=''>Intlayer dan next-intl</a></li>
</ul>
</details>

## Intlayer Studio

Kelola konten dan feature flag di satu tempat. Terjemahkan deskripsi produk secara otomatis, lalu uji dua judul untuk melihat mana yang menghasilkan lebih banyak konversi dalam setiap bahasa.

[Intlayer Studio](https://studio.intlayer.org) · [Sistem Manajemen Konten Multibahasa](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

![Studio Preview](https://github.com/aymericzip/intlayer/blob/main/docs/assets/Studio.webp?raw=true)

### Hosting mandiri

Gunakan satu kontainer Docker untuk mencoba Studio atau Docker Compose untuk menjalankan setiap layanan secara terpisah. Mulai panduan penyiapan dan pilih salah satu opsi Docker.

```bash
npx intlayer init infra
```

Masukkan domain Anda di panduan penyiapan. Jika Anda memasukkan `example.com`, alamat yang disarankan untuk Studio adalah `studio.example.com`.

[Panduan penyiapan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md)

## 🌐 Readme dalam bahasa lain

<p align="center">
  <a href="https://github.com/aymericzip/intlayer/blob/main/README.md">English</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/readme.md">简体中文</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/readme.md">Русский</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/readme.md">日本語</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/readme.md">Français</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/readme.md">한국어</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/readme.md">Español</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/readme.md">Deutsch</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/readme.md">العربية</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/readme.md">Italiano</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/readme.md">English (UK)</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/readme.md">Português</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/readme.md">हिन्दी</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/readme.md">Türkçe</a>
</p>

## 🤝 Komunitas

Intlayer dibangun bersama dan untuk komunitas dan kami sangat menghargai masukan Anda!

- Punya saran? [Buka sebuah issue](https://github.com/aymericzip/intlayer/issues)
- Menemukan bug atau perbaikan? [Kirim PR](https://github.com/aymericzip/intlayer/pulls)
- Butuh bantuan atau ingin terhubung? [Bergabung dengan Discord kami](https://discord.gg/7uxamYVeCk)

Anda juga dapat mengikuti kami di:

  <div>
    <br/>
    <p align="center">
      <a href="https://discord.gg/528mBV4N" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/discord-5865F2.svg?style=for-the-badge&logo=discord&logoColor=white"
         alt="Intlayer Discord" height="30"/></a>
      <a href="https://www.linkedin.com/company/intlayerorg" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/linkedin-%231DA1F2.svg?style=for-the-badge&logo=linkedin&logoColor=white"
         alt="Intlayer LinkedIn" height="30"/></a>
      <a href="https://www.instagram.com/intlayer/" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/instagram-%23E4405F.svg?style=for-the-badge&logo=Instagram&logoColor=white"
         alt="Intlayer Instagram" height="30"/></a>
      <a href="https://x.com/Intlayer183096" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/x-1DA1F2.svg?style=for-the-badge&logo=x&logoColor=white"
         alt="Intlayer X" height="30"/></a>
      <a href="https://www.youtube.com/@intlayer" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/youtube-FF0000.svg?style=for-the-badge&logo=youtube&logoColor=white"
         alt="Intlayer YouTube" height="30"/></a>
      <a href="https://www.tiktok.com/@intlayer" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/tiktok-000000.svg?style=for-the-badge&logo=tiktok&logoColor=white"
         alt="Intlayer TikTok" height="30"/></a>
      <br>
    </p>
</div>

### Kontribusi

Untuk panduan lebih rinci tentang kontribusi pada proyek ini, silakan merujuk ke file [`CONTRIBUTING.md`](https://github.com/aymericzip/intlayer/blob/main/CONTRIBUTING.md). File tersebut berisi informasi penting mengenai proses pengembangan kami, konvensi pesan commit, dan prosedur rilis. Kontribusi Anda sangat berharga bagi kami, dan kami menghargai upaya Anda dalam membuat proyek ini menjadi lebih baik!

Berkontribusi di [GitHub](https://github.com/aymericzip/intlayer), [GitLab](https://gitlab.com/ay.pineau/intlayer) atau [Bitbucket](https://bitbucket.org/intlayer/intlayer/).

### Terima Kasih atas Dukungan Anda

Jika Anda menyukai Intlayer, berikan kami ⭐ di GitHub. Ini membantu orang lain menemukan proyek ini! [Pelajari mengapa Bintang GitHub penting](https://github.com/aymericzip/intlayer/blob/main/CONTRIBUTING.md#why-github-stars-matter-).

[![Star History Chart](https://api.star-history.com/svg?repos=aymericzip/intlayer&type=Date)](https://star-history.com/#aymericzip/intlayer&Date)
