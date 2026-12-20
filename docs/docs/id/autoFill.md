---
createdAt: 2025-03-13
updatedAt: 2026-12-20
priority: 8
title: "Auto Fill: terjemahkan konten yang hilang otomatis"
description: "Gunakan auto fill Intlayer untuk membuat terjemahan yang hilang dari locale sumber dan menuliskannya ke file konten yang tepat."
keywords:
  - Isi Otomatis
  - Otomatisasi Konten
  - Konten Dinamis
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - auto-fill
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`dictionary.fill` diganti dengan `fill` aturan konten. File pesan (next-intl, i18next…) juga diisi"
  - version: 7.0.0
    date: 2025-10-23
    changes: "Mengganti nama `autoFill` menjadi `fill` dan memperbarui perilaku"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Menambahkan konfigurasi global"
  - version: 6.0.0
    date: 2025-09-17
    changes: "Menambahkan variabel `{{fileName}}`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Terjemahan File Deklarasi Isi Konten

**File deklarasi isi otomatis** dalam CI Anda adalah cara untuk mempercepat alur kerja pengembangan Anda.

## Memahami perilaku

Perintah `fill` mencakup dua mode:

- **Complete**: Secara otomatis mengisi semua konten yang hilang untuk setiap locale dan mengedit file saat ini, atau file lain jika ditentukan. Artinya, mode complete akan melewatkan penerjemahan konten yang sudah ada, jika sudah diterjemahkan.
- **Review**: Secara otomatis mengisi **semua** konten untuk setiap locale dan menghasilkan untuk file tertentu, atau file lain jika ditentukan.

Perintah will akan memproses semua file deklarasi konten locale Anda. Artinya, tidak akan memproses konten jarak jauh dari Studio. Studio mencakup manajemen terjemahan sendiri.
File pesan yang dibaca melalui [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) (next-intl, i18next, vue-i18n, react-intl, Lingui…) juga diisi, dalam formatnya sendiri.

File yang baru dihasilkan mencakup instruksi `filled` sebagai metadata kamus. Instruksi ini akan digunakan oleh Intlayer untuk mengetahui apakah file telah diisi secara otomatis atau tidak, dan melewati file ini dari penerjemahan lagi jika ada.

Intlayer juga akan mempertimbangkan instruksi berikut untuk pengisian otomatis:

- Dari `.content.{ts|js|json}` Anda → instruksi `fill`
- Dari file konfigurasi Anda `intlayer.config.ts` → `fill` dari aturan konten file tersebut
- Akan diatur ke `true` secara default sebaliknya

Untuk file deklarasi konten per locale, setiap locale lain ditulis di sebelahnya: `example.en.content.ts` menghasilkan `example.fr.content.json`, `example.es.content.json`…

## Perilaku Default

Secara default, `fill` diatur ke `true` secara global, yang berarti Intlayer akan secara otomatis mengisi semua file konten dan mengedit file itu sendiri. Perilaku ini dapat disesuaikan dengan beberapa cara:

### Opsi Konfigurasi Global

1. **`fill: true` (default)** - Secara otomatis mengisi semua locale dan mengedit file saat ini
2. **`fill: false`** - Menonaktifkan isi otomatis untuk file konten ini
3. **`fill: "path/to/file"`** - Membuat/memperbarui file yang ditentukan tanpa mengedit file saat ini
4. **`fill: { [key in Locales]?: string }`** - Membuat/memperbarui file yang ditentukan untuk setiap locale

### Perubahan Perilaku di v7

Pada v7, perilaku perintah `fill` telah diperbarui:

- **`fill: true`** - Menulis ulang file saat ini dengan konten yang diisi untuk semua locale
- **`fill: "path/to/file"`** - Mengisi file yang ditentukan tanpa memodifikasi file saat ini
- **`fill: false`** - Menonaktifkan isi otomatis sepenuhnya

Saat menggunakan opsi path untuk menulis ke file lain, mekanisme isi bekerja melalui hubungan _master-slave_ antara file deklarasi konten. File utama (master) berfungsi sebagai sumber kebenaran, dan ketika diperbarui, Intlayer akan secara otomatis menerapkan perubahan tersebut ke file deklarasi turunan (yang diisi) yang ditentukan oleh path.

### Kustomisasi Per-Locale

Anda juga dapat menyesuaikan perilaku untuk setiap locale dengan menggunakan sebuah objek:

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // Disarankan untuk menghindari Property 'pl' hilang dalam tipe '{ en: string; xxx } pada fungsi t Anda jika
  },
  content: {
    content: "**/*.content.*",
    fill: {
      en: true, // Isi dan edit file saat ini untuk bahasa Inggris
      fr: "./translations/fr.json", // Buat file terpisah untuk bahasa Prancis
      pl: false, // Nonaktifkan fill untuk bahasa Polandia
    },
  },
};
```

Ini memungkinkan Anda memiliki perilaku isi yang berbeda untuk berbagai locale dalam proyek yang sama.

```ts fileName="src/components/example/example.content.ts"
import { Locales, type Dictionary } from "intlayer";

const exampleContent = {
  key: "example",
  locale: Locales.ENGLISH,
  fill: "./example.content.json",
  content: {
    contentExample: "Ini adalah contoh konten",
  },
} satisfies Dictionary;

export default exampleContent;
```

Berikut adalah [file deklarasi konten per-locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md) yang menggunakan instruksi `fill`.

- [file deklarasi konten per-locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md)

Kemudian, ketika Anda menjalankan perintah berikut:

```bash packageManager="npm"
npx intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="yarn"
yarn intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="pnpm"
pnpm intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="bun"
bun x intlayer fill --file 'src/components/example/example.content.ts'
```

Intlayer akan secara otomatis menghasilkan file deklarasi turunan di `src/components/example/example.content.json`, mengisi semua locale yang belum dideklarasikan di file utama.

```json5 fileName="src/components/example/example.content.json"
{
  "key": "example",
  "content": {
    "contentExample": {
      "nodeType": "translation",
      "translation": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
}
```

Setelah itu, kedua file deklarasi akan digabungkan menjadi satu kamus, yang dapat diakses menggunakan hook standar `useIntlayer("example")` (react) / composable (vue).

## Konfigurasi Global

Ke mana terjemahan ditulis diatur dengan field `fill` dari [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) di `intlayer.config.ts`. `fill: true` adalah default, dan `fill: false` menonaktifkan fill.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH, Locales.FRENCH],
  },
  content: [
    {
      // Semua file .content: terjemahan ditulis ke file lain
      content: "**/*.content.*",
      fill: ({ fileName }) => `./${fileName}Filled.content.ts`,
    },
    {
      // File pesan sebuah library: satu file per locale
      format: "i18next",
      content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
    },
    {
      // Sumber read-only, terjemahan di folder lain
      content: ({ key }) => `/vendor/en/${key}.json`,
      readOnly: true,
      fill: {
        fr: ({ key }) => `/locales/fr/${key}.json`,
        es: false, // Tanpa bahasa Spanyol
      },
    },
  ],
};

export default config;
```

Terjemahan ditulis, dengan urutan ini, ke `fill` file konten, `fill` aturannya, `content` aturan jika bergantung pada `{{locale}}`, jika tidak ke file yang sama.

## Format File Autofilled

Format yang direkomendasikan untuk file deklarasi yang diisi otomatis adalah **JSON**, yang membantu menghindari kendala format. Namun, Intlayer juga mendukung format `.ts`, `.js`, `.mjs`, `.cjs`, dan format lainnya.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "./example.filled.content.ts",
  content: {
    // Konten Anda
  },
};
```

Ini akan menghasilkan file di:

```
src/components/example/example.filled.content.ts
```

> Proses pembuatan file `.js`, `.ts`, dan file serupa bekerja sebagai berikut:
>
> - Jika file sudah ada, Intlayer akan memparsenya menggunakan AST (Abstract Syntax Tree) untuk menemukan setiap field dan menyisipkan terjemahan yang hilang.
> - Jika file tidak ada, Intlayer akan membuatnya menggunakan template file deklarasi konten default.

## Path Absolut

Field `fill` juga mendukung path absolut.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/example.content.json",
  content: {
    // Konten Anda
  },
};
```

Ini akan menghasilkan file di:

```
/messages/example.content.json
```

## Autogenerate File Deklarasi Konten Per-Locale

Field `fill` juga mendukung pembuatan file deklarasi konten **per-locale**.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
    es: "./example.es.content.json",
  },
  content: {
    // Konten Anda
  },
};
```

Ini akan menghasilkan dua file terpisah:

- `src/components/example/example.fr.content.json`
- `src/components/example/example.es.content.json`

> Dalam kasus ini, jika objek tidak berisi semua locale, Intlayer akan melewati pembuatan locale yang tersisa.

## Filter Autofill Locale Tertentu

Menggunakan objek untuk field `fill` memungkinkan Anda menerapkan filter dan hanya menghasilkan file locale tertentu.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
  },
  content: {
    // Konten Anda
  },
};
```

Ini hanya akan menghasilkan file terjemahan bahasa Prancis.

## Variabel Path

Anda dapat menggunakan variabel di dalam path `fill` untuk secara dinamis menentukan jalur target untuk file yang dihasilkan.

**Variabel yang tersedia:**

- `{{locale}}` – Kode locale (misalnya `fr`, `es`)
- `{{fileName}}` – Nama file (misalnya `index`)
- `{{key}}` – Kunci kamus (misalnya `example`)

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/{{locale}}/{{key}}.content.json",
  content: {
    // Konten Anda
  },
};
```

Ini akan menghasilkan:

- `/messages/fr/example.content.json`
- `/messages/es/example.content.json`

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "./{{fileName}}.content.json",
  content: {
    // Konten Anda
  },
};
```

Ini akan menghasilkan:

- `./index.content.json`
- `./index.content.json`
