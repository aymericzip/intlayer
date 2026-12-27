---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "Intlayer Studio | Terjemahan, basis data, dan analitik"
description: "Kelola terjemahan dan basis data serta pantau analitik proyek di Intlayer Studio."
keywords:
  - Intlayer Studio
  - CMS
  - Visual Editor
  - Internasionalisasi
  - Dokumentasi
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - studio
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
history:
  - version: 9.0.0
    date: 2026-07-08
    changes: "Bagian 'Sinkronisasi langsung' dipindahkan ke halamannya sendiri (live-sync.md), hanya menyisakan pengantar singkat dan tautan di sini"
  - version: 6.0.1
    date: 2025-09-22
    changes: "Menambahkan dokumentasi live sync"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Mengganti field `hotReload` dengan `liveSync`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Intlayer Studio

<iframe title="Visual Editor + Studio untuk Aplikasi Web Anda: Penjelasan Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Edit terjemahan di CMS multibahasa [Intlayer Studio](https://studio.intlayer.org), kelola data di tabel, dan lihat cara pengunjung menggunakan situs Anda.

![Antarmuka Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/assets/Studio.webp)

## Daftar Isi

<TOC/>

## Menemukan jalan di Studio

| Panduan                                                                                              | Cakupan                                                              |
| ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| [Navigasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/navigation.md)       | URL mana yang dibuka untuk setiap tugas                              |
| [Access key](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/access_keys.md)    | Membuat, memperbarui, dan menghapus client ID dan client secret      |
| [Anggota dan peran](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/members.md) | Mengundang tim, memilih peran, membatasi akses                       |
| [Proyek](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/projects.md)           | Konfigurasi, environment, repository Git, pengaturan AI, penghapusan |
| [Konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/content.md)            | Kamus, terjemahan, editor visual, tag, gambar                        |
| [Organisasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/organization.md)   | Paket, tagihan, kredit AI, SSO, penghapusan                          |
| [Akun](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/account.md)              | Kata sandi, 2FA, passkey, penghapusan akun                           |

<StudioView page="overview" />

## Mengendalikan Studio dengan agen AI

Anda dapat meminta agen AI mengerjakan tugas Anda di Studio tanpa membuka halaman satu per satu. Kamus, tag, feature flag, A/B test, dan record database dapat dikelola dengan dua cara:

- **Dari Studio**: buka asisten AI di bilah atas. Asisten menampilkan setiap perubahan terlebih dahulu, lalu menerapkannya setelah Anda setujui.
- **Dari editor kode Anda**: hubungkan [server MCP Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md) ke Claude Code, Cursor, VS Code, atau klien MCP lain. Agen coding Anda juga dapat membuat proyek, environment, dan access key, serta membaca analytics Anda.

Keduanya dibatasi oleh izin Anda sendiri. Mengelola anggota, mengganti paket, dan menghapus proyek atau organisasi tetap dilakukan di dashboard. Server MCP menyiapkan A/B test sebagai draf: jalankan dari Studio. Asisten AI dapat menambahkan record database, tetapi tidak dapat mengedit atau menghapusnya.

<StudioView page="assistant" />

## Memahami kamus jauh

Intlayer membedakan antara kamus 'lokal' dan 'remote'.

- Kamus 'lokal' adalah kamus yang dideklarasikan dalam proyek Intlayer Anda. Seperti file deklarasi sebuah tombol, atau bilah navigasi Anda. Mengeksternalisasi konten Anda tidak masuk akal dalam kasus ini karena konten tersebut tidak seharusnya sering berubah.

- Kamus 'remote' adalah kamus yang dikelola melalui Intlayer Studio. Ini bisa berguna untuk memungkinkan tim Anda mengelola konten secara langsung di situs web Anda, dan juga bertujuan untuk menggunakan fitur pengujian A/B dan optimasi SEO otomatis.

## Editor visual vs Studio

[Editor Visual Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md) adalah alat yang memungkinkan Anda mengelola konten Anda dalam editor visual untuk kamus lokal. Setelah perubahan dilakukan, konten akan diganti dalam code-base. Itu berarti aplikasi akan dibangun ulang dan halaman akan dimuat ulang untuk menampilkan konten baru.

- [Editor Visual Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)

Sebaliknya, Intlayer Studio mengelola kamus jarak jauh dalam editor visual. Perubahan **tidak** menyentuh codebase Anda, dan dengan [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/live-sync.md) aktif, situs web menampilkannya secara otomatis.

## Integrasi

Untuk detail lebih lanjut tentang cara menginstal paket, lihat bagian terkait di bawah ini:

### Integrasi dengan Next.js

Untuk integrasi dengan Next.js, lihat [panduan pengaturan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_15.md).

- [Next.js 15 i18n - Panduan lengkap menerjemahkan aplikasi Anda](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_15.md)

### Integrasi dengan Create React App

Untuk integrasi dengan Create React App, lihat [panduan pengaturan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_create_react_app.md).

- [i18n Create React App: panduan terjemahan lengkap](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_create_react_app.md)

### Integrasi dengan Vite + React

Untuk integrasi dengan Vite + React, lihat [panduan pengaturan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+react.md).

- [Vite + React i18n - Panduan lengkap menerjemahkan aplikasi Anda](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+react.md)

## Instal paket editor dan analytics

Agar Studio berfungsi sepenuhnya, aplikasi Anda membutuhkan dua paket:

- **`@intlayer/editor`** memungkinkan Studio membuka aplikasi Anda di visual editor-nya, sehingga Anda dapat mengedit konten langsung di halaman Anda.
- **`@intlayer/analytics`** mencatat konten dan varian mana yang dilihat pengunjung Anda. Data ini mengisi laporan audiens dan A/B testing di Studio.

Keduanya adalah dependensi opsional dari paket framework (`react-intlayer`, `vue-intlayer`…), jadi sering kali sudah terinstal. Instal keduanya secara eksplisit jika package manager Anda melewati dependensi opsional (misalnya `npm install --omit=optional`):

```bash packageManager="npm"
npm install @intlayer/editor @intlayer/analytics
```

```bash packageManager="yarn"
yarn add @intlayer/editor @intlayer/analytics
```

```bash packageManager="pnpm"
pnpm add @intlayer/editor @intlayer/analytics
```

```bash packageManager="bun"
bun add @intlayer/editor @intlayer/analytics
```

Kemudian atur `editor.enabled` ke `true` di konfigurasi Anda, seperti yang ditunjukkan di bawah. Analytics berjalan dengan sendirinya setelah paket terinstal dan `auth.clientId` diatur.

- [Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/analytics.md)
- [A/B Testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/ab_testing.md)

## Konfigurasi

Jalankan perintah berikut untuk masuk ke Intlayer Studio:

```bash packageManager="npm"
npx intlayer login
```

```bash packageManager="yarn"
yarn intlayer login
```

```bash packageManager="pnpm"
pnpm intlayer login
```

```bash packageManager="bun"
bun x intlayer login
```

Ini akan membuka browser default Anda untuk menyelesaikan proses autentikasi dan menerima kredensial yang diperlukan (Client ID dan Client Secret) untuk menggunakan layanan Intlayer.

Dalam file konfigurasi Intlayer Anda, Anda dapat menyesuaikan pengaturan Studio:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... pengaturan konfigurasi lainnya
  auth: {
    /**
     * Wajib
     *
     * URL dari aplikasi.
     * Ini adalah URL yang ditargetkan oleh editor visual.
     */
    applicationURL: process.env.INTLAYER_APPLICATION_URL,

    /**
     * Wajib
     *
     * Client ID dan client secret diperlukan untuk mengaktifkan editor.
     * Mereka memungkinkan identifikasi pengguna yang sedang mengedit konten.
     * Mereka dapat diperoleh dengan membuat client baru di Intlayer Studio - Projects (https://studio.intlayer.org/projects).
     * clientId: process.env.INTLAYER_CLIENT_ID,
     * clientSecret: process.env.INTLAYER_CLIENT_SECRET,
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  editor: {
    /**
     * Wajib untuk mengedit aplikasi Anda dari Studio
     *
     * Memungkinkan visual editor Studio berinteraksi dengan aplikasi Anda.
     * Default: `false`.
     */
    enabled: true,
  },
  studio: {
    /**
     * Opsional
     *
     * Jika Anda meng-host sendiri Intlayer Studio, Anda dapat mengatur URL Studio.
     *
     * URL dari Intlayer Studio.
     * Secara default, diatur ke https://studio.intlayer.org
     */
    url: process.env.INTLAYER_CMS_URL,

    /**
     * Opsi
     *
     * Jika Anda meng-host sendiri Intlayer Studio, Anda dapat mengatur URL backend.
     *
     * URL dari backend.
     * Secara default, diatur ke https://back.intlayer.org
     */
    backendURL: process.env.INTLAYER_BACKEND_URL,
  },
};

export default config;
```

> Jika Anda belum memiliki client ID dan client secret, Anda dapat memperolehnya dengan membuat client baru di [Intlayer Studio - Projects](https://studio.intlayer.org/projects).

<StudioView page="projects#access-keys" highlight="create" />

> Untuk melihat semua parameter yang tersedia, lihat [dokumentasi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md).

- [dokumentasi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)

## Menggunakan Studio

### Push konfigurasi Anda

Untuk mengonfigurasi Intlayer Studio, Anda dapat menggunakan perintah [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md).

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="bun"
bun x intlayer config push
```

> Jika Anda menggunakan variabel lingkungan dalam file konfigurasi `intlayer.config.ts` Anda, Anda dapat menentukan lingkungan yang diinginkan menggunakan argumen `--env`:

```bash packageManager="npm"
npx intlayer config push --env production
```

```bash packageManager="yarn"
yarn intlayer config push --env production
```

```bash packageManager="pnpm"
pnpm intlayer config push --env production
```

```bash packageManager="bun"
bun x intlayer config push --env production
```

Perintah ini mengunggah konfigurasi Anda ke Intlayer Studio.

### Push kamus

Untuk mengubah kamus lokal Anda menjadi kamus jarak jauh, Anda dapat menggunakan perintah [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md).

```bash packageManager="npm"
npx intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="yarn"
yarn intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="pnpm"
pnpm intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="bun"
bun x intlayer dictionary push -d my-first-dictionary-key
```

> Jika Anda menggunakan variabel lingkungan dalam file konfigurasi `intlayer.config.ts` Anda, Anda dapat menentukan lingkungan yang diinginkan menggunakan argumen `--env`:

```bash packageManager="npm"
npx intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="yarn"
yarn intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="pnpm"
pnpm intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="bun"
bun x intlayer dictionary push -d my-first-dictionary-key --env production
```

Perintah ini mengunggah kamus konten awal Anda, sehingga tersedia untuk pengambilan dan pengeditan secara asinkron melalui platform Intlayer.

### Edit kamus

Kemudian Anda akan dapat melihat dan mengelola kamus Anda di [Intlayer Studio](https://studio.intlayer.org/dictionary).

<StudioView page="dictionary" />

## Akses programatis dengan SDK `@intlayer/api`

Selain CLI dan editor visual, Intlayer menyediakan SDK yang ter-type dalam paket [`@intlayer/api`](https://www.npmjs.com/package/@intlayer/api). Ini memungkinkan Anda memperlakukan Studio sebagai **database konten headless**: Anda dapat mengambil proyek, mengambil dictionary, dan mendorong atau memperbarui mereka langsung dari aplikasi, skrip, atau pipeline CI Anda sendiri.

SDK menangani autentikasi untuk Anda. Selama `clientId` dan `clientSecret` Anda tersedia (dalam konfigurasi Intlayer atau environment), SDK memperoleh dan menyegarkan token akses OAuth2 secara otomatis serta menandatangani setiap permintaan.

### Instalasi

```bash packageManager="npm"
npm install @intlayer/api
```

```bash packageManager="yarn"
yarn add @intlayer/api
```

```bash packageManager="pnpm"
pnpm add @intlayer/api
```

```bash packageManager="bun"
bun add @intlayer/api
```

### Cara kerjanya: authenticator + endpoints

SDK dibagi menjadi **dua import terpisah** dengan tujuan, untuk membuat bundle Anda tetap kecil:

1. `createIntlayerCMS`: membuat **authenticator** yang ringan. Ini hanya membawa kredensial dan token akses yang dikelola; ia tidak mengetahui apa pun tentang domain tertentu.
2. `dictionaryEndpoint`, `projectEndpoint`, …, **endpoint binders** per-domain, masing-masing diimpor dari subpath-nya sendiri (`@intlayer/api/dictionary`, `@intlayer/api/project`, …). Anda melewatkan authenticator ke endpoint yang Anda butuhkan.

Karena setiap endpoint diimpor secara terpisah, bundle Anda hanya mencakup domain yang benar-benar Anda gunakan, mengimpor `dictionaryEndpoint` tidak akan pernah menarik klien project, AI, atau domain lainnya.

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";

// Konfigurasi bersifat opsional: ketika dihilangkan, kredensial dibaca dari
// `@intlayer/config/built`, yang menyelesaikan variabel lingkungan INTLAYER_CLIENT_ID dan
// INTLAYER_CLIENT_SECRET.
export const cmsAuthenticator = createIntlayerCMS();
```

> [!WARNING]
> Kredensial Studio (`clientId` / `clientSecret`) memberikan **akses tulis** ke konten Anda. Selalu buat authenticator hanya di **sisi server** (server actions, route handlers, scripts, CI). Jangan pernah mengimpor ke kode sisi klien atau membuka kredensial Anda ke browser.

Jika Anda lebih suka tidak mengandalkan konfigurasi waktu build, teruskan kredensial secara eksplisit:

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";

export const cmsAuthenticator = createIntlayerCMS({
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    // Opsional, untuk backend yang di-host sendiri:
    // backendURL: process.env.INTLAYER_BACKEND_URL,
  },
});
```

> Dapatkan kredensial Anda dengan membuat kunci akses baru di [Intlayer Studio - Projects](https://studio.intlayer.org/projects).

### Fetch projects

```typescript fileName="projects.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { projectEndpoint } from "@intlayer/api/project";

const cmsAuthenticator = createIntlayerCMS();

// Daftar proyek yang dapat diakses dengan kredensial Anda
const { data: projects } =
  await projectEndpoint(cmsAuthenticator).getProjects();

// Baca wawasan lokalisasi agregat dari proyek yang dipilih
const { data: insights } =
  await projectEndpoint(cmsAuthenticator).getProjectInsights();
```

### Fetch dictionaries

```typescript fileName="read-dictionaries.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cmsAuthenticator = createIntlayerCMS();

// Daftar setiap kamus jarak jauh dari proyek
const { data: dictionaries } =
  await dictionaryEndpoint(cmsAuthenticator).getDictionaries();

// Atau dapatkan satu kamus berdasarkan kunci
const { data: dictionary } = await dictionaryEndpoint(
  cmsAuthenticator
).getDictionary("my-first-dictionary-key");
```

### Push and update dictionaries

Use Studio as a database to write content back:

```typescript fileName="write-dictionaries.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cmsAuthenticator = createIntlayerCMS();

// Buat kamus baru
await dictionaryEndpoint(cmsAuthenticator).addDictionary({
  key: "my-first-dictionary-key",
  content: { title: "Hello world" },
});

// Upsert batch kamus (buat atau perbarui dalam satu panggilan)
await dictionaryEndpoint(cmsAuthenticator).pushDictionaries([
  { key: "home", content: { title: "Home" } },
  { key: "about", content: { title: "About" } },
]);

// Perbarui kamus yang ada
await dictionaryEndpoint(cmsAuthenticator).updateDictionary({
  id: "<dictionary-id>",
  key: "home",
  content: { title: "Updated title" },
});
```

> Tip: gunakan kembali endpoint yang terikat untuk menghindari pengulangan:
>
> ```typescript codeFormat="typescript"
> const dictionary = dictionaryEndpoint(cmsAuthenticator);
> await dictionary.pushDictionaries([myDictionary]);
> const { data } = await dictionary.getDictionaries();
> ```

### Mengekstrak satu method

Setiap endpoint method sudah terauthentikasi dan standalone (membawa penanganan token-nya sendiri), jadi Anda dapat mengekstraknya dan meneruskannya, misalnya untuk melakukannya sebagai dependency:

```typescript fileName="push.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const dictionary = dictionaryEndpoint(createIntlayerCMS());

// Sudah terauthentikasi, menyegarkan token secara otomatis pada setiap panggilan
export const pushDictionaries = dictionary.pushDictionaries;

// Penggunaan
await pushDictionaries([{ key: "home", content: { title: "Home" } }]);
```

## Live Content

Sinkronisasi Langsung memungkinkan aplikasi Anda mencerminkan perubahan konten Studio secara real-time. Tidak perlu membangun ulang atau menerapkan ulang. Saat diaktifkan, pembaruan dikirimkan ke server Sinkronisasi Langsung yang menyegarkan kamus yang dibaca aplikasi Anda.

Untuk panduan pengaturan lengkap (mengaktifkan, menjalankan server Live Content, alur kerja pengembangan lokal, dan batasan), lihat [dokumentasi Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/live-sync.md).

- [dokumentasi Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/live-sync.md)

## Self-Hosting

Intlayer dapat berjalan sepenuhnya pada infrastruktur Anda sendiri. Perintah ini menyiapkan stack Docker Compose (dashboard, API, database, dan object storage), dengan email dikirim melalui key Resend Anda atau relay SMTP:

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode compose
```

Untuk panduan setup lengkap, referensi variabel environment, instruksi upgrade, dan prosedur backup/restore, lihat [Self-Hosting Guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md).

- [Self-Hosting Guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md)

## Debug

Jika Anda mengalami masalah dengan Studio, periksa hal-hal berikut:

- Aplikasi sedang berjalan.

- Konfigurasi [`auth`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md#auth-configuration) sudah diatur dengan benar dalam file konfigurasi Intlayer Anda.
  - Field yang diperlukan:
    - `auth.applicationURL` sesuai dengan URL aplikasi Anda.
    - URL Studio (`studio.url`), jika Anda meng-host sendiri Studio.

- Pastikan konfigurasi proyek telah dipush ke Intlayer Studio.

- Paket `@intlayer/editor` terinstal di aplikasi Anda dan `editor.enabled` bernilai `true`.

- Visual editor menggunakan iframe untuk menampilkan situs web Anda. Pastikan Content Security Policy (CSP) situs web Anda mengizinkan URL Studio sebagai `frame-ancestors` ('https://studio.intlayer.org' secara default). Periksa konsol editor untuk setiap kesalahan.

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apa perbedaan antara Intlayer Studio dan editor visual?">

[Editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md) mengedit kamus lokal dan menulis perubahan ke codebase Anda: aplikasi di-build ulang dan perubahan melewati review serta deployment seperti biasa. Studio mengedit kamus remote: codebase Anda tidak tersentuh dan, dengan Live Content aktif, situs yang berjalan mengambil perubahan tanpa deployment. Tim sering memakai keduanya: editor untuk konten milik developer, Studio untuk konten yang diubah marketing setiap minggu.

- [Editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)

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

Ya. Plugin [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md) menjaga file `/messages/{locale}/{namespace}.json` Anda sebagai sumber kebenaran dan menghasilkan kamus Intlayer darinya, di kedua arah. Plugin [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-po.md) melakukan hal yang sama untuk katalog gettext, dan [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md) memungkinkan Anda membagi konten berdasarkan bahasa daripada mengelompokkan lokal dalam satu file.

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
<Question title="Konten apa yang sebaiknya dipindahkan ke Studio?">

Konten yang sering berubah dan tidak terikat dengan siklus rilis kode: teks landing page, harga, pengumuman, banner promosi, dan artikel blog.

</Question>
<Question title="Apa yang terjadi jika CMS tidak dapat dihubungi?">

Aplikasi secara otomatis beralih ke deklarasi kamus lokal di codebase, sehingga gangguan jaringan tidak akan menampilkan halaman kosong kepada pengguna.

</Question>
<Question title="Bisakah saya meng-host Studio sendiri?">

Ya. Studio dapat dijalankan di infrastruktur Anda sendiri untuk kebutuhan di mana konten tidak boleh keluar dari jaringan internal Anda. Lihat [panduan self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md).

- [panduan self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md)

</Question>
<Question title="Apakah editor konten memerlukan developer untuk mempublikasikan perubahan?">

Tidak, itulah tujuan kamus remote: editor mengubah teks di Studio dan, dengan [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/live.md) aktif, situs yang berjalan mencerminkannya tanpa menunggu build.

- [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/live.md)

</Question>
<Question title="Bisakah saya mengotomatiskan Studio alih-alih menggunakan antarmuka?">

Ya. SDK `@intlayer/api` mengekspos endpoint yang sama dengan antarmuka, memungkinkan Anda mengambil project, membaca kamus, dan mengotomatiskan publikasi melalui skrip.

</Question>
<Question title="Apakah Studio mendukung pengujian A/B untuk terjemahan?">

Ya. Kamus remote mendukung [varian konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/variants.md), dan [analitik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/analytics.md) melaporkan bagaimana setiap varian ditampilkan, sehingga perubahan kata-kata dapat diukur alih-alih diperdebatkan.

- [varian konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/variants.md)
- [analitik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/analytics.md)

</Question>
<Question title="Apakah Studio gratis?">

Library Intlayer, CLI, compiler, dan editor visual gratis dan open source di bawah lisensi Apache 2.0. Studio yang di-host adalah layanan berbayar opsional, dan sebagai gantinya dapat di-[self-host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md).

- [self-host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md)

</Question>

</FAQ>
