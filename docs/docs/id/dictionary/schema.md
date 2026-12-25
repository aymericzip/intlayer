---
createdAt: 2026-11-25
updatedAt: 2026-12-25
priority: 8
title: "Validasi Kamus dengan Skema (Zod)"
description: "Deklarasikan skema Zod di intlayer.config.ts dan pasangkan ke kamus Anda untuk memvalidasi setiap locale saat build dan memberi tipe pada konten di editor."
keywords:
  - Skema
  - Zod
  - Validasi
  - Kamus
  - Deklarasi Konten
  - Keamanan Tipe
  - Intlayer
slugs:
  - doc
  - concept
  - content
  - schema
history:
  - version: 9.9.0
    date: 2026-11-25
    changes: "Inisialisasi dokumentasi"
author: aymericzip
---

# Validasi Kamus dengan Skema

Skema menggambarkan bentuk yang diharapkan dari konten sebuah kamus. Anda mendeklarasikannya sekali di `intlayer.config.ts`, memberinya nama, lalu memasangkan nama itu ke kamus mana pun melalui field `schema`.

Intlayer kemudian:

- **Memvalidasi** kamus untuk setiap locale saat membangun kamus, dan melaporkan setiap masalah beserta locale dan path field-nya.
- **Memberi tipe** pada konten kamus di editor Anda, sehingga field yang hilang atau salah tipe terdeteksi sebelum build.

Gunakan schema saat beberapa dictionary berbagi struktur (metadata SEO, kartu produk, entri ala Studio), atau untuk menegakkan batas yang tidak bisa diungkapkan TypeScript, seperti panjang maksimum di setiap terjemahan.

<AccordionGroup>
<Accordion header="Metadata Markdown">

Periksa field frontmatter seperti `title`, `description`, `date`, dan `tags` sebelum merender Markdown. Metadata yang salah bentuk dilaporkan saat build beserta locale dan path field-nya.

</Accordion>
<Accordion header="Metadata SEO halaman">

Validasi judul halaman, deskripsi, URL canonical, gambar sosial, dan arahan pengindeksan. Misalnya, wajibkan judul 1 sampai 60 karakter, batasi deskripsi 160, dan periksa URL. Konten locale yang tidak valid ditolak sebelum merusak rendering halaman.

</Accordion>
<Accordion header="Konten terstruktur bersama">

Pasang satu schema pada entri produk, item navigasi, atau template email. Field yang hilang atau tipe yang salah membuat dictionary tidak valid saat build, sehingga konten yang tidak konsisten tidak masuk ke aplikasi.

</Accordion>
</AccordionGroup>

<Steps>
<Step number={1} title="Deklarasikan skema di konfigurasi">

Instal [Zod](https://zod.dev):

```bash packageManager="npm"
npm install zod --save-dev
```

```bash packageManager="pnpm"
pnpm add zod --save-dev
```

```bash packageManager="yarn"
yarn add zod --dev
```

```bash packageManager="bun"
bun add zod --dev
```

Lalu deklarasikan skema Anda di bawah key `schemas`. Setiap key adalah nama yang akan Anda rujuk dari kamus Anda.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";
import { z } from "zod";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  schemas: {
    "seo-metadata": z.object({
      title: z.string().min(10).max(60),
      description: z.string().min(50).max(160),
    }),
    "product-card": z.object({
      name: z.string(),
      price: z.number().positive(),
      tags: z.array(z.string()),
    }),
  },
};

export default config;
```

</Step>
<Step number={2} title="Pasangkan skema ke kamus">

Isi field `schema` sebuah kamus dengan salah satu nama yang dideklarasikan di konfigurasi.

```typescript fileName="src/about/aboutMetadata.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const aboutMetadataContent = {
  key: "about-metadata",
  schema: "seo-metadata",
  content: {
    title: t({
      en: "About us | Our story",
      fr: "À propos | Notre histoire",
      es: "Sobre nosotros | Nuestra historia",
    }),
    description: t({
      en: "Discover the team, the mission and the values behind our product.",
      fr: "Découvrez l'équipe, la mission et les valeurs derrière notre produit.",
      es: "Descubre el equipo, la misión y los valores detrás de nuestro producto.",
    }),
  },
} satisfies Dictionary<undefined, "seo-metadata">;

export default aboutMetadataContent;
```

```json5 fileName="src/about/aboutMetadata.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "about-metadata",
  "schema": "seo-metadata",
  "content": {
    "title": {
      "$t": {
        "en": "About us | Our story",
        "fr": "À propos | Notre histoire",
        "es": "Sobre nosotros | Nuestra historia",
      },
    },
    "description": {
      "$t": {
        "en": "Discover the team, the mission and the values behind our product.",
        "fr": "Découvrez l'équipe, la mission et les valeurs derrière notre produit.",
        "es": "Descubre el equipo, la misión y los valores detrás de nuestro producto.",
      },
    },
  },
}
```

Skema yang sama dapat dipasangkan ke sebanyak mungkin kamus yang Anda perlukan.

</Step>
<Step number={3} title="Jalankan build dan baca laporannya">

Validasi berjalan setiap kali Intlayer membangun dictionary: dengan `npx intlayer build`, atau lewat plugin bundler Anda di mode dev dan build. Terjemahan yang melanggar dicatat beserta locale, path field, dan pesan Zod:

```bash
[intlayer] Local dictionary about-metadata has invalid content according to schema seo-metadata for locale French (fr) - src/about/aboutMetadata.content.ts
[intlayer] ✗ Error: about-metadata - French (fr) - title: Too big: expected string to have <=60 characters
```

Perintah `intlayer build` yang dijalankan sekali akan gagal jika skema tidak dikenal atau validasi gagal. Dalam mode watch, Intlayer mengecualikan kamus yang tidak valid hingga isinya diperbaiki.

</Step>
</Steps>

## Memberi tipe pada konten dari skema

Parameter generik `Dictionary` menentukan seberapa ketat TypeScript memeriksa sebuah kamus:

| Deklarasi                                               | Field `schema`                                     | Field `content`                          |
| ------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------- |
| `satisfies Dictionary`                                  | Autocomplete, nama yang tidak dikenal adalah error | Tidak diperiksa oleh TypeScript          |
| `satisfies Dictionary<undefined, "seo-metadata">`       | Harus `"seo-metadata"`                             | Bertipe dari skema                       |
| `satisfies Dictionary<{ cta: string }, "seo-metadata">` | Harus `"seo-metadata"`                             | Bertipe dari skema dan tipe Anda sendiri |

Dengan skema bertipe, setiap field menerima nilai biasa atau node konten yang menghasilkan nilai tersebut, sehingga `t()` tetap diperbolehkan:

```typescript fileName="src/product/productCard.content.ts"
import { t, type Dictionary } from "intlayer";

const productCardContent = {
  key: "product-card",
  schema: "product-card",
  content: {
    name: t({ en: "Running shoes", fr: "Chaussures de course" }),
    price: "89", // ❌ Type 'string' is not assignable to type 'number'
    tags: ["sport", "outdoor"],
  },
} satisfies Dictionary<undefined, "product-card">;

export default productCardContent;
```

> Intlayer menghasilkan tipe-tipe ini dari skema Zod Anda di `.intlayer/types` setiap kali membangun kamus. Hanya bentuknya yang diberi tipe: batasan seperti `.min()`, `.max()`, atau `.regex()` diperiksa saat build.

## Apa yang divalidasi

Intlayer me-resolve konten untuk setiap locale di `internationalization.locales`, lalu memvalidasinya. Jadi schema menjelaskan nilai akhir sebuah field (`title: string`), bukan node `t()`.

- **Terjemahan yang hilang**: dengan `strictMode` default, terjemahan yang hilang akan fallback ke locale default sebelum validasi. Dengan `strictMode: "strict"`, terjemahan yang hilang membuat field wajib gagal.
- **Node konten lainnya**: `enu()`, `plural()`, `cond()`, `gender()`, `select()` dan `insert()` di-resolve menjadi fungsi, sedangkan `md()` atau `html()` menjadi node. Deklarasikan field ini dengan `z.any()`, dan simpan batasan pada field yang di-resolve menjadi nilai biasa.
- **Tidak divalidasi**: konten yang disediakan oleh fungsi atau Promise ([function fetching](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/function_fetching.md)), serta kamus yang diambil dari [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md).

## Menggunakan library validasi lain

Objek apa pun dengan method `safeParse(data)` yang kompatibel dengan Zod bisa dipakai, jika mengembalikan `{ success: true }` atau `{ success: false, error: { issues } }`, dengan tiap issue memiliki array `path` dan `message`. Tipe hanya dibuat dari Zod: dengan library lain, konten bertipe `any`.

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apakah error skema menghentikan build saya?">

`intlayer build` sekali jalan akan gagal. Di mode watch, Intlayer mencatat masalahnya dan tidak menyertakan dictionary sampai Anda memperbaiki dan menyimpannya.

</Question>
<Question title="Bisakah beberapa kamus berbagi skema yang sama?">

Ya. Schema dirujuk dengan nama, sehingga satu schema bisa menegakkan struktur yang sama di semua metadata halaman, entri produk, atau template email.

</Question>
<Question title="Apa yang terjadi jika nama skema tidak ada?">

TypeScript langsung melaporkannya begitu setidaknya satu skema dideklarasikan, karena field `schema` hanya menerima nama yang dideklarasikan. Untuk file JSON, Intlayer melaporkan nama skema yang tidak dikenal saat build dan menolak kamus tersebut.

</Question>
<Question title="Apakah setiap locale divalidasi, atau hanya locale default?">

Setiap locale di `internationalization.locales`. Laporan menyebut locale yang gagal, jadi terjemahan yang terlalu panjang hanya dalam bahasa Jerman mudah ditemukan.

</Question>

</FAQ>

## Terkait

- [File deklarasi konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md)
- [Konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)
- [Terjemahan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/translation.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)
