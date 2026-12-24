---
createdAt: 2026-08-23
updatedAt: 2026-12-23
priority: 9
title: "Elysia i18n - Panduan lengkap untuk menerjemahkan aplikasi Anda"
description: "Siapkan Intlayer di Elysia: deteksi locale per request dengan plugin, terjemahkan respons API, dan jaga konten tetap bertipe di Bun."
keywords:
  - Internationalization
  - Documentation
  - Intlayer
  - Elysia
  - JavaScript
  - Backend
slugs:
  - doc
  - environment
  - elysia
applicationTemplate: https://github.com/aymericzip/intlayer-elysia-template
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Gunakan aturan konten sebagai ganti `contentDir` dan `compiler.output`"
  - version: 9.4.0
    date: 2026-08-24
    changes: "Menyelaraskan panduan dengan template Elysia (typing context, setup Bun, script). init Elysia plugin"
author: aymericzip
---

# Terjemahkan website backend Elysia Anda menggunakan Intlayer

`elysia-intlayer` adalah plugin internasionalisasi (i18n) untuk Elysia. Plugin ini melokalkan respons backend sesuai preferensi klien.

> Lihat [implementasi package di GitHub](https://github.com/aymericzip/intlayer/tree/main/packages/elysia-intlayer).

## Kasus Penggunaan Praktis

- **Menampilkan Error Backend dalam Bahasa Pengguna**: Pesan error dalam bahasa ibu pengguna lebih mudah dipahami dan tidak terlalu membuat frustrasi, terutama pesan dinamis yang tampil di toast atau modal front-end.
- **Mengambil Konten Multibahasa**: Sajikan konten database dalam beberapa bahasa, seperti deskripsi produk dan artikel pada situs e-commerce atau CMS.
- **Mengirim Email Multibahasa**: Email transaksional, kampanye pemasaran, dan notifikasi dalam bahasa penerima meningkatkan engagement dan efektivitas.
- **Notifikasi Push Multibahasa**: Di mobile, notifikasi push dalam bahasa pilihan pengguna terasa lebih relevan dan mendorong tindakan, sehingga membantu interaksi dan retensi.
- **Komunikasi Lainnya**: SMS, peringatan sistem, dan pembaruan antarmuka lebih jelas dalam bahasa pengguna.

Internasionalisasi backend menghargai perbedaan budaya dan membantu layanan Anda berkembang ke pasar global.

## Memulai

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-elysia-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

Lihat [Template Aplikasi](https://github.com/aymericzip/intlayer-elysia-template) di GitHub.

### Penyiapan cepat dengan `intlayer init`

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

Perintah ini mendeteksi Elysia dan package manager Anda, lalu:

- menginstal paket Intlayer
- membuat file konfigurasi `intlayer.config.ts`
- menambahkan tipe Intlayer ke `tsconfig.json` dan `.intlayer` ke `.gitignore`
- mendaftarkan plugin Intlayer di file entry server Anda (`.use(intlayer())`)
- mendaftarkan plugin lint dan Prettier dari Intlayer jika proyek Anda memakai ESLint, oxlint, atau Prettier

Dengan `--interactive`, perintah ini juga menanyakan bagaimana Anda mendeklarasikan konten, lalu memungkinkan Anda menambahkan tool opsional: terjemahan AI, workflow GitHub Actions, skill untuk agent, server MCP, ekstensi VS Code, dan Studio.

> Agent AI dan job CI tidak dapat menjawab prompt: jalankan `npx intlayer init` tanpa `--interactive`.

Perintah ini melewati apa yang sudah disiapkan, jadi aman untuk dijalankan ulang.

- [Referensi perintah `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/init.md)

Jika Anda menjalankan `init`, instalasi dan penyiapan di bawah sudah selesai: periksa file yang dihasilkan dan tambahkan locale Anda di `intlayer.config.ts`.

### Instalasi

Instal paket dengan package manager Anda:

```bash packageManager="npm"
npm install intlayer elysia-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer elysia-intlayer
```

```bash packageManager="yarn"
yarn add intlayer elysia-intlayer
```

```bash packageManager="bun"
bun add intlayer elysia-intlayer
```

### Penyiapan

Buat `intlayer.config.ts` di root proyek Anda:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    /**
     * Locale default yang dipakai sebagai fallback jika locale yang diminta tidak ditemukan.
     */
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

### Deklarasikan Konten Anda

Deklarasikan konten Anda untuk menyimpan terjemahan:

```typescript fileName="src/index.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const indexContent = {
  key: "index",
  content: {
    exampleOfContent: t({
      id: "Contoh konten yang dikembalikan dalam bahasa Indonesia",
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      es: "Ejemplo de contenido devuelto en español",
    }),
  },
} satisfies Dictionary;

export default indexContent;
```

```json fileName="src/index.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "index",
  "content": {
    "exampleOfContent": {
      "$t": {
        "id": "Contoh konten yang dikembalikan dalam bahasa Indonesia",
        "en": "Example of returned content in English",
        "fr": "Exemple de contenu renvoyé en français",
        "es": "Ejemplo de contenido devuelto en español"
      }
    }
  }
}
```

> Deklarasi konten Anda dapat didefinisikan di mana saja dalam aplikasi: semua file `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` proyek dibaca. Untuk membatasi di mana file tersebut dicari, gunakan [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md).

- [dokumentasi deklarasi konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md)

### Pengaturan Aplikasi Elysia

Daftarkan plugin dengan `.use(intlayer())`. Plugin menyuntikkan objek `intlayer` ke setiap konteks route, berisi locale hasil negosiasi dan helper terjemahan:

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Elysia } from "elysia";
import { intlayer } from "elysia-intlayer";

const app = new Elysia()
  // Muat plugin internasionalisasi
  .use(intlayer())
  // Routes
  .get("/", ({ intlayer }) => ({
    // Locale yang digunakan untuk permintaan ini, `Accept-Language` dinegosiasikan atau dibaca dari penyimpanan
    locale: intlayer.locale,
    greeting: intlayer.t({
      id: "Halo",
      en: "Hello",
      fr: "Bonjour",
      es: "Hola",
    }),
    content: intlayer.getIntlayer("index").exampleOfContent,
  }))
  .listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
```

> Plugin mendaftarkan konteksnya melalui `derive` **global**, sehingga setiap route yang didaftarkan setelah `.use(intlayer())` menerima objek `intlayer` bertipe.

Context route menyediakan:

| Properti          | Deskripsi                                                                                                         |
| ----------------- | ----------------------------------------------------------------------------------------------------------------- |
| `locale`          | Locale yang digunakan untuk request ini, dengan `locale_storage` lebih diprioritaskan daripada `locale_detected`. |
| `locale_storage`  | Locale yang diminta secara eksplisit oleh klien melalui cookie atau header.                                       |
| `locale_detected` | Locale yang dinegosiasikan dari header request.                                                                   |
| `defaultLocale`   | Locale yang dikonfigurasi sebagai fallback di `intlayer.config.ts`.                                               |
| `t`               | Sebuah fungsi terjemahan.                                                                                         |
| `getIntlayer`     | Fungsi untuk mengambil dictionary berdasarkan key.                                                                |
| `getDictionary`   | Fungsi untuk memproses objek dictionary.                                                                          |

Helper yang sama juga diekspor secara standalone. Helper ini mengenali request saat ini lewat `AsyncLocalStorage`, jadi konteks tidak diperlukan:

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Elysia } from "elysia";
import { intlayer, t, getDictionary, getIntlayer } from "elysia-intlayer";
import dictionaryExample from "./index.content";

const app = new Elysia()
  .use(intlayer())
  .get("/t_example", () =>
    t({
      id: "Contoh konten yang dikembalikan dalam bahasa Indonesia",
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      es: "Ejemplo de contenido devuelto en español",
    })
  )
  .get("/getIntlayer_example", () => getIntlayer("index").exampleOfContent)
  .get(
    "/getDictionary_example",
    () => getDictionary(dictionaryExample).exampleOfContent
  )
  .listen(3000);
```

> Konteks request mencakup seluruh request, termasuk hook dan body yang di-stream, dan tidak pernah bocor ke luar. Di luar request yang ditangani plugin, helper standalone kembali ke locale default yang dikonfigurasi.

### Menjalankan Aplikasi Anda

Tambahkan script Intlayer ke `package.json` Anda. `intlayer build` mengompilasi deklarasi konten Anda ke direktori `.intlayer` dan menghasilkan tipe TypeScript:

```json fileName="package.json"
{
  "scripts": {
    "dev": "intlayer build && bun run --watch src/index.ts",
    "build": "intlayer build",
    "start": "bun run src/index.ts",
    "i18n:fill": "intlayer fill",
    "i18n:test": "intlayer test"
  }
}
```

Lalu jalankan server:

```bash
bun run dev
```

Uji negosiasi locale dengan `Accept-Language`:

```bash
curl -H "Accept-Language: fr" http://localhost:3000/
# {"locale":"fr","greeting":"Bonjour","content":"Exemple de contenu renvoyé en français"}

curl -H "Accept-Language: es" http://localhost:3000/
# {"locale":"es","greeting":"Hola","content":"Ejemplo de contenido devuelto en español"}
```

> Anda bisa melewati `intlayer build` sebelum `bun run src/index.ts`: plugin juga menyiapkan kamus saat aplikasi Elysia boot. Menjalankannya lebih dulu menjaga tipe tetap sinkron di editor dan membebaskan request pertama dari biaya build.

### Kompatibilitas

`elysia-intlayer` sepenuhnya kompatibel dengan:

- [`react-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/react-intlayer/exports.md)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/next-intlayer/exports.md)
- [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/vite-intlayer/exports.md)

Plugin ini juga bekerja dengan solusi internasionalisasi apa pun, di browser dan permintaan API.

Secara default, plugin menyelesaikan locale dengan urutan berikut:

1. Cookie `INTLAYER_LOCALE`.
2. Header `x-intlayer-locale`.
3. Negosiasi header `Accept-Language`.

Anda dapat menyesuaikan cookie dan header yang dipakai untuk deteksi locale:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Opsi konfigurasi lainnya
  routing: {
    storage: [
      { type: "header", name: "my-locale-header" },
      { type: "cookie", name: "my-locale-cookie" },
    ],
  },
};

export default config;
```

- [Konfigurasi Intlayer (intlayer.config.ts)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)

### Konfigurasi TypeScript

Static typing TypeScript memastikan setiap kunci terjemahan diperhitungkan, sehingga mengurangi terjemahan yang hilang dan mempermudah pemeliharaan.

Pastikan tipe yang dibuat otomatis (secara default di `.intlayer/types/`) disertakan dalam `tsconfig.json` Anda:

```json5 fileName="tsconfig.json"
{
  // ... Konfigurasi TypeScript yang ada
  "include": [
    // ... Konfigurasi TypeScript yang ada
    ".intlayer/**/*.ts", // Sertakan tipe yang dihasilkan secara otomatis
  ],
}
```

![Error TypeScript di home.content.ts: terjemahan en hilang](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

### Ekstensi VS Code

Instal **Intlayer VS Code Extension** resmi:

- [Instal dari VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Ekstensi ini menyediakan:

- **Autocompletion** untuk kunci terjemahan.
- **Deteksi kesalahan real-time** untuk terjemahan yang hilang.
- **Pratinjau inline** dari konten yang diterjemahkan.
- **Tindakan cepat** untuk dengan mudah membuat dan memperbarui terjemahan.

- [dokumentasi Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)

### Konfigurasi Git

Jangan commit file yang dihasilkan Intlayer ke Git. Tambahkan ini ke file `.gitignore`:

```plaintext fileName=".gitignore"
# Abaikan file yang dihasilkan oleh Intlayer
.intlayer
```

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apa saja solusi berbeda yang tersedia untuk menginternasionalkan aplikasi Elysia?">

Elysia tidak memiliki lapisan i18n sendiri, jadi pilihannya adalah library generik seperti `i18next` yang dihubungkan manual ke hook, atau `Intlayer` melalui `elysia-intlayer`, yang mendaftarkan plugin untuk Anda, menentukan locale per request, dan berbagi konten bertipe yang sama dengan frontend Anda.

- **Kamus dasar**: tanpa typing atau tooling.
- **`Intlayer`**: dioptimalkan khusus untuk Bun dan Elysia, kompilasi build time, tipe TypeScript ketat, dan performa tinggi.

Alasan utama untuk menginternasionalkan backend adalah karena sebagian besar teks yang dibaca pengguna tidak pernah melewati frontend: pesan kesalahan API, email transaksional, push notification, SMS, dan ekspor PDF. Hal-hal tersebut memerlukan bahasa penerima, yang diselesaikan per permintaan dan bukan per sesi.

- [mengapa Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/interest_of_intlayer.md)

</Question>
<Question title="Berapa banyak i18n menambah ukuran bundle server Elysia saya?">

Jauh lebih sedikit daripada katalog JSON konvensional. Kompiler Intlayer mengoptimalkan kamus saat build time dan tidak mengurai ulang kamus pada setiap request, menjaga jejak memori dan waktu cold start tetap minimal. Lihat [optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md).

- [optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md)

</Question>
<Question title="Bisakah saya bermigrasi dari `i18next` tanpa menulis ulang handler saya?">

Ya, dan ada dua jalur. Anda dapat memigrasikan konten secara bertahap dengan [panduan migrasi i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_i18next_to_intlayer.md). Atau Anda dapat mempertahankan API Anda saat ini sepenuhnya: [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md) menyediakan API yang persis sama dengan `i18next`, tetapi dilayani oleh kamus Intlayer, sehingga hanya import yang berubah dan kode handler tidak.

- [panduan migrasi i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_i18next_to_intlayer.md)
- [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md)

</Question>
<Question title="Bisakah saya menyimpan file terjemahan JSON yang sudah ada?">

Ya. Plugin [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md) menjaga file `/messages/{locale}/{namespace}.json` Anda sebagai sumber kebenaran dan menghasilkan kamus Intlayer darinya, di kedua arah. Plugin [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-po.md) melakukan hal yang sama untuk katalog gettext, dan [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md) memungkinkan Anda membagi konten berdasarkan bahasa daripada mengelompokkan lokal dalam satu file.

- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-po.md)
- [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md)

</Question>
<Question title="Apakah saya harus memindahkan konten saya key by key?">

Tidak. Jalankan `npx intlayer extract` dan Intlayer membaca file Anda, mengeluarkan string yang dihadapi pengguna, dan menulis file `.content` di sebelah masing-masing, sehingga Anda meninjau diff alih-alih menyalin string ke dalam katalog satu per satu. Lihat [perintah extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md).

- [perintah extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md)

Untuk proses otomatis penuh, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md) melakukan hal yang sama saat build time dan menghasilkan kamus pada setiap perubahan.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md)

</Question>
<Question title="Apa tooling editor dan agen AI yang tersedia?">

Lima bagian, semuanya opsional:

- **[Ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)**: lompat dari kunci ke file konten, ekstrak string, dan jalankan build, fill, test, push dan pull dari command palette.
- **[Server LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)**: go to definition, hover preview nilai terjemahan, dan autocompletion kunci di editor apa pun yang mendukung LSP. Juga menangani panggilan `i18next`.
- **[Server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)**: mengekspos dokumentasi Intlayer dan CLI ke Cursor, VS Code, Claude Desktop, Claude Code dan ChatGPT.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)**: keahlian terfokus seperti `intlayer-config`, `intlayer-cli` dan `intlayer-content`.
- **[Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/eslint.md)**: aturan `no-raw-text` menandai string hardcoded.

</Question>
<Question title="Bagaimana Intlayer mengetahui bahasa apa yang harus digunakan untuk menjawab?">

`elysia-intlayer` lebih dulu membaca cookie `INTLAYER_LOCALE` atau header `x-intlayer-locale`, lalu menegosiasikan `Accept-Language` dengan locale yang Anda deklarasikan, dengan fallback ke locale default Anda. Ganti nama cookie dan header dengan `routing.storage`, sehingga API menjawab dalam bahasa yang dipilih pengguna, bukan bahasa yang diiklankan oleh browsernya. Lihat [referensi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md).

- [referensi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)

</Question>
<Question title="Apakah Intlayer memperlambat penanganan request?">

Tidak. Deteksi bahasa dilakukan dalam middleware yang sangat ringan (membaca cookie atau Accept-Language). Kamus telah dikompilasi saat build time dan berada di memori, sehingga tidak ada pembacaan disk atau penguraian template saat request masuk.

</Question>
<Question title="Bagaimana cara melokalisasi respons kesalahan, email, dan push notification?">

Dengan memanggil fungsi `getIntlayer` atau `t()` berdasarkan locale request. Jika bahasa pengguna disimpan di database, fungsi dapat dipanggil dengan locale target secara eksplisit untuk background job di luar request.

</Question>
<Question title="Apakah Intlayer sepenuhnya kompatibel dengan runtime Bun?">

Ya. Intlayer berjalan secara native di Bun, memanfaatkan kecepatan pemuatan modul dan eksekusi langsung TypeScript.

</Question>
<Question title="Bisakah saya menggunakan pesan kesalahan terlokalisasi dalam skema TypeBox Elysia?">

Ya. Pada hook `onError`, Anda dapat menangkap error validasi skema dan mengembalikan respons terlokalisasi via Intlayer.

</Question>
<Question title="Bagaimana cara mengelola routing berdasarkan locale di URL?">

Menggunakan parameter path `/:locale/` di rute dan mengembalikan 404 untuk bahasa yang tidak dikenal.

</Question>
<Question title="Bagaimana cara menerjemahkan aplikasi secara otomatis dengan AI?">

Jalankan `npx intlayer fill`. Perintah ini mengisi terjemahan yang hilang menggunakan LLM pilihan Anda dengan provider dan API key Anda sendiri, dan `--git-diff` membatasi proses ke file yang diubah. Lihat [perintah fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/fill.md) dan [integrasi CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/CI_CD.md).

- [perintah fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/fill.md)
- [integrasi CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/CI_CD.md)

</Question>
<Question title="Apakah Intlayer mendukung bentuk jamak, gender dan rich text?">

Ya: [bentuk jamak (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/plurial.md), [konten berbasis gender](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/gender.md), kondisi, [penyisipan (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/markdown.md) untuk isi email, dan [formatter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/formatters.md) untuk angka, tanggal, dan mata uang.

- [bentuk jamak (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/plurial.md)
- [konten berbasis gender](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/gender.md)
- [penyisipan (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/insertion.md)
- [Konten Markdown di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/markdown.md)
- [formatter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/formatters.md)

</Question>
<Question title="Apakah saya mendapatkan autocompletion TypeScript di server?">

Ya. Intlayer menghasilkan tipe kamus Anda ke dalam `.intlayer/types/intlayer.d.ts`, sehingga key yang tidak ada menjadi error kompilasi, bukan string kosong saat runtime. Jalankan `npx intlayer test` di CI agar build gagal ketika locale yang dideklarasikan kekurangan konten.

</Question>
<Question title="Bisakah frontend dan backend berbagi konten yang sama?">

Ya, dan itulah pengaturan yang umum. `elysia-intlayer` bekerja bersama `react-intlayer`, `next-intlayer`, dan `vite-intlayer` pada konten yang dideklarasikan yang sama, sehingga label yang digunakan baik dalam respons API maupun di halaman cukup dideklarasikan sekali. Lihat [cara kerja Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/how_works_intlayer.md).

- [cara kerja Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/how_works_intlayer.md)

</Question>
<Question title="Apakah Intlayer gratis dan open source?">

Ya, di bawah lisensi Apache 2.0, termasuk penggunaan komersial. [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md) yang di-host adalah layanan berbayar opsional yang juga dapat di-[self-host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)
- [self-host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md)

</Question>

</FAQ>
