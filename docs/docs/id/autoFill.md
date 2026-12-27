---
createdAt: 2025-03-13
updatedAt: 2026-12-26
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
    changes: "Menambahkan konfigurasi global. Menambahkan variabel `{{fileName}}`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Terjemahan File Deklarasi Isi Konten

Isi otomatis file deklarasi konten di CI Anda untuk mempercepat pengembangan.

![Perintah npx intlayer fill menerjemahkan judul ke bahasa Inggris, Prancis, dan Spanyol](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

## Memahami perilaku

Perintah `fill` memiliki dua mode, diatur dengan `--mode`:

- **Complete** (default): hanya mengisi konten yang hilang di setiap locale, pada file saat ini atau file yang Anda tentukan. Terjemahan yang sudah ada dilewati.
- **Review**: mengisi **semua** konten di setiap locale, pada file saat ini atau file yang Anda tentukan.

Perintah `fill` memproses file deklarasi konten lokal Anda, bukan konten jarak jauh Studio, yang mengelola terjemahannya sendiri.
File pesan yang dibaca melalui [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) (next-intl, i18next, vue-i18n, react-intl, Lingui…) juga diisi, dalam formatnya sendiri.

File yang dihasilkan di samping deklarasi konten memiliki `filled` di metadata kamusnya. Intlayer tidak menerjemahkan file seperti itu lagi.

Intlayer membaca instruksi autofill dengan urutan berikut:

- Dari `.content.{ts|js|json}` Anda → instruksi `fill`
- Dari file konfigurasi Anda `intlayer.config.ts` → `fill` dari aturan konten file tersebut
- Akan diatur ke `true` secara default sebaliknya

Untuk file deklarasi konten per locale, setiap locale lain ditulis di sebelahnya: `example.en.content.ts` menghasilkan `example.fr.content.json`, `example.es.content.json`…

## Perilaku Default

`fill` bernilai `true` secara default: `intlayer fill` menulis terjemahan ke file konten itu sendiri, kecuali aturan kontennya mengirimnya ke tempat lain. Anda dapat mengubahnya:

### Opsi Konfigurasi Global

1. **`fill: true` (default)** - Secara otomatis mengisi semua locale dan mengedit file saat ini
2. **`fill: false`** - Menonaktifkan isi otomatis untuk file konten ini
3. **`fill: "./relative/path/to/file"`** - Tulis ke file ini, path dihitung dari file saat ini, yang tidak diubah
4. **`fill: "/absolute/path/to/file"`** - Tulis ke file ini, path dihitung dari root proyek (`baseDir` di `intlayer.config.ts`)
5. **`fill: "C:\\absolute\\path\\to\\file"`** - Tulis ke path absolut sistem operasi Anda ini, di dalam proyek
6. **`fill: { [key in Locales]?: string }`** - Membuat/memperbarui file yang ditentukan untuk setiap locale

### Perubahan Perilaku di v7

Pada v7, `autoFill` diganti namanya menjadi `fill` dan perilakunya berubah:

- **`fill: true`** - Menulis ulang file saat ini dengan konten yang diisi untuk semua locale
- **`fill: "path/to/file"`** - Mengisi file yang ditentukan tanpa memodifikasi file saat ini
- **`fill: false`** - Menonaktifkan isi otomatis sepenuhnya

Dengan sebuah path, file deklarasi konten membentuk hubungan _master-slave_: file utama (master) adalah sumber kebenaran. Setelah memperbaruinya, jalankan `intlayer fill` untuk menerapkan perubahan ke file turunan (yang diisi).

### Kustomisasi Per-Locale

Anda juga dapat menyesuaikan perilaku untuk setiap locale dengan menggunakan sebuah objek:

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // Disarankan: mencegah error tipe "Property 'pl' is missing" pada t()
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

export default config;
```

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

File di atas adalah [file deklarasi konten per-locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md) yang menggunakan instruksi `fill`.

- [file deklarasi konten per-locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md)

Jalankan:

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
  "$schema": "https://intlayer.org/schema.json",
  "key": "example",
  "content": {
    "contentExample": {
      "$t": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
  "filled": true,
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

Field `fill` juga mendukung path absolut, dihitung dari root proyek (`baseDir`).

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
  fill: "./{{fileName}}.{{locale}}.content.json",
  content: {
    // Konten Anda
  },
};
```

Ini akan menghasilkan:

- `./index.fr.content.json`
- `./index.es.content.json`

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bisakah Intlayer menerjemahkan otomatis file JSON next-intl atau i18next dengan AI?">

Bisa. Deklarasikan file tersebut dengan [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md), lalu jalankan `npx intlayer fill`. Command ini menulis terjemahan yang belum ada dalam format library tersebut dan mempertahankan yang sudah ada.

```ts fileName="intlayer.config.ts"
content: {
  format: "i18next",
  content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},
```

</Question>

<Question title="Apakah intlayer fill menimpa terjemahan saya yang sudah ada?">

Secara default tidak. Mode `complete` hanya mengisi yang belum ada di setiap locale dan melewati terjemahan yang sudah ada. Gunakan `--mode review` jika Anda ingin AI memeriksa lagi seluruh konten setiap locale. Untuk melindungi satu file sepenuhnya, atur `fill: false` di content declaration-nya, atau atur di content rule yang mencakup file tersebut.

</Question>

<Question title="Mengapa intlayer fill melewati salah satu content file saya?">

Periksa tiga hal. File tersebut, atau content rule-nya, mungkin mengatur `fill: false`. File yang dihasilkan oleh run sebelumnya memiliki `filled: true` di metadata-nya, dan Intlayer tidak menerjemahkannya lagi, jadi edit file sumbernya. Terakhir, command ini hanya membaca file deklarasi lokal: konten yang dikelola di Studio punya workflow terjemahan sendiri.

</Question>

</FAQ>
