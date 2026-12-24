---
createdAt: 2024-08-12
updatedAt: 2026-12-23
priority: 8
title: "Cara kerja Intlayer: gambaran arsitektur"
description: Pelajari bagaimana Intlayer beroperasi secara internal. Pahami arsitektur dan komponen yang membuat Intlayer kuat.
keywords:
  - Intlayer
  - Cara kerjanya
  - Arsitektur
  - Komponen
  - Cara kerja internal
slugs:
  - doc
  - concept
  - how-works-intlayer
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "File pesan dibaca dengan aturan konten, plugin sync deprecated"
  - version: 9.11.0
    date: 2026-12-12
    changes: "Gunakan `await getIntlayer` sebagai pengganti `getIntlayerAsync` yang deprecated"
  - version: 9.10.0
    date: 2026-12-07
    changes: "Menambahkan adapter kompatibilitas, mengelompokkan paket berdasarkan kategori, memperbarui grafik dependensi, menggabungkan @intlayer/editor-react ke @intlayer/design-system"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Riwayat awal"
author: aymericzip
---

# Cara Kerja Intlayer

## Daftar Isi

<TOC/>

## Ikhtisar

Intlayer mengelola konten per komponen: Anda dapat mendeklarasikannya di mana saja dalam codebase, misalnya di samping komponen yang memakainya.

```bash
.
└── Components
    └── MyComponent
        ├── index.content.ts
        └── index.tsx
```

Intlayer menemukan semua `file deklarasi konten` Anda, apa pun formatnya, lalu menghasilkan `kamus` darinya. Prosesnya dua langkah:

- Langkah build
- Langkah interpretasi

![Alur build Intlayer: file konten dikompilasi ke folder .intlayer, yang dibaca aplikasi Anda dengan useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/how_works/build_flow.svg?raw=true)

### Langkah build kamus

Build dapat dijalankan dengan tiga cara:

- CLI, dengan `npx intlayer build`
- [ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)
- plugin aplikasi seperti [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/vite-intlayer/exports.md), atau padanannya untuk [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/next-intlayer/exports.md). Plugin membangun kamus saat aplikasi dimulai (dev) atau di-build (prod).

1. Deklarasi file konten
   - Formatnya meliputi TypeScript, JavaScript (ESM atau CommonJS), JSON, YAML, dan Markdown.
   - File bisa berada di mana saja dalam proyek. Secara default namanya `*.content.{ts|tsx|js|jsx|mjs|cjs|json|jsonc|json5|yaml|yml|md|mdx}`. [Aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) dalam [file konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md) mengubah file mana yang dibaca.

2. Pembuatan `kamus`
   - Kamus dihasilkan dari file konten, secara default di `.intlayer/dictionary`.
   - Kamus dikeluarkan dalam beberapa format untuk memenuhi semua kebutuhan dan mengoptimalkan performa.

3. Pembuatan tipe kamus

Dari kamus Anda, Intlayer menghasilkan tipe agar aplikasi dapat memakainya.

- Tipe berasal dari `file deklarasi konten` Anda dan secara default ditulis ke `.intlayer/types`.
- [Module augmentation](https://www.typescriptlang.org/docs/handbook/declaration-merging.html), fitur TypeScript, memungkinkan Intlayer memperluas tipenya sendiri, sehingga editor menyarankan argumen yang tersedia dan wajib. Tipe kamus dan tipe konfigurasi bahasa masuk ke `types/intlayer.d.ts`, yang dipakai paket lain. `tsconfig.json` Anda harus menyertakan direktori `.intlayer/types`.

### Langkah interpretasi kamus

Di aplikasi, baca konten Anda dengan hook `useIntlayer`.

```tsx
const MyComponent = () => {
  const content = useIntlayer("my-component");
  return <div>{content.title}</div>;
};
```

Hook ini mendeteksi locale dan mengembalikan konten yang sesuai. Ia juga menginterpretasikan markdown, menangani pluralisasi, dan lainnya.

> Untuk semua fitur Intlayer, baca [dokumentasi kamus](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md).

- [dokumentasi kamus](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md)

## Konten Jarak Jauh

Anda dapat mendeklarasikan konten secara lokal, lalu mengekspornya ke Studio agar tim non-teknis bisa mengeditnya.

Anda melakukan push dan pull konten antara Studio dan aplikasi, seperti memakai Git untuk kode.

Untuk kamus yang dieksternalkan ke Studio, Intlayer mengambil kamus jarak jauh dan menggabungkannya dengan kamus lokal Anda. Jika proyek dikonfigurasi demikian, ini terjadi saat aplikasi dimulai (dev) atau di-build (prod).

## Editor Visual

[Editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md), yang tersedia di paket terpisah `intlayer-editor`, memungkinkan Anda mengedit konten secara visual.

- [Editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)

![editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/assets/visual_editor.webp?raw=true)

- Server adalah aplikasi Fastify. Ia menjawab permintaan klien dan membuat konten aplikasi Anda (`dictionaries`, konfigurasi) dapat diakses di sisi klien.
- Klien adalah aplikasi Preact untuk berinteraksi dengan konten lewat antarmuka visual.

Saat editor aktif, `useIntlayer` membungkus setiap string dalam `IntlayerNode`. Node ini berkomunikasi lewat `window.postMessage` dengan editor visual, yang menampilkan aplikasi Anda dalam iframe. Editor mendengarkan pesan tersebut dan menyimulasikan interaksi nyata dengan konten, sehingga Anda mengedit teks dalam konteks aplikasi.

## Optimasi build aplikasi

Dua plugin memperkecil ukuran bundle: `@intlayer/babel` dan `@intlayer/swc`.

Keduanya menganalisis Abstract Syntax Tree (AST) aplikasi dan mengganti pemanggilan fungsi Intlayer dengan kode yang dioptimalkan. Bundle produksi lalu hanya mengimpor kamus yang dipakai, dengan chunking lebih baik.

Dalam mode development, Intlayer mengimpor kamus secara statis dari satu tempat terpusat, sehingga pengalaman development tetap sederhana.

Setel `importMode = "dynamic"` di bagian `dictionary` pada [konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md) untuk memuat kamus dengan dynamic import. Opsi ini nonaktif secara default, untuk menghindari pemrosesan async saat rendering.

- [konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)

> `@intlayer/babel` tersedia secara default di `vite-intlayer`.

> `@intlayer/swc` tidak terpasang secara default bersama `next-intlayer`, karena plugin SWC masih eksperimental di Next.js.

Untuk mengonfigurasi build, lihat [dokumentasi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md).

- [dokumentasi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)

## Paket

Intlayer terdiri dari beberapa paket, masing-masing dengan perannya dalam proses penerjemahan. Berikut representasi grafis paket-paket tersebut:

<Tabs group="framework">
  <Tab label="React" value="react">

![paket-paket intlayer: React](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_react.svg?raw=true)

  </Tab>
  <Tab label="Next.js" value="nextjs">

![paket-paket intlayer: Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_nextjs.svg?raw=true)

  </Tab>
  <Tab label="Vue" value="vue">

![paket-paket intlayer: Vue](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vue.svg?raw=true)

  </Tab>
  <Tab label="Svelte" value="svelte">

![paket-paket intlayer: Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_svelte.svg?raw=true)

  </Tab>
  <Tab label="Solid" value="solid">

![paket-paket intlayer: Solid](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_solid.svg?raw=true)

  </Tab>
  <Tab label="Angular" value="angular">

![paket-paket intlayer: Angular](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_angular.svg?raw=true)

  </Tab>
  <Tab label="Astro" value="astro">

![paket-paket intlayer: Astro](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_astro.svg?raw=true)

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

![paket-paket intlayer: Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vanilla.svg?raw=true)

  </Tab>
  <Tab label="Backend" value="backend">

![paket-paket intlayer: Backend](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_backend.svg?raw=true)

  </Tab>
  <Tab label="Alat pengembang" value="dev-tools">

![paket-paket intlayer: Alat pengembang](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_dev-tools.svg?raw=true)

  </Tab>
</Tabs>

### intlayer

Paket `intlayer` digunakan dalam aplikasi untuk mendeklarasikan konten dalam file konten.

### Framework Frontend

<Tabs group="framework">
  <Tab label="React" value="react">

Paket `react-intlayer` digunakan untuk menginterpretasikan kamus Intlayer dan membuatnya dapat digunakan dalam aplikasi React.

  </Tab>
  <Tab label="Next.js" value="nextjs">

Paket `next-intlayer` digunakan sebagai lapisan di atas `react-intlayer` untuk membuat kamus Intlayer dapat digunakan dalam aplikasi Next.js. Paket ini mengintegrasikan fitur-fitur penting agar Intlayer dapat bekerja di lingkungan Next.js, seperti middleware terjemahan, routing, atau konfigurasi file `next.config.js`.

  </Tab>
  <Tab label="Vue" value="vue">

Paket `vue-intlayer` digunakan untuk menginterpretasikan kamus Intlayer dan membuatnya dapat digunakan dalam aplikasi Vue.

  </Tab>
  <Tab label="Nuxt" value="nuxt">

Paket `nuxt-intlayer` adalah modul Nuxt untuk membuat kamus Intlayer dapat digunakan dalam aplikasi Nuxt. Paket ini mengintegrasikan fitur-fitur penting agar Intlayer dapat bekerja di lingkungan Nuxt, seperti middleware terjemahan, routing, atau konfigurasi file `nuxt.config.js`.

  </Tab>
  <Tab label="Svelte" value="svelte">

Paket `svelte-intlayer` digunakan untuk menginterpretasikan kamus Intlayer dan membuatnya dapat digunakan dalam aplikasi Svelte.

  </Tab>
  <Tab label="Solid" value="solid">

Paket `solid-intlayer` digunakan untuk menginterpretasikan kamus Intlayer dan membuatnya dapat digunakan dalam aplikasi Solid.js.

  </Tab>
  <Tab label="Preact" value="preact">

Paket `preact-intlayer` digunakan untuk menginterpretasikan kamus Intlayer dan membuatnya dapat digunakan dalam aplikasi Preact.

  </Tab>
  <Tab label="Angular" value="angular">

Paket `angular-intlayer` digunakan untuk menginterpretasikan kamus Intlayer dan membuatnya dapat digunakan dalam aplikasi Angular.

  </Tab>
  <Tab label="Astro" value="astro">

Paket `astro-intlayer` menyediakan alat yang diperlukan untuk mengintegrasikan Intlayer ke dalam aplikasi Astro. Paket ini mengonfigurasi routing berbasis locale dan manajemen kamus.

  </Tab>
  <Tab label="Remix" value="remix">

Paket `remix-intlayer` menyediakan alat yang diperlukan untuk mengintegrasikan Intlayer ke dalam aplikasi Remix. Paket ini mengonfigurasi perutean berbasis locale, konteks sisi server, dan manajemen kamus.

  </Tab>
  <Tab label="React Native" value="react-native">

Paket `react-native-intlayer` menyediakan alat yang mengintegrasikan plugin agar Intlayer dapat bekerja dengan Metro bundler.

  </Tab>
  <Tab label="Lit" value="lit">

Paket `lit-intlayer` menyediakan alat dan komponen untuk menginterpretasikan dan menggunakan kamus Intlayer dalam aplikasi Lit.

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Paket `vanilla-intlayer` menyediakan alat untuk mengintegrasikan Intlayer ke dalam aplikasi vanilla JavaScript, HTML, atau PHP.

  </Tab>
</Tabs>

### Framework Backend

<Tabs group="backend">
  <Tab label="Express" value="express">

Paket `express-intlayer` digunakan untuk menggunakan Intlayer pada backend Express.js.

  </Tab>
  <Tab label="Fastify" value="fastify">

Paket `fastify-intlayer` menyediakan plugin untuk aplikasi Fastify untuk menangani internasionalisasi. Ia mendeteksi locale pengguna dan mendekorasi objek request.

  </Tab>
  <Tab label="Hono" value="hono">

Paket `hono-intlayer` menyediakan middleware untuk aplikasi Hono untuk menangani internasionalisasi. Paket ini mendeteksi locale pengguna dan mengisi objek konteks.

  </Tab>
  <Tab label="Elysia" value="elysia">

Paket `elysia-intlayer` menyediakan plugin untuk aplikasi Elysia untuk menangani internasionalisasi. Ia mendeteksi locale pengguna dan menyuntikkan objek `intlayer` ke dalam route context.

  </Tab>
  <Tab label="AdonisJS" value="adonis">

Paket `adonis-intlayer` menyediakan middleware untuk aplikasi AdonisJS guna menangani internasionalisasi. Ini mendeteksi locale pengguna dan menyediakan fungsi terjemahan.

  </Tab>
</Tabs>

### Adapter Kompatibilitas

Adapter kompatibilitas mempertahankan API dari library i18n yang sudah ada dan menyajikannya dari kamus Intlayer, sehingga Anda dapat bermigrasi tanpa menulis ulang komponen Anda.

- [adapter kompatibilitas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md)

<Tabs group="compat">
  <Tab label="i18next" value="i18next">

- Paket `@intlayer/i18next` menyediakan API `i18next` (`init`, `t`, `changeLanguage`). Lihat [adapter i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/i18next.md).
- Paket `@intlayer/react-i18next` menyediakan API `react-i18next` (`useTranslation`, `Trans`, `I18nextProvider`). Lihat [adapter react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/react-i18next.md).
- Paket `@intlayer/next-i18next` menyediakan API `next-i18next` (`appWithTranslation`, `serverSideTranslations`, `useTranslation`). Lihat [adapter next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/next-i18next.md).

  </Tab>
  <Tab label="next-intl" value="next-intl">

- Paket `@intlayer/next-intl` menyediakan API `next-intl` (`useTranslations`, `getTranslations`, `NextIntlClientProvider`). Lihat [adapter next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/next-intl.md).
- Paket `@intlayer/use-intl` menyediakan API `use-intl` (`useTranslations`, `useFormatter`, `IntlProvider`). `@intlayer/next-intl` dibangun di atasnya.

  </Tab>
  <Tab label="react-intl" value="react-intl">

Paket `@intlayer/react-intl` menyediakan API `react-intl` (`useIntl`, `FormattedMessage`, `IntlProvider`). Lihat [adapter react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/react-intl.md).

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

Paket `@intlayer/vue-i18n` menyediakan API `vue-i18n` (`createI18n`, `useI18n`). Lihat [adapter vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/vue-i18n.md).

  </Tab>
  <Tab label="@nuxtjs/i18n" value="nuxtjs-i18n">

Paket `@intlayer/nuxtjs-i18n` menyediakan API `@nuxtjs/i18n` (`useI18n`, `useLocalePath`, `NuxtLinkLocale`). Lihat [adapter @nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/nuxtjs-i18n.md).

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

Paket `@intlayer/svelte-i18n` menyediakan API `svelte-i18n` (`_`, `locale`, `format`). Lihat [adapter svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/svelte-i18n.md).

  </Tab>
  <Tab label="Lingui" value="lingui">

Paket `@intlayer/lingui` menyediakan API `Lingui` (`useLingui`, `Trans`, `I18nProvider`). Lihat [adapter Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/lingui.md).

  </Tab>
  <Tab label="ngx-translate" value="ngx-translate">

Paket `@intlayer/ngx-translate` menyediakan API `ngx-translate` (`TranslateService`, `TranslatePipe`, `provideTranslateService`). Lihat [adapter ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/ngx-translate.md).

  </Tab>
</Tabs>

### Paket Internal

Paket-paket ini menjalankan paket Intlayer lainnya. Biasanya Anda tidak perlu menginstalnya sendiri.

<Tabs group="internal">
  <Tab label="@intlayer/core" value="core">

Paket `@intlayer/core` adalah paket utama Intlayer. Paket ini berisi fungsi terjemahan dan manajemen kamus. `@intlayer/core` bersifat multiplatform dan digunakan oleh paket lain untuk melakukan interpretasi kamus.

  </Tab>
  <Tab label="@intlayer/engine" value="engine">

Paket `@intlayer/engine` digunakan untuk memantau file konten dan menghasilkan ulang kamus yang dimodifikasi setiap kali ada perubahan.

  </Tab>
  <Tab label="@intlayer/entry" value="entry">

Paket `@intlayer/entry` mengembalikan jalur entri dari kamus Intlayer: kamus gabungan dari root-nya, dan kamus yang belum digabung, jarak jauh (remote), dinamis, serta fetch dari subpath `/unmerged`, `/remote`, `/dynamic`, dan `/fetch`. Karena pencarian sistem berkas dari browser tidak mungkin dilakukan, menggunakan bundler seperti Webpack atau Rollup untuk mengambil jalur entri kamus juga tidak memungkinkan. Paket dan subpath-nya dirancang untuk di-alias-kan, memungkinkan optimasi bundling di berbagai bundler seperti Vite, Webpack, dan Turbopack.

  </Tab>
  <Tab label="@intlayer/config" value="config">

Paket `@intlayer/config` digunakan untuk mengonfigurasi pengaturan Intlayer, seperti bahasa yang tersedia, parameter middleware Next.js, atau pengaturan editor terintegrasi.

  </Tab>
  <Tab label="@intlayer/types" value="types">

Paket `@intlayer/types` berisi tipe TypeScript yang digunakan bersama oleh paket-paket Intlayer.

  </Tab>
  <Tab label="@intlayer/api" value="api">

Paket `@intlayer/api` adalah SDK API untuk berinteraksi dengan backend.

  </Tab>
  <Tab label="@intlayer/backend-contract" value="backend-contract">

Paket `@intlayer/backend-contract` mendeskripsikan rute dan skema API backend Intlayer. Paket ini digunakan bersama oleh backend, `@intlayer/api`, dan dokumentasi OpenAPI.

  </Tab>
  <Tab label="@intlayer/editor" value="editor">

Paket `@intlayer/editor` menyediakan utilitas yang terkait dengan editor kamus. Paket ini secara khusus mencakup API untuk menghubungkan aplikasi dengan editor Intlayer, serta utilitas untuk memanipulasi kamus. Paket ini bersifat lintas platform.

  </Tab>
  <Tab label="@intlayer/design-system" value="design-system">

Paket `@intlayer/design-system` membagikan komponen UI antara CMS dan editor visual. Paket ini juga menyediakan state, context, dan hook React yang menghubungkan aplikasi ke editor visual, melalui `@intlayer/design-system/editor`.

  </Tab>
</Tabs>

### Devtools

Alat untuk terminal, editor kode, linter, dan agen AI Anda.

<Tabs group="devtools">
  <Tab label="@intlayer/cli" value="cli">

Paket `@intlayer/cli` dapat digunakan untuk menghasilkan kamus menggunakan perintah `npx intlayer dictionaries build`. Jika `intlayer` sudah terpasang, CLI secara otomatis terpasang dan paket ini tidak diperlukan.

  </Tab>
  <Tab label="@intlayer/mcp" value="mcp">

Paket `@intlayer/mcp` menyediakan server MCP (Model Context Protocol) yang memberikan bantuan IDE bertenaga AI yang disesuaikan untuk ekosistem Intlayer. Paket ini secara otomatis memuat dokumentasi dan terintegrasi dengan Intlayer CLI.

  </Tab>
  <Tab label="@intlayer/lsp" value="lsp">

Paket `@intlayer/lsp` menyediakan server Language Server Protocol (LSP) yang disesuaikan untuk Intlayer. Paket ini menghadirkan fitur IDE seperti Buka Definisi, Temukan Referensi, pratinjau hover, pelengkapan otomatis kunci kamus, dan peringatan diagnostik.

  </Tab>
  <Tab label="eslint-plugin-intlayer" value="eslint-plugin-intlayer">

Paket `eslint-plugin-intlayer` menyediakan aturan ESLint dan oxlint untuk mendeteksi string yang belum diterjemahkan, memvalidasi definisi kamus, dan menegakkan praktik terbaik i18n.

  </Tab>
  <Tab label="prettier-plugin-intlayer" value="prettier-plugin-intlayer">

Paket `prettier-plugin-intlayer` memformat file deklarasi konten Anda: mengurutkan locale `t()`, kategori `plural()`, dan kondisi `enu()`. Lihat [plugin Prettier](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/prettier.md).

  </Tab>
</Tabs>

### Paket Ekstensi

Paket opsional yang menambahkan fitur ke Intlayer atau mengoptimalkan bundle Anda.

<Tabs group="extensions">
  <Tab label="intlayer-editor" value="intlayer-editor">

Paket opsional `intlayer-editor` mengaktifkan editor visual, misalnya dengan `react-intlayer`. Paket ini terdiri dari dua bagian: server dan klien.

Klien adalah antarmuka editor, tempat aplikasi Anda terhubung.

Server berbasis Fastify menerima permintaan editor serta mengelola atau mengubah file konten.

  </Tab>
  <Tab label="@intlayer/ai" value="ai">

Paket `@intlayer/ai` menyediakan kemampuan SDK untuk aplikasi Intlayer, memungkinkan penerjemahan otomatis dan pembuatan konten bertenaga AI.

  </Tab>
  <Tab label="@intlayer/analytics" value="analytics">

Paket `@intlayer/analytics` menyediakan alat untuk mengumpulkan metrik tayangan konten, analitik tingkat halaman/lokal dan node, serta mendukung pengujian A/B konten.

  </Tab>
  <Tab label="@intlayer/babel" value="babel">

Paket `@intlayer/babel` menyediakan alat yang mengoptimalkan bundling kamus untuk aplikasi berbasis Vite dan Webpack.

  </Tab>
  <Tab label="@intlayer/swc" value="swc">

Paket `@intlayer/swc` menyediakan alat yang mengoptimalkan bundling kamus untuk aplikasi Next.js.

  </Tab>
</Tabs>

### Paket Kompatibilitas Framework

Paket-paket ini mengintegrasikan Intlayer dengan bundler Anda.

<Tabs group="bundlers">
  <Tab label="vite-intlayer" value="vite-intlayer">

Menyertakan plugin Vite untuk mengintegrasikan Intlayer dengan [Vite bundler](https://vite.dev/guide/why.html#why-bundle-for-production), serta middleware untuk mendeteksi locale yang dipilih pengguna, mengelola cookie, dan menangani pengalihan URL.

  </Tab>
  <Tab label="@intlayer/webpack" value="webpack">

Paket `@intlayer/webpack` digunakan untuk menyediakan konfigurasi Webpack agar aplikasi berbasis Webpack dapat bekerja dengan Intlayer. Paket ini juga menyediakan plugin untuk ditambahkan ke aplikasi Webpack yang sudah ada.

  </Tab>
  <Tab label="react-scripts-intlayer" value="react-scripts-intlayer">

Mencakup perintah dan plugin `react-scripts-intlayer` untuk mengintegrasikan Intlayer dengan aplikasi berbasis Create React App. Plugin ini didasarkan pada [craco](https://craco.js.org/) dan mencakup konfigurasi tambahan untuk bundler [Webpack](https://webpack.js.org/).

  </Tab>
</Tabs>

### Plugin

Plugin ditambahkan ke field `plugins` pada file konfigurasi Anda.

Plugin terhubung ke build kamus. Membaca file pesan JSON atau PO (next-intl, i18next, vue-i18n, react-intl, Lingui) tidak lagi memerlukan plugin: deklarasikan dengan [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md). Paket `@intlayer/sync-json-plugin` dan `@intlayer/sync-po-plugin` sudah deprecated di v10.

## Obrolan dengan dokumentasi pintar kami

- [Ajukan pertanyaan Anda ke dokumentasi pintar kami](https://intlayer.org/doc/chat)

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Kapan kamus dibuat, saat build time atau saat runtime?">

Saat build time. Plugin Intlayer memindai file `.content.ts`, mengompilasinya menjadi kamus teroptimasi, dan menulisnya ke folder `.intlayer`. Di lingkungan pengembangan, proses ini berjalan otomatis setiap kali Anda menyimpan file.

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

Ya. Deklarasikan dengan [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md), dan file `/messages/{locale}/{namespace}.json` Anda tetap menjadi sumber kebenaran. [Plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md) dan [plugin sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-po.md) untuk katalog gettext masih berfungsi, tetapi deprecated di v10. [File per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md) memungkinkan Anda memisahkan konten per bahasa, bukan menggabungkan locale dalam satu file.

- [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md)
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
<Question title="Apa itu folder .intlayer dan haruskah saya meng-commit-nya ke git?">

Folder tersebut adalah output yang dihasilkan: kamus yang dikompilasi dan tipe TypeScript yang dibuat. Folder ini sepenuhnya dihasilkan dari file konten Anda, sehingga harus ditambahkan ke `.gitignore` dan dibuat ulang di CI/CD melalui `intlayer build`.

</Question>
<Question title="Bagaimana locale aktif ditentukan?">

Prefix URL didahulukan jika `routing.mode` menggunakannya. Lalu locale yang tersimpan di sumber `routing.storage` (cookie secara default), lalu header `Accept-Language`, lalu locale default Anda. Locale yang dipilih secara eksplisit oleh pengguna akan disimpan, sehingga tetap berlaku pada kunjungan berikutnya. Lihat [referensi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md).

- [referensi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)

</Question>
<Question title="Apa perbedaan antara kamus lokal dan jarak jauh (remote)?">

Kamus lokal dideklarasikan di codebase Anda dan dikompilasi bersama aplikasi Anda. Kamus remote dikelola di [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md) dan di-resolve saat runtime, sehingga dapat berubah tanpa deployment. Keduanya dibaca melalui hook yang sama, dan konten remote akan kembali (fallback) ke deklarasi lokal ketika tidak tersedia.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

</Question>
<Question title="Apakah Intlayer bekerja tanpa TypeScript?">

Ya. File konten dapat ditulis dalam TypeScript, JavaScript, ESM, CommonJS, atau JSON. Namun, TypeScript membuka manfaat pengetikan otomatis dan autocompletion kunci di editor Anda.

</Question>
<Question title="Bagaimana server rendering dan client rendering berbagi konten yang sama?">

Server menyelesaikan konten komponen yang dirender di server secara langsung, sehingga tidak ada kamus yang dikirim ke klien untuk komponen tersebut. Komponen klien hanya menerima kamus yang diperlukan untuk interaktivitas di browser.

</Question>
<Question title="Bagaimana Intlayer menghindari hydration mismatch terkait bahasa?">

Bahasa diselesaikan satu kali di server dan diteruskan ke provider klien, bukan dideteksi ulang di browser, sehingga output HTML server dan klien cocok secara identik.

</Question>
<Question title="Bisakah saya menggunakan Intlayer tanpa provider global?">

Bisa. `getIntlayer` dan `getDictionary` adalah fungsi biasa yang tidak memerlukan provider apa pun, dan `useIntlayer` juga berfungsi di luar provider. Ketika tidak ada locale yang diberikan, fungsi-fungsi ini me-resolve locale dari request saat ini di server (melalui middleware Intlayer untuk Express, Fastify, Hono, AdonisJS, Elysia, Remix, dan Astro, atau `IntlayerProvider` di React Server Components), lalu locale yang disimpan di browser oleh locale switcher Anda, lalu `defaultLocale`. Dengan `await`, `getIntlayer` juga bisa menunggu locale request ketika hanya bisa dibaca secara asinkron, seperti `headers()` dan `cookies()` di Next.js. Setiap request me-resolve cookies dan headers miliknya sendiri, sehingga pengguna yang bersamaan tidak pernah berbagi locale. Lihat [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/intlayer/getIntlayer.md).

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/intlayer/getIntlayer.md)

Perbedaannya ada pada reaktivitas dan biaya rendering, bukan pada konten:

- **Dengan provider**, locale berada di state framework. Setiap `useIntlayer` berlangganan padanya, sehingga perubahan locale me-render ulang komponen di tempat, tanpa reload. Pada halaman yang di-render di server, provider meneruskan ke client locale yang di-render oleh server, sehingga markup selalu cocok. Biayanya adalah kode provider di bundle dan render ulang consumer-nya di setiap perubahan.
- **Tanpa provider**, sebuah pembacaan adalah pemanggilan fungsi yang di-memoize: tanpa lookup context, tanpa langganan, dan objek yang sama dikembalikan untuk `key + locale` yang sama. Tidak ada yang di-render ulang saat locale berubah: locale baru muncul pada pemanggilan berikutnya, biasanya setelah navigasi atau reload. Locale tersimpan dibaca sekali lalu di-cache hingga perubahan berikutnya, yang menambah sekitar 100 byte (gzip) ke bundle yang sudah menyertakan Intlayer. Kompromi ada pada halaman yang di-render di server di luar integrasi request mana pun: server me-render `defaultLocale` sementara browser membaca locale tersimpan, yang dapat menyebabkan hydration mismatch.

Pertahankan provider untuk aplikasi interaktif yang mengganti locale di tempat atau me-render di server. Tidak perlu provider untuk backend, script, halaman statis yang locale-nya berasal dari URL (berikan secara eksplisit), atau kode yang membaca konten sekali saja.

</Question>
<Question title="Apakah saya perlu me-rebuild saat menambahkan terjemahan?">

Di lingkungan development, tidak: plugin memantau file konten Anda dan membangun ulang kamus yang terpengaruh saat disimpan. Di produksi, kamus merupakan bagian dari build, kecuali jika kontennya remote, dalam hal ini [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md) dan [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/live.md) menerapkan perubahan tanpa deployment.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)
- [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/live.md)

</Question>

</FAQ>
