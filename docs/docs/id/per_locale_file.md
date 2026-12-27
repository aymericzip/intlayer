---
createdAt: 2025-04-18
updatedAt: 2026-12-26
priority: 8
title: "File deklarasi konten per locale"
description: Temukan cara mendeklarasikan konten per locale di Intlayer. Ikuti dokumentasi untuk memahami berbagai format dan kasus penggunaan.
keywords:
  - Internasionalisasi
  - Dokumentasi
  - Intlayer
  - Per-Locale
  - TypeScript
  - JavaScript
slugs:
  - doc
  - concept
  - per-locale-file
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Deklarasi Konten `Per-Locale` di Intlayer

Intlayer mendukung dua cara untuk mendeklarasikan konten multibahasa:

- Satu file dengan semua terjemahan
- Satu file per locale (format per-locale)

Ini memungkinkan:

- Migrasi mudah dari alat i18n lainnya
- Dukungan untuk alur kerja terjemahan otomatis
- Organisasi terjemahan yang jelas ke dalam file terpisah berdasarkan locale

## Satu File dengan Banyak Terjemahan

Gunakan format ini ketika:

- Iterasi cepat dalam kode.
- Integrasi mulus dengan Studio.

Set field `locale` untuk menulis satu file per bahasa:

```tsx fileName="hello-world.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```js fileName="hello-world.content.cjs" contentDeclarationFormat="commonjs"
const { t } = require("intlayer");

/** @type {import('intlayer').Dictionary} */
// kontenHelloWorld berisi terjemahan multibahasa untuk komponen
const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
};

module.exports = helloWorldContent;
```

```json5 fileName="hello-world.id.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "id", // Penting
  "content": {
    "multilingualContent": "Judul komponen saya",
  },
}
```

```json fileName="hello-world.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "en": "Title of my component",
        "es": "Título de mi componente"
      }
    }
  }
}
```

> Penting: field `locale` memberi tahu Intlayer bahasa yang diwakili file.

> Catatan: di kedua format, nama file harus cocok dengan `*.content.{ts,tsx,js,jsx,mjs,cjs,json}`. Akhiran `.[locale]` hanyalah konvensi penamaan opsional.

### Konfigurasi Global untuk File Per-Locale

Tetapkan locale default file per-bahasa di `intlayer.config.ts`:

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    locale: Locales.ENGLISH,
  },
};

export default config;
```

File per-bahasa lalu memakai bahasa Inggris secara default, termasuk file `.content` hasil perintah `extract` dan compiler. (Lihat [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md), [Extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md).)

- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md)

## Format Per-Locale

Ideal untuk:

- Anda ingin melakukan versioning atau menimpa terjemahan secara independen.
- Anda mengintegrasikan alur kerja terjemahan mesin atau manusia.

Direkomendasikan untuk sebagian besar kasus: semua terjemahan ada di satu tempat.

```tsx fileName="hello-world.en.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH, // Penting
  content: { multilingualContent: "Title of my component" },
} satisfies Dictionary;

export default helloWorldContent;
```

```tsx fileName="hello-world.es.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.SPANISH, // Penting
  content: { multilingualContent: "Título de mi componente" },
} satisfies Dictionary;

export default helloWorldContent;
```

```json5 fileName="hello-world.es.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "es", // Penting
  "content": {
    "multilingualContent": "Título de mi componente",
  },
}
```

> Paling cocok dengan editor visual Intlayer, atau saat mengelola terjemahan di kode.

## Menggabungkan Format

Kedua format bisa digabung untuk key konten yang sama. Contoh:

- Deklarasikan konten dasar Anda secara statis dalam file seperti index.content.ts.
- Tambahkan atau timpa terjemahan spesifik dalam file terpisah seperti index.fr.content.ts atau index.content.json.

Berguna ketika:

- Anda ingin mendefinisikan struktur konten awal dalam kode.
- Anda berencana untuk memperkaya atau melengkapi terjemahan nanti menggunakan Studio atau alat otomatis.

```bash codeFormat="typescript"
.
└── Components
    └── MyComponent
        ├── index.content.ts
        ├── index.content.json
        └── index.ts
```

### Contoh

File per-bahasa dan file multibahasa dengan key yang sama:

```tsx fileName="Components/MyComponent/index.content.ts"
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH,
  content: {
    multilingualContent: "Judul komponen saya",
    projectName: "Proyek saya",
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```json fileName="Components/MyComponent/index.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "fr": "Titre de mon composant",
        "es": "Título de mi componente"
      }
    }
  }
}
```

Intlayer menggabungkan file multibahasa dan per-locale secara otomatis.

```tsx fileName="Components/MyComponent/index.ts"
import { getIntlayer, Locales } from "intlayer";

const intlayer = getIntlayer("hello-world"); // Default locale adalah ENGLISH, jadi ini akan mengembalikan konten dalam bahasa ENGLISH

console.log(JSON.stringify(intlayer, null, 2));
// Hasil:
// {
//  "multilingualContent": "Judul komponen saya",
//  "projectName": "Proyek saya"
// }

const spanishContent = getIntlayer("hello-world", Locales.SPANISH);

console.log(JSON.stringify(spanishContent, null, 2));
// Hasil:
// {
//  "multilingualContent": "Título de mi componente",
//  "projectName": "Proyek saya"
// }

const frenchContent = getIntlayer("hello-world", Locales.FRENCH);

console.log(JSON.stringify(frenchContent, null, 2));
// Hasil:
// {
//  "multilingualContent": "Titre de mon composant",
//  "projectName": "Proyek saya"
// }
```

### Pembuatan Terjemahan Otomatis

Gunakan [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md) untuk mengisi terjemahan yang hilang dengan layanan pilihan Anda.

- [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apa yang terjadi jika terjemahan hilang dari salah satu file bahasa di Intlayer?">

Field yang hilang dibaca dari `defaultLocale` Anda. Untuk locale regional seperti `fr-CA`, Intlayer mencoba `fr` dulu. Untuk menghasilkan nilai yang kurang alih-alih memakai fallback, jalankan `npx intlayer fill`. Lihat [command fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/fill.md).

</Question>

<Question title="File mana yang menang ketika dua content file mendeklarasikan key dan field yang sama?">

Intlayer menggabungkan semua dictionary yang berbagi key, sehingga field yang berbeda dikombinasikan. Untuk field yang sama, dictionary dengan `priority` lebih tinggi yang menang, dan dictionary yang ditulis tangan menimpa yang diisi otomatis. Secara default, file lokal juga menimpa konten remote. Lihat [penggabungan dictionary](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md).

</Question>

</FAQ>
