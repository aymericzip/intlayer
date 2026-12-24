---
createdAt: 2025-08-23
updatedAt: 2026-12-22
priority: 9
title: "Hono i18n - Panduan lengkap menerjemahkan aplikasi Anda"
description: "Siapkan Intlayer di Hono: deteksi locale per request dengan middleware, terjemahkan respons API, berjalan di Node, Bun, atau runtime edge."
keywords:
  - Internasionalisasi
  - Dokumentasi
  - Intlayer
  - Hono
  - JavaScript
  - Backend
slugs:
  - doc
  - environment
  - hono
applicationTemplate: https://github.com/aymericzip/intlayer-hono-template
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Gunakan aturan konten sebagai ganti `contentDir` dan `compiler.output`"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Perbarui penggunaan API useIntlayer Solid ke akses properti langsung"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Tambahkan perintah init"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Terjemahkan situs web backend Hono Anda menggunakan Intlayer

`hono-intlayer` adalah middleware internasionalisasi (i18n) yang kuat untuk aplikasi Hono, dirancang untuk membuat layanan backend Anda dapat diakses secara global dengan menyediakan respons yang dilokalkan berdasarkan preferensi klien.

## Kasus Penggunaan Praktis

- **Menampilkan Kesalahan Backend dalam Bahasa Pengguna**: Saat terjadi kesalahan, menampilkan pesan dalam bahasa asli pengguna akan meningkatkan pemahaman dan mengurangi rasa frustrasi. Ini sangat berguna untuk pesan kesalahan dinamis yang mungkin ditampilkan di komponen front-end seperti toast atau modal.

- **Mengambil Konten Multibahasa**: Untuk aplikasi yang menarik konten dari database, internasionalisasi memastikan bahwa Anda dapat menyajikan konten ini dalam berbagai bahasa. Ini sangat penting untuk platform seperti situs e-commerce atau sistem manajemen konten yang perlu menampilkan deskripsi produk, artikel, dan konten lainnya dalam bahasa yang disukai oleh pengguna.

- **Mengirim Email Multibahasa**: Baik itu email transaksional, kampanye pemasaran, atau notifikasi, mengirim email dalam bahasa penerima dapat meningkatkan keterlibatan dan efektivitas secara signifikan.

- **Notifikasi Push Multibahasa**: Untuk aplikasi seluler, mengirim notifikasi push dalam bahasa pilihan pengguna dapat meningkatkan interaksi dan retensi. Sentuhan personal ini dapat membuat notifikasi terasa lebih relevan dan dapat ditindaklanjuti.

- **Komunikasi Lainnya**: Segala bentuk komunikasi dari backend, seperti pesan SMS, peringatan sistem, atau pembaruan antarmuka pengguna, mendapatkan keuntungan dari penggunaan bahasa pengguna, memastikan kejelasan dan meningkatkan pengalaman pengguna secara keseluruhan.

Dengan menginternasionalisasi backend, aplikasi Anda tidak hanya menghormati perbedaan budaya tetapi juga selaras dengan kebutuhan pasar global, menjadikannya langkah kunci dalam menskalakan layanan Anda ke seluruh dunia.

## Memulai

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-hono-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

Lihat [Application Template](https://github.com/aymericzip/intlayer-hono-template) di GitHub.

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

Perintah ini mendeteksi Hono dan package manager Anda, lalu:

- menginstal paket Intlayer
- membuat file konfigurasi `intlayer.config.ts`
- menambahkan tipe Intlayer ke `tsconfig.json` dan `.intlayer` ke `.gitignore`
- mendaftarkan middleware Intlayer di file entry server Anda (`app.use("*", intlayer())`)
- mendaftarkan plugin lint dan Prettier dari Intlayer jika proyek Anda memakai ESLint, oxlint, atau Prettier

Dengan `--interactive`, perintah ini juga menanyakan bagaimana Anda mendeklarasikan konten, lalu memungkinkan Anda menambahkan tool opsional: terjemahan AI, workflow GitHub Actions, skill untuk agent, server MCP, ekstensi VS Code, dan Studio.

> Agent AI dan job CI tidak dapat menjawab prompt: jalankan `npx intlayer init` tanpa `--interactive`.

Perintah ini melewati apa yang sudah disiapkan, jadi aman untuk dijalankan ulang. Lihat [referensi perintah `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/init.md) untuk semua opsi dan sub-perintah.

- [Referensi perintah `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/init.md)

Jika Anda menjalankan `init`, instalasi dan penyiapan di bawah sudah selesai: periksa file yang dihasilkan dan tambahkan locale Anda di `intlayer.config.ts`.

### Instalasi

Instal paket dengan package manager Anda:

```bash packageManager="npm"
npm install intlayer hono-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer hono-intlayer
```

```bash packageManager="yarn"
yarn add intlayer hono-intlayer
```

```bash packageManager="bun"
bun add intlayer hono-intlayer
```

### Penyiapan

Konfigurasikan pengaturan internasionalisasi dengan membuat `intlayer.config.ts` di root proyek Anda:

```typescript fileName="intlayer.config.ts"  codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH_MEXICO,
      Locales.SPANISH_SPAIN,
      Locales.INDONESIAN,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

### Deklarasikan Konten Anda

Buat dan kelola deklarasi konten Anda untuk menyimpan terjemahan:

```typescript fileName="src/index.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
import { t, type Dictionary } from "intlayer";

const indexContent = {
  key: "index",
  content: {
    exampleOfContent: t({
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      id: "Contoh konten yang dikembalikan dalam Bahasa Indonesia",
    }),
  },
} satisfies Dictionary;

export default indexContent;
```

```javascript fileName="src/index.content.cjs" codeFormat="commonjs"
const { t } = require("intlayer");

/** @type {import('intlayer').Dictionary} */
const indexContent = {
  key: "index",
  content: {
    exampleOfContent: t({
      id: "Contoh konten yang dikembalikan dalam bahasa Indonesia",
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      "es-ES": "Ejemplo de contenido devuelto en español (España)",
      "es-MX": "Ejemplo de contenido devuelto en español (México)",
    }),
  },
};

module.exports = indexContent;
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
        "es-ES": "Ejemplo de contenido devuelto en español (España)",
        "es-MX": "Ejemplo de contenido devuelto en español (México)"
      }
    }
  }
}
```

> Deklarasi konten Anda dapat didefinisikan di mana saja dalam aplikasi: semua file `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` proyek dibaca. Untuk membatasi di mana file tersebut dicari, gunakan [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md).

> Untuk detail lebih lanjut, lihat [dokumentasi deklarasi konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md).

- [dokumentasi deklarasi konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md)

### Penyiapan Aplikasi Hono

Siapkan aplikasi Hono Anda untuk menggunakan `hono-intlayer`:

```typescript fileName="src/index.ts" codeFormat="typescript"
import { Hono } from "hono";
import { intlayer, t, getDictionary, getIntlayer } from "hono-intlayer";
import dictionaryExample from "./index.content";

const app = new Hono();

// Muat handler permintaan internasionalisasi
app.use("*", intlayer());

// Rute
app.get("/t_example", (c) => {
  return c.text(
    t({
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      id: "Contoh konten yang dikembalikan dalam Bahasa Indonesia",
    })
  );
});

app.get("/getIntlayer_example", (c) => {
  return c.json(getIntlayer("index").exampleOfContent);
});

app.get("/getDictionary_example", (c) => {
  return c.json(getDictionary(dictionaryExample).exampleOfContent);
});

export default app;
```

### Deploy ke produksi

Middleware membangun kamus saat server dimulai, dan permintaan pertama akan menunggu jika kamus belum ada. Sertakan file deklarasi konten Anda (`.content.*`) bersama server.

> Pada sistem file read-only, seperti container yang diperketat keamanannya (hardened), kamus dibangun di memori setiap kali dimulai. Untuk melewati langkah ini, jalankan `npx intlayer build` saat membangun image dan salin direktori `.intlayer` ke dalamnya.

### Kompatibilitas

`hono-intlayer` sepenuhnya kompatibel dengan:

- [`react-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/react-intlayer/exports.md)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/next-intlayer/exports.md)
- [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/vite-intlayer/exports.md)

Ini juga berfungsi mulus dengan solusi internasionalisasi apa pun di berbagai lingkungan, termasuk browser dan permintaan API. Anda dapat menyesuaikan middleware untuk mendeteksi locale melalui header atau cookie:

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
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

Secara default, `hono-intlayer` akan menginterpretasikan header `Accept-Language` untuk menentukan bahasa pilihan klien.

> Untuk informasi lebih lanjut tentang konfigurasi dan topik lanjutan, kunjungi [dokumentasi kami](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md).

- [Konfigurasi Intlayer (intlayer.config.ts)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)

### Konfigurasikan TypeScript

`hono-intlayer` memanfaatkan kemampuan TypeScript yang kuat untuk meningkatkan proses internasionalisasi. Pengetikan statis TypeScript memastikan bahwa setiap kunci terjemahan diperhitungkan, mengurangi risiko terjemahan yang hilang dan meningkatkan pemeliharaan.

<Columns>
  <Column>

![Autocompletion](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)

  </Column>
  <Column>

![Translation error](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

  </Column>
</Columns>

Pastikan tipe yang dibuat secara otomatis (secara default di ./types/intlayer.d.ts) disertakan dalam file tsconfig.json Anda.

```json5 fileName="tsconfig.json"
{
  // ... Konfigurasi TypeScript Anda yang sudah ada
  "include": [
    // ... Konfigurasi TypeScript Anda yang sudah ada
    ".intlayer/**/*.ts", // Sertakan tipe yang dibuat secara otomatis
  ],
}
```

### Ekstensi VS Code

Untuk meningkatkan pengalaman pengembangan Anda dengan Intlayer, Anda dapat menginstal **Ekstensi VS Code Intlayer** resmi.

- [Instal dari VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Ekstensi ini menyediakan:

- **Autocompletion** untuk kunci terjemahan.
- **Deteksi kesalahan waktu nyata** untuk terjemahan yang hilang.
- **Pratinjau sebaris** konten terjemahan.
- **Tindakan cepat** untuk membuat dan memperbarui terjemahan dengan mudah.

Untuk detail lebih lanjut tentang cara menggunakan ekstensi, lihat [dokumentasi Ekstensi VS Code Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md).

- [dokumentasi Ekstensi VS Code Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)

### Konfigurasi Git

Disarankan untuk mengabaikan file yang dibuat oleh Intlayer. Ini memungkinkan Anda menghindari komitmen file-file tersebut ke repositori Git Anda.

Untuk melakukan ini, Anda dapat menambahkan instruksi berikut ke file `.gitignore` Anda:

```plaintext fileName=".gitignore"
# Abaikan file yang dibuat oleh Intlayer
.intlayer
```

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apa saja solusi berbeda yang tersedia untuk menginternasionalkan aplikasi Hono?">

Hono tidak memiliki lapisan i18n bawaan, jadi pilihannya adalah pustaka umum seperti `i18next` yang dihubungkan secara manual ke middleware, atau `Intlayer` melalui `hono-intlayer`, yang mendaftarkan middleware untuk Anda, menyelesaikan locale per request, dan berbagi konten deklarasi yang sama dengan frontend Anda.

Alasan menginternasionalkan backend adalah karena sebagian besar teks yang dibaca pengguna tidak pernah melewati frontend: pesan kesalahan API, email transaksional, notifikasi push, SMS, dan ekspor PDF. Semua ini memerlukan bahasa penerima, yang diselesaikan per permintaan daripada per sesi.

Lihat [mengapa Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/interest_of_intlayer.md).

- [mengapa Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/interest_of_intlayer.md)

</Question>
<Question title="Berapa banyak i18n menambah ukuran bundle server Hono saya?">

Sangat sedikit. Kamus dikompilasi lebih awal (ahead of time) dan hanya locale yang Anda deklarasikan yang disertakan, sehingga tidak ada pemuatan katalog saat boot dan tidak ada pembacaan file di jalur request. Hal ini paling penting pada deployment serverless dan edge, di mana ukuran bundle menentukan waktu cold start. Lihat [optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md).

- [optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md)

</Question>
<Question title="Bisakah saya bermigrasi dari `i18next` tanpa menulis ulang handler saya?">

Ya, dan ada dua jalur. Anda dapat memigrasikan konten secara bertahap dengan [panduan migrasi i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_i18next_to_intlayer.md). Atau Anda dapat mempertahankan API Anda saat ini sepenuhnya: [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md) menyediakan API yang persis sama dengan `i18next`, tetapi dilayani oleh kamus Intlayer, sehingga hanya import yang berubah dan kode handler tidak.

- [panduan migrasi i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_i18next_to_intlayer.md)
- [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md)

</Question>
<Question title="Bisakah saya menyimpan file terjemahan JSON yang sudah ada?">

Ya. Plugin [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md) menjaga file `/messages/{locale}/{namespace}.json` Anda sebagai sumber kebenaran dan menghasilkan kamus Intlayer darinya, di kedua arah. Plugin [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-po.md) melakukan hal yang sama untuk katalog gettext, dan [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md) memungkinkan Anda membagi konten berdasarkan bahasa daripada mengelompokkan locale dalam satu file.

- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-po.md)
- [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md)

</Question>
<Question title="Apakah saya harus memindahkan konten saya key by key?">

Tidak. Jalankan `npx intlayer extract` dan Intlayer membaca file sumber Anda, mengeluarkan string yang dihadapi pengguna, dan menulis file `.content` di sebelah masing-masing, sehingga Anda meninjau diff alih-alih menyalin string ke dalam katalog satu per satu. Lihat [perintah extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md).

- [perintah extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md)

Di sisi frontend dari proyek yang sama, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md) melangkah lebih jauh dan menghasilkan kamus saat build time dari sumber JSX, TSX, Vue, atau Svelte Anda, sehingga kedua bagian aplikasi berbagi satu lapisan konten tanpa kunci yang dikelola secara manual.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md)

</Question>
<Question title="Apa tooling editor dan agen AI yang tersedia?">

Lima bagian, semuanya opsional:

- **[Ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)**: lompat dari kunci `useIntlayer` ke file konten yang mendeklarasikannya, ekstrak konten dari komponen, dan jalankan build, fill, test, push dan pull dari command palette atau tab Intlayer khusus.
- **[Server LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)**: kemampuan yang sama di editor apa pun yang mendukung LSP, dengan go to definition, find all references, hover preview nilai terjemahan, autocompletion kunci dan field, serta peringatan ketika sebuah kunci tidak dideklarasikan di mana pun. Server ini juga menyelesaikan panggilan `i18next`, `react-i18next`, `next-intl` dan `use-intl`, yang membantu selama migrasi.
- **[Server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)**: mengekspos dokumentasi Intlayer dan CLI ke Cursor, VS Code, Claude Desktop, Claude Code dan ChatGPT, sehingga asisten menjawab dari dokumentasi terkini alih-alih menebak, dan dapat menjalankan perintah seperti `intlayer fill` sendiri.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)**: keahlian terfokus seperti `intlayer-config`, `intlayer-cli` dan `intlayer-content`, ditambah satu per framework, yang mengajarkan agen konfigurasi routing Anda dan tipe node konten.
- **[Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/eslint.md)**: `no-raw-text` menandai string hardcoded, dengan aturan tambahan untuk kunci kamus statis dan konten yang tidak digunakan.

</Question>
<Question title="Bagaimana Intlayer mengetahui bahasa yang digunakan untuk menjawab?">

Secara default `hono-intlayer` membaca header `Accept-Language` dari request yang masuk dan memilih locale terdekat yang dideklarasikan, dengan fallback ke locale default Anda. Anda dapat mengubah sumbernya dengan `routing.storage`, misalnya header kustom atau cookie yang diatur oleh frontend Anda, sehingga API menjawab dalam bahasa yang benar-benar dipilih pengguna, bukan bahasa yang diiklankan oleh browsernya. Lihat [referensi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md).

- [referensi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)

</Question>
<Question title="Apakah locale diisolasi per request?">

Ya. Middleware membatasi locale aktif pada request, sehingga dua request bersamaan dalam bahasa berbeda tidak pernah membaca locale satu sama lain. Itulah yang membuat `t()` dan `getIntlayer()` aman dipanggil dari sebuah service tanpa meneruskan argumen locale melalui setiap fungsi.

</Question>
<Question title="Bagaimana cara mengirim email transaksional dalam bahasa penerima?">

Deklarasikan konten email di file konten seperti konten lainnya, lalu ambil dengan `getIntlayer` untuk locale penerima yang tersimpan alih-alih locale request. Ini penting untuk job dan antrean (queue), di mana bahasa dimiliki oleh data pengguna dan tidak ada request masuk untuk dibaca header-nya.

</Question>
<Question title="Bagaimana cara melokalkan pesan error API?">

Bungkus pesan dengan `t()` di titik tempat error dibuat. Locale request yang aktif akan menyelesaikannya, sehingga klien menerima pesan yang dapat langsung ditampilkan, dan frontend Anda tidak memerlukan katalog kode error paralel.

</Question>
<Question title="Apakah ini berfungsi di runtime edge seperti Cloudflare Workers, Deno, atau Bun?">

Hono menargetkan semuanya, dan Intlayer mengambil konten dari kamus yang dikompilasi saat build time alih-alih membaca file katalog dari disk saat runtime, yang biasanya menjadi penyebab kegagalan di runtime edge. Biarkan `dictionary.importMode` pada nilai default-nya `"static"` agar konten dibundel bersama worker.

</Question>
<Question title="Bagaimana cara menerjemahkan konten backend secara otomatis dengan AI?">

Jalankan `npx intlayer fill`, yang mengisi terjemahan yang hilang dengan LLM pilihan Anda menggunakan provider dan kunci API Anda sendiri. Tambahkan `--git-diff` untuk hanya menerjemahkan konten yang berubah di branch. Lihat [perintah fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/fill.md) dan [integrasi CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/CI_CD.md).

- [perintah fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/fill.md)
- [integrasi CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/CI_CD.md)

</Question>
<Question title="Apakah Intlayer mendukung bentuk jamak, gender, dan nilai interpolasi di server?">

Ya: [bentuk jamak](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/plurial.md), [konten berbasis gender](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/gender.md), kondisi, [insertion](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/insertion.md) untuk nilai interpolasi, [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/markdown.md) untuk isi email, dan [formatter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/formatters.md) untuk angka, tanggal, dan mata uang.

- [bentuk jamak](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/plurial.md)
- [konten berbasis gender](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/gender.md)
- [insertion](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/markdown.md)
- [formatter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/formatters.md)

</Question>
<Question title="Apakah saya mendapatkan autocompletion TypeScript di server?">

Ya. Intlayer menghasilkan tipe kamus Anda ke `./types/intlayer.d.ts`, sehingga kunci yang tidak ada menjadi error kompilasi, bukan string kosong saat runtime. Jalankan `npx intlayer test` di CI untuk menggagalkan build ketika sebuah locale yang dideklarasikan kekurangan konten.

</Question>
<Question title="Bisakah frontend dan backend berbagi konten yang sama?">

Ya, dan itulah pengaturan yang umum. `hono-intlayer` bekerja bersama `react-intlayer`, `next-intlayer` dan `vite-intlayer` pada konten yang dideklarasikan yang sama, sehingga label yang digunakan baik dalam respons API maupun di halaman hanya dideklarasikan sekali. Lihat [cara kerja Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/how_works_intlayer.md).

- [cara kerja Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/how_works_intlayer.md)

</Question>
<Question title="Apakah Intlayer gratis dan open source?">

Ya, di bawah lisensi Apache 2.0, termasuk untuk penggunaan komersial. [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md) yang di-host adalah layanan berbayar opsional yang juga dapat [di-host sendiri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)
- [di-host sendiri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md)

</Question>

</FAQ>
