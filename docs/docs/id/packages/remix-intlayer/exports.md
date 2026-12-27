---
createdAt: 2026-09-19
updatedAt: 2026-12-25
priority: 5
title: Dokumentasi Paket remix-intlayer
description: Dokumentasi ekspor paket remix-intlayer, yang menyediakan internasionalisasi (i18n) untuk aplikasi Remix 3.
keywords:
  - remix-intlayer
  - remix
  - remix-3
  - intlayer
  - internasionalisasi
  - i18n
slugs:
  - doc
  - packages
  - remix-intlayer
  - exports
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Menambahkan `setVariant`, `serializeLocaleCookies`, subpath `remix-intlayer/flags` dan `remix-intlayer/analytics`, serta mendokumentasikan nilai balik `useIntl`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Menambahkan subpath `remix-intlayer/navigation` dan `remix-intlayer/jsx-runtime`"
  - version: 9.5.5
    date: 2026-09-19
    changes: "Inisialisasi dokumentasi ekspor remix-intlayer"
author: aymericzip
---

# Paket remix-intlayer

Paket `remix-intlayer` menyediakan alat yang diperlukan untuk mengintegrasikan Intlayer ke dalam aplikasi Remix 3. Paket ini mencakup middleware untuk mendeteksi locale permintaan, akses ke konteks permintaan, serta hook untuk mengambil kamus dan mengelola locale.

## Instalasi

```bash
npm install remix-intlayer
```

## Ekspor Paket

### Middleware

Impor:

```tsx
import { intlayer } from "remix-intlayer";
```

| Ekspor     | Tipe              | Deskripsi                                                                                                         | Dokumen Terkait                                                                                                                    |
| ---------- | ----------------- | ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `intlayer` | Fungsi Middleware | Middleware untuk Remix 3 yang mendeteksi locale permintaan, mengelola pengalihan, dan mengisi konteks permintaan. | [Middleware intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/remix-intlayer/intlayerMiddleware.md) |

### Penyimpanan Konteks

Impor:

```tsx
import { Intlayer, INTLAYER_CONTEXT_PROPERTY } from "remix-intlayer";
```

| Ekspor                      | Tipe                               | Deskripsi                                                                                                                                                 | Dokumen Terkait                                                                                                       |
| --------------------------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `Intlayer`                  | Kunci RequestContext / Penyimpanan | Kunci konteks permintaan yang digunakan untuk mengambil state Intlayer dari konteks permintaan Remix 3 (`context.get(Intlayer)`).                         | [Konteks Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/remix-intlayer/Intlayer.md) |
| `INTLAYER_CONTEXT_PROPERTY` | `string`                           | Nama properti (`'intlayer'`) yang dipasang langsung pada konteks permintaan, memungkinkan akses melalui `context.intlayer` serta `context.get(Intlayer)`. | -                                                                                                                     |

### Hook

Impor:

```tsx
import { useIntlayer, useDictionary, useLocale } from "remix-intlayer";
```

| Ekspor          | Tipe | Deskripsi                                                                                               | Dokumen Terkait                                                                                                              |
| --------------- | ---- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`   | Hook | Mengambil dan mendekorasi konten kamus berdasarkan kunci untuk locale permintaan saat ini.              | [Hook useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/remix-intlayer/useIntlayer.md)     |
| `useDictionary` | Hook | Mengembalikan konten objek kamus yang diimpor sebelumnya untuk locale permintaan saat ini.              | [Hook useDictionary](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/remix-intlayer/useDictionary.md) |
| `useLocale`     | Hook | Menyediakan akses ke locale permintaan saat ini, locale default, dan daftar semua locale yang tersedia. | [Hook useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/remix-intlayer/useLocale.md)         |

### Utilitas

Impor:

```tsx
import {
  createLocaleRouting,
  getAnalyticsProps,
  getIntlayerState,
  serializeLocaleCookies,
  setVariant,
} from "remix-intlayer";
```

| Fungsi                   | Deskripsi                                                                                                                                                                                         | Dok Terkait |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `createLocaleRouting`    | Fungsi murni yang menghitung keputusan perutean lokal (`redirect`, `rewrite`, atau `pass`) berdasarkan permintaan, konfigurasi, dan opsi.                                                         | -           |
| `getIntlayerState`       | Membaca `IntlayerState` saat ini (`locale`, `defaultLocale`, `availableLocales`) dari cakupan permintaan `AsyncLocalStorage` di luar komponen React.                                              | -           |
| `setVariant`             | Menetapkan varian ambient dari request yang sedang diproses: setiap `useIntlayer` / `useDictionary` berikutnya pada request itu membacanya, seperti prop `variant` pada React `IntlayerProvider`. | -           |
| `serializeLocaleCookies` | Mengembalikan string `document.cookie` yang menyimpan sebuah locale. Teruskan ke client entry pengalih bahasa, yang menulisnya sebelum berpindah halaman.                                         | -           |
| `getAnalyticsProps`      | Props untuk client entry `IntlayerAnalytics` pada request yang sedang diproses: pengaturan klien dari `intlayer.config.ts`, locale, pengunjung, dan eksperimen.                                   | -           |

### Formatter (remix-intlayer/format)

Impor:

```tsx
import {
  useIntl,
  useDate,
  useNumber,
  useCurrency,
  usePercentage,
  useRelativeTime,
  useList,
  useUnit,
  useCompact,
} from "remix-intlayer/format";
```

| Hook              | Deskripsi                                                                                                                   |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `useIntl`         | Mengembalikan `{ intl, subscribe }`: `intl` adalah Intl ter-cache yang terikat pada locale request. Lihat catatan di bawah. |
| `useDate`         | Mengembalikan fungsi pemformatan tanggal yang terikat pada lokal saat ini (`Intl.DateTimeFormat`).                          |
| `useNumber`       | Mengembalikan fungsi pemformatan angka yang terikat pada lokal saat ini (`Intl.NumberFormat`).                              |
| `useCurrency`     | Mengembalikan fungsi pemformatan mata uang yang terikat pada lokal saat ini.                                                |
| `usePercentage`   | Mengembalikan fungsi pemformatan persentase yang terikat pada lokal saat ini.                                               |
| `useRelativeTime` | Mengembalikan fungsi pemformatan waktu relatif yang terikat pada lokal saat ini (`Intl.RelativeTimeFormat`).                |
| `useList`         | Mengembalikan fungsi pemformatan daftar yang terikat pada lokal saat ini (`Intl.ListFormat`).                               |
| `useUnit`         | Mengembalikan fungsi pemformatan unit yang terikat pada lokal saat ini.                                                     |
| `useCompact`      | Mengembalikan fungsi pemformatan angka ringkas yang terikat pada lokal saat ini (misalnya `1.5K`).                          |

`useIntl()` mengembalikan `{ intl, subscribe }`, sedangkan `react-intlayer` mengembalikan objek Intl itu sendiri. Lakukan destructuring: `const { intl } = useIntl();`. `subscribe` memanggil balik dengan `intl` baru saat locale berubah di browser. Komponen server dirender sekali per request: baca `intl` langsung.

### Utilitas HTML (remix-intlayer/html)

Impor:

```tsx
import { renderHTML, useHTML, useHTMLRenderer } from "remix-intlayer/html";
```

| Ekspor            | Tipe       | Deskripsi                                                             |
| ----------------- | ---------- | --------------------------------------------------------------------- |
| `renderHTML`      | `Function` | Fungsi utilitas mandiri untuk merender node HTML.                     |
| `useHTML`         | `Hook`     | Hook untuk mendapatkan konteks dan konfigurasi penyedia HTML.         |
| `useHTMLRenderer` | `Hook`     | Hook untuk mendapatkan fungsi perender HTML yang telah dikonfigurasi. |

### Utilitas Markdown (remix-intlayer/markdown)

Impor:

```tsx
import {
  compileMarkdown,
  renderMarkdown,
  parseMarkdown,
  useMarkdown,
  useMarkdownRenderer,
} from "remix-intlayer/markdown";
```

| Ekspor                | Tipe       | Deskripsi                                                                 |
| --------------------- | ---------- | ------------------------------------------------------------------------- |
| `compileMarkdown`     | `Function` | Mengompilasi string markdown ke dalam representasi terstruktur.           |
| `renderMarkdown`      | `Function` | Merender konten markdown ke node keluaran.                                |
| `parseMarkdown`       | `Function` | Mengurai konten markdown mentah ke dalam AST.                             |
| `useMarkdown`         | `Hook`     | Hook untuk mendapatkan konteks penyedia markdown.                         |
| `useMarkdownRenderer` | `Hook`     | Hook untuk mendapatkan fungsi perender Markdown yang telah dikonfigurasi. |

### Navigasi yang dilokalkan

Melokalkan link dan redirect untuk locale request: `/about` menuju ke `/fr/about`. Lihat [Tautan Internasionalisasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_remix_3.md).

| Ekspor (`remix-intlayer/navigation`) | Deskripsi                                                                                                   |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `localize`                           | Membungkus fungsi, seperti `redirect` (`remix/response/redirect`), agar tujuannya mengikuti locale request. |

```tsx
import { localize } from "remix-intlayer/navigation";
```

Atur `"jsxImportSource": "remix-intlayer"` di `tsconfig.json` (`remix-intlayer/jsx-runtime`) untuk melokalkan `href` elemen `<a>` saat dirender.

### Feature flags (remix-intlayer/flags)

```tsx
import { getFlag, getFlags, useFlag, useFlags } from "remix-intlayer/flags";
```

| Export                  | Deskripsi                                                                                                                                                                         |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useFlag` / `getFlag`   | Nilai sebuah flag di `intlayer.config.ts` untuk pengunjung request: cookie `INTLAYER_VISITOR`, locale, path, negara, perangkat, dan nilai yang dipaksa dengan `?intlayer_force=`. |
| `useFlags` / `getFlags` | Nilai semua flag, per key, untuk pengunjung request.                                                                                                                              |

Middleware `intlayer()` menetapkan pengunjung setiap request. Cookie `INTLAYER_VISITOR` hanya ditulis saat flag atau eksperimen membaca id pengunjung.

### Analytics (remix-intlayer/analytics)

Instal `@intlayer/analytics`, lalu render client entry di dokumen dengan props yang dibaca di server:

```tsx fileName="src/views/Document.tsx"
import { getAnalyticsProps } from "remix-intlayer";
import { IntlayerAnalytics } from "remix-intlayer/analytics";

<body>
  {children}
  <IntlayerAnalytics {...getAnalyticsProps()} />
</body>;
```

| Export              | Deskripsi                                                                                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerAnalytics` | Client entry yang menjalankan klien analytics di browser: tampilan halaman, perubahan locale, dan paparan konten.                                             |
| `useTracker`        | Mengembalikan `{ track }` untuk mencatat goal dari client entry: `track('signup', { value: 49 })`. Tidak melakukan apa pun di server dan saat analytics mati. |

Pengaturan datang dari server sebagai props, sehingga browser tidak pernah membaca konfigurasi. Sajikan `remix-intlayer` dengan asset server (`allowPackages`).

### Visual editor (remix-intlayer/editor)

Instal `@intlayer/editor`, lalu render client entry di dokumen dengan props yang dibaca di server:

```tsx fileName="src/views/Document.tsx"
import { getEditorProps } from "remix-intlayer";
import { IntlayerEditor } from "remix-intlayer/editor";

<body>
  {children}
  <IntlayerEditor {...getEditorProps()} />
</body>;
```

| Export           | Deskripsi                                                                                                                                    |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerEditor` | Client entry yang menghubungkan halaman ke visual editor dan Intlayer Studio. Tidak memuat apa pun jika halaman tidak berada di dalam frame. |

`getEditorProps` berasal dari `remix-intlayer`. Sajikan `remix-intlayer` dengan asset server (`allowPackages`).

### Tipe

Impor:

```tsx
import type {
  IntlayerState,
  IntlayerMiddlewareOptions,
  LocaleRoutingOptions,
  LocaleRoutingAction,
  LocaleRoutingRequest,
  UseLocaleResult,
} from "remix-intlayer";
```

| Tipe                        | Deskripsi                                                                                                     |
| --------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `IntlayerState`             | Objek status yang menyimpan `locale`, `defaultLocale`, dan `availableLocales` dalam konteks permintaan Remix. |
| `IntlayerMiddlewareOptions` | Opsi konfigurasi yang diteruskan ke middleware `intlayer()`.                                                  |
| `LocaleRoutingOptions`      | Opsi untuk menyesuaikan awalan lokal, deteksi, dan pengalihan.                                                |
| `LocaleRoutingAction`       | Diskriminasi gabungan yang mewakili keputusan perutean: `redirect`, `rewrite`, atau `pass`.                   |
| `LocaleRoutingRequest`      | Representasi permintaan minimal yang diperlukan oleh `createLocaleRouting`.                                   |
| `UseLocaleResult`           | Tipe pengembalian `useLocale()`, yang berisi `locale`, `defaultLocale`, dan `availableLocales`.               |
