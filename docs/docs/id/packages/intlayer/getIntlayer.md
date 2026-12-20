---
createdAt: 2026-08-23
updatedAt: 2026-12-05
priority: 5
title: Dokumentasi Fungsi getIntlayer | intlayer
description: "Gunakan getIntlayer untuk membaca konten kamus untuk suatu locale di mana saja, secara sinkron atau dengan await untuk memuat satu locale saja sesuai permintaan."
keywords:
  - getIntlayer
  - dictionary
  - content
  - selector
  - Intlayer
  - intlayer
  - Internationalization
  - Documentation
  - JavaScript
  - TypeScript
slugs:
  - doc
  - packages
  - intlayer
  - getIntlayer
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "Hasilnya dapat di-await untuk memuat satu locale sesuai permintaan, menggantikan getIntlayerAsync"
  - version: 9.5.12
    date: 2026-09-28
    changes: "Tanpa locale, me-resolve locale request atau locale tersimpan sebelum locale default"
  - version: 9.4.0
    date: 2026-08-23
    changes: "Dokumentasi awal"
author: aymericzip
---

# Dokumentasi: Fungsi `getIntlayer` di `intlayer`

## Deskripsi

Fungsi `getIntlayer` memilih satu kamus berdasarkan kuncinya dan mengembalikan isinya yang diinterpretasikan untuk lokal yang diberikan. Ini adalah pasangan yang independen dari kerangka kerja dari hook `useIntlayer`: konten yang sama, pemilih yang sama, tetapi dapat digunakan di mana pun konteks React tidak tersedia, skrip Node, fungsi server, pemuat rute, pembuat metadata, penangan Express/Fastify, tes.

Ini membaca kamus yang dihasilkan oleh Intlayer di `.intlayer/`, jadi argumen `key` diketik dan selesai otomatis dari deklarasi konten Anda sendiri, dan objek yang dikembalikan sepenuhnya diketik hingga setiap daun.

**Fitur Utama:**

- Kunci kamus yang diketik dan konten yang dikembalikan diketik
- Menginterpretasikan setiap node konten (`t()`, `enu()`, `cond()`, `insert()`, `nest()`, `md()`, `html()`, `file()`, `gender()`)
- Menerima lokal atau objek pemilih (koleksi, varian)
- Dibaca secara sinkron, atau di-await untuk memuat satu locale sesuai permintaan
- Hasil di-cache per `key + locale + selector`
- Kembali ke proksi yang aman dalam pengembangan ketika kamus hilang, alih-alih mengalami kegagalan

## Signature Fungsi

```typescript
getIntlayer(
  key: DictionaryKeys,                        // Wajib
  localeOrSelector?: LocalesValues | DictionarySelector, // Opsional
  plugins?: Plugins[]                         // Opsional
): AwaitableContent<DeepTransformContent<...>>
```

## Parameter

- `key: DictionaryKeys`
  - **Deskripsi**: Kunci kamus yang akan dibaca, seperti yang dideklarasikan dalam file konten Anda.
  - **Tipe**: `DictionaryKeys`, sebuah union dari setiap kunci kamus yang dideklarasikan.
  - **Diperlukan**: Ya

- `localeOrSelector: LocalesValues | DictionarySelector`
  - **Deskripsi**: Locale untuk menginterpretasi konten dengan, atau objek selector untuk [dynamic dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/index.md).
    - `'fr'`: sebuah locale
    - `{ item: 2 }`: sebuah [collection](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/collections.md) item (abaikan `item` untuk mendapatkan setiap item sebagai array)
    - `{ variant: 'black-friday' }`: sebuah [variant](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/variants.md) bernama (abaikan untuk yang `default`)
    - `{ variant: { id: 'prod_abc', userId: '123' } }`: sebuah variant terstruktur
    - Setiap selector dapat membawa sebuah locale: `{ item: 2, locale: 'fr' }`
  - **Tipe**: `LocalesValues | DictionarySelector`
  - **Diperlukan**: Tidak (opsional). Jika dihilangkan, lihat [Tanpa locale](#tanpa-locale).

- `plugins: Plugins[]`
  - **Deskripsi**: Custom node transformers menggantikan plugin interpreter dasar. Penggunaan lanjutan saja; abaikan ini untuk mempertahankan perilaku default.
  - **Tipe**: `Plugins[]`
  - **Diperlukan**: Tidak (Opsional)

### Returns

- **Tipe**: Konten dictionary yang diinterpretasi, diketik dari deklarasi Anda.
- **Deskripsi**: Objek yang mencerminkan bidang `content` dari dictionary Anda, di mana setiap node Intlayer telah diselesaikan ke nilai akhirnya untuk locale yang diminta. Objek ini juga dapat di-`await`, yang menghasilkan objek konten biasa, lihat [Melakukan await pada konten](#melakukan-await-pada-konten).

## Contoh Penggunaan

### Penggunaan Dasar

```typescript fileName="src/app.content.ts" codeFormat="typescript"
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: t({
      id: "Halo",
      en: "Hello",
      fr: "Bonjour",
    }),
  },
} satisfies Dictionary;

export default appContent;
```

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getIntlayer } from "intlayer";

const { title } = getIntlayer("app", "fr"); // "Bonjour"
```

### Tanpa locale

Ketika tidak ada locale yang diberikan, `getIntlayer` tidak langsung beralih ke locale default. Fungsi ini me-resolve secara berurutan:

1. **Locale dari request saat ini**, di server, ketika sebuah integrasi Intlayer menanganinya: middleware `express-intlayer`, `fastify-intlayer`, `hono-intlayer`, `adonis-intlayer`, dan `elysia-intlayer`, middleware `remix-intlayer` dan `astro-intlayer`, serta `IntlayerProvider` / `setLocale` di React Server Components. Setiap request di-resolve dari cookies dan headers miliknya sendiri, sehingga pengguna yang bersamaan tidak pernah berbagi locale.
2. **Locale yang tersimpan di browser** (cookie, `localStorage`, `sessionStorage`), yaitu yang disimpan oleh locale switcher.
3. **`defaultLocale`** yang dideklarasikan di [konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md) Anda.

- [konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)

```typescript
import { getIntlayer } from "intlayer";

const { title } = getIntlayer("app"); // Locale request, jika tidak ada locale tersimpan, jika tidak ada locale default
```

Resolusi yang sama berlaku untuk `getDictionary`, untuk pemanggilan yang ditulis ulang oleh [plugin build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md), dan untuk `useIntlayer` / `useDictionaryDynamic` yang di-render di luar provider. Locale yang diberikan secara eksplisit selalu diutamakan.

- [plugin build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md)

> `getIntlayer` tidak reaktif: setelah locale berubah, panggil lagi untuk membaca locale baru. Pada halaman yang di-render di server, pemanggilan di luar provider mana pun me-render locale default di server dan locale tersimpan di browser, yang dapat menyebabkan hydration mismatch. Dalam kasus itu, pasang provider framework Anda atau berikan locale-nya.

### Melakukan await pada konten

Hasil `getIntlayer` dapat di-`await`.

```ts
const content = getIntlayer("my-key", "fr"); // Mengambil konten dalam bahasa Prancis, dengan semua locale disertakan dalam chunk yang dimuat oleh halaman

const content = await getIntlayer("my-key", "fr"); // Mengambil konten dalam bahasa Prancis menggunakan dynamic import untuk memuat hanya locale yang dibutuhkan dalam chunk
```

- **Hanya locale yang diminta yang dimuat.** Untuk dictionary dalam [mode import](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md#mode-import) `dynamic` atau `fetch`, [build plugins](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md) menulis ulang `await getIntlayer(...)`, `getIntlayer(...).then(...)`, dan `Promise.all([getIntlayer(...), ...])` untuk memuat chunk dictionary per locale alih-alih membundel setiap locale. Panggilan lain, dan dictionary `static`, tetap membaca dictionary yang dibundel.

- [mode import](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md#mode-import)
- [build plugins](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md)

> Gunakan di tempat konten dibaca di luar rendering: pembuat metadata, `head` route, loaders, server functions.

```typescript
import { getIntlayer } from "intlayer";

export const generateMetadata = async ({ params }) => {
  const { locale } = await params;
  const { title, description } = await getIntlayer("page-metadata", locale);

  return { title, description };
};
```

Baca beberapa dictionary secara paralel dengan `Promise.all`, alih-alih melakukan await satu per satu:

```typescript
const [metadata, navigation] = await Promise.all([
  getIntlayer("page-metadata", locale),
  getIntlayer("navigation", locale),
]);
```

> Await menghasilkan objek konten biasa. Nilai yang dikembalikan tanpa `await` tetap dapat dibaca secara sinkron, sehingga kode yang ada tidak berubah.
>
> Untuk melakukan cast pada hasil, cast nilai yang sudah di-await (`(await getIntlayer('doc-data', locale)) as Section`), atau cast ke `PromiseLike<Section>` di dalam `Promise.all`.

### Di dalam server handler

```typescript fileName="src/routes/greeting.ts" codeFormat="typescript"
import { getIntlayer, getLocale } from "intlayer";

export const greetingHandler = async (request: Request) => {
  const locale = await getLocale({
    getHeader: (name) => request.headers.get(name) ?? undefined,
  });

  const { title } = getIntlayer("app", locale);

  return Response.json({ title });
};
```

### Dengan selector (koleksi dan varian)

```typescript
import { getIntlayer } from "intlayer";

// Item koleksi tunggal
const secondPost = getIntlayer("blog-post", { item: 2, locale: "fr" });

// Setiap item dari koleksi, sebagai array yang terurut
const allPosts = getIntlayer("blog-post", { locale: "fr" });

// Varian bernama
const banner = getIntlayer("banner", { variant: "black-friday", locale: "fr" });
```

## Catatan Perilaku

### Caching

Hasil disimpan dalam cache tingkat modul dengan kunci `key + locale + selector`. Memanggil `getIntlayer("app", "fr")` berulang kali menginterpretasi dictionary sekali dan mengembalikan objek yang sama setelahnya.

### Kamus yang Hilang

Dalam pengembangan, meminta kunci yang tidak memiliki kamus yang dihasilkan mencatat peringatan sekali dan mengembalikan proxy fallback yang aman: membaca `content.title` menghasilkan string `"app.title"` alih-alih melempar. Ini membuat halaman tetap dapat digunakan sementara deklarasi yang hilang diperbaiki. Jalankan build Intlayer (atau dev server) agar kamus dihasilkan.

### Ukuran Bundle

Saat dibaca secara sinkron, `getIntlayer` membaca dictionary yang digabungkan, yang menyimpan **setiap** locale. Dalam client bundles, [build plugins](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md) menulis ulang panggilan sehingga hanya konten yang diperlukan yang dikirim. Untuk memuat satu locale sesuai permintaan, [lakukan await pada panggilan](#melakukan-await-pada-konten).

- [build plugins](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md)

## Fungsi Terkait

- [`getDictionaryAsync`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/intlayer/getDictionaryAsync.md)
- [`getDictionary`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/intlayer/getDictionary.md)
- [`useIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/react-intlayer/useIntlayer.md)

## TypeScript

```typescript
function getIntlayer<
  const T extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelector = DeclaredLocales,
>(
  key: T,
  localeOrSelector?: A,
  plugins?: Plugins[]
): AwaitableContent<
  DeepTransformContent<
    DictionaryRegistryResult<T, A>,
    IInterpreterPluginState,
    ExtractSelectorLocale<A>
  >
>;

/** Dapat dibaca secara sinkron, dan di-await menjadi konten yang sama */
type AwaitableContent<Content> = Content extends object
  ? Content & PromiseLike<Content>
  : Content;
```
