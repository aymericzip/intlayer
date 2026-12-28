---
createdAt: 2026-12-19
updatedAt: 2026-12-27
priority: 8
title: "Aturan konten: di mana Intlayer membaca dan menulis terjemahan Anda"
description: "Atur lokasi konten dengan aturan konten: file .content, file pesan next-intl, i18next, vue-i18n, react-intl, atau Lingui, target ekstraksi, dan target AI fill."
keywords:
  - Aturan konten
  - Konfigurasi
  - File pesan
  - next-intl
  - i18next
  - Lingui
  - Compiler
  - Fill
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - content-rules
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "`content` sebuah aturan dapat mengubah ekstensi `.content`, misalnya menjadi `.i18n.ts`. Menambahkan `exclude` pada aturan, menggantikan `system.excludedPath`; aturan yang paling spesifik menentukan apa yang dikecualikan. `code` menyebut kode di luar proyek atau di dalam package, menggantikan `system.codeDir`. Menambahkan aturan konten yang menggantikan `content.contentDir`, `compiler.output`, `dictionary.fill`, dan plugin sync"
author: aymericzip
---

# Aturan konten

Field `content` di `intlayer.config.ts` memberi tahu Intlayer di mana konten Anda berada. Field ini menggantikan `content.contentDir`, `compiler.output`, `dictionary.fill`, dan plugin `syncJSON` / `syncPO` dari v9.

Setiap aturan menjawab paling banyak tiga pertanyaan:

- **`code`**: komponen mana yang dikenainya, saat [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md) atau `intlayer extract` mengekstrak string darinya?
- **`content`**: di mana konten komponen tersebut berada, atau file mana yang harus dibaca?
- **`fill`**: ke mana terjemahan AI pergi?

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ componentName }) => `./${componentName}.content.ts`,
    },
    {
      code: "src/pages/**/*.tsx",
      format: "i18next",
      content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

<iframe title="File JSON i18n Anda, diperiksa dan diisi oleh AI" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Daftar isi

<TOC/>

## Anda mungkin tidak memerlukan aturan apa pun

Tanpa `content`, Intlayer membaca semua file `.content.*` proyek (`.ts`, `.tsx`, `.js`, `.json`, `.jsonc`, `.json5`, `.md`, `.mdx`, `.yaml`…) dan compiler menulis `./{{fileName}}.content.ts` di sebelah setiap komponen (`.content.js` di proyek tanpa TypeScript).

File `.content.*` dibaca apa pun aturan yang Anda tambahkan, kecuali salah satunya [mengubah ekstensinya](#mengubah-ekstensi) atau [membatasi tempat pencariannya](#resep). `node_modules`, output build (`dist`, `build`, `.next`…), dan file test dikecualikan secara default.

## Menambahkan design system

Untuk memakai komponen design system yang berada di luar proyek, tambahkan aturan yang menyebut kodenya. Perilaku default tetap berlaku untuk bagian proyek lainnya.

```ts fileName="intlayer.config.ts"
content: [{ code: "../../packages/design-system/src/**" }],
```

File `.content` di sebelah komponen design system juga dibaca, dan compiler mengekstrak kontennya di sebelahnya. Package yang terpasang bekerja dengan cara yang sama: `{ code: "@my-org/design-system/dist/**" }`. File `.content` yang dikompilasi ke dalam `dist` atau `node_modules` tidak dibaca, sehingga tidak ada kamus yang dideklarasikan dua kali.

## Mengubah ekstensi

Beri nama file konten Anda `.i18n.ts` alih-alih `.content.ts` dengan aturan yang mencakup seluruh proyek:

```ts fileName="intlayer.config.ts"
content: [
  {
    code: "**/*",
    content: ({ componentName }) => `./${componentName}.i18n.ts`,
  },
],
```

Aturan ini menggantikan perilaku default: setiap file `.i18n.*` dibaca (`.i18n.ts`, `.i18n.json`, `.i18n.md`…), compiler menulis file `.i18n.ts`, dan file `.content.*` tidak lagi dibaca. Ubah nama file yang sudah ada saat Anda menambahkannya.

Dengan `code` yang lebih sempit, seperti `src/shop/**`, file `.i18n.*` di folder tersebut dibaca sebagai tambahan atas file `.content.*` proyek.

Aturan yang path-nya berakhiran `.json` atau `.po` mendeskripsikan file pesan, apa pun yang mendahului ekstensi, kecuali `.content.json`, yang tetap merupakan file konten: `./{{key}}.i18n.json` hanya berisi pesan. Tulis `./{{fileName}}.i18n.{{format}}` agar formatnya tetap terbuka.

## Mengecualikan file

`exclude` mendaftar path yang dikecualikan oleh sebuah aturan, untuk kodenya dan kontennya. Tanpanya, daftar default berlaku.

```ts fileName="intlayer.config.ts"
content: [
  // Bagian proyek lainnya
  { exclude: ["**/node_modules/**", "**/*.stories.*"] },
  // Design system tetap memakai daftar default
  { code: "../../packages/design-system/src/**" },
],
```

- Mengatur `exclude` menggantikan daftar default untuk aturan tersebut.
- Aturan tanpa `code` menentukan apa yang dikecualikan oleh bagian proyek lainnya.
- Seperti `.gitignore`, sebuah nama (`generated`) berlaku di kedalaman mana pun, dan sebuah path (`src/legacy/**`) dimulai dari root proyek.
- Folder tempat glob `code` atau `content` dimulai tetap dibaca meskipun berada di dalam folder yang dikecualikan (`node_modules/@my-org/ui`). Pengecualian berlaku di bawahnya.
- Jika beberapa aturan cocok dengan sebuah file, aturan yang paling spesifik berlaku dan `exclude`-nya yang menentukan. Aturan yang lebih luas, atau bagian proyek lainnya, tidak pernah mengembalikan file yang dikecualikannya.
- Untuk memperlakukan sebuah folder secara terpisah, berikan aturannya sendiri: dengan `{ code: "src/**", exclude: ["src/admin"] }`, menambahkan `{ code: "src/admin/public/**" }` mengembalikan folder tersebut.
- `code` tidak menerima pola `!`: tuliskan path tersebut di `exclude`.

## Bentuk yang diterima

| Yang Anda tulis           | Yang dibaca Intlayer    |
| ------------------------- | ----------------------- |
| tidak ada                 | perilaku default        |
| `{ format: 'next-intl' }` | satu aturan             |
| `[{ … }, { … }]`          | beberapa aturan         |
| `[]`                      | hanya file `.content.*` |

`content` sebuah proyek menggantikan milik [preset](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)-nya. Untuk memperluasnya, import preset dan spread array-nya.

## Field aturan

| Field       | Deskripsi                                                                                                                               | Default                        |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| `code`      | Glob (atau daftar glob) komponen yang konten hasil ekstraksinya mengikuti aturan ini. Bisa berada di luar proyek atau di dalam package. | tidak ada: aturan hanya dibaca |
| `content`   | Path atau glob konten.                                                                                                                  | konvensi `format`              |
| `fill`      | Ke mana terjemahan AI pergi. `false` menonaktifkan fill untuk aturan atau untuk satu locale.                                            | `content`, atau file yang sama |
| `key`       | Kunci kamus, misalnya `` ({ key }) => `shop-${key}` `` atau `'common'`.                                                                 | berdasarkan nama komponen      |
| `format`    | Library yang menjadi tujuan penulisan file: `next-intl`, `react-intl`, `i18next`, `vue-i18n`, `lingui`, `icu`, `po`, `intlayer`.        | `intlayer`                     |
| `locale`    | Locale dari file yang path-nya tidak memiliki `{{locale}}`.                                                                             | `defaultLocale`                |
| `readOnly`  | Jangan pernah menulis ulang file ini. Terjemahan kemudian memerlukan path `fill`.                                                       | `false`                        |
| `priority`  | Urutan penggabungan saat beberapa sumber mendeklarasikan kunci yang sama.                                                               | `0`                            |
| `name`      | Nama sumber di log dan di Studio.                                                                                                       | `content source 1`: posisinya  |
| `splitKeys` | Apakah setiap kunci tingkat atas file adalah kamus tersendiri. `'key-prefix'` memecah id Lingui berdasarkan segmen pertama.             | konvensi `format`              |
| `exclude`   | Path yang dikecualikan dari kode dan konten aturan. Mengaturnya menggantikan daftar default.                                            | `node_modules`, build, test    |

## Path dan variabel

Path adalah fungsi atau template `{{variable}}`. Keduanya setara. Di TypeScript, lebih baik gunakan fungsi: variabelnya bertipe.

<Tabs>
  <Tab label="Fungsi (TypeScript)">

```ts
content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
```

  </Tab>
  <Tab label="Template (JSON, JavaScript)">

```json
"content": "/locales/{{locale}}/{{key}}.json"
```

  </Tab>
</Tabs>

Nilai untuk `src/pages/home/HeroBanner.tsx`:

| Variabel             | Nilai            | Di `key` |
| -------------------- | ---------------- | -------- |
| `componentName`      | `HeroBanner`     | ya       |
| `fileName`           | `heroBanner`     | ya       |
| `key`                | `hero-banner`    | ya       |
| `componentDirPath`   | `src/pages/home` | ya       |
| `componentFileName`  | `HeroBanner`     | ya       |
| `componentExtension` | `.tsx`           | ya       |
| `componentFormat`    | `ts`             | ya       |
| `locale`             | `fr`             | tidak    |
| `extension`          | `.content.ts`    | tidak    |
| `format`             | `ts`             | tidak    |

Dengan `format: 'i18next'`, template juga menerima `{{lng}}` dan `{{ns}}`.

Dari mana path dimulai:

| Path dimulai dengan | Aturan dengan `code` | Aturan tanpa `code` |
| ------------------- | -------------------- | ------------------- |
| `./`, `../`         | folder komponen      | root proyek         |
| `/` atau tidak ada  | root proyek          | root proyek         |

Fungsi path file pesan sebaiknya hanya menginterpolasi variabelnya: Intlayer membaca kembali kunci dari path file.

## Saat aturan tumpang tindih

Urutan aturan tidak berpengaruh: yang paling presisi yang berlaku. Intlayer membandingkan, secara berurutan, jumlah segmen literal, jumlah karakter literal, lalu yang paling sedikit `**` dan wildcard-nya.

| File                      | Aturan                                                | Berlaku                   |
| ------------------------- | ----------------------------------------------------- | ------------------------- |
| `src/pages/home/Hero.tsx` | `src/**/*.tsx`, `src/pages/home/**/*.tsx`             | `src/pages/home/**/*.tsx` |
| `src/components/Hero.tsx` | `src/components/**/*.tsx`, `src/components/Hero.tsx`  | `src/components/Hero.tsx` |
| `locales/fr/home.json`    | `…/{{locale}}/{{key}}.json`, `…/{{locale}}/home.json` | `…/{{locale}}/home.json`  |

Saat dua aturan sama persis presisinya, yang terakhir berlaku dan Intlayer menampilkan peringatan. Untuk melihat aturan mana yang berlaku pada sebuah file dan mengapa:

```bash
npx intlayer config explain src/pages/home/Hero.tsx
```

## Format

`format` menentukan sintaks pesan, cara file dipecah menjadi kamus, dan path default:

| `format`                   | Sintaks          | Satu kamus adalah                                                                           | Default `content`                      |
| -------------------------- | ---------------- | ------------------------------------------------------------------------------------------- | -------------------------------------- |
| tidak ada, `.content.*`    | intlayer         | satu file                                                                                   | `./{{fileName}}.content.ts`            |
| `next-intl` (dan use-intl) | ICU              | satu kunci tingkat atas                                                                     | `/messages/{{locale}}.json`            |
| `react-intl`               | ICU              | segmen pertama id                                                                           | `/src/i18n/{{locale}}.json`            |
| `i18next` (react-, next-)  | i18next          | satu file (namespace)                                                                       | `/src/locales/{{locale}}/{{key}}.json` |
| `vue-i18n` (dan Nuxt)      | vue-i18n         | satu file dengan `{{key}}`, jika tidak satu kunci tingkat atas                              | `/locales/{{locale}}/{{key}}.json`     |
| `lingui`                   | ICU atau gettext | seluruh katalog                                                                             | `/src/locales/{{locale}}/{{key}}.po`   |
| `icu`, `po`                | ICU, gettext     | satu file dengan `{{key}}`, jika tidak satu kunci tingkat atas (`icu`) atau file-nya (`po`) | tidak ada: atur `content`              |

Format yang dinamai sesuai library adalah kontrak: library membaca file yang ditulis Intlayer tanpa Intlayer, terjemahan yang hilang tetap hilang agar fallback library berlaku, dan tidak ada metadata Intlayer yang ditambahkan.

File pesan juga dapat ditulis dalam TypeScript atau JavaScript, sebagai default export atau satu-satunya objek yang diekspor:

```ts
content: {
  format: "next-intl",
  content: ({ locale }) => `/messages/${locale}.ts`,
},
```

Intlayer mengedit pesan yang tertulis di file dan mempertahankan sisa kodenya: import, tipe, `as const`, komentar. Path harus memuat locale, atau aturan harus menetapkan `locale`. Pesan yang diimpor atau dihitung oleh file tetap dibaca, tetapi mengubahnya adalah error: arahkan aturan ke file yang memuatnya, seperti `/messages/${locale}/${key}.ts`, dengan setiap `index.ts` diabaikan.

Konten yang tidak dapat dibaca library menghasilkan error dan tidak pernah ditulis secara kira-kira. Intlayer menyebutkan kamus, field, dan alternatifnya. Diverifikasi dengan masing-masing library:

| Konten                                   | ICU (next-intl, react-intl) | Lingui                       | vue-i18n | i18next |
| ---------------------------------------- | --------------------------- | ---------------------------- | -------- | ------- |
| teks, `insert()`, `md()`                 | ya                          | ya                           | ya       | ya      |
| `html()` dengan tag                      | ya (rich text)              | ya (mentah, untuk `<Trans>`) | ya       | ya      |
| `html()` dengan atribut                  | tidak                       | ya                           | ya       | ya      |
| `plural()` pada `count`                  | ya                          | ya                           | ya       | ya      |
| `plural()` dengan `#` literal            | ya                          | tidak                        | ya       | ya      |
| `plural()` pada variabel lain            | ya                          | ya                           | ya       | tidak   |
| `enu()` dengan angka pasti               | ya                          | ya                           | ya       | tidak   |
| `enu()` dengan rentang (`<=3`), `cond()` | tidak                       | tidak                        | tidak    | tidak   |
| `gender()`, `select()`                   | ya                          | ya                           | tidak    | ya      |
| `nest()` sebuah field                    | tidak                       | tidak                        | tidak    | ya      |
| teks di sekitar `plural()` (array)       | ya                          | ya                           | tidak    | tidak   |
| angka, boolean                           | tidak                       | tidak                        | tidak    | ya      |

Teks hasil ekstraksi di-escape untuk sintaks target (`{`, `}`, `'`, `<` di ICU, `{`, `}`, `@`, `|` di vue-i18n). i18next tidak memiliki escape untuk `{{` dan `$t(`: ekstraksi berhenti di sana dan menyarankan komentar `intlayer-ignore-next-line`.

## Resep

<Tabs>
  <Tab label="Library yang sudah ada">

Biarkan file pesan library Anda apa adanya. Path default format yang berlaku:

```ts
content: { format: "next-intl" },
```

  </Tab>
  <Tab label="Path kustom">

```ts
content: {
  format: "i18next",
  content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
},
```

`loadPath` i18next adalah URL: `/locales/…` sering kali adalah file `/public/locales/…`.

  </Tab>
  <Tab label="Migrasi bertahap">

File yang ada tetap dipertahankan, kode baru pindah ke file `.content`:

```ts
content: [
  { format: "i18next" },
  {
    code: "src/features/**/*.tsx",
    content: ({ fileName }) => `./${fileName}.content.ts`,
  },
],
```

  </Tab>
  <Tab label="Ekstrak ke next-intl">

Compiler menulis setiap komponen sebagai kunci dari `messages/{{locale}}.json`:

```ts
content: { code: "src/**/*.tsx", format: "next-intl" },
```

  </Tab>
</Tabs>

Kasus lainnya:

```ts
// Satu JSON per area, tetap satu kamus per komponen di bundle
content: [
  {
    code: "src/components/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/common.json`,
  },
  {
    code: "src/pages/home/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/home.json`,
  },
],

// Lingui dengan ekstraksi, dipecah berdasarkan segmen pertama id
content: { code: "src/**/*.tsx", format: "lingui", splitKeys: "key-prefix" },

// Satu JSON per locale di sebelah setiap komponen
content: {
  code: "src/**/*.tsx",
  content: ({ locale, componentName }) => `./${locale}/${componentName}.json`,
},

// Sumber read-only, terjemahan ditulis di tempat lain
content: {
  content: ({ key }) => `/vendor/en/${key}.json`,
  readOnly: true,
  fill: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},

// Batasi lokasi pencarian file .content (`contentDir` v9)
content: [
  { content: "/src/**/*.content.*" },
  { content: "@my-company/design-system/**/*.content.*" },
],
```

## Ke mana konten ditulis

Setiap penulis (compiler, `intlayer extract`, `intlayer fill`, `intlayer pull`, editor visual, dan ekstensi VS Code) mengikuti aturan yang sama:

- kunci yang sudah ada ditulis kembali ke file yang mendeklarasikannya;
- kunci baru yang diekstrak dari komponen pergi ke `content` aturan paling presisinya;
- terjemahan pergi ke `fill` file `.content`, lalu ke `fill` aturan, lalu ke `content` jika bergantung pada `{{locale}}`, jika tidak ke file yang sama.

File mempertahankan urutan kunci, bentuk datar atau bersarang, indentasi, `$schema`, dan komentarnya. Pada file bersama, hanya kunci yang berubah yang ditulis ulang.

## Migrasi dari v9

Upgrade paket dan migrasikan konfigurasi TypeScript, JavaScript, atau JSON dengan satu perintah:

```bash
npx intlayer@latest upgrade
```

Jika paket Anda sudah di v10, `npx intlayer config migrate` hanya memigrasikan konfigurasi. Konfigurasi tanpa `content` tidak memerlukan aturan: semua file `.content.*` dibaca secara default.

| v9                               | v10                                                       |
| -------------------------------- | --------------------------------------------------------- |
| `content.contentDir`             | aturan tanpa `code`, dengan glob                          |
| `content.fileExtensions`         | dihapus: semua ekstensi dibaca                            |
| `content.codeDir`                | aturan dengan `code`, misalnya `{ code: '../ui/src/**' }` |
| `content.excludedPath`           | `exclude` pada aturan                                     |
| `content.watch`, `formatCommand` | `build.watch`, `build.formatCommand`                      |
| `compiler.output`                | `{ code: '**/*', content }`                               |
| `compiler.dictionaryKeyPrefix`   | `` key: ({ key }) => `prefix-${key}` ``                   |
| `compiler.noMetadata`            | dihapus: file pesan tidak membawa metadata                |
| `dictionary.fill`                | `fill` aturan                                             |
| `syncJSON({ source, format })`   | `{ content, format }`                                     |
| `syncPO({ source })`             | `{ content }` dengan path `.po`                           |
| `loadJSON`, `loadPO`             | `{ content, readOnly: true }`                             |
| `location` plugin                | `name`                                                    |

Plugin sync masih berfungsi di v10, dengan peringatan, dan akan dihapus di versi mendatang. Lihat [catatan rilis v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/releases/v10.md).

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bisakah Intlayer compiler menulis string yang diekstrak ke file JSON next-intl atau i18next?">

Bisa. Tambahkan content rule dengan glob `code` dan `format` library, misalnya `content: { code: "src/**/*.tsx", format: "next-intl" }`. Compiler dan `intlayer extract` kemudian menulis string komponen tersebut ke file pesan library itu, yang tetap bisa membacanya tanpa Intlayer. Tanpa glob `code`, tidak ada yang diekstrak ke file tersebut.

</Question>

<Question title="Bagaimana cara menghentikan Intlayer memindai stories atau folder legacy?">

Cantumkan di field `exclude` sebuah rule. Mengatur `exclude` menggantikan daftar default, jadi ulangi default yang masih Anda butuhkan, seperti `node_modules`, folder build, dan file test:

```ts
content: [
  { exclude: ["**/node_modules/**", "**/dist/**", "**/*.stories.*", "src/legacy/**"] },
],
```

</Question>

<Question title="Mengapa file .content.ts saya diabaikan setelah saya menambahkan content rule?">

Rule yang mencakup seluruh proyek dan menamai extension lain, seperti `./${componentName}.i18n.ts` dengan `code: "**/*"`, menggantikan perilaku default, sehingga file `.content.*` tidak lagi dibaca. Ganti namanya, atau persempit glob `code` ke satu folder. Periksa juga `exclude` pada rule Anda, dan jalankan `npx intlayer config explain <file>` untuk melihat rule mana yang berlaku.

</Question>

</FAQ>

## Terkait

- [Konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)
- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md)
- [Auto fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/autoFill.md)
- [Adapter kompatibilitas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat)
