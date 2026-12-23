---
createdAt: 2025-02-07
updatedAt: 2026-12-22
priority: 8
title: "File deklarasi konten (.content.ts)"
description: "Deklarasikan konten multibahasa dalam file .content di samping komponen: format yang didukung, ekstensi file, dan cara Intlayer menemukannya."
keywords:
  - Berkas Konten
  - Dokumentasi
  - Intlayer
slugs:
  - doc
  - concept
  - content
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Dokumentasikan sintaks `$` untuk node konten di file JSON dan YAML"
  - version: 9.9.0
    date: 2026-11-25
    changes: "Tautan ke panduan validasi skema"
  - version: 9.1.0
    date: 2026-07-30
    changes: "Memperkenalkan konten berbasis pilihan"
  - version: 8.10.0
    date: 2026-05-19
    changes: "Tambahkan dukungan format file YAML dan Markdown"
  - version: 8.9.0
    date: 2026-05-12
    changes: "Add `plural` content node type"
  - version: 8.0.0
    date: 2026-01-28
    changes: "Tambahkan tipe node konten `html`. Rename `live` import mode to `fetch` to better describe the underlying mechanism. Tambahkan opsi kamus `location` dan `schema`"
  - version: 7.5.0
    date: 2025-12-13
    changes: "Menambahkan dukungan format ICU dan i18next"
  - version: 7.0.0
    date: 2025-10-23
    changes: "Mengganti nama `autoFill` menjadi `fill`"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Menambahkan dokumentasi fields"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Memulai riwayat"
author: aymericzip
---

# Berkas Konten

<iframe title="i18n, Markdown, JSON… satu solusi untuk mengelola semuanya | Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/1VHgSY_j9_I?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Apa itu Berkas Konten?

Berkas konten dalam Intlayer adalah berkas yang berisi definisi kamus.
Berkas-berkas ini mendeklarasikan konten teks aplikasi Anda, terjemahan, dan sumber daya.
Berkas konten diproses oleh Intlayer untuk menghasilkan kamus.

Kamus-kamus tersebut akan menjadi hasil akhir yang akan diimpor oleh aplikasi Anda menggunakan hook `useIntlayer`.

### Konsep Utama

#### Kamus

Sebuah kamus adalah kumpulan konten yang terstruktur dan diorganisir berdasarkan kunci. Setiap kamus berisi:

- **Key**: Identifier unik untuk kamus tersebut
- **Content**: Nilai konten sebenarnya (teks, angka, objek, dll.)
- **Metadata**: Informasi tambahan seperti judul, deskripsi, tag, dll.

#### Berkas Konten

Contoh berkas konten:

```tsx fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type ReactNode } from "react";
import {
  t,
  enu,
  plural,
  cond,
  select,
  gender,
  nest,
  md,
  insert,
  file,
  type Dictionary,
} from "intlayer";

interface Content {
  imbricatedContent: {
    imbricatedContent2: {
      stringContent: string;
      numberContent: number;
      booleanContent: boolean;
      javaScriptContent: string;
    };
  };
  multilingualContent: string;
  quantityContent: string;
  pluralContent: string;
  conditionalContent: string;
  selectContent: string;
  genderContent: string;
  markdownContent: never;
  htmlContent: never;
  externalContent: string;
  insertionContent: string;
  nestedContent: string;
  fileContent: string;
  jsxContent: ReactNode;
}

export default {
  key: "page",
  content: {
    imbricatedContent: {
      imbricatedContent2: {
        stringContent: "Halo Dunia",
        numberContent: 123,
        booleanContent: true,
        javaScriptContent: `${process.env.NODE_ENV}`,
      },
    },
    multilingualContent: t({
      en: "English content",
      "en-GB": "English content (UK)",
      fr: "French content",
      es: "Spanish content",
    }),
    quantityContent: enu({
      "<-1": "Kurang dari minus satu mobil",
      "-1": "Minus satu mobil",
      "0": "Tidak ada mobil",
      "1": "Satu mobil",
      ">5": "Beberapa mobil",
      ">19": "Banyak mobil",
    }),
    pluralContent: plural({
      one: "One car",
      other: "{{count}} cars",
    }),
    conditionalContent: cond({
      true: "Validasi diaktifkan",
      false: "Validasi dinonaktifkan",
    }),
    selectContent: select({
      draft: "Postingan ini adalah draf",
      published: "Postingan ini sudah tayang",
      fallback: "Status tidak diketahui",
    }),
    genderContent: gender({
      male: "Dia adalah seorang pengembang",
      female: "Dia adalah seorang pengembang",
      fallback: "Mereka adalah seorang pengembang",
    }),
    insertionContent: insert("Halo {{name}}!"),
    nestedContent: nest(
      "navbar", // Kunci dari kamus yang akan disisipkan
      "login.button" // [Opsional] Jalur ke konten yang akan disisipkan
    ),
    fileContent: file("./path/to/file.txt"),
    externalContent: fetch("https://example.com").then((res) => res.json()),
    markdownContent: md("# Contoh Markdown"),
    htmlContent: html("<p>Hello <strong>World</strong></p>"),

    /*
     * Hanya tersedia menggunakan `react-intlayer` atau `next-intlayer`
     */
    jsxContent: <h1>Judul saya</h1>,
  },
} satisfies Dictionary<Content>; // [opsional] Dictionary adalah generic dan memungkinkan Anda memperkuat format kamus Anda
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "imbricatedContent": {
      "imbricatedContent2": {
        "stringContent": "Halo Dunia",
        "numberContent": 123,
        "booleanContent": true,
      },
      "imbricatedArray": [1, 2, 3],
    },
    "multilingualContent": {
      "$t": {
        "en": "Konten bahasa Inggris",
        "en-GB": "Konten bahasa Inggris (UK)",
        "fr": "Konten bahasa Perancis",
        "es": "Konten bahasa Spanyol",
      },
    },
    "quantityContent": {
      "$enu": {
        "0": "Tidak ada mobil",
        "1": "Satu mobil",
        "<-1": "Kurang dari minus satu mobil",
        "-1": "Minus satu mobil",
        ">5": "Beberapa mobil",
        ">19": "Banyak mobil",
      },
    },
    "pluralContent": {
      "$plural": {
        "one": "One car",
        "other": "{{count}} cars",
      },
    },
    "conditionalContent": {
      "$cond": {
        "true": "Validasi diaktifkan",
        "false": "Validasi dinonaktifkan",
      },
    },
    "selectContent": {
      "$select": {
        "draft": "Postingan ini adalah draf",
        "published": "Postingan ini sudah tayang",
        "fallback": "Status tidak diketahui",
      },
    },
    "genderContent": {
      "$gender": {
        "male": "Dia adalah seorang pengembang",
        "female": "Dia adalah seorang pengembang",
        "fallback": "Mereka adalah seorang pengembang",
      },
    },
    "insertionContent": { "$insert": "Halo {{name}}!" },
    "nestedContent": { "$nest": "app" },
    "markdownContent": { "$md": "# Contoh Markdown" },
    "htmlContent": { "$html": "<p>Hello <strong>World</strong></p>" },
    "fileContent": { "$file": "./path/to/file.txt" },
    "jsxContent": {
      "type": "h1",
      "key": null,
      "ref": null,
      "props": {
        "children": ["Judul saya"],
      },
    },
  },
}
```

#### Content Nodes

Content nodes adalah blok bangunan dari konten kamus. Mereka dapat berupa:

- **Nilai primitif**: string, angka, boolean, null, undefined
- **Node bertipe**: Jenis konten khusus seperti terjemahan, kondisi, markdown, dll.
- **Fungsi**: Konten dinamis yang dapat dievaluasi saat runtime [lihat Pengambilan Fungsi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/function_fetching.md)
- **Plural Content**: See Plural Content [See Plural Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/plurial.md)
- **Konten bersarang**: Referensi ke kamus lain

#### Jenis Konten

Intlayer mendukung berbagai jenis konten melalui node bertipe:

- **Konten Terjemahan**: Teks multibahasa dengan nilai spesifik lokal [lihat Konten Terjemahan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/translation.md)
- **Konten Kondisi**: Konten kondisional berdasarkan ekspresi boolean [lihat Konten Kondisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/condition.md)
- **Konten Enumerasi**: Konten yang bervariasi berdasarkan nilai enumerasi [lihat Konten Enumerasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/enumeration.md)
- **Konten Penyisipan**: Konten yang dapat disisipkan ke dalam konten lain [lihat Konten Penyisipan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/insertion.md)
- **Konten Markdown**: Konten teks kaya dalam format Markdown [lihat Konten Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/markdown.md)
- **Konten HTML**: Konten HTML kaya dengan komponen kustom opsional [lihat Konten HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/html.md)
- **Konten Bersarang**: Referensi ke kamus lain [lihat Konten Bersarang](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/nesting.md)
- **Konten Gender**: Konten yang bervariasi berdasarkan gender [lihat Konten Gender](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/gender.md)
- **Konten Berbasis Pilihan**: Konten yang bervariasi berdasarkan nilai string sembarang [lihat Konten Berbasis Pilihan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/select.md)
- **Konten File**: Referensi ke file eksternal [lihat Konten File](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/file.md)

## Struktur Kamus

Sebuah kamus dalam Intlayer didefinisikan oleh tipe `Dictionary` dan berisi beberapa properti yang mengontrol perilakunya:

### Properti Wajib

#### `key` (string)

Pengidentifikasi untuk kamus. Jika beberapa kamus memiliki kunci yang sama, Intlayer akan menggabungkannya secara otomatis.

> Gunakan konvensi penamaan kebab-case (misalnya, `"about-page-meta"`).

#### Content (string | number | boolean | object | array | function)

Properti `content` berisi data kamus yang sebenarnya dan mendukung:

- **Nilai primitif**: string, angka, boolean, null, undefined
- **Typed nodes**: Jenis konten khusus menggunakan fungsi pembantu Intlayer
- **Objek bersarang**: Struktur data kompleks
- **Array**: Koleksi konten
- **Fungsi**: Evaluasi konten dinamis

### Properti Opsional

#### `title` (string)

Judul yang mudah dibaca untuk kamus yang membantu mengidentifikasinya di editor dan sistem CMS. Ini sangat berguna saat mengelola sejumlah besar kamus atau saat bekerja dengan antarmuka manajemen konten.

**Contoh:**

```typescript
{
  key: "about-page-meta",
  title: "Metadata Halaman Tentang",
  content: { /* ... */ }
}
```

#### `description` (string)

Deskripsi rinci yang menjelaskan tujuan kamus, panduan penggunaan, dan pertimbangan khusus lainnya. Deskripsi ini juga digunakan sebagai konteks untuk pembuatan terjemahan berbasis AI, sehingga sangat berharga untuk menjaga kualitas dan konsistensi terjemahan.

**Contoh:**

```typescript
{
  key: "about-page-meta",
  description: [
    "Kamus ini mengelola metadata dari Halaman Tentang",
    "Pertimbangkan praktik terbaik untuk SEO:",
    "- Judul harus antara 50 dan 60 karakter",
    "- Deskripsi harus antara 150 dan 160 karakter",
  ].join('\n'),
  content: { /* ... */ }
}
```

#### `tags` (string[])

Array string untuk mengkategorikan dan mengorganisir kamus. Tag memberikan konteks tambahan dan dapat digunakan untuk penyaringan, pencarian, atau pengorganisasian kamus di editor dan sistem CMS.

**Contoh:**

```typescript
{
  key: "about-page-meta",
  tags: ["metadata", "about-page", "seo"],
  content: { /* ... */ }
}
```

#### `format` ('intlayer' | 'icu' | 'i18next')

Menentukan formatter yang akan digunakan untuk konten kamus. Ini memungkinkan penggunaan sintaks pemformatan pesan yang berbeda.

- `'intlayer'`: Formatter Intlayer default.
- `'icu'`: Menggunakan pemformatan pesan ICU.
- `'i18next'`: Menggunakan pemformatan pesan i18next.

**Contoh:**

```typescript
{
  key: "my-dictionary",
  format: "icu",
  content: {
    message: "Hello {name}, you have {count, plural, one {# message} other {# messages}}"
  }
}
```

#### `locale` (LocalesValues)

Mengubah kamus menjadi kamus per-locale di mana setiap field yang dideklarasikan dalam konten akan secara otomatis diubah menjadi node terjemahan. Ketika properti ini diatur:

- Kamus diperlakukan sebagai kamus satu-lokasi
- Setiap field menjadi node terjemahan untuk lokasi spesifik tersebut
- Anda TIDAK boleh menggunakan node terjemahan (`t()`) dalam konten saat menggunakan properti ini
- Jika tidak ada, kamus akan diperlakukan sebagai kamus multibahasa

> Lihat [Deklarasi Konten Per-Lokasi di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md) untuk informasi lebih lanjut.

- [Deklarasi Konten Per-Lokasi di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md)

**Contoh:**

```jsonc
// Kamus per-lokasi
{
  "key": "about-page",
  "locale": "en",
  "content": {
    "title": "About Us", // Ini menjadi node terjemahan untuk 'en'
    "description": "Learn more about our company",
  },
}
```

#### `schema` (SchemaKeys)

Nama skema yang dideklarasikan di field `schemas` pada konfigurasi Intlayer Anda. Jika diatur, konten divalidasi terhadap skema ini untuk setiap locale saat build, dan diberi tipe berdasarkan skema tersebut di editor Anda. Lihat [Validasi Kamus dengan Skema](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/schema.md).

**Contoh:**

```typescript fileName="intlayer.config.ts"
import { z } from "zod";

export default {
  schemas: {
    "seo-metadata": z.object({
      title: z.string().min(50).max(60),
      description: z.string().min(150).max(160),
    }),
  },
};
```

```typescript fileName="src/example.content.ts"
import { type Dictionary } from "intlayer";

const aboutPageMetaContent = {
  key: "about-page-meta",
  schema: "seo-metadata",
  content: {
    title: "About Our Company - Learn More About Us",
    description: "Discover our company's mission, values, and team.",
  },
} satisfies Dictionary;

export default aboutPageMetaContent;
```

#### `location` ('local' | 'remote' | 'hybrid' | string)

Menunjukkan lokasi kamus dan mengontrol cara sinkronisasinya dengan CMS:

- `'local'`: Kamus dikelola hanya secara lokal. Tidak akan didorong ke CMS jarak jauh. Gunakan ini untuk konten yang harus tetap berada di codebase Anda.
- `'remote'`: Kamus dikelola hanya secara jarak jauh. Setelah didorong ke CMS, kamus akan terlepas dari file lokal. Saat memuat konten, kamus jarak jauh akan diambil dari CMS. File `.content` dengan lokasi `remote` akan diabaikan setelah push awal.
- `'hybrid'`: Kamus dikelola baik secara lokal maupun jarak jauh. Setelah didorong ke CMS, kamus akan tetap tersinkronisasi, perubahan dari file lokal didorong ke CMS, dan perubahan jarak jauh dapat ditarik kembali ke file lokal.
- `string` (mis. `'plugin'`): Kamus dikelola oleh plugin atau sumber kustom. Saat Anda mencoba mendorongnya, sistem akan menanyakan apa yang harus dilakukan.

**Contoh:**

```typescript
{
  key: "about-page",
  location: "local", // Konten tetap hanya di codebase Anda
  content: {
    title: "About Us"
  }
}
```

#### `fill` (Fill)

Instruksi untuk mengisi konten kamus secara otomatis dari sumber eksternal. Ini dapat dikonfigurasi secara global di `intlayer.config.ts` atau per kamus. Mendukung beberapa format:

- **`true`**: Mengaktifkan pengisian untuk semua lokasi
- **`false`**: Menonaktifkan pengisian untuk semua lokasi
- **`string`**: Jalur ke satu file atau template dengan variabel
- **`object`**: Jalur file per lokasi

**Contoh:**

```jsonc
// Menonaktifkan pengisian
{
  "fill": false
}
// Satu file
{
  "fill": "./translations/aboutPage.content.json"
}
// Template dengan variabel
{
  "fill": "/messages/{{locale}}/{{key}}/{{fileName}}.content.json"
}
// Konfigurasi per-lokasi yang detail
{
  "fill": {
    "en": "./translations/en/aboutPage.content.json",
    "fr": "./translations/fr/aboutPage.content.json",
    "es": "./translations/es/aboutPage.content.json"
  }
}
```

**Variabel yang tersedia:**

- `{{locale}}` – Kode locale (misal `fr`, `es`)
- `{{fileName}}` – Nama file (misal `example`)
- `{{key}}` – Kunci kamus (misal `example`)

> Lihat [Konfigurasi Auto-Fill di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/autoFill.md) untuk informasi lebih lanjut.

- [Konfigurasi Auto-Fill di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/autoFill.md)

##### `priority` (number)

Menunjukkan prioritas kamus untuk penyelesaian konflik. Ketika beberapa kamus memiliki kunci yang sama, kamus dengan nomor prioritas tertinggi akan menimpa yang lain. Ini berguna untuk mengelola hierarki konten dan override.

**Contoh:**

```typescript
// Kamus dasar
{
  key: "welcome-message",
  priority: 1,
  content: { message: "Welcome!" }
}

// Kamus override
{
  key: "welcome-message",
  priority: 10,
  content: { message: "Selamat datang di layanan premium kami!" }
}
// Ini akan menimpa kamus dasar
```

#### `item` (angka)

Digunakan bersama dengan Collections, bidang ini menentukan posisi item dalam koleksi. Ini memungkinkan Anda membangun koleksi terurut dari item yang dilokalkan yang dapat dipilih berdasarkan indeks saat runtime.

- [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/collections.md)

**Contoh:**

```typescript
{
  key: "faq",
  item: 1,
  content: {
    question: "What is Intlayer?",
    answer: "An i18n toolkit."
  }
}
```

> Lihat [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/collections.md) untuk informasi lebih lanjut.

- [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/collections.md)

#### `variant` (string)

Digunakan bersama dengan Variants, bidang ini menentukan alternatif konten bernama. Ini memungkinkan Anda beralih di antara variasi yang berbeda dari kunci kamus yang sama saat runtime tanpa perubahan kode (misalnya, untuk pengujian A/B, spanduk musiman). Jika tidak disediakan, ini dianggap sebagai varian default.

- [Variants](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/variants.md)

**Contoh:**

```typescript
{
  key: "hero-banner",
  variant: "black_friday",
  content: {
    headline: "50 % off, today only",
    cta: "Shop now"
  }
}
```

> Lihat [Variants](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/variants.md) untuk informasi lebih lanjut.

- [Variants](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/variants.md)

### Properti CMS

#### `version` (string)

Pengidentifikasi versi untuk kamus jarak jauh. Membantu melacak versi kamus yang sedang digunakan, sangat berguna saat bekerja dengan sistem manajemen konten jarak jauh.

#### `importMode` ('static' | 'dynamic' | 'fetch')

Mode impor menentukan bagaimana kamus Anda diimpor ke aplikasi Anda.

- `'static'`: Kamus diimpor secara statis pada waktu build. Ini adalah mode default.
- `'dynamic'`: Kamus diimpor secara dinamis pada runtime menggunakan API suspense.
- `'fetch'`: Kamus diimpor secara dinamis menggunakan API Live Content.

Jika disetel, properti ini akan menggantikan `importMode` global yang didefinisikan di `intlayer.config.ts`.

### Properti Sistem (Otomatis Dibuat)

Properti ini dibuat secara otomatis oleh Intlayer dan tidak boleh dimodifikasi secara manual:

#### `$schema` (string)

Skema JSON yang digunakan untuk validasi struktur kamus. Ditambahkan secara otomatis oleh Intlayer untuk memastikan integritas kamus.

#### `id` (string)

Untuk kamus jarak jauh, ini adalah pengidentifikasi unik dari kamus di server jarak jauh. Digunakan untuk mengambil dan mengelola konten jarak jauh.

#### `projectIds` (string[])

Untuk kamus jarak jauh, array ini berisi ID proyek yang dapat menggunakan kamus ini. Kamus jarak jauh dapat dibagikan antara beberapa proyek.

#### `localId` (LocalDictionaryId)

Pengidentifikasi unik untuk kamus lokal. Dibuat secara otomatis oleh Intlayer untuk membantu mengidentifikasi kamus dan menentukan apakah itu lokal atau jarak jauh, beserta lokasinya.

#### `localIds` (LocalDictionaryId[])

Untuk kamus yang digabung, array ini berisi ID dari semua kamus yang digabungkan bersama. Berguna untuk melacak sumber konten yang digabung.

#### `filePath` (string)

Jalur file dari kamus lokal, menunjukkan dari file `.content` mana kamus tersebut dihasilkan. Membantu dalam debugging dan pelacakan sumber.

#### `versions` (string[])

Untuk kamus jarak jauh, array ini berisi semua versi kamus yang tersedia. Membantu melacak versi mana yang tersedia untuk digunakan.

#### `filled` (true)

Menunjukkan apakah kamus telah diisi otomatis dari sumber eksternal. Jika terjadi konflik, kamus dasar akan mengesampingkan kamus yang diisi otomatis.

## Jenis Node Konten

Intlayer menyediakan beberapa jenis node konten khusus yang memperluas nilai primitif dasar:

### Konten Terjemahan (`t`)

Konten multibahasa yang bervariasi berdasarkan locale:

```typescript
import { t } from "intlayer";

// TypeScript/JavaScript
multilingualContent: t({
  en: "Welcome to our website",
  fr: "Bienvenue sur notre site web",
  es: "Bienvenido a nuestro sitio web",
});
```

> See [Konten Terjemahan (`t`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/translation.md) for more information.

- [Konten Terjemahan (`t`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/translation.md)

### Konten Kondisi (`cond`)

Konten yang berubah berdasarkan kondisi boolean:

```typescript
import { cond } from "intlayer";

conditionalContent: cond({
  true: "Pengguna telah masuk",
  false: "Silakan masuk untuk melanjutkan",
});
```

> See [Konten Kondisi (`cond`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/condition.md) for more information.

- [Konten Kondisi (`cond`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/condition.md)

### Konten Enumerasi (`enu`)

Konten yang bervariasi berdasarkan nilai enumerasi:

```typescript
import { enu } from "intlayer";

statusContent: enu({
  pending: "Permintaan Anda sedang menunggu",
  approved: "Permintaan Anda telah disetujui",
  rejected: "Permintaan Anda telah ditolak",
});
```

> See [Konten Enumerasi (`enu`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/enumeration.md) for more information.

- [Konten Enumerasi (`enu`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/enumeration.md)

### Plural Content (`plural`)

Content that varies based on plural rules:

```typescript
import { plural } from "intlayer";

pluralContent: plural({
  one: "One car",
  other: "{{count}} cars",
});
```

> See [Plural Content Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/plurial.md) for more information.

- [Plural Content Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/plurial.md)

### Konten Penyisipan (`insert`)

Konten yang dapat disisipkan ke dalam konten lain:

```typescript
import { insert } from "intlayer";

insertionContent: insert("Teks ini dapat disisipkan di mana saja");
```

> See [Konten Penyisipan (`insert`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/insertion.md) for more information.

- [Konten Penyisipan (`insert`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/insertion.md)

### Konten Bersarang (`nest`)

Referensi ke kamus lain:

```typescript
import { nest } from "intlayer";

nestedContent: nest("about-page");
```

> See [Konten Bersarang (`nest`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/nesting.md) for more information.

- [Konten Bersarang (`nest`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/nesting.md)

### Konten Markdown (`md`)

Konten teks kaya dalam format Markdown:

```typescript
import { md } from "intlayer";

markdownContent: md(
  "# Selamat Datang\n\nIni adalah teks **tebal** dengan [tautan](https://example.com)"
);
```

> See [Konten Markdown (`md`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/markdown.md) for more information.

- [Konten Markdown (`md`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/markdown.md)

### Konten HTML (`html`)

Konten HTML kaya yang dapat menggunakan tag standar atau komponen kustom:

```typescript
import { html, file, t } from "intlayer";

// HTML inline
htmlContent: html("<p>Hello <strong>World</strong></p>");

// HTML per lokal dari file eksternal
localizedHtmlContent: t({
  en: html(file("./content.en.html")),
  id: html(file("./content.id.html")),
});
```

> See [Konten HTML (`html`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/html.md) for more information.

- [Konten HTML (`html`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/html.md)

### Konten Gender (`gender`)

Konten yang bervariasi berdasarkan gender:

```typescript
import { gender } from "intlayer";

genderContent: gender({
  male: "Dia adalah seorang pengembang",
  female: "Dia adalah seorang pengembang",
  fallback: "Mereka adalah seorang pengembang",
});
```

> See [Konten Gender (`gender`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/gender.md) for more information.

- [Konten Gender (`gender`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/gender.md)

### Konten Berbasis Pilihan (`select`)

Konten yang bervariasi berdasarkan nilai string sembarang, setara dengan ICU `select`:

```typescript
import { select } from "intlayer";

selectContent: select({
  draft: "This post is a draft",
  published: "This post is live",
  scheduled: "This post is scheduled",
  fallback: "Unknown status",
});
```

Gunakan `select` ketika penentu (discriminant) bukan berupa kuantitas (`enu`), bukan boolean (`cond`), dan bukan pula gender (`gender`). Utamakan fungsi ini daripada melakukan pengindeksan objek biasa menggunakan nilai saat runtime: kompilator Intlayer tidak dapat menyelesaikan akses yang dikomputasi secara dinamis tersebut.

> See [Konten Berbasis Pilihan (`select`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/select.md) for more information.

- [Konten Berbasis Pilihan (`select`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/select.md)

### Konten File (`file`)

Referensi ke file eksternal:

```typescript
import { file } from "intlayer";

fileContent: file("./path/to/content.txt");
```

> See [Konten File (`file`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/file.md) for more information.

- [Konten File (`file`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/file.md)

## Membuat File Konten

### Struktur Dasar File Konten

A content file mengekspor objek default yang memenuhi tipe `Dictionary`:

```typescript fileName="example.content.ts"
import { t, cond, nest, md, insert, file } from "intlayer";

export default {
  key: "welcome-page",
  title: "Konten Halaman Selamat Datang",
  description:
    "Konten untuk halaman utama selamat datang termasuk bagian hero dan fitur",
  tags: ["page", "welcome", "homepage"],
  content: {
    hero: {
      title: t({
        en: "Welcome to Our Platform",
        fr: "Bienvenue sur Notre Plateforme",
        es: "Bienvenido a Nuestra Plataforma",
      }),
      subtitle: t({
        en: "Build amazing applications with ease",
        fr: "Construisez des applications incroyables avec facilité",
        es: "Construye aplicaciones increíbles con facilidad",
      }),
      cta: cond({
        true: t({
          en: "Get Started",
          fr: "Commencer",
          es: "Comenzar",
        }),
        false: t({
          en: "Sign Up",
          fr: "S'inscrire",
          es: "Registrarse",
        }),
      }),
    },
    features: [
      {
        title: t({
          en: "Easy to Use",
          fr: "Facile à Utiliser",
          es: "Fácil de Usar",
        }),
        description: t({
          en: "Intuitive interface for all skill levels",
          fr: "Interface intuitive pour tous les niveaux",
          es: "Interfaz intuitiva para todos los niveles",
        }),
      },
    ],
    documentation: nest("documentation"),
    readme: file("./README.md"),
  },
} satisfies Dictionary;
```

### File Konten JSON

Anda juga dapat membuat file konten dalam format JSON:

```json
{
  "key": "welcome-page",
  "title": "Konten Halaman Selamat Datang",
  "description": "Konten untuk halaman utama selamat datang",
  "tags": ["page", "welcome"],
  "content": {
    "hero": {
      "title": {
        "$t": {
          "en": "Welcome to Our Platform",
          "fr": "Bienvenue sur Notre Plateforme"
        }
      },
      "subtitle": {
        "$t": {
          "en": "Build amazing applications with ease",
          "fr": "Construisez des applications incroyables avec facilité"
        }
      }
    }
  }
}
```

### Node konten di JSON dan YAML

Di file `.content.json` dan `.content.yaml`, node konten adalah objek yang berisi satu kunci `$`, dinamai sesuai fungsi yang Anda panggil di TypeScript:

| TypeScript             | JSON / YAML                            |
| ---------------------- | -------------------------------------- |
| `t({ en, fr })`        | `{ "$t": { "en": "…", "fr": "…" } }`   |
| `enu({ … })`           | `{ "$enu": { … } }`                    |
| `cond({ … })`          | `{ "$cond": { … } }`                   |
| `plural({ … })`        | `{ "$plural": { … } }`                 |
| `select({ … })`        | `{ "$select": { … } }`                 |
| `gender({ … })`        | `{ "$gender": { … } }`                 |
| `insert("…")`          | `{ "$insert": "…" }`                   |
| `md("…")`              | `{ "$md": "…" }`                       |
| `html("…")`            | `{ "$html": "…" }`                     |
| `file("./file.txt")`   | `{ "$file": "./file.txt" }`            |
| `nest("app", "title")` | `{ "$nest": "app", "$path": "title" }` |

```yaml fileName="src/welcome.content.yaml"
key: welcome-page
content:
  title:
    $t:
      en: Welcome to our platform
      fr: Bienvenue sur notre plateforme
  items:
    $plural:
      one: "{{count}} item"
      other: "{{count}} items"
    $variable: count
```

- **Satu kunci node per objek.** Opsi sebuah node adalah atribut `$` di sebelahnya: `$variable` pada `$plural` dan `$select`, `$path` pada `$nest`.
- **Node dapat bersarang.** `{ "$t": { "en": { "$insert": "Hi {{name}}" } } }` adalah insertion yang diterjemahkan.
- **Setiap kunci `$` di dalam `content` adalah sintaks.** Kunci `$` yang tidak dikenal, kunci node di sebelah field biasa, dua kunci node dalam satu objek, atau atribut pada node yang salah adalah error yang menyebutkan file dan path konten (`content.title.$t.en`).
- **Escape field yang diawali `$`.** Tulis `"$$price"` untuk mendeklarasikan field `$price`. `$schema` di root file tidak terpengaruh.
- **Insertion tetap eksplisit.** String yang berisi `{{name}}` tetap berupa string kecuali Anda membungkusnya dengan `$insert` atau mengaktifkan `contentAutoTransformation`.

> File yang ditulis dalam bentuk v9, `{ "nodeType": "translation", "translation": { … } }`, dikonversi oleh `npx intlayer upgrade`. Lihat [catatan migrasi v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/releases/v10.md#content-node-memakai-sintaks-dolar).

### File Konten Markdown

```markdown
---
key: welcome-page
locale: en
title: Welcome Page Content
description: Content for the main welcome page
tags:
  - page
  - welcome
---

# Welcome to Our Platform

## Build amazing applications with ease
```

### File Konten YAML

```yaml
key: welcome-page
title: Welcome Page Content
description: Content for the main welcome page
locale: "en"
tags:
  - page
  - welcome
content:
  hero:
    title: Welcome to Our Platform
    subtitle: Build amazing applications with ease
```

### File Konten Per-Locale

Untuk kamus per-locale, tentukan properti `locale`:

```typescript
typescript;
// welcome-page.en.content.ts
export default {
  key: "welcome-page",
  locale: "en",
  content: {
    hero: {
      title: "Welcome to Our Platform",
      subtitle: "Build amazing applications with ease",
    },
  },
} satisfies Dictionary;
```

```typescript fileName="welcome-page.fr.content.ts"
export default {
  key: "welcome-page",
  locale: "fr",
  content: {
    hero: {
      title: "Bienvenue sur Notre Plateforme",
      subtitle: "Construisez des applications incroyables avec facilité",
    },
  },
} satisfies Dictionary;
```

## Ekstensi File Konten

Intlayer memungkinkan Anda untuk menyesuaikan ekstensi untuk file deklarasi konten Anda. Kustomisasi ini memberikan fleksibilitas dalam mengelola proyek berskala besar dan membantu menghindari konflik dengan modul lain.

### Ekstensi Default

Secara default, Intlayer memantau semua file dengan ekstensi berikut untuk deklarasi konten:

- `.content.json`
- `.content.json5`
- `.content.jsonc`
- `.content.ts`
- `.content.tsx`
- `.content.js`
- `.content.jsx`
- `.content.mjs`
- `.content.mjx`
- `.content.cjs`
- `.content.cjx`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`

Ekstensi default ini cocok untuk sebagian besar aplikasi. Namun, ketika Anda memiliki kebutuhan khusus, Anda dapat menentukan ekstensi kustom untuk menyederhanakan proses build dan mengurangi risiko konflik dengan komponen lain.

> Untuk menyesuaikan ekstensi file yang digunakan Intlayer untuk mengidentifikasi file deklarasi konten, Anda dapat menentukan ekstensi tersebut dalam file konfigurasi Intlayer. Pendekatan ini bermanfaat untuk proyek skala besar di mana membatasi cakupan proses pemantauan meningkatkan performa build.

## Konsep Lanjutan

### Penggabungan Kamus

Ketika beberapa kamus memiliki kunci yang sama, Intlayer secara otomatis menggabungkannya. Perilaku penggabungan tergantung pada beberapa faktor:

- **Prioritas**: Kamus dengan nilai `priority` lebih tinggi akan menimpa yang memiliki nilai lebih rendah
- **Auto-fill vs Base**: Kamus dasar (base) menimpa kamus yang diisi otomatis (auto-filled)
- **Lokasi**: Kamus lokal menimpa kamus jarak jauh (remote) (ketika prioritas sama)

### Keamanan Tipe (Type Safety)

Intlayer menyediakan dukungan penuh TypeScript untuk file konten:

```typescript
// Definisikan tipe konten Anda
interface WelcomePageContent {
  hero: {
    title: string;
    subtitle: string;
    cta: string;
  };
  features: Array<{
    title: string;
    description: string;
  }>;
}

// Gunakan di kamus Anda
export default {
  key: "welcome-page",
  content: {
    // TypeScript akan menyediakan autocomplete dan pengecekan tipe
    hero: {
      title: "Selamat Datang",
      subtitle: "Bangun aplikasi luar biasa",
      cta: "Mulai",
    },
  },
} satisfies Dictionary<WelcomePageContent>;
```

### Imbrikasi Node

Anda dapat dengan mudah mengimbrikasikan fungsi ke dalam fungsi lain.

Contoh:

```javascript fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, enu, cond, nest, md, type Dictionary } from "intlayer";

const getName = async () => "John Doe";

export default {
  key: "page",
  content: {
    // `getIntlayer('page','en').hiMessage` mengembalikan `['Hi', ' ', 'John Doe']`
    hiMessage: [
      t({
        en: "Hi",
        fr: "Salut",
        es: "Hola",
      }),
      " ",
      getName(),
    ],
    // Konten komposit yang menggabungkan kondisi, enumerasi, dan konten multibahasa
    // `getIntlayer('page','en').advancedContent(true)(10) mengembalikan 'Multiple items found'`
    advancedContent: cond({
      true: enu({
        "0": t({
          en: "No items found",
          fr: "Aucun article trouvé",
          es: "No se encontraron artículos",
        }),
        "1": t({
          en: "One item found",
          fr: "Un article trouvé",
          es: "Se encontró un artículo",
        }),
        ">1": t({
          en: "Multiple items found",
          fr: "Plusieurs articles trouvés",
          es: "Se encontraron múltiples artículos",
        }),
      }),
      false: t({
        en: "No valid data available",
        fr: "Aucune donnée valide disponible",
        es: "Tidak ada data valid yang tersedia",
      }),
    }),
  },
} satisfies Dictionary;
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "hiMessage": [
      {
        "$t": {
          "en": "Hi",
          "fr": "Salut",
          "es": "Hola",
        },
      },
      " ",
      "John Doe",
    ],
    "advancedContent": {
      "$cond": {
        "true": {
          "$enu": {
            "0": {
              "$t": {
                en: "Tidak ada item yang ditemukan",
                fr: "Aucun article trouvé",
                es: "No se encontraron artículos",
              },
            },
            "1": {
              "$t": {
                en: "Satu item ditemukan",
                fr: "Un article trouvé",
                es: "Se encontró un artículo",
              },
            },
            ">1": {
              "$t": {
                "en": "Multiple items found",
                "fr": "Plusieurs articles trouvés",
                "es": "Se encontraron múltiples artículos",
              },
            },
          },
        },
        "false": {
          "$t": {
            "en": "No valid data available",
            "fr": "Aucune donnée valide disponible",
            "es": "No hay datos válidos disponibles",
          },
        },
      },
    },
  },
}
```

### Praktik Terbaik

1. **Konvensi Penamaan**:
   - Gunakan kebab-case untuk kunci kamus (`"about-page-meta"`)
   - Kelompokkan konten terkait di bawah prefix kunci yang sama

2. **Organisasi Konten**:
   - Simpan konten terkait bersama dalam kamus yang sama
   - Gunakan objek bersarang untuk mengatur struktur konten yang kompleks
   - Manfaatkan tag untuk kategorisasi
   - Gunakan `fill` untuk mengisi terjemahan yang hilang secara otomatis

3. **Performa**:
   - Sesuaikan konfigurasi konten untuk membatasi cakupan file yang dipantau
   - Gunakan kamus langsung hanya ketika pembaruan waktu nyata diperlukan, (misalnya A/B testing, dll.)
   - Pastikan plugin transformasi build (`@intlayer/swc`, atau `@intlayer/babel`) diaktifkan untuk mengoptimalkan kamus saat build time
