---
createdAt: 2026-08-12
updatedAt: 2026-12-28
priority: 6
title: Plugin ESLint | Aturan Lint untuk Intlayer
description: "Temukan teks hardcoded, panggilan dinamis yang tidak bisa dioptimalkan compiler Intlayer, dan konten tak terpakai dengan eslint-plugin-intlayer, untuk ESLint dan oxlint."
keywords:
  - Intlayer
  - ESLint
  - oxlint
  - bun lint
  - Linting
  - i18n
  - Internasionalisasi
  - no-raw-text
  - String hardcoded
  - Terjemahan tidak terpakai
  - Konten mati
  - React
  - Vue
  - Svelte
  - Angular
slugs:
  - doc
  - eslint
history:
  - version: 10.0.0
    date: 2026-12-28
    changes: "no-dynamic-field-access melaporkan field bersarang dan menyarankan select(). Menambahkan aturan no-direct-database-import"
  - version: 9.8.5
    date: 2026-11-22
    changes: "Menambahkan aturan no-node-as-string"
  - version: 9.3.1
    date: 2026-08-12
    changes: "Riwayat awal"
author: aymericzip
---

# Plugin ESLint x OXLint

`eslint-plugin-intlayer` menangkap jenis kesalahan i18n yang tidak dapat dideteksi oleh TypeScript:

1. **Teks hardcoded** yang tidak pernah dimasukkan ke dalam kamus.
2. **Panggilan dinamis** yang lolos pemeriksaan tipe dan berjalan, namun tidak dapat dioptimalkan oleh compiler Intlayer.
3. **Konten yang dipakai sebagai string** tanpa `.value`, yang merusak tipe begitu editor visual diaktifkan.
4. **Konten mati (Dead content)**: kamus dan field yang tidak dibaca oleh apa pun di dalam proyek (opsional/opt-in).

Kunci kamus yang tidak diketahui, path field yang tidak diketahui, dan locale yang hilang sudah merupakan kesalahan kompilasi, sehingga plugin tidak mengulanginya.

## Instalasi

```bash packageManager="npm"
npm install --save-dev eslint-plugin-intlayer
```

```bash packageManager="pnpm"
pnpm add --save-dev eslint-plugin-intlayer
```

```bash packageManager="yarn"
yarn add --dev eslint-plugin-intlayer
```

```bash packageManager="bun"
bun add --dev eslint-plugin-intlayer
```

Memerlukan ESLint 9 atau lebih baru (flat config). ESLint 10 didukung. `bun lint` membutuhkan Bun 1.5 atau lebih baru.

## Penggunaan

Plugin ini berjalan di ESLint, [oxlint](https://oxc.rs), dan [`bun lint`](https://bun.com/docs/lint), dengan aturan dan opsi yang sama.

<Tabs defaultTab="eslint">
  <Tab label="ESLint" value="eslint">

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

Atau sebarkan sebuah konfigurasi dan tetapkan sendiri tingkat keparahannya:

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [
  ...intlayer.configs.recommended,
  {
    rules: {
      "intlayer/no-raw-text": "warn",
      "intlayer/static-dictionary-key": "error",
      "intlayer/no-dynamic-field-access": "error",
      "intlayer/no-direct-database-import": "error",
      "intlayer/enforce-adapter-import": "warn",
      "intlayer/no-unused-content": "warn",
    },
  },
];
```

  </Tab>
  <Tab label="oxlint" value="oxlint">

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn"
  }
}
```

Dua catatan: dukungan plugin JS di oxlint masih berstatus alfa, dan oxlint tidak mendukung parser kustom, sehingga file `.vue`, `.svelte`, `.astro`, dan template Angular tidak diperiksa di sana. Jalankan oxlint untuk file JS/TS/JSX Anda dan gunakan ESLint untuk sisanya.

`no-unused-content` sengaja tidak disertakan di atas: aturan ini memerlukan direktori kerja dan path file yang diperiksa dari konteks aturan, yang belum dijamin oleh bridge plugin JS alfa. Jalankan aturan ini di bawah ESLint atau `bun lint`.

  </Tab>
  <Tab label="bun lint" value="bun">

`bun lint` membaca `.oxlintrc.json` yang sama dengan oxlint. Semua aturan berjalan di sana, termasuk `no-unused-content`:

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn",
    "intlayer/no-unused-content": "warn"
  }
}
```

```bash
bun lint
bun lint --fix
```

Jika proyek Anda sudah punya `eslint.config.mjs`, `bun lint` menjalankannya apa adanya, termasuk parser, sehingga file yang dibaca parser kustom (`.vue` dengan `vue-eslint-parser`, …) juga di-lint. Lihat [Framework](#framework). Jika kedua file ada, pilih salah satu dengan `--flavor=eslint` atau `--flavor=oxlint`.

Jika `package.json` memiliki script `lint`, `bun lint` menjalankan script itu sebagai gantinya. Ubah script menjadi `bun lint`, atau berikan `--no-script`.

  </Tab>
</Tabs>

### Konfigurasi

| Konfigurasi     | `no-raw-text`             | `static-dictionary-key` | `no-dynamic-field-access` | `no-direct-database-import` | `no-node-as-string` | `enforce-adapter-import` | `no-unused-content` |
| --------------- | ------------------------- | ----------------------- | ------------------------- | --------------------------- | ------------------- | ------------------------ | ------------------- |
| `recommended`   | warn                      | error                   | error                     | error                       | warn                | off                      | off                 |
| `strict`        | error (+ literal non-JSX) | error                   | error                     | error                       | error               | error                    | off                 |
| `contract-only` | off                       | error                   | error                     | error                       | off                 | off                      | off                 |

`recommended` sengaja menetapkan `no-raw-text` pada `warn`: menerapkannya pada codebase yang ada akan menampilkan semua string yang belum diterjemahkan sekaligus, yang seharusnya tidak merusak proses build Anda pada hari pertama.

`enforce-adapter-import` dinonaktifkan secara default, aktifkan secara eksplisit jika Anda menginginkannya.

`no-unused-content` dinonaktifkan di setiap konfigurasi, termasuk `strict`. Ini adalah satu-satunya aturan yang membaca konfigurasi Intlayer Anda dan memindai file sumber dari disk, jadi mengaktifkannya harus menjadi pilihan yang disengaja daripada sesuatu yang dilakukan preset secara otomatis.

## Aturan

### `no-raw-text`

Melaporkan teks yang ditampilkan kepada pengguna yang tidak dideklarasikan dalam kamus. Aturan ini menggunakan deteksi yang sama dengan `intlayer extract`, sehingga nama merek, class CSS, dan identifier teknis diabaikan.

```jsx
// ✗ Dilaporkan
<h1>Welcome to our documentation</h1>
<input placeholder="Enter your email address" />

// ✓ Benar
const { title } = useIntlayer("home");
<h1>{title}</h1>
```

File deklarasi konten (`*.content.ts`, …) dilewati.

Untuk memperbaiki seluruh file sekaligus, jalankan `npx intlayer extract` dan biarkan compiler memindahkan string ke dalam kamus untuk Anda.

**Opsi**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-raw-text": [
    "warn",
    {
      // Atribut yang nilainya berupa teks yang ditampilkan kepada pengguna.
      // Default: title, placeholder, alt, aria-label, label
      attributes: ["title", "placeholder", "alt", "aria-label", "label"],

      // Elemen yang kontennya bukan teks yang ditampilkan kepada pengguna.
      // Default: code, pre, script, style
      ignoreElements: ["code", "pre", "script", "style"],

      // Ekspresi reguler untuk teks yang tidak boleh dilaporkan.
      ignorePatterns: ["^Powered by"],

      // Laporkan juga literal string di luar markup. Default: false
      includeStringLiterals: false,
    },
  ],
}
```

### `static-dictionary-key`

Mengharuskan kunci kamus berupa literal string.

Compiler hanya dapat memuat awal kamus ketika dapat membaca kunci secara langsung di lokasi pemanggilan. Dengan kunci yang dihitung, compiler secara diam-diam melewati optimasi dan menggabungkan setiap kamus sebagai gantinya.

```typescript
// ✗ Dilaporkan
useIntlayer(dictionaryKey);
useIntlayer(`home-${suffix}`);
getTranslations({ namespace: page });

// ✗ Variabel tetap bukan literal
const key = "home";
useIntlayer(key);

// ✓ Benar
useIntlayer("home");
getTranslations({ namespace: "home" });
```

Ini berlaku untuk `useIntlayer`, `getIntlayer`, dan setiap adapter kompatibilitas (`useTranslation`, `useTranslations`, `formatMessage`, `<FormattedMessage id>`, `<Trans i18nKey>`, …).

### `no-dynamic-field-access`

Mengharuskan field yang Anda baca dari kamus diketahui secara statis.

Compiler tidak dapat mengetahui key mana yang dibaca oleh akses yang dihitung, sehingga seluruh cabang tetap disimpan di bundle dan key-nya tidak di-minify. Akses ini dilaporkan di kedalaman mana pun.

```typescript
// ✗ Dilaporkan
const content = useIntlayer("home");
content[fieldName];
content.actions[transition].value;

const { actions } = useIntlayer("home");
actions[transition].value;

const t = useTranslations("home");
t(messageKey);

// ✓ Benar
content.title;
content["title"];
content.items[0];
actions(transition).value; // `actions` dideklarasikan dengan select()
t("hero.title");
```

Untuk membaca konten dari nilai runtime, deklarasikan field dengan [`select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/select.md) lalu panggil:

```typescript fileName="home.content.ts"
import { select, t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    actions: select({
      start: t({ en: "Start", fr: "Lancer" }),
      pause: t({ en: "Pause", fr: "Mettre en pause" }),
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

### `no-node-as-string`

Mewajibkan `.value` saat konten dipakai sebagai string. Dapat diperbaiki otomatis.

Dengan `editor.enabled: true`, setiap field yang dikembalikan `useIntlayer` / `getIntlayer` adalah node yang dapat dirender (`ReactNode`, `JSX.Element`, `VNode`…), bukan string, sehingga bentuk di bawah tidak lolos type-check. `.value` berisi string di kedua mode.

```tsx
const content = useIntlayer("home");

// ✗ Dilaporkan
content.name.toUpperCase();
<img alt={content.alt} />;
<h1>{content.title.value}</h1>; // React, Preact, Solid

// ✓ Benar
content.name.value.toUpperCase();
<img alt={content.alt.value} />;
<h1>{content.title}</h1>; // dirender sebagai node
<Card title={content.title} />; // props komponen dapat menerima node
html`<h1>${content.title}</h1>`; // tagged template (Lit) menerima node
```

Juga menghapus `.value` dari child JSX: `<h1>{content.title.value}</h1>` menjadi `<h1>{content.title}</h1>`, sehingga editor visual dapat memilih teksnya. Berlaku untuk React, Next.js, Preact, Solid, dan React Native.

Mencakup React, Next.js, Preact, Solid, React Native, Vue (script dan binding `:attr`), Svelte (script dan pembacaan `$content` di markup), Angular (`content().title`), Lit, vanilla, dan Astro. `getIntlayer` dari `intlayer` dan adapter server mengembalikan string biasa sehingga tidak diperiksa.

### `no-direct-database-import`

Melaporkan import query atau mutation dari file `.db`-nya. Dalam bundle klien, import ini gagal dengan `SERVER_ONLY` dan dapat membawa kode server. Panggil fungsinya melalui `key`-nya yang diimpor dari `@intlayer/db`, juga di server. Import tipe diperbolehkan.

```typescript
// ✗
import { addComment } from "./comments.db";

// ✓
import { comment } from "@intlayer/db"; // key: "comment"

await comment.addComment({ postId, body });
```

### `enforce-adapter-import`

Lebih memilih adapter kompatibilitas `@intlayer/*` daripada paket asli. Paket asli hanya me-resolve ke Intlayer ketika alias bundler dikonfigurasi; adapter selalu melakukannya. Dapat diperbaiki otomatis dengan `--fix`.

```typescript
// ✗ Dilaporkan
import { useTranslation } from "react-i18next";
import { getTranslations } from "next-intl/server";

// ✓ Benar
import { useTranslation } from "@intlayer/react-i18next";
import { getTranslations } from "@intlayer/next-intl/server";
```

### `no-unused-content`

**Dinonaktifkan secara default.** Melaporkan konten yang tidak dibaca oleh apa pun di proyek Anda, ditambah kunci kamus yang dideklarasikan di lebih dari satu tempat.

```typescript fileName="src/home.content.ts"
export default {
  key: "home", // ✗ Dilaporkan jika tidak ada pemanggil di mana pun yang meminta "home"
  content: {
    title: t({ id: "Judul", en: "Title" }),

    // ✗ Dilaporkan jika tidak ada yang membaca `hero`
    hero: {
      subtitle: t({ id: "Subjudul", en: "Subtitle" }),
    },
  },
};
```

Tidak seperti aturan lainnya, aturan ini tidak dapat memutuskan hanya dari file yang sedang dihadapi: sebuah field hanya tidak terpakai relatif terhadap seluruh proyek. Pada deklarasi konten pertama dalam satu run lint, aturan ini memuat konfigurasi Intlayer Anda, melakukan glob pada file sumber yang dideklarasikan konfigurasi tersebut (`build.traversePattern`, glob `code` dari aturan konten), dan menjalankan analyzer penggunaan yang sama yang menggerakkan `@intlayer/lsp` dan coretan "unused" di ekstensi VS Code. Hasilnya di-cache selama `cacheTtl` milidetik, sehingga pemindaian terjadi sekali per run, bukan per file.

**Opsi**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-unused-content": [
    "warn",
    {
      // Laporkan kunci kamus yang tidak direferensikan oleh apa pun. Default: true
      reportUnusedDictionaries: true,

      // Laporkan field konten yang tidak dibaca oleh apa pun. Default: true
      reportUnusedFields: true,

      // Laporkan kunci yang dideklarasikan di lebih dari satu tempat. Default: true
      reportDuplicateKeys: true,

      // Ekspresi reguler untuk path field yang tidak boleh dilaporkan.
      ignoreFields: ["^meta"],

      // Root proyek tempat pemindaian dimulai. Default: direktori kerja ESLint
      baseDir: process.cwd(),

      // Berapa lama satu pemindaian proyek digunakan kembali, dalam ms. Default: 30000
      cacheTtl: 30000,
    },
  ],
}
```

Kurangi `cacheTtl` jika Anda melakukan lint dari server editor jangka panjang dan ingin editan Anda terlihat lebih cepat; atur `baseDir` ketika satu sesi lint mencakup beberapa proyek Intlayer di dalam sebuah monorepo.

> **Cenderung memilih untuk diam.** Laporan positif palsu di sini dapat menghapus terjemahan, jadi tidak ada yang dilaporkan ketika kamus digunakan dengan cara yang tidak dapat diikuti oleh analisis: objek konten yang diteruskan secara utuh, fungsi penerjemah yang diikat darinya (`const t = useTranslations("home")`), deklarasi yang dijangkau melalui impor langsung (`useDictionary(myDictionary)`), sebuah `nest()` dari kamus lain, atau daftar field yang dibuat tidak lengkap oleh spread operator. Komponen file tunggal (`.vue`, `.svelte`, `.astro`) dihitung menggunakan setiap field dari kamus yang mereka sebutkan, karena blok skrip mereka tidak diparsing di sini.

`reportDuplicateKeys` membaca kamus yang belum digabungkan yang ditulis proses build di bawah `.intlayer/`, sehingga tetap diam sampai proyek dibangun setidaknya satu kali. Dua deklarasi yang berbagi kunci akan digabungkan, yang merupakan pola yang sah, laporan ini ada karena field yang ditentukan di kedua sisi secara diam-diam hanya menyimpan salah satu dari dua nilai.

Penganalisis dimuat dari `@intlayer/lsp`, yang didistribusikan sebagai ESM. Oleh karena itu, aturan ini memerlukan versi Node yang dapat melakukan `require()` pada modul ES, Node 20.19+ atau 22.12+. Pada versi yang lebih lama, aturan ini tidak melaporkan apa pun alih-alih menggagalkan sesi lint.

## Framework

Setiap aturan berfungsi di semua integrasi Intlayer, termasuk di dalam template Vue, Svelte, dan Angular. Anda hanya perlu memberi tahu ESLint parser mana yang membaca setiap tipe file.

| Framework                 | File              | Parser                            |
| ------------------------- | ----------------- | --------------------------------- |
| React, Preact, Solid, Lit | `.jsx` `.tsx`     | `typescript-eslint`               |
| Next.js                   | `.jsx` `.tsx`     | `typescript-eslint`               |
| Vue, Nuxt                 | `.vue`            | `vue-eslint-parser`               |
| Svelte, SvelteKit         | `.svelte`         | `svelte-eslint-parser`            |
| Angular                   | `.ts`             | `typescript-eslint`               |
| Template Angular          | `.component.html` | `@angular-eslint/template-parser` |
| Astro                     | `.astro`          | `astro-eslint-parser`             |

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";
import tseslint from "typescript-eslint";
import vueParser from "vue-eslint-parser";
import svelteParser from "svelte-eslint-parser";
import angularTemplateParser from "@angular-eslint/template-parser";

export default [
  ...intlayer.configs.recommended,

  {
    files: ["**/*.{ts,tsx,jsx}"],
    languageOptions: { parser: tseslint.parser },
  },
  {
    files: ["**/*.vue"],
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.svelte"],
    languageOptions: {
      parser: svelteParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.component.html"],
    languageOptions: { parser: angularTemplateParser },
  },
];
```

Instal hanya parser yang dibutuhkan proyek Anda.

> **Keterbatasan yang diketahui.** Dalam template Vue dan Angular, ekspresi seperti `{{ content[key] }}` tidak diperiksa oleh `no-dynamic-field-access`. Pembacaan dinamis yang ditulis dalam blok skrip tertangkap secara normal.

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bagaimana cara mendeteksi string hardcoded di React atau Vue dengan ESLint?">

Instal `eslint-plugin-intlayer` dan spread flat config yang direkomendasikan. Rule `intlayer/no-raw-text` kemudian melaporkan teks yang ditulis langsung di markup dan di atribut seperti `placeholder` atau `alt`:

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

Untuk file `.vue`, atur juga `vue-eslint-parser` seperti ditunjukkan di [Framework](#framework).

</Question>

<Question title="Bagaimana cara menemukan translation key yang tidak terpakai dengan ESLint?">

Aktifkan `intlayer/no-unused-content`, yang tidak diaktifkan oleh preset mana pun:

```javascript fileName="eslint.config.mjs"
{
  rules: { "intlayer/no-unused-content": "warn" },
}
```

Rule ini melaporkan dictionary dan field yang tidak dibaca file mana pun di proyek Anda. Periksa setiap laporan sebelum menghapus apa pun, terutama jika kode Anda menyusun key atau membaca konten dengan cara yang tidak bisa diikuti pemindaian statis.

</Question>

<Question title="Mengapa `intlayer/no-unused-content` tidak melaporkan apa pun?">

Periksa versi Node.js Anda dulu: rule ini membutuhkan 20.19+ atau 22.12+ dan diam saja di versi yang lebih lama. Rule ini juga melewati dictionary yang pemakaiannya tidak bisa diikuti, misalnya ketika Anda meneruskan seluruh objek konten ke fungsi lain. Key duplikat baru muncul setelah Anda mem-build proyek sekali.

</Question>

</FAQ>
